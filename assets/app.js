/* 에스파워(S-Power) 가동 실적 및 주간 예측 대시보드 (최근 2주 실적 패턴 기준) */
const FALLBACK_DATA = {
  "meta": {
    "generated_at": "2026-12-10 00:21",
    "base_date": "2026-12-10(목)",
    "period": "2026.12.10(목) ~ 12.16(수)",
    "unit_capacity_gcal_h": 150.0,
    "num_units": 2,
    "max_hourly_gcal": 300.0,
    "max_daily_gcal": 7200.0,
    "weekly_max_gcal": 50400.0,
    "intertie_limit_daily": 1440.0,
    "forecast_mode": "최근 2주 패턴 기준 (실측 CSV 미연동)",
    "audit_status": "검산 정상"
  },
  "summary": {
    "total_hours": 106.0,
    "total_gcal": 31800,
    "avg_daily_gcal": 4543,
    "avg_rate_pct": 63.1,
    "weekday_avg_rate_pct": 71.7,
    "weekend_avg_rate_pct": 41.7,
    "max_day": {
      "date": "12/15(화)",
      "gcal": 5400,
      "rate_pct": 75.0
    },
    "min_day": {
      "date": "12/13(일)",
      "gcal": 2700,
      "rate_pct": 37.5
    },
    "actual_count": 4,
    "actual_total_gcal": 3215,
    "actual_avg_gcal": 803.8,
    "actual_avg_limit_pct": 55.8
  },
  "actual_receipts": [
    {
      "date": "12/05(토)",
      "day_type": "토요일",
      "gcal": 297,
      "limit_pct": 20.6,
      "verified": true,
      "source": "운영팀 일일수열현황(12/05)"
    },
    {
      "date": "12/06(일)",
      "day_type": "휴일",
      "gcal": 720,
      "limit_pct": 50.0,
      "verified": true,
      "source": "운영팀 일일수열현황(12/06)"
    },
    {
      "date": "12/07(월)",
      "day_type": "평일",
      "gcal": 1241,
      "limit_pct": 86.2,
      "verified": true,
      "source": "운영팀 일일수열현황(12/07)"
    },
    {
      "date": "12/08(화)",
      "day_type": "평일",
      "gcal": 957,
      "limit_pct": 66.5,
      "verified": true,
      "source": "운영팀 일일수열현황(12/08)"
    }
  ],
  "forecast": [
    {
      "date": "12/10(목)",
      "day_type": "평일",
      "hours": 17.0,
      "single_unit_hours": 34.0,
      "rate_pct": 70.8,
      "gcal": 5100,
      "spare_gcal": 2100
    },
    {
      "date": "12/11(금)",
      "day_type": "평일",
      "hours": 17.0,
      "single_unit_hours": 34.0,
      "rate_pct": 70.8,
      "gcal": 5100,
      "spare_gcal": 2100
    },
    {
      "date": "12/12(토)",
      "day_type": "토요일",
      "hours": 11.0,
      "single_unit_hours": 22.0,
      "rate_pct": 45.8,
      "gcal": 3300,
      "spare_gcal": 3900
    },
    {
      "date": "12/13(일)",
      "day_type": "휴일",
      "hours": 9.0,
      "single_unit_hours": 18.0,
      "rate_pct": 37.5,
      "gcal": 2700,
      "spare_gcal": 4500
    },
    {
      "date": "12/14(월)",
      "day_type": "평일",
      "hours": 17.0,
      "single_unit_hours": 34.0,
      "rate_pct": 70.8,
      "gcal": 5100,
      "spare_gcal": 2100
    },
    {
      "date": "12/15(화)",
      "day_type": "평일",
      "hours": 18.0,
      "single_unit_hours": 36.0,
      "rate_pct": 75.0,
      "gcal": 5400,
      "spare_gcal": 1800
    },
    {
      "date": "12/16(수)",
      "day_type": "평일",
      "hours": 17.0,
      "single_unit_hours": 34.0,
      "rate_pct": 70.8,
      "gcal": 5100,
      "spare_gcal": 2100
    }
  ],
  "heatmap": [
    {
      "label": "평일(기준)",
      "pattern": [
        0,
        0,
        0,
        0,
        0,
        0,
        1,
        2,
        2,
        2,
        2,
        2,
        2,
        2,
        2,
        2,
        2,
        2,
        2,
        2,
        2,
        2,
        2,
        1
      ]
    },
    {
      "label": "토요일",
      "pattern": [
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        1,
        1,
        2,
        2,
        2,
        1,
        1,
        1,
        1,
        2,
        2,
        2,
        2,
        1,
        1,
        0,
        0
      ]
    },
    {
      "label": "휴일(일)",
      "pattern": [
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        1,
        1,
        1,
        1,
        1,
        1,
        1,
        1,
        2,
        2,
        2,
        2,
        1,
        1,
        0,
        0
      ]
    }
  ]
};

