#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
에스파워(S-Power) CleanSYS API 실측 누적 데이터 기반 주간 예측 및 14일 일별 히트맵 생성 스크립트
- 설비 기준: 배출구당 150 Gcal/h × 2기 = 최대 300 Gcal/h (일 최대 7,200 Gcal, 주간 50,400 Gcal)
- 30분 슬롯 정밀 산출:
  * 1개 배출구가 30분(1슬롯) 가동 시 = 0.5h × 150 Gcal/h = 75 Gcal (2기 환산 0.25h)
  * 2기 24시간(48슬롯) 풀가동 시 = 48 × 2 × 75 = 7,200 Gcal (2기 환산 24.0h, 100.0%)
  * 완전 정지 시 = 0 Gcal (0.0h, 0.0%)
- 가짜/임의 기본값 미사용: API로 수집되지 않은 시간대는 null(미수집)로 표시
"""

import csv
import json
from collections import defaultdict
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
RAW_HISTORY_PATH = DATA_DIR / "tms_raw_history.json"
ACTUAL_CSV_PATH = DATA_DIR / "actual_receipts.csv"
OUT_JSON_PATH = DATA_DIR / "forecast.json"

KST = timezone(timedelta(hours=9))
UNIT_CAPACITY_GCAL_H = 150.0
NUM_UNITS = 2
MAX_HOURLY_GCAL = UNIT_CAPACITY_GCAL_H * NUM_UNITS  # 300 Gcal/h
MAX_DAILY_GCAL = MAX_HOURLY_GCAL * 24               # 7,200 Gcal/일
SLOT_GCAL_PER_UNIT = UNIT_CAPACITY_GCAL_H * 0.5     # 75 Gcal / 30분 / 1기

DAY_KO = ["월", "화", "수", "목", "금", "토", "일"]


def normalize_short_date(raw: str) -> str:
    s = str(raw or "").strip()
    if "(" in s:
        s = s.split("(", 1)[0].strip()
    return s


def load_actual_receipts(csv_path: Path) -> list:
    if not csv_path.exists():
        return []
    rows = []
    with csv_path.open("r", encoding="utf-8-sig") as f:
        for row in csv.DictReader(f):
            if not row.get("date") or not row.get("gcal"):
                continue
            gcal = round(float(row["gcal"]))
            rows.append({
                "date": normalize_short_date(row["date"]),
                "gcal": gcal,
                "source": row.get("source", "직접 입력").strip(),
            })
    return rows


def classify_day_type(dt: date) -> str:
    wd = dt.weekday()
    if wd == 5:
        return "토요일"
    if wd == 6:
        return "휴일"
    return "평일"


def build_dataset(reference_today: date | None = None) -> dict:
    today = reference_today or datetime.now(KST).date()

    raw_obj = {"meta": {}, "records": []}
    if RAW_HISTORY_PATH.exists():
        raw_obj = json.loads(RAW_HISTORY_PATH.read_text(encoding="utf-8"))

    raw_meta = raw_obj.get("meta", {})
    records = raw_obj.get("records", [])

    # 날짜 -> 30분 슬롯("HH:MM") -> {stack_code: is_running}
    slots_by_date: dict[str, dict[str, dict[str, bool]]] = defaultdict(lambda: defaultdict(dict))
    for rec in records:
        mdt = str(rec.get("mesure_dt", "")).strip()
        if len(mdt) < 16:
            continue
        d_str = mdt[:10]
        t_str = mdt[11:16]  # HH:MM
        stack = str(rec.get("stack_code", "")).strip()
        if not stack:
            continue
        slots_by_date[d_str][t_str][stack] = bool(rec.get("is_running", False))

    # 최근 14일 날짜 범위: (오늘 포함 최근 14일: today-13 ~ today)
    # 단, 완료일 기준 주간 예측(내일~+7일) 시 오늘은 미완료(진행중)이므로 표본에서 제외
    window_start = today - timedelta(days=13)
    heatmap_daily = []
    completed_by_weekday: dict[int, list[float]] = {i: [] for i in range(7)}

    for offset in range(14):
        d = window_start + timedelta(days=offset)
        d_str = d.strftime("%Y-%m-%d")
        wd_idx = d.weekday()
        dtype = classify_day_type(d)
        day_slots = slots_by_date.get(d_str, {})

        # 시간대별(00~23) 매트릭스 산출 (null=미수집, 0=정지, 1=1기, 2=2기)
        hourly_pattern = []
        total_unit_slots = 0
        collected_slots = 0

        for h in range(24):
            hh_prefix = f"{h:02d}:"
            hour_slot_counts = []
            for t_str, stack_map in day_slots.items():
                if t_str.startswith(hh_prefix):
                    running_cnt = min(NUM_UNITS, sum(1 for v in stack_map.values() if v))
                    hour_slot_counts.append(running_cnt)
                    total_unit_slots += running_cnt
                    collected_slots += 1

            if not hour_slot_counts:
                hourly_pattern.append(None)  # 미수집
            else:
                # 1시간 내 30분 슬롯 평균을 0/1/2 정수로 표출 (1기 이상 1슬롯이라도 가동 시 최소 1기 표시)
                avg_units = sum(hour_slot_counts) / len(hour_slot_counts)
                if avg_units <= 0:
                    hourly_pattern.append(0)
                elif avg_units >= 1.5:
                    hourly_pattern.append(2)
                else:
                    hourly_pattern.append(1)

        collected_hours = sum(1 for v in hourly_pattern if v is not None)
        if collected_slots == 0:
            equiv_h = None
            gcal = None
            rate_pct = None
            is_complete = False
        else:
            # 1 unit-slot (30min) = 75 Gcal = 0.25h (2-unit equiv)
            gcal = round(total_unit_slots * SLOT_GCAL_PER_UNIT)
            equiv_h = round(gcal / MAX_HOURLY_GCAL, 1)
            rate_pct = round((gcal / MAX_DAILY_GCAL) * 100.0, 1)
            # 검산
            assert abs(gcal - round((total_unit_slots / 4.0) * MAX_HOURLY_GCAL)) <= 1
            # 오늘 이전 날짜이고 18시간(36슬롯) 이상 수집되었으면 완료 실측 표본으로 인정
            is_complete = (d < today) and (collected_hours >= 18)
            if is_complete:
                completed_by_weekday[wd_idx].append(equiv_h)

        heatmap_daily.append({
            "iso_date": d_str,
            "label": f"{d.strftime('%m/%d')}({DAY_KO[wd_idx]})",
            "weekday": wd_idx,
            "day_type": dtype,
            "collected_hours": collected_hours,
            "collected_slots": collected_slots,
            "is_complete": is_complete,
            "hours": equiv_h,
            "gcal": gcal,
            "rate_pct": rate_pct,
            "pattern": hourly_pattern,
        })

    # 향후 1주일(오늘+1일 ~ 오늘+7일) 동일 요일 산술평균 예측 (표본 없는 요일은 null 유지 — 가짜 추정 금지)
    forecast_start = today + timedelta(days=1)
    forecast_end = today + timedelta(days=7)
    forecast = []

    for i in range(7):
        cur = forecast_start + timedelta(days=i)
        wd_idx = cur.weekday()
        dtype = classify_day_type(cur)
        samples = completed_by_weekday[wd_idx]

        if samples:
            avg_h = round(sum(samples) / len(samples), 1)
            gcal = round(avg_h * MAX_HOURLY_GCAL)
            rate_pct = round((gcal / MAX_DAILY_GCAL) * 100.0, 1)
            assert abs(gcal - avg_h * MAX_HOURLY_GCAL) <= 1.0
        else:
            avg_h = None
            gcal = None
            rate_pct = None

        forecast.append({
            "date": f"{cur.strftime('%m/%d')}({DAY_KO[wd_idx]})",
            "day_type": dtype,
            "hours": avg_h,
            "rate_pct": rate_pct,
            "gcal": gcal,
            "sample_count": len(samples),
        })

    # 요약 지표 산출 (유효 예측일 기준)
    valid_fc = [r for r in forecast if r["gcal"] is not None]
    completed_days = [d for d in heatmap_daily if d["is_complete"]]
    collected_days = [d for d in heatmap_daily if d["collected_slots"] > 0]

    if valid_fc:
        tot_h = round(sum(r["hours"] for r in valid_fc), 1)
        tot_g = sum(r["gcal"] for r in valid_fc)
        avg_daily_g = round(tot_g / len(valid_fc))
        avg_rate = round((tot_g / (MAX_DAILY_GCAL * len(valid_fc))) * 100.0, 1)
        wd_fc = [r for r in valid_fc if r["day_type"] == "평일"]
        we_fc = [r for r in valid_fc if r["day_type"] != "평일"]
        wd_rate = round((sum(r["gcal"] for r in wd_fc) / (MAX_DAILY_GCAL * len(wd_fc))) * 100.0, 1) if wd_fc else None
        we_rate = round((sum(r["gcal"] for r in we_fc) / (MAX_DAILY_GCAL * len(we_fc))) * 100.0, 1) if we_fc else None
        max_row = max(valid_fc, key=lambda x: x["gcal"])
        min_row = min(valid_fc, key=lambda x: x["gcal"])
    else:
        tot_h = tot_g = avg_daily_g = avg_rate = wd_rate = we_rate = None
        max_row = min_row = None

    # 당사 실측 수열량
    actual_receipts = load_actual_receipts(ACTUAL_CSV_PATH)
    act_total = sum(x["gcal"] for x in actual_receipts) if actual_receipts else 0
    act_avg = round(act_total / len(actual_receipts), 1) if actual_receipts else 0.0
    act_max = max((x["gcal"] for x in actual_receipts), default=0)

    # 최근 14일 수집 통계
    h14_avg_h = round(sum(d["hours"] for d in completed_days) / len(completed_days), 1) if completed_days else None
    h14_avg_g = round(sum(d["gcal"] for d in completed_days) / len(completed_days)) if completed_days else None

    history_period = f"{window_start.strftime('%Y.%m.%d')}({DAY_KO[window_start.weekday()]}) ~ {today.strftime('%m.%d')}({DAY_KO[today.weekday()]})"
    forecast_period = f"{forecast_start.strftime('%Y.%m.%d')}({DAY_KO[forecast_start.weekday()]}) ~ {forecast_end.strftime('%m.%d')}({DAY_KO[forecast_end.weekday()]})"

    if len(valid_fc) == 7:
        mode_label = f"CleanSYS API 실측 연동 (완료 {len(completed_days)}일)"
    elif len(collected_days) > 0:
        mode_label = f"CleanSYS API 수집 진행 중 ({len(collected_days)}일 기록)"
    else:
        mode_label = "CleanSYS API 수집 대기 (실측 데이터 없음)"

    basis_note = (
        f"추정 근거: 최근 2주({window_start.strftime('%m/%d')}~{today.strftime('%m/%d')}) 중 CleanSYS API로 수집 완료된 동일 요일 "
        f"2기 환산 가동시간의 산술평균 적용 (현재 완료 표본 {len(completed_days)}일, 미수집 요일은 임의 추정 없이 공란 처리 · "
        f"일 예상열량 = 산술평균 가동시간 × 300 Gcal/h, 가동률 = 일 예상열량 ÷ 7,200 Gcal × 100)"
    )

    return {
        "meta": {
            "generated_at": datetime.now(KST).strftime("%Y-%m-%d %H:%M KST"),
            "base_date": f"{today.strftime('%Y-%m-%d')}({DAY_KO[today.weekday()]})",
            "period": forecast_period,
            "history_period": history_period,
            "estimation_basis": basis_note,
            "api_endpoint": raw_meta.get("api_endpoint", "https://apis.data.go.kr/B552584/cleansys/rltmMesureResult"),
            "api_status": raw_meta.get("last_status", "API 키 설정 대기"),
            "last_fetch_at": raw_meta.get("last_fetch_at"),
            "detected_stacks": raw_meta.get("detected_stacks", []),
            "unit_capacity_gcal_h": UNIT_CAPACITY_GCAL_H,
            "num_units": NUM_UNITS,
            "max_hourly_gcal": MAX_HOURLY_GCAL,
            "max_daily_gcal": MAX_DAILY_GCAL,
            "forecast_mode": mode_label,
        },
        "summary": {
            "valid_forecast_days": len(valid_fc),
            "completed_history_days": len(completed_days),
            "collected_history_days": len(collected_days),
            "total_hours": tot_h,
            "total_gcal": tot_g,
            "avg_daily_gcal": avg_daily_g,
            "avg_rate_pct": avg_rate,
            "weekday_avg_rate_pct": wd_rate,
            "weekend_avg_rate_pct": we_rate,
            "max_day": {"date": max_row["date"], "gcal": max_row["gcal"], "rate_pct": max_row["rate_pct"]} if max_row else None,
            "min_day": {"date": min_row["date"], "gcal": min_row["gcal"], "rate_pct": min_row["rate_pct"]} if min_row else None,
            "actual_count": len(actual_receipts),
            "actual_total_gcal": act_total,
            "actual_avg_gcal": act_avg,
            "actual_max_gcal": act_max,
            "history_14d_avg_hours": h14_avg_h,
            "history_14d_avg_gcal": h14_avg_g,
        },
        "actual_receipts": actual_receipts,
        "forecast": forecast,
        "heatmap_daily": heatmap_daily,
    }


def main():
    dataset = build_dataset()
    OUT_JSON_PATH.write_text(json.dumps(dataset, ensure_ascii=False, indent=2), encoding="utf-8")
    s = dataset["summary"]
    print(f"[완료] {OUT_JSON_PATH} 생성 완료 (모드: {dataset['meta']['forecast_mode']})")
    print(f" - 완료 표본일 : {s['completed_history_days']}일 / 예측 유효일 : {s['valid_forecast_days']}일")
    print(f" - 당사 수열   : {s['actual_count']}일 ({s['actual_total_gcal']:,} Gcal)")


if __name__ == "__main__":
    main()
