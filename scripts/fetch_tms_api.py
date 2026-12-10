#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
한국환경공단 굴뚝자동측정기기(CleanSYS / TMS) 실시간 측정결과 OpenAPI 자동 수집 스크립트
- 공공데이터포털 OpenAPI (15074658): https://apis.data.go.kr/B552584/cleansys/rltmMesureResult
- 환경변수:
  * TMS_API_KEY        (필수) 공공데이터포털 인증키 (Encoding/Decoding 키 모두 자동 처리)
  * TMS_AREA_NM        (선택, 기본값: "경기")
  * TMS_FACT_MANAGE_NM (선택, 기본값: "에스파워")
  * TMS_STACK_CODES    (선택, 예: "1,2" — 미지정 시 해당 사업장 전체 배출구 수집)
  * TMS_NOX_THRESHOLD  (선택, 기본값: "0.5" ppm — 초과 시 가동 판정)
  * TMS_CO_THRESHOLD   (선택, 기본값: "1.0" ppm — 초과 시 가동 판정)
"""

import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW_HISTORY_PATH = ROOT / "data" / "tms_raw_history.json"
API_URL = "https://apis.data.go.kr/B552584/cleansys/rltmMesureResult"
KST = timezone(timedelta(hours=9))

STOP_KEYWORDS = {
    "", "-", "none", "null", "n/a",
    "가동중지", "정지", "미측정", "통신불량", "점검", "교정", "보수", "측정값없음", "자료없음",
}


def parse_float_or_none(val):
    if val is None:
        return None
    s = str(val).strip()
    if s.lower() in STOP_KEYWORDS:
        return None
    try:
        return float(s.replace(",", ""))
    except ValueError:
        return None


def judge_running(nox_raw, co_raw, nox_th: float, co_th: float) -> tuple[bool, str]:
    """
    CleanSYS NOx/CO 측정값으로 발전기 가동 여부 판정.
    - '가동중지'/'미측정'/'통신불량'/'-' 등 비수치 상태는 정지(False)로 처리.
    - NOx > nox_th 또는 CO > co_th 이면 가동(True).
    """
    nox_str = str(nox_raw or "").strip()
    co_str = str(co_raw or "").strip()

    for kw in ("가동중지", "정지"):
        if kw in nox_str or kw in co_str:
            return False, "가동중지"

    nox_val = parse_float_or_none(nox_raw)
    co_val = parse_float_or_none(co_raw)

    if nox_val is None and co_val is None:
        reason = nox_str or co_str or "미측정"
        return False, reason

    if (nox_val is not None and nox_val > nox_th) or (co_val is not None and co_val > co_th):
        return True, "가동"
    return False, "정지(기준미만)"


def extract_items(payload: dict) -> list:
    """공공데이터포털 JSON 응답 구조(items 리스트 또는 단일 dict) 안전 파싱"""
    resp = payload.get("response") or payload
    header = resp.get("header") or {}
    result_code = str(header.get("resultCode", "0"))
    if result_code not in ("0", "00", "NORMAL_CODE", ""):
        raise RuntimeError(f"API 응답 오류: code={result_code}, msg={header.get('resultMsg')}")

    body = resp.get("body") or {}
    items = body.get("items")
    if items is None:
        return []
    if isinstance(items, dict):
        if "item" in items:
            items = items["item"]
        else:
            return [items]
    if isinstance(items, dict):
        return [items]
    if isinstance(items, list):
        return items
    return []


def fetch_cleansys(api_key: str, area_nm: str, fact_manage_nm: str) -> list:
    decoded_key = urllib.parse.unquote(api_key.strip())
    params = {
        "serviceKey": decoded_key,
        "areaNm": area_nm,
        "factManageNm": fact_manage_nm,
        "type": "json",
    }
    query_str = urllib.parse.urlencode(params, encoding="utf-8")
    req_url = f"{API_URL}?{query_str}"
    req = urllib.request.Request(req_url, headers={"User-Agent": "HUCES-SPower-TMS-Collector/3.0"})

    with urllib.request.urlopen(req, timeout=25) as resp:
        raw_text = resp.read().decode("utf-8", errors="replace")

    try:
        payload = json.loads(raw_text)
    except json.JSONDecodeError as exc:
        raise RuntimeError(f"JSON 파싱 실패 (응답 앞부분: {raw_text[:200]})") from exc

    return extract_items(payload)


def load_history() -> dict:
    if RAW_HISTORY_PATH.exists():
        return json.loads(RAW_HISTORY_PATH.read_text(encoding="utf-8"))
    return {"meta": {}, "records": []}


def save_history(data: dict):
    RAW_HISTORY_PATH.parent.mkdir(parents=True, exist_ok=True)
    RAW_HISTORY_PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")


def main():
    now_kst = datetime.now(KST)
    api_key = os.environ.get("TMS_API_KEY", "").strip()
    area_nm = os.environ.get("TMS_AREA_NM", "경기").strip()
    fact_manage_nm = os.environ.get("TMS_FACT_MANAGE_NM", "에스파워").strip()
    stack_filter_raw = os.environ.get("TMS_STACK_CODES", "").strip()
    stack_filter = {s.strip() for s in stack_filter_raw.split(",") if s.strip()} if stack_filter_raw else None
    nox_th = float(os.environ.get("TMS_NOX_THRESHOLD", "0.5"))
    co_th = float(os.environ.get("TMS_CO_THRESHOLD", "1.0"))

    history = load_history()
    history.setdefault("meta", {})
    history.setdefault("records", [])
    history["meta"]["api_endpoint"] = API_URL
    history["meta"]["area_nm"] = area_nm
    history["meta"]["fact_manage_nm"] = fact_manage_nm

    if not api_key:
        history["meta"]["last_status"] = "API 키 미설정 (GitHub Secrets에 TMS_API_KEY 등록 필요)"
        save_history(history)
        print("[안내] TMS_API_KEY 환경변수가 없어 API 호출을 건너뜁니다. (기존 데이터 유지)")
        return

    try:
        items = fetch_cleansys(api_key, area_nm, fact_manage_nm)
    except Exception as exc:
        history["meta"]["last_fetch_at"] = now_kst.strftime("%Y-%m-%d %H:%M KST")
        history["meta"]["last_status"] = f"API 호출 실패: {exc}"
        save_history(history)
        print(f"[오류] CleanSYS API 호출 실패: {exc}", file=sys.stderr)
        # 실패 시에도 기존 누적 데이터 기반 배포가 중단되지 않도록 종료코드 0 유지 (로그 확인 가능)
        return

    print(f"[수집] CleanSYS API 응답 건수: {len(items)}건 (검색: {area_nm} / {fact_manage_nm})")

    # 기존 레코드를 (mesure_dt, stack_code) 키로 인덱싱
    index = {
        (r["mesure_dt"], str(r["stack_code"])): r
        for r in history["records"]
        if r.get("mesure_dt") and r.get("stack_code") is not None
    }

    added_or_updated = 0
    stacks_seen = set(history["meta"].get("detected_stacks", []))

    for it in items:
        plant = str(it.get("fact_manage_nm", "")).strip()
        stack = str(it.get("stack_code", "")).strip()
        mesure_dt = str(it.get("mesure_dt", "")).strip()
        if not mesure_dt or not stack:
            continue
        if stack_filter and stack not in stack_filter:
            continue

        nox_raw = it.get("nox_mesure_value")
        co_raw = it.get("co_mesure_value")
        is_run, status_note = judge_running(nox_raw, co_raw, nox_th, co_th)

        rec = {
            "mesure_dt": mesure_dt,
            "fact_manage_nm": plant,
            "stack_code": stack,
            "nox": parse_float_or_none(nox_raw),
            "nox_raw": str(nox_raw if nox_raw is not None else ""),
            "co": parse_float_or_none(co_raw),
            "co_raw": str(co_raw if co_raw is not None else ""),
            "is_running": is_run,
            "status_note": status_note,
            "fetched_at": now_kst.strftime("%Y-%m-%d %H:%M"),
        }
        index[(mesure_dt, stack)] = rec
        stacks_seen.add(stack)
        added_or_updated += 1
        print(f"  - {mesure_dt} | {plant} 배출구 {stack} | NOx={nox_raw}, CO={co_raw} => {'가동' if is_run else '정지'}({status_note})")

    # 최근 35일치 보관 (최근 14일 분석 + 여유)
    cutoff_str = (now_kst - timedelta(days=35)).strftime("%Y-%m-%d 00:00")
    merged = [r for r in index.values() if r["mesure_dt"] >= cutoff_str]
    merged.sort(key=lambda r: (r["mesure_dt"], str(r["stack_code"])))

    history["records"] = merged
    history["meta"]["last_fetch_at"] = now_kst.strftime("%Y-%m-%d %H:%M KST")
    history["meta"]["detected_stacks"] = sorted(stacks_seen)
    history["meta"]["last_status"] = (
        f"정상 연동 ({added_or_updated}건 갱신, 누적 {len(merged)}건)"
        if added_or_updated > 0
        else f"응답 0건 (검색조건 '{area_nm}/{fact_manage_nm}' 확인 필요)"
    )

    save_history(history)
    print(f"[저장] {RAW_HISTORY_PATH} 갱신 완료 (총 {len(merged)}건 보관)")


if __name__ == "__main__":
    main()