let state = JSON.parse(JSON.stringify(FALLBACK_DATA));
let chartMetric = 'gcal'; // 'gcal' | 'rate'
let tableFilter = 'all';  // 'all' | 'weekday' | 'weekend'

function clampHours(v) {
  const n = parseFloat(v);
  if (isNaN(n)) return 0;
  return Math.max(0, Math.min(24, Math.round(n * 10) / 10));
}

function getDayColor(dayType) {
  if (dayType === '휴일') return '#f59e0b';
  if (dayType === '토요일') return '#818cf8';
  return '#38bdf8';
}

function recomputeAll() {
  const maxHourly = state.meta.max_hourly_gcal || 300;
  const maxDaily = state.meta.max_daily_gcal || 7200;
  const intertieLimit = state.meta.intertie_limit_daily || 1440;

  let totH = 0, totG = 0;
  let wdG = 0, wdN = 0, weG = 0, weN = 0;

  state.forecast.forEach(r => {
    r.hours = clampHours(r.hours);
    r.single_unit_hours = Math.round(r.hours * 20) / 10;
    r.gcal = Math.round(r.hours * maxHourly);
    r.rate_pct = Math.round((r.gcal / maxDaily) * 1000) / 10;
    r.spare_gcal = Math.round(maxDaily - r.gcal);
    totH += r.hours;
    totG += r.gcal;
    if (r.day_type === '평일') {
      wdG += r.gcal; wdN += 1;
    } else {
      weG += r.gcal; weN += 1;
    }
  });

  const nDays = state.forecast.length || 1;
  const weeklyMax = maxDaily * nDays;
  const maxRow = state.forecast.reduce((a, b) => (b.gcal > a.gcal ? b : a), state.forecast[0]);
  const minRow = state.forecast.reduce((a, b) => (b.gcal < a.gcal ? b : a), state.forecast[0]);

  state.summary.total_hours = Math.round(totH * 10) / 10;
  state.summary.total_gcal = totG;
  state.summary.avg_daily_gcal = Math.round(totG / nDays);
  state.summary.avg_rate_pct = Math.round((totG / weeklyMax) * 1000) / 10;
  state.summary.weekday_avg_rate_pct = wdN ? Math.round((wdG / (maxDaily * wdN)) * 1000) / 10 : 0;
  state.summary.weekend_avg_rate_pct = weN ? Math.round((weG / (maxDaily * weN)) * 1000) / 10 : 0;
  state.summary.max_day = { date: maxRow.date, gcal: maxRow.gcal, rate_pct: maxRow.rate_pct };
  state.summary.min_day = { date: minRow.date, gcal: minRow.gcal, rate_pct: minRow.rate_pct };

  let actSum = 0;
  state.actual_receipts.forEach(a => {
    a.limit_pct = Math.round((a.gcal / intertieLimit) * 1000) / 10;
    actSum += a.gcal;
  });
  const actLen = state.actual_receipts.length || 1;
  state.summary.actual_count = state.actual_receipts.length;
  state.summary.actual_total_gcal = actSum;
  state.summary.actual_avg_gcal = Math.round((actSum / actLen) * 10) / 10;
  state.summary.actual_avg_limit_pct = Math.round((actSum / (intertieLimit * actLen)) * 1000) / 10;
}

