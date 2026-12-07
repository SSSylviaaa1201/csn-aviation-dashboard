/* ==========================================================
   Pages 4–6 Renderers: Operations, Regional (2x2), Route Strategy & What-If
   ========================================================== */

// ==================== PAGE 4: OPERATIONS & EFFICIENCY ====================
window.renderOperationsPage = function () {
  const { state, ZONES, ZONE_ZH, AIRLINE_COLORS, fmtInt, fmtWan, fmtPct, fmtPrice, getChart } = window.CSNApp;
  const ops = state.data.operations;
  const fWk = state.filters.opsWeekend;
  const fPr = state.filters.opsPrime;
  const fSl = state.filters.opsSlot;

  const rows = ops.cube.filter((r) =>
    (fWk === 'All' || r[0] === fWk) &&
    (fPr === 'All' || r[1] === fPr) &&
    (fSl === 'All' || r[2] === fSl)
  );

  const totalFlights = rows.reduce((s, r) => s + r[5], 0);
  if (totalFlights === 0) {
    document.getElementById('opsInsightStrip').innerHTML =
      `<strong>筛选提示</strong>：黄金时段（Prime Time）定义为工作日 07–09h 与 17–20h，因此「周末 + 黄金时段」无匹配航班，请切换筛选查看。`;
    document.getElementById('opsKpiRow').innerHTML = '';
    return;
  }

  let mktF = 0, mktOtpS = 0, mktDelS = 0, csnF = 0, csnOtpS = 0, csnDelS = 0, csnPriceS = 0, csnPrimeF = 0;
  rows.forEach((r) => {
    mktF += r[5]; mktOtpS += r[8]; mktDelS += r[9];
    if (r[4] === '南方航空') {
      csnF += r[5]; csnOtpS += r[8]; csnDelS += r[9]; csnPriceS += r[7];
      if (r[1] === 'Prime Time') csnPrimeF += r[5];
    }
  });
  const mktOtp = mktOtpS / Math.max(mktF, 1);
  const csnOtp = csnOtpS / Math.max(csnF, 1);
  const otpGapPp = (csnOtp - mktOtp) * 100;
  const csnDelay = csnDelS / Math.max(csnF, 1);
  const mktDelay = mktDelS / Math.max(mktF, 1);
  const primeShare = csnPrimeF / Math.max(csnF, 1);

  document.getElementById('opsInsightStrip').innerHTML =
    `南航平均准点率 <strong>${fmtPct(csnOtp, 2)}</strong>（领先行业 <strong>${otpGapPp >= 0 ? '+' : ''}${otpGapPp.toFixed(2)} pp</strong>），平均延误 <strong>${csnDelay.toFixed(1)} 分钟</strong>；在广州、北京、上海等高拥堵枢纽依然维持稳健准点，构成商务客溢价的核心壁垒。`;

  document.getElementById('opsKpiRow').innerHTML = `
    <div class="kpi-card">
      <div class="kpi-top"><span class="kpi-label">南航平均准点率</span><span class="kpi-delta ${otpGapPp >= 0 ? 'pos' : 'neg'}">${otpGapPp >= 0 ? '+' : ''}${otpGapPp.toFixed(2)} pp</span></div>
      <div class="kpi-value">${fmtPct(csnOtp, 2)}</div>
      <div class="kpi-sub">行业均值 ${fmtPct(mktOtp, 2)}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-top"><span class="kpi-label">南航平均延误</span><span class="kpi-delta ${csnDelay <= mktDelay ? 'pos' : 'neg'}">${csnDelay <= mktDelay ? '优于行业' : '高于行业'}</span></div>
      <div class="kpi-value">${csnDelay.toFixed(1)} <span style="font-size:14px;font-weight:600;color:#64748B;">min</span></div>
      <div class="kpi-sub">市场均值 ${mktDelay.toFixed(1)} 分钟</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-top"><span class="kpi-label">黄金时段占比</span><span class="kpi-delta blue">工作日高峰</span></div>
      <div class="kpi-value">${fmtPct(primeShare, 1)}</div>
      <div class="kpi-sub">筛选范围内南航 ${fmtInt(csnF)} 班</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-top"><span class="kpi-label">当前时段南航均价</span><span class="kpi-delta">准点溢价支撑</span></div>
      <div class="kpi-value">${fmtPrice(csnPriceS / Math.max(csnF, 1))}</div>
      <div class="kpi-sub">对照下方 Top 15 航司 Sweet Spot</div>
    </div>
  `;

  // 1. Hub Congestion Geo Map
  const hubAgg = {};
  ops.hubCube.forEach((h) => {
    if ((fWk !== 'All' && h[1] !== fWk) || (fPr !== 'All' && h[2] !== fPr)) return;
    const city = h[0];
    if (!hubAgg[city]) hubAgg[city] = { totalF: 0, csnF: 0, mktOtpS: 0, csnOtpS: 0, delS: 0 };
    hubAgg[city].totalF += h[3]; hubAgg[city].csnF += h[4];
    hubAgg[city].mktOtpS += h[5]; hubAgg[city].csnOtpS += h[6]; hubAgg[city].delS += h[7];
  });
  const hubPts = Object.entries(hubAgg)
    .filter(([c, v]) => ops.hubCoords[c] && v.csnF > 0)
    .map(([city, v]) => {
      const coord = ops.hubCoords[city];
      return {
        name: city,
        value: [coord.lon, coord.lat, Number(((v.csnOtpS / v.csnF) * 100).toFixed(1)), v.totalF, v.csnF, Number(((v.mktOtpS / v.totalF) * 100).toFixed(1)), Number((v.delS / v.totalF).toFixed(1)), coord.province],
      };
    });
  const maxHubF = Math.max(...hubPts.map((p) => p.value[3]), 1);

  getChart('chartOpsHubMap').setOption({
    tooltip: {
      trigger: 'item', backgroundColor: '#0F172A', borderWidth: 0, textStyle: { color: '#F8FAFC', fontSize: 12 },
      formatter: (p) => {
        const v = p.data && p.data.value; if (!v) return '';
        return `<strong>${p.name}枢纽</strong> (${v[7]})<br/>
          枢纽总航班：<b>${fmtInt(v[3])}</b> 班（南航 ${fmtInt(v[4])} 班）<br/>
          南航准点率：<b>${v[2]}%</b> vs 枢纽均值 ${v[5]}% · 均延误 ${v[6]}m`;
      },
    },
    visualMap: {
      min: 72, max: 90, dimension: 2, orient: 'horizontal', left: 'center', bottom: 4,
      itemWidth: 11, itemHeight: 110, text: ['高准点 90%', '拥堵 72%'],
      textStyle: { color: '#64748B', fontSize: 11 },
      inRange: { color: ['#DC2626', '#F59E0B', '#10B981', '#005BAC'] },
    },
    geo: {
      map: 'china', roam: true, zoom: 1.2, center: [104.5, 35.5],
      itemStyle: { areaColor: '#EEF2F7', borderColor: '#CBD5E1', borderWidth: 0.9 },
      emphasis: { itemStyle: { areaColor: '#DBEAFE' }, label: { show: false } },
    },
    series: [{
      type: 'scatter', coordinateSystem: 'geo', data: hubPts,
      symbolSize: (val) => 8 + Math.sqrt(val[3] / maxHubF) * 26,
      itemStyle: { opacity: 0.88, borderColor: '#FFFFFF', borderWidth: 1.5 },
      label: {
        show: true, formatter: (p) => (p.data.value[3] > maxHubF * 0.36 ? p.name : ''),
        position: 'right', fontSize: 11, fontWeight: 700, color: '#0F172A',
        textBorderColor: '#FFFFFF', textBorderWidth: 2,
      },
    }],
  }, true);

  // 2. Radar / Dumbbell
  const zoneStats = ZONES.map((z) => {
    let zMktF = 0, zMktOtp = 0, zCsnF = 0, zCsnOtp = 0;
    rows.forEach((r) => {
      if (r[3] !== z) return;
      zMktF += r[5]; zMktOtp += r[8];
      if (r[4] === '南方航空') { zCsnF += r[5]; zCsnOtp += r[8]; }
    });
    const m = zMktF ? (zMktOtp / zMktF) * 100 : 0;
    const c = zCsnF ? (zCsnOtp / zCsnF) * 100 : 0;
    return { name: ZONE_ZH[z], market: Number(m.toFixed(2)), csn: Number(c.toFixed(2)), gap: Number((c - m).toFixed(2)) };
  });
  const allVals = zoneStats.flatMap((s) => [s.market, s.csn]).filter((v) => v > 0);
  const minBound = Math.max(50, Math.floor((Math.min(...allVals) - 4) / 2) * 2);
  const maxBound = Math.min(100, Math.ceil((Math.max(...allVals) + 3) / 2) * 2);
  const cRadar = getChart('chartOpsRadar');

  if (state.filters.opsRadarMode === 'radar') {
    cRadar.setOption({
      tooltip: { trigger: 'item', backgroundColor: '#0F172A', borderWidth: 0, textStyle: { color: '#F8FAFC', fontSize: 12 } },
      legend: { top: 0, right: 6, textStyle: { color: '#475569', fontSize: 12 } },
      radar: {
        radius: '64%', center: ['50%', '55%'],
        indicator: zoneStats.map((s) => ({ name: `${s.name}\n(${s.gap >= 0 ? '+' : ''}${s.gap}pp)`, min: minBound, max: maxBound })),
        axisName: { color: '#1E293B', fontSize: 12, fontWeight: 600, lineHeight: 16 },
        splitArea: { areaStyle: { color: ['#FFFFFF', '#F8FAFC'] } },
        splitLine: { lineStyle: { color: '#E2E8F0' } },
      },
      series: [{
        type: 'radar',
        data: [
          { value: zoneStats.map((s) => s.csn), name: '南方航空', symbolSize: 7, lineStyle: { color: '#005BAC', width: 2.5 }, itemStyle: { color: '#005BAC' }, areaStyle: { color: 'rgba(0,91,172,0.18)' } },
          { value: zoneStats.map((s) => s.market), name: '市场均值', symbolSize: 6, lineStyle: { color: '#94A3B8', width: 2, type: 'dashed' }, itemStyle: { color: '#64748B' }, areaStyle: { color: 'rgba(148,163,184,0.1)' } },
        ],
      }],
    }, true);
  } else {
    cRadar.setOption({
      tooltip: {
        trigger: 'axis', axisPointer: { type: 'shadow' }, backgroundColor: '#0F172A', borderWidth: 0, textStyle: { color: '#F8FAFC', fontSize: 12 },
        formatter: (p) => { const s = zoneStats[p[0].dataIndex]; return `<strong>${s.name}</strong><br/>南航 <b>${s.csn}%</b> vs 市场 <b>${s.market}%</b>（${s.gap >= 0 ? '+' : ''}${s.gap}pp）`; },
      },
      legend: { top: 0, right: 6, textStyle: { color: '#475569', fontSize: 12 } },
      grid: { left: 16, right: 28, top: 38, bottom: 16, containLabel: true },
      xAxis: { type: 'value', min: minBound, max: maxBound, axisLabel: { color: '#64748B', formatter: '{value}%' }, splitLine: { lineStyle: { color: '#F1F5F9' } } },
      yAxis: { type: 'category', data: zoneStats.map((s) => s.name), axisLabel: { color: '#1E293B', fontSize: 12.5, fontWeight: 600 }, axisLine: { lineStyle: { color: '#CBD5E1' } } },
      series: [
        {
          type: 'custom', silent: true,
          renderItem: (_, api) => {
            const y = api.coord([0, api.value(0)])[1];
            const x1 = api.coord([api.value(1), api.value(0)])[0];
            const x2 = api.coord([api.value(2), api.value(0)])[0];
            return { type: 'line', shape: { x1, y1: y, x2, y2: y }, style: { stroke: api.value(2) >= api.value(1) ? '#93C5FD' : '#FCA5A5', lineWidth: 5 } };
          },
          data: zoneStats.map((s, idx) => [idx, s.market, s.csn]),
        },
        { name: '市场均值', type: 'scatter', symbolSize: 11, itemStyle: { color: '#64748B', borderColor: '#FFF', borderWidth: 2 }, data: zoneStats.map((s) => s.market) },
        {
          name: '南方航空', type: 'scatter', symbolSize: 13, itemStyle: { color: '#005BAC', borderColor: '#FFF', borderWidth: 2 },
          label: { show: true, position: 'top', formatter: (p) => `${p.value}% (${zoneStats[p.dataIndex].gap >= 0 ? '+' : ''}${zoneStats[p.dataIndex].gap}pp)`, color: '#005BAC', fontWeight: 700, fontSize: 11 },
          data: zoneStats.map((s) => s.csn),
        },
      ],
    }, true);
  }

  // 3. Sweet Spot Scatter
  const alAgg = {};
  rows.forEach((r) => {
    if (r[4] === '其他航司') return;
    if (!alAgg[r[4]]) alAgg[r[4]] = { f: 0, pS: 0, oS: 0, dS: 0 };
    alAgg[r[4]].f += r[5]; alAgg[r[4]].pS += r[7]; alAgg[r[4]].oS += r[8]; alAgg[r[4]].dS += r[9];
  });
  const alPts = Object.entries(alAgg).filter(([, v]) => v.f > 0).map(([al, v]) => ({
    name: al, price: Number((v.pS / v.f).toFixed(1)), otp: Number(((v.oS / v.f) * 100).toFixed(2)), flights: v.f, delay: Number((v.dS / v.f).toFixed(1)),
  }));
  const maxAlF = Math.max(...alPts.map((a) => a.flights), 1);
  const avgAlPrice = alPts.reduce((s, a) => s + a.price, 0) / Math.max(alPts.length, 1);
  const avgAlOtp = alPts.reduce((s, a) => s + a.otp, 0) / Math.max(alPts.length, 1);

  getChart('chartOpsScatter').setOption({
    tooltip: {
      trigger: 'item', backgroundColor: '#0F172A', borderWidth: 0, textStyle: { color: '#F8FAFC', fontSize: 12 },
      formatter: (p) => p.data ? `<strong>${p.data.name}</strong><br/>均价 <b>¥${p.data.value[0]}</b> · 准点率 <b>${p.data.value[1]}%</b><br/>航班 ${fmtInt(p.data.value[2])} 班 · 延误 ${p.data.value[3]}m` : '',
    },
    grid: { left: 16, right: 20, top: 28, bottom: 26, containLabel: true },
    xAxis: { type: 'value', name: '平均票价 (¥)', nameLocation: 'middle', nameGap: 26, scale: true, axisLabel: { color: '#64748B', formatter: '¥{value}' }, splitLine: { lineStyle: { color: '#F1F5F9' } } },
    yAxis: { type: 'value', name: '平均准点率 (%)', nameGap: 12, scale: true, axisLabel: { color: '#64748B', formatter: '{value}%' }, splitLine: { lineStyle: { color: '#F1F5F9' } } },
    series: [{
      type: 'scatter', labelLayout: { hideOverlap: true },
      symbolSize: (v) => 12 + Math.sqrt(v[2] / maxAlF) * 28,
      data: alPts.sort((a, b) => (a.name === '南方航空' ? -1 : b.name === '南方航空' ? 1 : b.flights - a.flights)).map((a) => ({
        name: a.name, value: [a.price, a.otp, a.flights, a.delay],
        itemStyle: {
          color: a.name === '南方航空' ? '#005BAC' : (AIRLINE_COLORS[a.name] || '#64748B'),
          opacity: a.name === '南方航空' ? 1 : 0.72,
          borderColor: a.name === '南方航空' ? '#DC2626' : '#FFFFFF',
          borderWidth: a.name === '南方航空' ? 3 : 1.5,
        },
        label: {
          show: true, formatter: a.name, position: a.name === '南方航空' ? 'right' : 'top', distance: 5,
          fontSize: a.name === '南方航空' ? 12 : 10.5, fontWeight: a.name === '南方航空' ? 800 : 500,
          color: a.name === '南方航空' ? '#005BAC' : '#475569',
          backgroundColor: a.name === '南方航空' ? 'rgba(239,246,255,0.92)' : 'transparent',
          padding: a.name === '南方航空' ? [2, 5] : 0, borderRadius: 4,
        },
      })),
      markArea: {
        silent: true, itemStyle: { color: 'rgba(16, 185, 129, 0.08)', borderColor: 'rgba(16, 185, 129, 0.35)', borderType: 'dashed', borderWidth: 1 },
        label: { show: true, position: 'insideTopRight', color: '#047857', fontSize: 11, fontWeight: 700, padding: 6 },
        data: [[{ name: 'Sweet Spot · 高价值高准点', xAxis: avgAlPrice, yAxis: avgAlOtp }, { xAxis: 'max', yAxis: 'max' }]],
      },
      markLine: {
        silent: true, symbol: 'none', lineStyle: { color: '#94A3B8', type: 'dashed', width: 1.2 },
        data: [
          { xAxis: Math.round(avgAlPrice), label: { position: 'insideStartTop', formatter: `均价 ¥${Math.round(avgAlPrice)}`, color: '#475569', fontSize: 10.5 } },
          { yAxis: Number(avgAlOtp.toFixed(1)), label: { position: 'insideEndTop', formatter: `均值 ${avgAlOtp.toFixed(1)}%`, color: '#475569', fontSize: 10.5 } },
        ],
      },
    }],
  }, true);

  // 4. Sunburst
  const sunMap = {};
  rows.forEach((r) => {
    if (r[4] !== '南方航空') return;
    if (!sunMap[r[1]]) sunMap[r[1]] = {};
    if (!sunMap[r[1]][r[2]]) sunMap[r[1]][r[2]] = { pax: 0, f: 0, otpS: 0, delS: 0 };
    sunMap[r[1]][r[2]].pax += r[6]; sunMap[r[1]][r[2]].f += r[5]; sunMap[r[1]][r[2]].otpS += r[8]; sunMap[r[1]][r[2]].delS += r[9];
  });
  const slotPal = { 'Early Morning (0-6)': '#6366F1', 'Morning (6-12)': '#0284C7', 'Afternoon (12-18)': '#0D9488', 'Evening (18-24)': '#D97706' };
  const slotShort = { 'Early Morning (0-6)': '凌晨 0-6h', 'Morning (6-12)': '上午 6-12h', 'Afternoon (12-18)': '下午 12-18h', 'Evening (18-24)': '晚间 18-24h' };
  getChart('chartOpsSunburst').setOption({
    tooltip: {
      backgroundColor: '#0F172A', borderWidth: 0, textStyle: { color: '#F8FAFC', fontSize: 12 },
      formatter: (p) => {
        const d = p.data; if (!d) return '';
        return d.flights
          ? `<strong>${d.name}</strong><br/>可供座位：<b>${fmtWan(d.value)}</b> · 航班 ${fmtInt(d.flights)} 班<br/>准点率 <b>${fmtPct(d.otp, 1)}</b> · 延误 ${d.delay.toFixed(1)}m`
          : `<strong>${d.name.replace('\n', ' ')}</strong><br/>可供座位：<b>${fmtWan(p.value)}</b>`;
      },
    },
    series: [{
      type: 'sunburst', radius: ['22%', '88%'], sort: null, minAngle: 8,
      itemStyle: { borderRadius: 6, borderWidth: 2, borderColor: '#FFFFFF' },
      levels: [
        {},
        { r0: '22%', r: '52%', label: { rotate: 0, color: '#FFFFFF', fontSize: 11, fontWeight: 700, overflow: 'truncate', width: 58 } },
        { r0: '54%', r: '88%', label: { align: 'center', color: '#FFFFFF', fontSize: 10.5, fontWeight: 600, overflow: 'truncate', width: 64 } },
      ],
      data: Object.entries(sunMap).map(([pt, slots]) => ({
        name: pt === 'Prime Time' ? '黄金时段\nPrime' : '非黄金\nNon-Prime',
        itemStyle: { color: pt === 'Prime Time' ? '#005BAC' : '#64748B' },
        children: Object.entries(slots).map(([sl, v]) => ({
          name: slotShort[sl] || sl, value: v.pax, flights: v.f, otp: v.otpS / Math.max(v.f, 1), delay: v.delS / Math.max(v.f, 1),
          itemStyle: { color: slotPal[sl] || '#38BDF8', opacity: pt === 'Prime Time' ? 0.94 : 0.65 },
        })),
      })),
    }],
  }, true);
};

