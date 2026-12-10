/* 에스파워(S-Power) CleanSYS TMS API 자동 연동 대시보드 */
const FALLBACK_DATA = {
  "meta": {
    "generated_at": "2026-12-10 10:14 KST",
    "base_date": "2026-12-10(목)",
    "period": "2026.12.11(금) ~ 12.17(목)",
    "history_period": "2026.11.27(금) ~ 12.10(목)",
    "estimation_basis": "추정 근거: 최근 2주(11/27~12/10) 중 CleanSYS API로 수집 완료된 동일 요일 2기 환산 가동시간의 산술평균 적용 (현재 완료 표본 0일, 미수집 요일은 임의 추정 없이 공란 처리 · 일 예상열량 = 산술평균 가동시간 × 300 Gcal/h, 가동률 = 일 예상열량 ÷ 7,200 Gcal × 100)",
    "api_endpoint": "https://apis.data.go.kr/B552584/cleansys/rltmMesureResult",
    "api_status": "API 키 설정 대기 (GitHub Secrets에 TMS_API_KEY 등록 필요)",
    "last_fetch_at": null,
    "detected_stacks": [],
    "unit_capacity_gcal_h": 150.0,
    "num_units": 2,
    "max_hourly_gcal": 300.0,
    "max_daily_gcal": 7200.0,
    "forecast_mode": "CleanSYS API 수집 대기 (실측 데이터 없음)"
  },
  "summary": {
    "valid_forecast_days": 0,
    "completed_history_days": 0,
    "collected_history_days": 0,
    "total_hours": null,
    "total_gcal": null,
    "avg_daily_gcal": null,
    "avg_rate_pct": null,
    "weekday_avg_rate_pct": null,
    "weekend_avg_rate_pct": null,
    "max_day": null,
    "min_day": null,
    "actual_count": 0,
    "actual_total_gcal": 0,
    "actual_avg_gcal": 0.0,
    "actual_max_gcal": 0,
    "history_14d_avg_hours": null,
    "history_14d_avg_gcal": null
  },
  "actual_receipts": [],
  "forecast": [
    {
      "date": "12/11(금)",
      "day_type": "평일",
      "hours": null,
      "rate_pct": null,
      "gcal": null,
      "sample_count": 0
    },
    {
      "date": "12/12(토)",
      "day_type": "토요일",
      "hours": null,
      "rate_pct": null,
      "gcal": null,
      "sample_count": 0
    },
    {
      "date": "12/13(일)",
      "day_type": "휴일",
      "hours": null,
      "rate_pct": null,
      "gcal": null,
      "sample_count": 0
    },
    {
      "date": "12/14(월)",
      "day_type": "평일",
      "hours": null,
      "rate_pct": null,
      "gcal": null,
      "sample_count": 0
    },
    {
      "date": "12/15(화)",
      "day_type": "평일",
      "hours": null,
      "rate_pct": null,
      "gcal": null,
      "sample_count": 0
    },
    {
      "date": "12/16(수)",
      "day_type": "평일",
      "hours": null,
      "rate_pct": null,
      "gcal": null,
      "sample_count": 0
    },
    {
      "date": "12/17(목)",
      "day_type": "평일",
      "hours": null,
      "rate_pct": null,
      "gcal": null,
      "sample_count": 0
    }
  ],
  "heatmap_daily": [
    {
      "iso_date": "2026-11-27",
      "label": "11/27(금)",
      "weekday": 4,
      "day_type": "평일",
      "collected_hours": 0,
      "collected_slots": 0,
      "is_complete": false,
      "hours": null,
      "gcal": null,
      "rate_pct": null,
      "pattern": [
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null
      ]
    },
    {
      "iso_date": "2026-11-28",
      "label": "11/28(토)",
      "weekday": 5,
      "day_type": "토요일",
      "collected_hours": 0,
      "collected_slots": 0,
      "is_complete": false,
      "hours": null,
      "gcal": null,
      "rate_pct": null,
      "pattern": [
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null
      ]
    },
    {
      "iso_date": "2026-11-29",
      "label": "11/29(일)",
      "weekday": 6,
      "day_type": "휴일",
      "collected_hours": 0,
      "collected_slots": 0,
      "is_complete": false,
      "hours": null,
      "gcal": null,
      "rate_pct": null,
      "pattern": [
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null
      ]
    },
    {
      "iso_date": "2026-11-30",
      "label": "11/30(월)",
      "weekday": 0,
      "day_type": "평일",
      "collected_hours": 0,
      "collected_slots": 0,
      "is_complete": false,
      "hours": null,
      "gcal": null,
      "rate_pct": null,
      "pattern": [
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null
      ]
    },
    {
      "iso_date": "2026-12-01",
      "label": "12/01(화)",
      "weekday": 1,
      "day_type": "평일",
      "collected_hours": 0,
      "collected_slots": 0,
      "is_complete": false,
      "hours": null,
      "gcal": null,
      "rate_pct": null,
      "pattern": [
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null
      ]
    },
    {
      "iso_date": "2026-12-02",
      "label": "12/02(수)",
      "weekday": 2,
      "day_type": "평일",
      "collected_hours": 0,
      "collected_slots": 0,
      "is_complete": false,
      "hours": null,
      "gcal": null,
      "rate_pct": null,
      "pattern": [
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null
      ]
    },
    {
      "iso_date": "2026-12-03",
      "label": "12/03(목)",
      "weekday": 3,
      "day_type": "평일",
      "collected_hours": 0,
      "collected_slots": 0,
      "is_complete": false,
      "hours": null,
      "gcal": null,
      "rate_pct": null,
      "pattern": [
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null
      ]
    },
    {
      "iso_date": "2026-12-04",
      "label": "12/04(금)",
      "weekday": 4,
      "day_type": "평일",
      "collected_hours": 0,
      "collected_slots": 0,
      "is_complete": false,
      "hours": null,
      "gcal": null,
      "rate_pct": null,
      "pattern": [
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null
      ]
    },
    {
      "iso_date": "2026-12-05",
      "label": "12/05(토)",
      "weekday": 5,
      "day_type": "토요일",
      "collected_hours": 0,
      "collected_slots": 0,
      "is_complete": false,
      "hours": null,
      "gcal": null,
      "rate_pct": null,
      "pattern": [
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null
      ]
    },
    {
      "iso_date": "2026-12-06",
      "label": "12/06(일)",
      "weekday": 6,
      "day_type": "휴일",
      "collected_hours": 0,
      "collected_slots": 0,
      "is_complete": false,
      "hours": null,
      "gcal": null,
      "rate_pct": null,
      "pattern": [
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null
      ]
    },
    {
      "iso_date": "2026-12-07",
      "label": "12/07(월)",
      "weekday": 0,
      "day_type": "평일",
      "collected_hours": 0,
      "collected_slots": 0,
      "is_complete": false,
      "hours": null,
      "gcal": null,
      "rate_pct": null,
      "pattern": [
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null
      ]
    },
    {
      "iso_date": "2026-12-08",
      "label": "12/08(화)",
      "weekday": 1,
      "day_type": "평일",
      "collected_hours": 0,
      "collected_slots": 0,
      "is_complete": false,
      "hours": null,
      "gcal": null,
      "rate_pct": null,
      "pattern": [
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null
      ]
    },
    {
      "iso_date": "2026-12-09",
      "label": "12/09(수)",
      "weekday": 2,
      "day_type": "평일",
      "collected_hours": 0,
      "collected_slots": 0,
      "is_complete": false,
      "hours": null,
      "gcal": null,
      "rate_pct": null,
      "pattern": [
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null
      ]
    },
    {
      "iso_date": "2026-12-10",
      "label": "12/10(목)",
      "weekday": 3,
      "day_type": "평일",
      "collected_hours": 0,
      "collected_slots": 0,
      "is_complete": false,
      "hours": null,
      "gcal": null,
      "rate_pct": null,
      "pattern": [
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null
      ]
    }
  ]
};
const STORAGE_KEY_RECEIPTS = 'spower_actual_receipts_v3';