function syncSlidersFromState() {
  const wds = state.forecast.filter(r => r.day_type === '평일');
  const sat = state.forecast.find(r => r.day_type === '토요일');
  const sun = state.forecast.find(r => r.day_type === '휴일');

  const wdAvg = wds.length ? Math.round((wds.reduce((s, r) => s + r.hours, 0) / wds.length) * 10) / 10 : 17.0;
  const satH = sat ? sat.hours : 11.0;
  const sunH = sun ? sun.hours : 9.0;

  document.getElementById('wdSlider').value = wdAvg;
  document.getElementById('satSlider').value = satH;
  document.getElementById('sunSlider').value = sunH;
  document.getElementById('wdVal').textContent = wdAvg.toFixed(1) + ' h';
  document.getElementById('satVal').textContent = satH.toFixed(1) + ' h';
  document.getElementById('sunVal').textContent = sunH.toFixed(1) + ' h';
  document.getElementById('simBadge').textContent = `평일 평균 ${wdAvg.toFixed(1)}h · 토요일 ${satH.toFixed(1)}h · 휴일 ${sunH.toFixed(1)}h`;
}

function renderKPIs() {
  const s = state.summary;
  const nAct = state.actual_receipts.length;

  document.getElementById('metaBaseDate').textContent = state.meta.base_date || '2026-12-10(목)';
  document.getElementById('metaPeriod').textContent = state.meta.period || '2026.12.10(목) ~ 12.16(수)';
  document.getElementById('pillMode').textContent = '예측 기준: ' + (state.meta.forecast_mode || '최근 2주 실적 패턴');
  document.getElementById('pillActual').textContent = `실측 수열(${nAct}일): ${s.actual_total_gcal.toLocaleString()} Gcal`;

  document.getElementById('kpiTotalGcal').textContent = s.total_gcal.toLocaleString() + ' Gcal';
  document.getElementById('kpiTotalSub').textContent = `총 ${s.total_hours.toFixed(1)}h (2기 환산) · 일평균 ${s.avg_daily_gcal.toLocaleString()} Gcal`;

  document.getElementById('kpiAvgRate').textContent = s.avg_rate_pct.toFixed(1) + '%';
  document.getElementById('kpiAvgSub').textContent = `평일 평균 ${s.weekday_avg_rate_pct.toFixed(1)}% · 주말 평균 ${s.weekend_avg_rate_pct.toFixed(1)}%`;

  document.getElementById('kpiRangeVal').textContent = `${s.max_day.gcal.toLocaleString()} / ${s.min_day.gcal.toLocaleString()} Gcal`;
  document.getElementById('kpiRangeSub').textContent = `최고 ${s.max_day.date} ${s.max_day.rate_pct}% · 최저 ${s.min_day.date} ${s.min_day.rate_pct}%`;

  const firstD = state.actual_receipts[0]?.date.slice(0, 5) || '';
  const lastD = state.actual_receipts[nAct - 1]?.date.slice(0, 5) || '';
  document.getElementById('kpiActTitle').textContent = `최근 당사 실측 수열 (${firstD}~${lastD}, ${nAct}일)`;
  document.getElementById('kpiActGcal').textContent = s.actual_total_gcal.toLocaleString() + ' Gcal';
  document.getElementById('kpiActSub').textContent = `일평균 ${s.actual_avg_gcal.toLocaleString()} Gcal · 한도대비 ${s.actual_avg_limit_pct.toFixed(1)}%`;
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

  // Weekly average line
  const avgVal = isRate ? state.summary.avg_rate_pct : state.summary.avg_daily_gcal;
  const avgY = 212 - (avgVal / maxV) * 182;
  html += `<line x1="48" y1="${avgY}" x2="625" y2="${avgY}" stroke="#34d399" stroke-width="1.4" stroke-dasharray="5,4"/>`;
  html += `<text x="622" y="${avgY - 5}" fill="#34d399" font-size="10" font-weight="700" text-anchor="end">주간 평균 ${isRate ? avgVal.toFixed(1) + '%' : avgVal.toLocaleString() + ' Gcal'}</text>`;

  const count = state.forecast.length;
  const step = 568 / Math.max(count, 1);
  const barW = Math.min(44, step * 0.56);

  state.forecast.forEach((r, i) => {
    const xCenter = 56 + i * step + step / 2;
    const val = isRate ? r.rate_pct : r.gcal;
    const h = (val / maxV) * 182;
    const fill = getDayColor(r.day_type);

    html += `<rect x="${xCenter - barW / 2}" y="${212 - h}" width="${barW}" height="${Math.max(2, h)}" fill="${fill}" rx="5">
      <title>${r.date} (${r.day_type}): ${r.gcal.toLocaleString()} Gcal · 가동률 ${r.rate_pct.toFixed(1)}% · ${r.hours.toFixed(1)}h</title>
    </rect>`;
    const topLabel = isRate ? `${r.rate_pct.toFixed(1)}%` : `${r.gcal.toLocaleString()}`;
    html += `<text x="${xCenter}" y="${205 - h}" fill="${fill}" font-size="11" font-weight="800" text-anchor="middle">${topLabel}</text>`;
    html += `<text x="${xCenter}" y="229" fill="#e2e8f0" font-size="11" font-weight="700" text-anchor="middle">${r.date}</text>`;
    html += `<text x="${xCenter}" y="244" fill="#94a3b8" font-size="10" text-anchor="middle">${r.hours.toFixed(1)}h</text>`;
  });

  svg.innerHTML = html;
}