// ==================== PAGE 5: REGIONAL COMPETITION (Clean 2x2!) ====================
window.renderRegionalPage = function () {
  const { state, ZONES, ZONE_ZH, ZONE_COLORS, AIRLINE_COLORS, fmtInt, fmtPct, fmtYield, getChart } = window.CSNApp;
  const reg = state.data.regional;
  const zFocus = state.filters.regZone;
  const metric = state.filters.regMapMetric;
  const rMode = state.filters.regRoutesMode;

  const metricCfg = {
    csnFlightShare: { label: 'CSN 航班份额', scale: 100, min: 0, max: 45, colors: ['#EFF6FF', '#93C5FD', '#2563EB', '#005BAC', '#082F49'] },
    csnRoutes:      { label: 'CSN 航线数',   scale: 1,   min: 0, max: 180, colors: ['#EFF6FF', '#93C5FD', '#1D7AE0', '#005BAC', '#0B2545'] },
    csnOtp:         { label: 'CSN 准点率',   scale: 100, min: 74, max: 90, colors: ['#FEE2E2', '#FDE68A', '#6EE7B7', '#0D9488', '#005BAC'] },
    csnYield:       { label: 'CSN Yield',    scale: 1,   min: 0.45, max: 0.95, colors: ['#ECFDF5', '#A7F3D0', '#FCD34D', '#F97316', '#DC2626'] },
  }[metric];

  document.getElementById('regInsightStrip').innerHTML =
    `南航综合竞争力指数在四大经济区均位列第一梯队，在<strong>东北及广东/新疆枢纽省份优势显著</strong>；<strong>东部与西部主战场</strong>合计承载超 75% 航线，竞争最胶着，需重点防范竞对低价渗透。`;

  // 1. China Map
  getChart('chartRegMap').setOption({
    tooltip: {
      trigger: 'item', backgroundColor: '#0F172A', borderWidth: 0, textStyle: { color: '#F8FAFC', fontSize: 12 },
      formatter: (p) => {
        const r = p.data && p.data.raw;
        if (!r) return `<strong>${p.name}</strong><br/>暂无数据`;
        return `<strong>${r.name}</strong> (${ZONE_ZH[r.zone] || r.zone})<br/>
          南航航班份额：<b>${fmtPct(r.csnFlightShare, 1)}</b> (${fmtInt(r.csnFlights)} 班)<br/>
          覆盖航线：<b>${fmtInt(r.csnRoutes)}</b> 条 · Yield <b>${fmtYield(r.csnYield)}</b><br/>
          南航准点率：<b>${fmtPct(r.csnOtp, 1)}</b> vs 市场 ${fmtPct(r.marketOtp, 1)}`;
      },
    },
    visualMap: {
      min: metricCfg.min, max: metricCfg.max, left: 12, bottom: 10, text: ['高', '低'], calculable: true,
      itemWidth: 11, itemHeight: 96, textStyle: { color: '#64748B', fontSize: 11 }, inRange: { color: metricCfg.colors },
    },
    series: [{
      type: 'map', map: 'china', roam: true, zoom: 1.2, center: [104.5, 35.5],
      itemStyle: { borderColor: '#FFFFFF', borderWidth: 0.9, areaColor: '#F1F5F9' },
      emphasis: { label: { show: true, color: '#0F172A', fontSize: 11, fontWeight: 700 }, itemStyle: { areaColor: '#FDE047' } },
      select: { disabled: true },
      data: reg.provinces.map((p) => ({
        name: p.name, value: Number(((p[metric] || 0) * metricCfg.scale).toFixed(2)), raw: p,
        itemStyle: zFocus !== 'All' && p.zone !== zFocus ? { areaColor: '#F1F5F9', opacity: 0.4 } : undefined,
      })),
    }],
  }, true);

  // 2. Competitive Index Radar
  const top3 = reg.top3ByCI;
  getChart('chartRegRadar').setOption({
    tooltip: { trigger: 'item', backgroundColor: '#0F172A', borderWidth: 0, textStyle: { color: '#F8FAFC', fontSize: 12 } },
    legend: { top: 0, right: 6, textStyle: { color: '#475569', fontSize: 12 } },
    radar: {
      radius: '64%', center: ['50%', '55%'],
      indicator: ZONES.map((z) => ({ name: ZONE_ZH[z], max: 105 })),
      axisName: { color: '#1E293B', fontSize: 12.5, fontWeight: 600 },
      splitArea: { areaStyle: { color: ['#FFFFFF', '#F8FAFC'] } },
      splitLine: { lineStyle: { color: '#E2E8F0' } },
    },
    series: [{
      type: 'radar', symbolSize: 6,
      data: top3.map((al) => ({
        name: al,
        value: ZONES.map((z) => { const m = reg.zoneAirlineMetrics.find((r) => r.zone === z && r.airline === al); return m ? m.compIndexNorm : 0; }),
        lineStyle: { color: AIRLINE_COLORS[al] || '#64748B', width: al === '南方航空' ? 3 : 2 },
        itemStyle: { color: AIRLINE_COLORS[al] || '#64748B' },
        areaStyle: { color: al === '南方航空' ? 'rgba(0,91,172,0.18)' : 'rgba(100,116,139,0.08)' },
      })),
    }],
  }, true);

  // 3. Unified Routes Share % | Volume Card
  const cRegRt = getChart('chartRegRoutes');
  if (rMode === 'share') {
    const top5 = [...reg.top5ByRoutes].reverse();
    const totals = {};
    top5.forEach((al) => {
      totals[al] = ZONES.reduce((s, z) => { const m = reg.zoneAirlineMetrics.find((r) => r.zone === z && r.airline === al); return s + (m ? m.routes : 0); }, 0);
    });
    cRegRt.setOption({
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, backgroundColor: '#0F172A', borderWidth: 0, textStyle: { color: '#F8FAFC', fontSize: 12 }, valueFormatter: (v) => `${v}%` },
      legend: { top: 0, left: 0, textStyle: { color: '#475569', fontSize: 11.5 }, itemWidth: 11, itemHeight: 10 },
      grid: { left: 8, right: 16, top: 38, bottom: 10, containLabel: true },
      xAxis: { type: 'value', max: 100, axisLabel: { color: '#64748B', fontSize: 11, formatter: '{value}%' }, splitLine: { lineStyle: { color: '#F1F5F9' } } },
      yAxis: { type: 'category', data: top5, axisLabel: { color: '#1E293B', fontSize: 12, fontWeight: 600 }, axisLine: { lineStyle: { color: '#CBD5E1' } }, axisTick: { show: false } },
      series: ZONES.map((z) => ({
        name: ZONE_ZH[z].replace('地区', ''), type: 'bar', stack: 'pct', barWidth: 22,
        itemStyle: { color: ZONE_COLORS[z], opacity: zFocus === 'All' || zFocus === z ? 0.92 : 0.24 },
        label: { show: true, formatter: (p) => (p.value >= 12 ? `${Math.round(p.value)}%` : ''), color: '#FFFFFF', fontSize: 11, fontWeight: 700 },
        data: top5.map((al) => { const m = reg.zoneAirlineMetrics.find((r) => r.zone === z && r.airline === al); return totals[al] ? Number((((m ? m.routes : 0) / totals[al]) * 100).toFixed(1)) : 0; }),
      })),
    }, true);
  } else {
    const top3Rev = [...top3].reverse();
    cRegRt.setOption({
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, backgroundColor: '#0F172A', borderWidth: 0, textStyle: { color: '#F8FAFC', fontSize: 12 }, valueFormatter: (v) => `${v} 条` },
      legend: { top: 0, left: 0, textStyle: { color: '#475569', fontSize: 11.5 }, itemWidth: 11, itemHeight: 10 },
      grid: { left: 8, right: 20, top: 38, bottom: 10, containLabel: true },
      xAxis: { type: 'value', axisLabel: { color: '#64748B', fontSize: 11 }, splitLine: { lineStyle: { color: '#F1F5F9' } } },
      yAxis: { type: 'category', data: top3Rev, axisLabel: { color: '#1E293B', fontSize: 12, fontWeight: 600 }, axisLine: { lineStyle: { color: '#CBD5E1' } }, axisTick: { show: false } },
      series: ZONES.map((z) => ({
        name: ZONE_ZH[z].replace('地区', ''), type: 'bar', barMaxWidth: 15,
        itemStyle: { color: ZONE_COLORS[z], borderRadius: [0, 4, 4, 0], opacity: zFocus === 'All' || zFocus === z ? 0.92 : 0.24 },
        data: top3Rev.map((al) => { const m = reg.zoneAirlineMetrics.find((r) => r.zone === z && r.airline === al); return m ? m.routes : 0; }),
      })),
    }, true);
  }

  // 4. Regional OTP Benchmark
  const zonesShow = zFocus === 'All' ? ZONES : [zFocus];
  const natOtpAvg = Number((state.data.home.marketOtp * 100).toFixed(1));
  getChart('chartRegOtpCol').setOption({
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, backgroundColor: '#0F172A', borderWidth: 0, textStyle: { color: '#F8FAFC', fontSize: 12 }, valueFormatter: (v) => `${v}%` },
    legend: { top: 0, left: 0, textStyle: { color: '#475569', fontSize: 11.5 }, itemWidth: 11, itemHeight: 10 },
    grid: { left: 8, right: 14, top: 44, bottom: 10, containLabel: true },
    xAxis: { type: 'category', data: zonesShow.map((z) => ZONE_ZH[z].replace('地区', '')), axisLabel: { color: '#1E293B', fontSize: 12, fontWeight: 600 }, axisLine: { lineStyle: { color: '#CBD5E1' } } },
    yAxis: { type: 'value', min: 70, max: 96, axisLabel: { color: '#64748B', fontSize: 11, formatter: '{value}%' }, splitLine: { lineStyle: { color: '#F1F5F9' } } },
    series: reg.otpAirlines.map((al, idx) => ({
      name: al, type: 'bar', barMaxWidth: 20,
      itemStyle: { color: AIRLINE_COLORS[al] || '#64748B', borderRadius: [4, 4, 0, 0], opacity: al === '南方航空' ? 1 : 0.78 },
      data: zonesShow.map((z) => { const m = reg.zoneAirlineMetrics.find((r) => r.zone === z && r.airline === al); return m ? Number((m.avgOtp * 100).toFixed(1)) : 0; }),
      markLine: idx === 0 ? {
        silent: true, symbol: 'none', lineStyle: { color: '#DC2626', type: 'dashed', width: 1.4 },
        label: { position: 'insideEndTop', formatter: `全国均值 ${natOtpAvg}%`, color: '#DC2626', backgroundColor: 'rgba(255,255,255,0.9)', padding: [1, 5], borderRadius: 3, fontSize: 10.5, fontWeight: 700 },
        data: [{ yAxis: natOtpAvg }],
      } : undefined,
    })),
  }, true);
};