let state = JSON.parse(JSON.stringify(FALLBACK_DATA));
let chartMetric = 'gcal'; // 'gcal' | 'rate'

function normalizeShortDate(raw) {
  let s = String(raw || '').trim();
  if (s.includes('(')) s = s.split('(')[0].trim();
  const m = s.match(/^(\d{1,2})\/(\d{1,2})$/);
  if (m) return `${m[1].padStart(2, '0')}/${m[2].padStart(2, '0')}`;
  return s;
}

function getDayColor(dayType) {
  if (dayType === '휴일') return '#f59e0b';
  if (dayType === '토요일') return '#818cf8';
  return '#38bdf8';
}

function mergeLocalReceipts() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_RECEIPTS);
    if (!saved) return;
    const arr = JSON.parse(saved);
    if (!Array.isArray(arr)) return;
    const map = new Map();
    (state.actual_receipts || []).forEach(r => map.set(normalizeShortDate(r.date), r));
    arr.forEach(r => {
      const d = normalizeShortDate(r.date);
      if (d && typeof r.gcal === 'number') map.set(d, { date: d, gcal: Math.round(r.gcal), source: r.source || '직접 입력' });
    });
    state.actual_receipts = Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
  } catch (e) {}
}

function recomputeReceiptsSummary() {
  const list = state.actual_receipts || [];
  let sum = 0, maxV = 0;
  list.forEach(a => {
    a.date = normalizeShortDate(a.date);
    sum += a.gcal;
    if (a.gcal > maxV) maxV = a.gcal;
  });
  state.summary.actual_count = list.length;
  state.summary.actual_total_gcal = sum;
  state.summary.actual_avg_gcal = list.length ? Math.round((sum / list.length) * 10) / 10 : 0;
  state.summary.actual_max_gcal = maxV;
}