function renderActualChart() {
  const svg = document.getElementById('actualChart');
  const list = state.actual_receipts;
  const limit = state.meta.intertie_limit_daily || 1440;
  const maxV = Math.max(1600, ...list.map(x => x.gcal + 150));

  let html = '';
  [0, 500, 1000, 1440].forEach(v => {
    const y = 190 - (v / maxV) * 162;
    const isLim = (v === 1440);
    html += `<line x1="42" y1="${y}" x2="405" y2="${y}" stroke="${isLim ? '#fbbf24' : '#334155'}" stroke-dasharray="${isLim ? '5,3' : '2,3'}"/>`;
    html += `<text x="36" y="${y + 3}" fill="${isLim ? '#fbbf24' : '#94a3b8'}" font-size="9.5" text-anchor="end">${v}</text>`;
  });
  html += `<text x="403" y="${185 - (limit / maxV) * 162}" fill="#fbbf24" font-size="9.5" font-weight="700" text-anchor="end">연계한도 1,440G</text>`;

  const step = 350 / Math.max(list.length, 1);
  const barW = Math.min(42, step * 0.55);
  list.forEach((a, i) => {
    const x = 52 + i * step + (step - barW) / 2;
    const h = (a.gcal / maxV) * 162;
    html += `<rect x="${x}" y="${190 - h}" width="${barW}" height="${Math.max(2, h)}" fill="#34d399" rx="4">
      <title>${a.date}: ${a.gcal.toLocaleString()} Gcal (연계한도 대비 ${a.limit_pct}%)</title>
    </rect>`;
    html += `<text x="${x + barW / 2}" y="${185 - h}" fill="#34d399" font-size="10.5" font-weight="800" text-anchor="middle">${a.gcal.toLocaleString()}G</text>`;
    html += `<text x="${x + barW / 2}" y="208" fill="#cbd5e1" font-size="10.5" text-anchor="middle">${a.date}</text>`;
  });
  svg.innerHTML = html;
}