// ==================== PAGE 6: ROUTE STRATEGY & WHAT-IF SIMULATOR ====================
let _currentGeoFilteredRoutes = [];

window.updateWhatIfSimulator = function () {
  const { state } = window.CSNApp;
  const riskRate = state.filters.simRisk / 100;
  const potPp = state.filters.simPot / 100;
  const premRate = state.filters.simPrem / 100;

  let riskWan = 0, potWan = 0, premWan = 0;
  _currentGeoFilteredRoutes.forEach((r) => {
    if (r.category === 'At-Risk Core') riskWan += r.csnAnnualRevWan * riskRate;
    else if (r.category === 'Potential Routes') potWan += r.mktAnnualRevWan * potPp;
    else if (r.category === 'Premium Routes' || r.category === 'Core Routes') premWan += r.csnAnnualRevWan * premRate;
  });

  const totalYi = (riskWan + potWan + premWan) / 1e4;
  document.getElementById('simTotalYi').textContent = `+¥${totalYi.toFixed(2)} 亿`;
  document.getElementById('simBreakdown').innerHTML =
    `高危核心修复 +¥${(riskWan / 1e4).toFixed(2)} 亿 · 潜力线份额扩张 +¥${(potWan / 1e4).toFixed(2)} 亿 · 核心/溢价收益优化 +¥${(premWan / 1e4).toFixed(2)} 亿`;
};