function renderKPIs() {
  const m = state.meta || {};
  const s = state.summary || {};
  const hasForecast = (s.valid_forecast_days || 0) > 0;
  const hasApi = Boolean(m.last_fetch_at) && String(m.api_status || '').startsWith('정상');

  document.getElementById('metaBaseDate').textContent = m.base_date || '-';
  document.getElementById('metaPeriod').textContent = m.period || '-';
  document.getElementById('pillMode').textContent = m.forecast_mode || 'CleanSYS API 연동';

  const pillApi = document.getElementById('pillApi');
  pillApi.textContent = m.last_fetch_at ? `API 최신 수집: ${m.last_fetch_at}` : (m.api_status || 'API 키 설정 대기');
  pillApi.className = 'pill ' + (hasApi ? 'pill-api-ok' : 'pill-api-wait');

  if (hasForecast) {
    document.getElementById('kpiTotalGcal').textContent = `${s.total_gcal.toLocaleString()} Gcal`;
    document.getElementById('kpiTotalSub').textContent = `유효 ${s.valid_forecast_days}일 합계 · 총 ${s.total_hours.toFixed(1)}h · 일평균 ${s.avg_daily_gcal.toLocaleString()} Gcal`;

    document.getElementById('kpiAvgRate').textContent = `${s.avg_rate_pct.toFixed(1)}%`;
    const wdTxt = s.weekday_avg_rate_pct !== null ? `${s.weekday_avg_rate_pct.toFixed(1)}%` : '미수집';
    const weTxt = s.weekend_avg_rate_pct !== null ? `${s.weekend_avg_rate_pct.toFixed(1)}%` : '미수집';
    document.getElementById('kpiAvgSub').textContent = `평일 평균 ${wdTxt} · 주말 평균 ${weTxt}`;

    document.getElementById('kpiRangeVal').textContent = `${s.max_day.gcal.toLocaleString()} / ${s.min_day.gcal.toLocaleString()} Gcal`;
    document.getElementById('kpiRangeSub').textContent = `최고 ${s.max_day.date} ${s.max_day.rate_pct}% · 최저 ${s.min_day.date} ${s.min_day.rate_pct}%`;
  } else {
    document.getElementById('kpiTotalGcal').textContent = 'API 수집 대기';
    document.getElementById('kpiTotalSub').textContent = `완료 표본 ${s.completed_history_days || 0}일 (실측 수집 후 자동 산출)`;

    document.getElementById('kpiAvgRate').textContent = '-';
    document.getElementById('kpiAvgSub').textContent = '최근 2주 실측 누적 후 동일 요일 산술평균 산출';

    document.getElementById('kpiRangeVal').textContent = '-';
    document.getElementById('kpiRangeSub').textContent = '미수집 상태 (임의 가상값 미사용)';
  }

  const nAct = s.actual_count || 0;
  if (nAct > 0) {
    const firstD = state.actual_receipts[0].date;
    const lastD = state.actual_receipts[nAct - 1].date;
    document.getElementById('kpiActTitle').textContent = `최근 당사 실측 수열 (${firstD}~${lastD}, ${nAct}일)`;
    document.getElementById('kpiActGcal').textContent = `${s.actual_total_gcal.toLocaleString()} Gcal`;
    document.getElementById('kpiActSub').textContent = `일평균 ${s.actual_avg_gcal.toLocaleString()} Gcal · 최고 ${s.actual_max_gcal.toLocaleString()} Gcal`;
  } else {
    document.getElementById('kpiActTitle').textContent = '최근 당사 실측 수열';
    document.getElementById('kpiActGcal').textContent = '미입력';
    document.getElementById('kpiActSub').textContent = '하단 입력창 또는 actual_receipts.csv로 등록';
  }

  document.getElementById('estimationBasisNote').textContent = '※ ' + (m.estimation_basis || '');
  document.getElementById('auditApiStatus').textContent = m.api_status || '대기 중';
  document.getElementById('auditApiStatus').className = hasApi ? 'tag-ok' : 'tag-warn';
  const stacks = (m.detected_stacks || []).length ? m.detected_stacks.join(', ') : '미감지 (최초 API 수집 시 자동 탐지)';
  document.getElementById('auditApiDetail').textContent =
    `대상: 공공데이터포털 CleanSYS 실시간 API (15074658) · 감지 배출구: ${stacks} · 최근 수집: ${m.last_fetch_at || '없음'}`;
}