function renderTable() {
  const tbody = document.getElementById('forecastTbody');
  const tfoot = document.getElementById('forecastTfoot');
  let bodyHtml = '';

  state.forecast.forEach((r, idx) => {
    const isWeekend = (r.day_type === '토요일' || r.day_type === '휴일');
    if (tableFilter === 'weekday' && isWeekend) return;
    if (tableFilter === 'weekend' && !isWeekend) return;

    const badgeCls = r.day_type === '휴일' ? 't-sun' : (r.day_type === '토요일' ? 't-sat' : 't-wd');
    const barColor = getDayColor(r.day_type);

    bodyHtml += `<tr>
      <td><strong>${r.date}</strong></td>
      <td><span class="badge-type ${badgeCls}">${r.day_type}</span></td>
      <td><input class="num-in" type="number" min="0" max="24" step="0.5" value="${r.hours.toFixed(1)}" onchange="updateRow(${idx}, this.value)"></td>
      <td style="color:#94a3b8;">${r.single_unit_hours.toFixed(1)} h</td>
      <td>
        <strong>${r.rate_pct.toFixed(1)}%</strong>
        <div class="bar-mini"><div style="width:${r.rate_pct}%; background:${barColor};"></div></div>
      </td>
      <td><strong style="color:${barColor};">${r.gcal.toLocaleString()} Gcal</strong></td>
      <td style="color:#94a3b8;">${r.spare_gcal.toLocaleString()} Gcal</td>
    </tr>`;
  });
  tbody.innerHTML = bodyHtml;

  const s = state.summary;
  const weeklyMax = (state.meta.max_daily_gcal || 7200) * state.forecast.length;
  const totalSpare = weeklyMax - s.total_gcal;
  tfoot.innerHTML = `<tr>
    <td>주간 합계 / 평균</td>
    <td>7일</td>
    <td>${s.total_hours.toFixed(1)} h</td>
    <td>${(s.total_hours * 2).toFixed(1)} h</td>
    <td>평균 ${s.avg_rate_pct.toFixed(1)}%</td>
    <td>${s.total_gcal.toLocaleString()} Gcal</td>
    <td>${totalSpare.toLocaleString()} Gcal</td>
  </tr>`;
}

function renderHeatmap() {
  const grid = document.getElementById('heatmapGrid');
  let html = '<div class="hm-cell hm-head">구분 / 시</div>';
  for (let h = 0; h < 24; h++) {
    html += `<div class="hm-cell hm-head">${String(h).padStart(2, '0')}</div>`;
  }
  html += '<div class="hm-cell hm-head">일 환산 / 열량</div>';

  state.heatmap.forEach(row => {
    html += `<div class="hm-cell hm-label">${row.label}</div>`;
    let sumUnits = 0;
    row.pattern.forEach(lv => {
      sumUnits += lv;
      const cls = lv === 2 ? 'lv-2' : (lv === 1 ? 'lv-1' : 'lv-0');
      const txt = lv === 2 ? '2기' : (lv === 1 ? '1기' : '-');
      html += `<div class="hm-cell ${cls}">${txt}</div>`;
    });
    const gcal = sumUnits * 150;
    const eqH = (sumUnits / 2).toFixed(1);
    html += `<div class="hm-cell hm-sum">${eqH}h · ${gcal.toLocaleString()}G</div>`;
  });
  grid.innerHTML = html;
}

function renderAll() {
  recomputeAll();
  syncSlidersFromState();
  renderKPIs();
  renderForecastChart();
  renderActualChart();
  renderTable();
  renderHeatmap();
}

function setChartMetric(m) {
  chartMetric = m;
  document.getElementById('btnMetricGcal').classList.toggle('active', m === 'gcal');
  document.getElementById('btnMetricRate').classList.toggle('active', m === 'rate');
  renderForecastChart();
}

function setTableFilter(f, btn) {
  tableFilter = f;
  btn.parentElement.querySelectorAll('button').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderTable();
}

function applySlider(dayType, val) {
  const h = clampHours(val);
  state.forecast.forEach(r => {
    if (r.day_type === dayType) r.hours = h;
  });
  state.meta.forecast_mode = '사용자 패턴 시뮬레이션 조정';
  renderAll();
}

function updateRow(idx, val) {
  state.forecast[idx].hours = clampHours(val);
  state.meta.forecast_mode = '사용자 직접 수정';
  renderAll();
}

function addActualReceipt() {
  const d = document.getElementById('newActDate').value.trim();
  const g = parseFloat(document.getElementById('newActGcal').value);
  if (!d || isNaN(g) || g < 0) {
    alert('일자와 유효한 수열량(Gcal)을 입력해 주세요.');
    return;
  }
  const existing = state.actual_receipts.find(x => x.date === d);
  if (existing) {
    existing.gcal = Math.round(g);
  } else {
    state.actual_receipts.push({ date: d, day_type: '실측', gcal: Math.round(g), verified: true, source: '사용자 직접 입력' });
  }
  document.getElementById('newActGcal').value = '';
  renderAll();
}

function resetDefaults() {
  state = JSON.parse(JSON.stringify(FALLBACK_DATA));
  renderAll();
}