window.renderRoutesPage = function () {
  const { state, CAT_META, fmtInt, fmtPct, fmtPrice, fmtYield, getChart, syncHubPills } = window.CSNApp;
  const allRoutes = state.data.routes.routes;
  const fCat = state.filters.rtCategory;
  const fProv = state.filters.rtProvince;
  const fCity = state.filters.rtCity;
  const fSearch = state.filters.rtSearch.toLowerCase();
  const fSort = state.filters.rtSort;

  const geoFiltered = allRoutes.filter((r) => {
    if (fProv !== 'All' && r.depProvince !== fProv) return false;
    if (fCity !== 'All' && r.depCity !== fCity && r.arrCity !== fCity) return false;
    if (fSearch && !r.route.toLowerCase().includes(fSearch) && !r.depProvince.toLowerCase().includes(fSearch)) return false;
    return true;
  });
  _currentGeoFilteredRoutes = geoFiltered;
  window.updateWhatIfSimulator();

  // 6 Category Summary Cards (At-Risk Core first!)
  const catOrder = ['At-Risk Core', 'Core Routes', 'Premium Routes', 'Potential Routes', 'Competitive Routes', 'Standard Routes'];
  const counts = {}, oppWan = {};
  catOrder.forEach((c) => { counts[c] = 0; oppWan[c] = 0; });
  geoFiltered.forEach((r) => {
    counts[r.category] = (counts[r.category] || 0) + 1;
    oppWan[r.category] = (oppWan[r.category] || 0) + (r.oppRevWan || 0);
  });

  const catCardsEl = document.getElementById('rtCatCards');
  catCardsEl.innerHTML = catOrder.map((c) => {
    const meta = CAT_META[c];
    const active = fCat === c ? 'active' : '';
    const oppStr = oppWan[c] >= 1e3 ? `+¥${(oppWan[c] / 1e4).toFixed(2)}亿` : `+¥${Math.round(oppWan[c])}万`;
    return `
      <div class="cat-card ${active} ${meta.alert ? 'alert-card' : ''}" data-cat="${c}" style="--cat-color:${meta.color};">
        <div class="cat-card-name"><span>${meta.zh}</span></div>
        <div class="cat-card-val">${fmtInt(counts[c])} <span style="font-size:11.5px;font-weight:500;color:#64748B;">条</span></div>
        <div class="cat-card-opp">潜力 ${oppStr}/年</div>
      </div>
    `;
  }).join('');

  catCardsEl.querySelectorAll('.cat-card').forEach((card) => {
    card.addEventListener('click', () => {
      const next = state.filters.rtCategory === card.dataset.cat ? 'All' : card.dataset.cat;
      state.filters.rtCategory = next;
      document.getElementById('rtCategoryFilter').value = next;
      window.renderRoutesPage();
    });
  });

  const filtered = geoFiltered.filter((r) => fCat === 'All' || r.category === fCat);

  // 1. 4-Quadrant Matrix Scatter
  const maxFlights = Math.max(...filtered.map((r) => r.totalFlights), 1);
  const scatterSeries = catOrder.map((cat) => {
    const meta = CAT_META[cat];
    const pts = filtered.filter((r) => r.category === cat);
    return {
      name: `${meta.zh} (${pts.length})`,
      type: 'scatter',
      itemStyle: { color: meta.color, opacity: cat === 'At-Risk Core' ? 0.9 : 0.74, borderColor: '#FFFFFF', borderWidth: 1 },
      emphasis: { scale: 1.4, itemStyle: { opacity: 1, borderColor: '#0F172A', borderWidth: 2 } },
      symbolSize: (d) => 7 + Math.sqrt(d[2] / maxFlights) * 24,
      data: pts.map((r) => [
        Number(r.priceIndex.toFixed(3)), Number((r.otpAdv * 100).toFixed(2)), r.totalFlights,
        r.route, r.csnFlights, r.marketShare, r.csnPrice, r.csnYield, r.oppRevWan, r.category,
      ]),
    };
  });

  if (scatterSeries.length) {
    scatterSeries[0].markLine = {
      silent: true, symbol: 'none', lineStyle: { color: '#64748B', type: 'dashed', width: 1.3 },
      data: [
        { xAxis: 1.0, label: { position: 'insideEndTop', formatter: 'Price Index = 1.00', color: '#475569', backgroundColor: 'rgba(255,255,255,0.9)', padding: [1, 4], borderRadius: 3, fontSize: 10.5, fontWeight: 600 } },
        { yAxis: 0, label: { position: 'insideEndTop', formatter: '准点优势 = 0pp', color: '#475569', backgroundColor: 'rgba(255,255,255,0.9)', padding: [1, 4], borderRadius: 3, fontSize: 10.5, fontWeight: 600 } },
      ],
    };
  }

  getChart('chartRtScatter').setOption({
    tooltip: {
      trigger: 'item', backgroundColor: '#0F172A', borderWidth: 0, textStyle: { color: '#F8FAFC', fontSize: 12 },
      formatter: (p) => {
        const d = p.data; if (!d) return '';
        const meta = CAT_META[d[9]];
        return `<strong>${d[3]}</strong> · <span style="color:#93C5FD;">${meta.zh}</span><br/>
          价格指数 <b>${d[0]}</b> · 均价 ${fmtPrice(d[6])} · Yield ${fmtYield(d[7])}<br/>
          准点优势 <b>${d[1] >= 0 ? '+' : ''}${d[1]} pp</b> · 南航份额 ${fmtPct(d[5], 1)}<br/>
          估算年化增收潜力：<b style="color:#6EE7B7;">+¥${Math.round(d[8])} 万</b>`;
      },
    },
    legend: { top: 0, left: 0, itemGap: 10, textStyle: { color: '#475569', fontSize: 11 } },
    grid: { left: 48, right: 20, top: 66, bottom: 38, containLabel: true },
    dataZoom: [{ type: 'inside' }],
    xAxis: {
      type: 'value', name: 'CSN 价格指数 (>1 为溢价)', nameLocation: 'middle', nameGap: 28,
      nameTextStyle: { color: '#475569', fontSize: 11.5, fontWeight: 600 },
      min: (v) => Math.max(0.5, Math.floor(v.min * 10) / 10),
      max: (v) => Math.min(2.0, Math.ceil(v.max * 10) / 10),
      axisLabel: { color: '#64748B' }, splitLine: { lineStyle: { color: '#F1F5F9' } },
    },
    yAxis: {
      type: 'value', name: 'CSN 准点率优势 (pp)', nameLocation: 'middle', nameGap: 42,
      nameTextStyle: { color: '#475569', fontSize: 11.5, fontWeight: 600 },
      axisLabel: { color: '#64748B', formatter: '{value}pp' }, splitLine: { lineStyle: { color: '#F1F5F9' } },
    },
    series: scatterSeries,
  }, true);

  // 2. Interactive Origin Map
  const provCount = {};
  filtered.forEach((r) => {
    if (!provCount[r.depProvince]) provCount[r.depProvince] = { routes: 0, opp: 0 };
    provCount[r.depProvince].routes += 1;
    provCount[r.depProvince].opp += r.oppRevWan;
  });
  const mapEntries = Object.entries(provCount).map(([name, v]) => ({ name, value: v.routes, opp: v.opp }));
  const maxProvRt = Math.max(...mapEntries.map((m) => m.value), 1);

  const cRtMap = getChart('chartRtMap');
  cRtMap.setOption({
    tooltip: {
      trigger: 'item', backgroundColor: '#0F172A', borderWidth: 0, textStyle: { color: '#F8FAFC', fontSize: 12 },
      formatter: (p) => p.data
        ? `<strong>${p.name}</strong>（点击筛选）<br/>匹配航线：<b>${fmtInt(p.data.value)}</b> 条<br/>年化增收潜力：<b>+¥${Math.round(p.data.opp)} 万</b>`
        : `<strong>${p.name}</strong><br/>当前筛选无航线`,
    },
    visualMap: {
      min: 0, max: maxProvRt, left: 10, bottom: 10, itemWidth: 10, itemHeight: 84, text: ['多', '少'],
      textStyle: { color: '#64748B', fontSize: 11 }, inRange: { color: ['#EFF6FF', '#93C5FD', '#2563EB', '#005BAC'] },
    },
    series: [{
      type: 'map', map: 'china', roam: true, zoom: 1.2, center: [104.5, 35.5],
      itemStyle: { borderColor: '#FFFFFF', borderWidth: 0.9, areaColor: '#F1F5F9' },
      emphasis: { label: { show: true, color: '#0F172A', fontSize: 11, fontWeight: 700 }, itemStyle: { areaColor: '#FDE047' } },
      select: { disabled: true },
      data: mapEntries,
    }],
  }, true);

  cRtMap.off('click');
  cRtMap.on('click', (params) => {
    if (!params.name) return;
    const nextProv = state.filters.rtProvince === params.name ? 'All' : params.name;
    state.filters.rtProvince = nextProv;
    document.getElementById('rtProvinceFilter').value = nextProv;
    if (nextProv !== 'All') { state.filters.rtCity = 'All'; syncHubPills('All'); }
    window.renderRoutesPage();
  });

  // 3. Decluttered 7-Column Action Table (ROI-Prioritized)
  const sorted = [...filtered].sort((a, b) => {
    if (fSort === 'totalFlights') return b.totalFlights - a.totalFlights;
    if (fSort === 'otpAdvAsc') return a.otpAdv - b.otpAdv;
    if (fSort === 'priceIndex') return b.priceIndex - a.priceIndex;
    if (fSort === 'csnYield') return b.csnYield - a.csnYield;
    return b.oppRevWan - a.oppRevWan;
  });

  const shown = sorted.slice(0, 40);
  document.getElementById('rtTableCount').textContent = `共 ${fmtInt(filtered.length)} 条（按优先度展示前 ${shown.length} 条）`;
  document.getElementById('rtTableBody').innerHTML = shown.map((r) => {
    const meta = CAT_META[r.category];
    const otpPp = (r.otpAdv * 100).toFixed(1);
    return `
      <tr>
        <td><strong>${r.route}</strong> <span style="color:#94A3B8;font-size:11.5px;">${r.distance}km</span></td>
        <td><span class="cat-pill" style="background:${meta.bg};color:${meta.color};">${meta.zh}</span></td>
        <td class="num">${fmtPct(r.marketShare, 1)} <span style="color:#94A3B8;font-size:11.5px;">(${fmtInt(r.csnFlights)}班)</span></td>
        <td class="num"><strong>${r.priceIndex.toFixed(2)}</strong> <span style="color:#64748B;font-size:11.5px;">· ¥${r.csnYield.toFixed(2)}/km</span></td>
        <td class="num ${r.otpAdv >= 0 ? 'val-pos' : 'val-neg'}">${r.otpAdv >= 0 ? '+' : ''}${otpPp} pp</td>
        <td class="num opp-val">+¥${Math.round(r.oppRevWan)} 万</td>
        <td style="color:#334155;">${meta.action}</td>
      </tr>
    `;
  }).join('') || `<tr><td colspan="7" style="text-align:center;color:#64748B;padding:24px;">无匹配航线，请放宽筛选条件。</td></tr>`;
};