function renderForecastChart() {
  const svg = document.getElementById('barChart');
  const isRate = chartMetric === 'rate';
  const maxV = isRate ? 100 : (state.meta.max_daily_gcal || 7200);
  const ticks = isRate ? [0, 25, 50, 75, 100] : [0, 1800, 3600, 5400, 7200];

  let html = '';
  ticks.forEach(v => {
    const y = 212 - (v / maxV) * 182;
    html += `<line x1="48" y1="${y}" x2="625" y2="${y}" stroke="#334155" stroke-dasharray="3,3"/>`;
    html += `<text x="42" y="${y + 4}" fill="#94a3b8" font-size="10.5" text-anchor="end">${isRate ? v + '%' : v.toLocaleString()}</text>`;
  });

  const hasAny = (state.summary.valid_forecast_days || 0) > 0;
  if (hasAny) {
    const avgVal = isRate ? state.summary.avg_rate_pct : state.summary.avg_daily_gcal;
    const avgY = 212 - (avgVal / maxV) * 182;
    html += `<line x1="48" y1="${avgY}" x2="625" y2="${avgY}" stroke="#34d399" stroke-width="1.4" stroke-dasharray="5,4"/>`;
    html += `<text x="622" y="${avgY - 5}" fill="#34d399" font-size="10" font-weight="700" text-anchor="end">평균 ${isRate ? avgVal.toFixed(1) + '%' : avgVal.toLocaleString() + ' Gcal'}</text>`;
  }

  const list = state.forecast || [];
  const step = 568 / Math.max(list.length, 1);
  const barW = Math.min(44, step * 0.56);

  list.forEach((r, i) => {
    const xCenter = 56 + i * step + step / 2;
    if (r.gcal === null || r.gcal === undefined) {
      html += `<rect x="${xCenter - barW / 2}" y="196" width="${barW}" height="16" fill="none" stroke="#334155" stroke-dasharray="3,2" rx="4"/>`;
      html += `<text x="${xCenter}" y="188" fill="#64748b" font-size="10" text-anchor="middle">미수집</text>`;
      html += `<text x="${xCenter}" y="229" fill="#94a3b8" font-size="11" font-weight="700" text-anchor="middle">${r.date}</text>`;
      html += `<text x="${xCenter}" y="244" fill="#64748b" font-size="9.5" text-anchor="middle">표본 0일</text>`;
      return;
    }
    const val = isRate ? r.rate_pct : r.gcal;
    const h = (val / maxV) * 182;
    const fill = getDayColor(r.day_type);

    html += `<rect x="${xCenter - barW / 2}" y="${212 - h}" width="${barW}" height="${Math.max(2, h)}" fill="${fill}" rx="5">
      <title>${r.date} (${r.day_type}): ${r.gcal.toLocaleString()} Gcal · 가동률 ${r.rate_pct.toFixed(1)}% · ${r.hours.toFixed(1)}h (표본 ${r.sample_count}일)</title>
    </rect>`;
    const topLabel = isRate ? `${r.rate_pct.toFixed(1)}%` : `${r.gcal.toLocaleString()}`;
    html += `<text x="${xCenter}" y="${205 - h}" fill="${fill}" font-size="11" font-weight="800" text-anchor="middle">${topLabel}</text>`;
    html += `<text x="${xCenter}" y="229" fill="#e2e8f0" font-size="11" font-weight="700" text-anchor="middle">${r.date}</text>`;
    html += `<text x="${xCenter}" y="244" fill="#94a3b8" font-size="10" text-anchor="middle">${r.hours.toFixed(1)}h (표본 ${r.sample_count}일)</text>`;
  });

  if (!hasAny) {
    html += `<rect x="135" y="72" width="405" height="62" rx="8" fill="#0b1220" stroke="#334155"/>`;
    html += `<text x="337" y="98" fill="#fbbf24" font-size="12.5" font-weight="700" text-anchor="middle">CleanSYS API 실측 누적 대기 중 (가상 데이터 미사용)</text>`;
    html += `<text x="337" y="118" fill="#94a3b8" font-size="11" text-anchor="middle">GitHub Secrets에 TMS_API_KEY 등록 시 30분마다 자동 수집·산출됩니다</text>`;
  }

  svg.innerHTML = html;
}