function handleFileUpload(ev) {
  const file = ev.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    const text = e.target.result;
    try {
      if (file.name.toLowerCase().endsWith('.json')) {
        const parsed = JSON.parse(text);
        if (parsed.forecast && Array.isArray(parsed.forecast)) {
          state = parsed;
          renderAll();
          alert('JSON 데이터 연동 및 검산 완료');
          return;
        }
      }
      const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter(l => l.trim());
      if (lines.length < 2) throw new Error('데이터 행이 부족합니다.');
      const headers = lines[0].split(',').map(s => s.trim().toLowerCase());

      // 1) 14-day TMS raw format: date,day_type,unit1_hours,unit2_hours
      if (headers.includes('unit1_hours') && headers.includes('unit2_hours')) {
        const byType = { '평일': [], '토요일': [], '휴일': [] };
        for (let i = 1; i < lines.length; i++) {
          const cols = lines[i].split(',').map(s => s.trim());
          if (cols.length < 4) continue;
          const dtype = cols[1];
          const eq = (clampHours(cols[2]) + clampHours(cols[3])) / 2;
          if (byType[dtype]) byType[dtype].push(eq);
        }
        const avg = arr => arr.length ? Math.round((arr.reduce((a, b) => a + b, 0) / arr.length) * 10) / 10 : null;
        const wd = avg(byType['평일']);
        const sat = avg(byType['토요일']);
        const sun = avg(byType['휴일']);
        state.forecast.forEach(r => {
          if (r.day_type === '평일' && wd !== null) r.hours = wd;
          if (r.day_type === '토요일' && sat !== null) r.hours = sat;
          if (r.day_type === '휴일' && sun !== null) r.hours = sun;
        });
        state.meta.forecast_mode = `TMS 실측 CSV 연동 (${file.name})`;
        renderAll();
        alert(`TMS 실측 CSV 집계 반영 완료 (평일 ${wd ?? '-'}h / 토 ${sat ?? '-'}h / 휴일 ${sun ?? '-'}h)`);
        return;
      }

      // 2) Direct 7-day forecast CSV: date,day_type,hours
      const newForecast = [];
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(',').map(s => s.trim());
        if (cols.length < 3) continue;
        newForecast.push({
          date: cols[0],
          day_type: cols[1] || '평일',
          hours: clampHours(cols[2]),
        });
      }
      if (!newForecast.length) throw new Error('유효한 데이터 행을 찾지 못했습니다.');
      state.forecast = newForecast;
      state.meta.forecast_mode = `CSV 예측 연동 (${file.name})`;
      renderAll();
      alert(`CSV(${newForecast.length}일) 불러오기 및 재검산 완료`);
    } catch (err) {
      alert('파일 형식을 확인해 주세요: ' + err.message);
    }
  };
  reader.readAsText(file, 'utf-8');
  ev.target.value = '';
}

function exportCSV() {
  let csv = '\uFEFF일자,구분,2기환산_가동시간(h),1기환산_가동시간(h),가동률(%),예상_열생산량(Gcal),잔여여력(Gcal)\n';
  state.forecast.forEach(r => {
    csv += `${r.date},${r.day_type},${r.hours.toFixed(1)},${r.single_unit_hours.toFixed(1)},${r.rate_pct.toFixed(1)}%,${r.gcal},${r.spare_gcal}\n`;
  });
  const s = state.summary;
  const weeklyMax = (state.meta.max_daily_gcal || 7200) * state.forecast.length;
  csv += `주간합계/평균,7일,${s.total_hours.toFixed(1)},${(s.total_hours * 2).toFixed(1)},${s.avg_rate_pct.toFixed(1)}%,${s.total_gcal},${weeklyMax - s.total_gcal}\n`;

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = '에스파워_가동실적기반_주간예측_검산결과.csv';
  a.click();
}

window.addEventListener('DOMContentLoaded', () => {
  renderAll();
  if (location.protocol.startsWith('http')) {
    fetch('./data/forecast.json', { cache: 'no-store' })
      .then(res => (res.ok ? res.json() : null))
      .then(json => {
        if (json && Array.isArray(json.forecast)) {
          state = json;
          renderAll();
        }
      })
      .catch(() => {});
  }
});
