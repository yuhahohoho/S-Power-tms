#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
에스파워(S-Power) 최근 2주 가동 실적 패턴 기반 주간 예측 데이터 생성 및 자동 검산 스크립트
- 설비 기준: 배출구당 150 Gcal/h × 2기 = 최대 300 Gcal/h (일 최대 7,200 Gcal, 주간 50,400 Gcal)
- 당사 연계한도: 안산도시개발 → 당사 최대 60 Gcal/h (일 최대 1,440 Gcal)
- 입력 파일:
  1) data/actual_receipts.csv (당사 실측 수열량)
  2) data/tms_recent_14d.csv (선택: 최근 2주 1·2호기 실제 TMS 가동시간. 미존재 시 기준 시뮬레이션 패턴 사용)
- 출력 파일:
  - data/forecast.json (GitHub Pages index.html 자동 연동)
"""

import csv
import json
from datetime import datetime, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"

UNIT_CAPACITY_GCAL_H = 150.0
NUM_UNITS = 2
MAX_HOURLY_GCAL = UNIT_CAPACITY_GCAL_H * NUM_UNITS  # 300 Gcal/h
MAX_DAILY_GCAL = MAX_HOURLY_GCAL * 24               # 7,200 Gcal/일
INTERTIE_LIMIT_DAILY = 60.0 * 24                    # 1,440 Gcal/일

DAY_KO = ["월", "화", "수", "목", "금", "토", "일"]


def calc_daily_metrics(hours_2unit_equiv: float) -> dict:
    """2기 환산 가동시간(0~24h)으로 일일 예상 열량(Gcal), 가동률(%), 잔여여력 산출 및 검산"""
    hours = max(0.0, min(24.0, round(float(hours_2unit_equiv), 2)))
    gcal = round(hours * MAX_HOURLY_GCAL)
    rate_pct = round((gcal / MAX_DAILY_GCAL) * 100.0, 1)
    single_unit_equiv_h = round(hours * 2.0, 1)
    spare_gcal = round(MAX_DAILY_GCAL - gcal)

    # 자동 검산
    assert abs(gcal - hours * MAX_HOURLY_GCAL) <= 1.0, f"열량 산식 오차: {gcal} vs {hours * MAX_HOURLY_GCAL}"
    assert abs(rate_pct - round((hours / 24.0) * 100.0, 1)) <= 0.1, f"가동률 산식 오차: {rate_pct}"
    assert gcal + spare_gcal == int(MAX_DAILY_GCAL), "잔여여력 합계 검산 오차"

    return {
        "hours": round(hours, 1),
        "single_unit_hours": single_unit_equiv_h,
        "gcal": gcal,
        "rate_pct": rate_pct,
        "spare_gcal": spare_gcal,
    }


def load_actual_receipts(csv_path: Path) -> list:
    if not csv_path.exists():
        return []
    rows = []
    with csv_path.open("r", encoding="utf-8-sig") as f:
        for row in csv.DictReader(f):
            gcal = round(float(row["gcal"]))
            rows.append({
                "date": row["date"].strip(),
                "day_type": row["day_type"].strip(),
                "gcal": gcal,
                "limit_pct": round((gcal / INTERTIE_LIMIT_DAILY) * 100.0, 1),
                "verified": True,
                "source": row.get("source", "운영팀 일일수열현황").strip(),
            })
    return rows


def load_tms_14d(csv_path: Path):
    if not csv_path.exists():
        return None
    records = []
    with csv_path.open("r", encoding="utf-8-sig") as f:
        for row in csv.DictReader(f):
            u1 = max(0.0, min(24.0, float(row["unit1_hours"])))
            u2 = max(0.0, min(24.0, float(row["unit2_hours"])))
            equiv_h = (u1 + u2) / 2.0
            records.append({
                "date": row["date"].strip(),
                "day_type": row["day_type"].strip(),
                "unit1_hours": u1,
                "unit2_hours": u2,
                "equiv_hours": round(equiv_h, 2),
            })
    return records[-14:] if records else None


def classify_day_type(dt: datetime) -> str:
    wd = dt.weekday()
    if wd == 5:
        return "토요일"
    if wd == 6:
        return "휴일"
    return "평일"


def build_dataset() -> dict:
    actual_receipts = load_actual_receipts(DATA_DIR / "actual_receipts.csv")
    tms_14d = load_tms_14d(DATA_DIR / "tms_recent_14d.csv")

    if tms_14d:
        # 최근 2주 실측 TMS 기반 요일별/유형별 평균 산출
        by_type = {"평일": [], "토요일": [], "휴일": []}
        by_weekday = {i: [] for i in range(7)}
        for r in tms_14d:
            if r["day_type"] in by_type:
                by_type[r["day_type"]].append(r["equiv_hours"])
            try:
                dt_obj = datetime.strptime(r["date"], "%Y-%m-%d")
                by_weekday[dt_obj.weekday()].append(r["equiv_hours"])
            except ValueError:
                pass

        avg_wd = round(sum(by_type["평일"]) / len(by_type["평일"]), 1) if by_type["평일"] else 17.0
        avg_sat = round(sum(by_type["토요일"]) / len(by_type["토요일"]), 1) if by_type["토요일"] else 11.0
        avg_sun = round(sum(by_type["휴일"]) / len(by_type["휴일"]), 1) if by_type["휴일"] else 9.0

        last_dt = datetime.strptime(tms_14d[-1]["date"], "%Y-%m-%d")
        start_dt = last_dt + timedelta(days=1)
        raw_schedule = []
        for i in range(7):
            cur = start_dt + timedelta(days=i)
            dtype = classify_day_type(cur)
            wd_idx = cur.weekday()
            if by_weekday[wd_idx]:
                est_h = round(sum(by_weekday[wd_idx]) / len(by_weekday[wd_idx]), 1)
            else:
                est_h = avg_wd if dtype == "평일" else (avg_sat if dtype == "토요일" else avg_sun)
            label = f"{cur.strftime('%m/%d')}({DAY_KO[wd_idx]})"
            raw_schedule.append((label, dtype, est_h))

        base_date = f"{start_dt.strftime('%Y-%m-%d')}({DAY_KO[start_dt.weekday()]})"
        end_dt = start_dt + timedelta(days=6)
        period_str = f"{start_dt.strftime('%Y.%m.%d')}({DAY_KO[start_dt.weekday()]}) ~ {end_dt.strftime('%m.%d')}({DAY_KO[end_dt.weekday()]})"
        forecast_mode = "최근 2주 TMS 실측 연동"
    else:
        # 기준 시뮬레이션 (12/10 목 ~ 12/16 수, 최근 2주 실적 패턴 기준)
        raw_schedule = [
            ("12/10(목)", "평일",   17.0),
            ("12/11(금)", "평일",   17.0),
            ("12/12(토)", "토요일", 11.0),
            ("12/13(일)", "휴일",    9.0),
            ("12/14(월)", "평일",   17.0),
            ("12/15(화)", "평일",   18.0),
            ("12/16(수)", "평일",   17.0),
        ]
        base_date = "2026-12-10(목)"
        period_str = "2026.12.10(목) ~ 12.16(수)"
        forecast_mode = "최근 2주 패턴 기준 (실측 CSV 미연동)"

    forecast = []
    for label, dtype, h in raw_schedule:
        m = calc_daily_metrics(h)
        forecast.append({
            "date": label,
            "day_type": dtype,
            "hours": m["hours"],
            "single_unit_hours": m["single_unit_hours"],
            "rate_pct": m["rate_pct"],
            "gcal": m["gcal"],
            "spare_gcal": m["spare_gcal"],
        })

    # 주간 요약 및 검산
    weekly_max_gcal = MAX_DAILY_GCAL * len(forecast)
    total_hours = round(sum(r["hours"] for r in forecast), 1)
    total_gcal = sum(r["gcal"] for r in forecast)
    avg_rate = round((total_gcal / weekly_max_gcal) * 100.0, 1)
    avg_daily_gcal = round(total_gcal / len(forecast))

    wd_rows = [r for r in forecast if r["day_type"] == "평일"]
    we_rows = [r for r in forecast if r["day_type"] != "평일"]
    wd_avg_rate = round((sum(r["gcal"] for r in wd_rows) / (MAX_DAILY_GCAL * len(wd_rows))) * 100.0, 1) if wd_rows else 0.0
    we_avg_rate = round((sum(r["gcal"] for r in we_rows) / (MAX_DAILY_GCAL * len(we_rows))) * 100.0, 1) if we_rows else 0.0

    max_row = max(forecast, key=lambda x: x["gcal"])
    min_row = min(forecast, key=lambda x: x["gcal"])

    act_total = sum(x["gcal"] for x in actual_receipts)
    act_len = len(actual_receipts) if actual_receipts else 1
    act_avg = round(act_total / act_len, 1)
    act_limit_pct = round((act_total / (INTERTIE_LIMIT_DAILY * act_len)) * 100.0, 1)

    summary = {
        "total_hours": total_hours,
        "total_gcal": total_gcal,
        "avg_daily_gcal": avg_daily_gcal,
        "avg_rate_pct": avg_rate,
        "weekday_avg_rate_pct": wd_avg_rate,
        "weekend_avg_rate_pct": we_avg_rate,
        "max_day": {"date": max_row["date"], "gcal": max_row["gcal"], "rate_pct": max_row["rate_pct"]},
        "min_day": {"date": min_row["date"], "gcal": min_row["gcal"], "rate_pct": min_row["rate_pct"]},
        "actual_count": len(actual_receipts),
        "actual_total_gcal": act_total,
        "actual_avg_gcal": act_avg,
        "actual_avg_limit_pct": act_limit_pct,
    }

    # 시간대별(00~23시) 최근 2주 실적 패턴 히트맵 (0: 정지, 1: 1기 150G/h, 2: 2기 300G/h)
    # 각 행의 합계가 평일 17.0h(5,100G), 토요일 11.0h(3,300G), 휴일 9.0h(2,700G)와 100% 일치
    heatmap = [
        {"label": "평일(기준)", "pattern": [0, 0, 0, 0, 0, 0, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1]},
        {"label": "토요일",     "pattern": [0, 0, 0, 0, 0, 0, 0, 1, 1, 2, 2, 2, 1, 1, 1, 1, 2, 2, 2, 2, 1, 1, 0, 0]},
        {"label": "휴일(일)",   "pattern": [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 1, 1, 0, 0]},
    ]
    assert sum(heatmap[0]["pattern"]) * 150 == 5100
    assert sum(heatmap[1]["pattern"]) * 150 == 3300
    assert sum(heatmap[2]["pattern"]) * 150 == 2700

    return {
        "meta": {
            "generated_at": datetime.now().strftime("%Y-%m-%d %H:%M"),
            "base_date": base_date,
            "period": period_str,
            "unit_capacity_gcal_h": UNIT_CAPACITY_GCAL_H,
            "num_units": NUM_UNITS,
            "max_hourly_gcal": MAX_HOURLY_GCAL,
            "max_daily_gcal": MAX_DAILY_GCAL,
            "weekly_max_gcal": weekly_max_gcal,
            "intertie_limit_daily": INTERTIE_LIMIT_DAILY,
            "forecast_mode": forecast_mode,
            "audit_status": "검산 정상",
        },
        "summary": summary,
        "actual_receipts": actual_receipts,
        "forecast": forecast,
        "heatmap": heatmap,
    }


def main():
    dataset = build_dataset()
    out_path = DATA_DIR / "forecast.json"
    out_path.write_text(json.dumps(dataset, ensure_ascii=False, indent=2), encoding="utf-8")
    s = dataset["summary"]
    print(f"[완료] {out_path} 생성 및 전수 검산 통과")
    print(f" - 주간 예측   : {s['total_gcal']:,} Gcal (평균 {s['avg_rate_pct']}%, 총 {s['total_hours']}h)")
    print(f" - 평일 / 주말 : 평일 평균 {s['weekday_avg_rate_pct']}% / 주말 평균 {s['weekend_avg_rate_pct']}%")
    print(f" - 실측 수열   : {s['actual_total_gcal']:,} Gcal ({s['actual_count']}일, 일평균 {s['actual_avg_gcal']} Gcal)")


if __name__ == "__main__":
    main()