function renderActualChart() {
  const svg = document.getElementById('actualChart');
  const list = state.actual_receipts || [];
  if (!list.length) {
    svg.innerHTML = `
      <rect x="24" y="68" width="372" height="84" rx="8" fill="#0b1220" stroke="#334155" stroke-dasharray="4,3"/>
      <text x="210" y="102" fill="#cbd5e1" font-size="12.5" font-weight="700" text-anchor="middle">등록된 당사 실측 수열 데이터가 없습니다</text>
      <text x="210" y="124" fill="#94a3b8" font-size="11" text-anchor="middle">아래 입력창에 일자(예: 12/09)와 Gcal을 입력하거나 CSV에 추가하세요</text>
    `;
    return;
  }

  const highest = Math.max(500, ...list.map(x => x.gcal));
  const stepTick = highest > 2000 ? 1000 : (highest > 800 ? 500 : 200);
  const maxV = Math.ceil((highest * 1.18) / stepTick) * stepTick;

  let html = '';
  for (let v = 0; v <= maxV; v += stepTick) {
    const y = 190 - (v / maxV) * 162;
    html += `<line x1="44" y1="${y}" x2="405" y2="${y}" stroke="#334155" stroke-dasharray="2,3"/>`;
    html += `<text x="38" y="${y + 3}" fill="#94a3b8" font-size="9.5" text-anchor="end">${v.toLocaleString()}</text>`;
  }

  const step = 350 / Math.max(list.length, 1);
  const barW = Math.min(44, step * 0.55);
  list.forEach((a, i) => {
    const x = 52 + i * step + (step - barW) / 2;
    const h = (a.gcal / maxV) * 162;
    html += `<rect x="${x}" y="${190 - h}" width="${barW}" height="${Math.max(2, h)}" fill="#34d399" rx="4">
      <title>${a.date}: ${a.gcal.toLocaleString()} Gcal</title>
    </rect>`;
    html += `<text x="${x + barW / 2}" y="${184 - h}" fill="#34d399" font-size="10.5" font-weight="800" text-anchor="middle">${a.gcal.toLocaleString()}G</text>`;
    html += `<text x="${x + barW / 2}" y="208" fill="#cbd5e1" font-size="10.5" font-weight="600" text-anchor="middle">${a.date}</text>`;
  });
  svg.innerHTML = html;
}

function renderHeatmap() {
  const grid = document.getElementById('heatmapGrid');
  const rows = state.heatmap_daily || [];
  let html = '<div class="hm-cell hm-head">일자 / 시</div>';
  for (let h = 0; h < 24; h++) {
    html += `<div class="hm-cell hm-head">${String(h).padStart(2, '0')}</div>`;
  }
  html += '<div class="hm-cell hm-head">일 환산 / 열량</div>';

  rows.forEach(row => {
    const lblCls = row.day_type === '휴일' ? 'is-sun' : (row.day_type === '토요일' ? 'is-sat' : '');
    html += `<div class="hm-cell hm-label ${lblCls}">${row.label}</div>`;
    (row.pattern || []).forEach((lv, hIdx) => {
      const hh = String(hIdx).padStart(2, '0');
      if (lv === null || lv === undefined) {
        html += `<div class="hm-cell lv-null" title="${row.label} ${hh}시: 미수집">·</div>`;
      } else if (lv === 2) {
        html += `<div class="hm-cell lv-2" title="${row.label} ${hh}시: 2기 가동 (300 Gcal/h)">2기</div>`;
      } else if (lv === 1) {
        html += `<div class="hm-cell lv-1" title="${row.label} ${hh}시: 1기 가동 (150 Gcal/h)">1기</div>`;
      } else {
        html += `<div class="hm-cell lv-0" title="${row.label} ${hh}시: 정지 (0 Gcal/h)">-</div>`;
      }
    });

    if (row.hours === null || row.hours === undefined) {
      html += `<div class="hm-cell hm-sum is-empty">미수집</div>`;
    } else {
      const partialMark = row.is_complete ? '' : ' (수집중)';
      html += `<div class="hm-cell hm-sum">${row.hours.toFixed(1)}h · ${row.gcal.toLocaleString()}G${partialMark}</div>`;
    }
  });

  grid.innerHTML = html;
  const s = state.summary;
  const avgTxt = s.history_14d_avg_hours !== null
    ? `완료 ${s.completed_history_days}일 평균 ${s.history_14d_avg_hours.toFixed(1)}h (${s.history_14d_avg_gcal.toLocaleString()} Gcal)`
    : `수집된 일수 ${s.collected_history_days || 0}일 (완료 표본 0일)`;
  document.getElementById('heatmapSummaryText').textContent =
    `조회 기간: ${state.meta.history_period || ''} (최근 14일) · ${avgTxt}`;
}

function renderAll() {
  recomputeReceiptsSummary();
  renderKPIs();
  renderForecastChart();
  renderActualChart();
  renderHeatmap();
}

function setChartMetric(m) {
  chartMetric = m;
  document.getElementById('btnMetricGcal').classList.toggle('active', m === 'gcal');
  document.getElementById('btnMetricRate').classList.toggle('active', m === 'rate');
  renderForecastChart();
}

function addActualReceipt() {
  const d = normalizeShortDate(document.getElementById('newActDate').value);
  const g = parseFloat(document.getElementById('newActGcal').value);
  if (!d || isNaN(g) || g < 0) {
    alert('일자(예: 12/09)와 유효한 수열량(Gcal)을 입력해 주세요.');
    return;
  }
  const existing = state.actual_receipts.find(x => x.date === d);
  if (existing) {
    existing.gcal = Math.round(g);
    existing.source = '직접 수정';
  } else {
    state.actual_receipts.push({ date: d, gcal: Math.round(g), source: '직접 입력' });
  }
  state.actual_receipts.sort((a, b) => a.date.localeCompare(b.date));
  try { localStorage.setItem(STORAGE_KEY_RECEIPTS, JSON.stringify(state.actual_receipts)); } catch (e) {}
  document.getElementById('newActGcal').value = '';
  renderAll();
}

function clearLocalReceipts() {
  try { localStorage.removeItem(STORAGE_KEY_RECEIPTS); } catch (e) {}
  state.actual_receipts = [];
  renderAll();
}

function exportForecastCSV() {
  let csv = '\uFEFF일자,구분,표본일수,예상_2기환산시간(h),예상_가동률(%),일일_예상열량(Gcal)\n';
  (state.forecast || []).forEach(r => {
    const h = r.hours !== null ? r.hours.toFixed(1) : '';
    const rt = r.rate_pct !== null ? `${r.rate_pct.toFixed(1)}%` : '';
    const gc = r.gcal !== null ? r.gcal : '';
    csv += `${r.date},${r.day_type},${r.sample_count},${h},${rt},${gc}\n`;
  });
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = '에스파워_TMS_API_주간예측.csv';
  a.click();
}

function exportReceiptsCSV() {
  let csv = '\uFEFFdate,gcal,source\n';
  (state.actual_receipts || []).forEach(r => {
    csv += `${r.date},${r.gcal},${r.source || '직접 입력'}\n`;
  });
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'actual_receipts.csv';
  a.click();
}

window.addEventListener('DOMContentLoaded', () => {
  mergeLocalReceipts();
  renderAll();
  if (location.protocol.startsWith('http')) {
    fetch('./data/forecast.json', { cache: 'no-store' })
      .then(res => (res.ok ? res.json() : null))
      .then(json => {
        if (json && Array.isArray(json.forecast)) {
          state = json;
          mergeLocalReceipts();
          renderAll();
        }
      })
      .catch(() => {});
  }
});
