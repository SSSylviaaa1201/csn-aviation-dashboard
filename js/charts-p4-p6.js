/* ==========================================================
   Pages 4–6 Renderers: Operations, Regional, Route Optimization
   ========================================================== */

// ==================== PAGE 4: OPERATIONS & EFFICIENCY ====================
window.renderOperationsPage = function () {
  const { state, ZONES, ZONE_ZH, ZONE_COLORS, AIRLINE_COLORS, fmtInt, fmtWan, fmtPct, fmtPrice, getChart } = window.CSNApp;
  const ops = state.data.operations;
  const fWk = state.filters.opsWeekend;
  const fPr = state.filters.opsPrime;
  const fSl = state.filters.opsSlot;

  // Filter cube rows: [isWeekend, isPrimeTime, timeSlot, zone, airline, flights, pax, priceSum, otpSum, delaySum]
  const rows = ops.cube.filter((r) =>
    (fWk === 'All' || r[0] === fWk) &&
    (fPr === 'All' || r[1] === fPr) &&
    (fSl === 'All' || r[2] === fSl)
  );

  // Edge case: Weekend + Prime Time has 0 flights (Prime Time is Weekday 07-09 / 17-20)
  const totalFlights = rows.reduce((s, r) => s + r[5], 0);
  if (totalFlights === 0) {
    document.getElementById('opsInsightStrip').innerHTML = `
      <span class="insight-tag" style="background:#D97706;">筛选提示</span>
      <span>当前筛选组合（<strong>${fWk} + ${fPr} + ${fSl}</strong>）无匹配航班：按 DAX 定义，<strong>Prime Time（商务黄金时段）仅存在于工作日 07–09h 与 17–20h</strong>。请切换日期类型或黄金时段筛选查看完整数据。</span>
    `;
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

  document.getElementById('opsInsightStrip').innerHTML = `
    <span class="insight-tag">运营洞察</span>
    <span>在当前筛选维度下，南航平均准点率 <strong>${fmtPct(csnOtp, 2)}</strong>，领先行业均值 <strong>${otpGapPp >= 0 ? '+' : ''}${otpGapPp.toFixed(2)} 个百分点</strong>；平均延误 <strong>${csnDelay.toFixed(1)} 分钟</strong>（市场 ${mktDelay.toFixed(1)} 分钟）。即使在广州、北京、上海等高拥堵枢纽，南航仍守住高准点率，支撑“准点溢价”商务定位。</span>
  `;

  document.getElementById('opsKpiRow').innerHTML = `
    <div class="kpi-card">
      <div class="kpi-top">
        <span class="kpi-label">CSN On-Time Rate · 南航准点率</span>
        <span class="kpi-pill ${otpGapPp >= 0 ? 'pos' : 'neg'}">${otpGapPp >= 0 ? '+' : ''}${otpGapPp.toFixed(2)} pp</span>
      </div>
      <div class="kpi-value">${fmtPct(csnOtp, 2)}</div>
      <div class="kpi-sub">市场同口径准点率 ${fmtPct(mktOtp, 2)}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-top">
        <span class="kpi-label">CSN Avg Delay · 南航平均延误</span>
        <span class="kpi-pill ${csnDelay <= mktDelay ? 'pos' : 'amber'}">${csnDelay <= mktDelay ? '优于行业' : '高于行业'}</span>
      </div>
      <div class="kpi-value">${csnDelay.toFixed(1)} <span style="font-size:15px;font-weight:600;color:#64748B;">min</span></div>
      <div class="kpi-sub">行业平均延误 ${mktDelay.toFixed(1)} 分钟</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-top">
        <span class="kpi-label">Prime Time Share · 黄金时段占比</span>
        <span class="kpi-pill blue">工作日 7-9 / 17-20h</span>
      </div>
      <div class="kpi-value">${fmtPct(primeShare, 1)}</div>
      <div class="kpi-sub">南航当前筛选总班次 ${fmtInt(csnF)} 班</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-top">
        <span class="kpi-label">CSN Avg Ticket Price · 均价</span>
        <span class="kpi-pill blue">高准点支撑溢价</span>
      </div>
      <div class="kpi-value">${fmtPrice(csnPriceS / Math.max(csnF, 1))}</div>
      <div class="kpi-sub">结合右侧气泡图观察航司“均价 × 准点率”定位</div>
    </div>
  `;

  // Chart 1: UPGRADED Hub Congestion vs CSN OTP Geo Bubble Map
  const hubAgg = {};
  ops.hubCube.forEach((h) => {
    if ((fWk !== 'All' && h[1] !== fWk) || (fPr !== 'All' && h[2] !== fPr)) return;
    const city = h[0];
    if (!hubAgg[city]) {
      hubAgg[city] = { totalF: 0, csnF: 0, mktOtpS: 0, csnOtpS: 0, delS: 0, sev: 0 };
    }
    hubAgg[city].totalF += h[3];
    hubAgg[city].csnF += h[4];
    hubAgg[city].mktOtpS += h[5];
    hubAgg[city].csnOtpS += h[6];
    hubAgg[city].delS += h[7];
    hubAgg[city].sev += h[9];
  });

  const hubPts = Object.entries(hubAgg)
    .filter(([c, v]) => ops.hubCoords[c] && v.csnF > 0)
    .map(([city, v]) => {
      const coord = ops.hubCoords[city];
      const csnOtpCity = (v.csnOtpS / v.csnF) * 100;
      const mktOtpCity = (v.mktOtpS / v.totalF) * 100;
      const avgDel = v.delS / v.totalF;
      return {
        name: city,
        value: [coord.lon, coord.lat, Number(csnOtpCity.toFixed(1)), v.totalF, v.csnF, Number(mktOtpCity.toFixed(1)), Number(avgDel.toFixed(1)), coord.province],
      };
    });
  const maxHubF = Math.max(...hubPts.map((p) => p.value[3]), 1);

  const cHubMap = getChart('chartOpsHubMap');
  cHubMap.setOption({
    tooltip: {
      trigger: 'item',
      backgroundColor: '#0F172A',
      borderWidth: 0,
      textStyle: { color: '#F8FAFC', fontSize: 12 },
      formatter: (p) => {
        if (!p.data || !p.data.value) return '';
        const v = p.data.value;
        return `<strong>${p.name}枢纽</strong> (${v[7]})<br/>
          枢纽总航班：<b>${fmtInt(v[3])}</b> 班（南航 ${fmtInt(v[4])} 班）<br/>
          南航准点率：<b>${v[2]}%</b> vs 枢纽均值 ${v[5]}%<br/>
          平均延误时长：<b>${v[6]} 分钟</b>`;
      },
    },
    visualMap: {
      min: 72,
      max: 90,
      dimension: 2,
      orient: 'horizontal',
      left: 'center',
      bottom: 4,
      itemWidth: 12,
      itemHeight: 110,
      text: ['高准点 (90%)', '拥堵/低准点 (72%)'],
      textStyle: { color: '#475569', fontSize: 11 },
      inRange: { color: ['#DC2626', '#F59E0B', '#10B981', '#005BAC'] },
    },
    geo: {
      map: 'china',
      roam: true,
      zoom: 1.2,
      center: [104.5, 35.5],
      itemStyle: { areaColor: '#EEF2F7', borderColor: '#CBD5E1', borderWidth: 0.9 },
      emphasis: { itemStyle: { areaColor: '#DBEAFE' }, label: { show: false } },
    },
    series: [{
      name: '枢纽拥堵度',
      type: 'scatter',
      coordinateSystem: 'geo',
      data: hubPts,
      symbolSize: (val) => 8 + Math.sqrt(val[3] / maxHubF) * 28,
      itemStyle: { opacity: 0.88, borderColor: '#FFFFFF', borderWidth: 1.5 },
      label: {
        show: true,
        formatter: (p) => (p.data.value[3] > maxHubF * 0.34 ? p.name : ''),
        position: 'right',
        fontSize: 11,
        fontWeight: 700,
        color: '#0F172A',
        textBorderColor: '#FFFFFF',
        textBorderWidth: 2,
      },
    }],
  }, true);

  // Chart 2: Regional Departure Efficiency (Radar vs Dumbbell Toggle!)
  const zoneStats = ZONES.map((z) => {
    let zMktF = 0, zMktOtp = 0, zCsnF = 0, zCsnOtp = 0;
    rows.forEach((r) => {
      if (r[3] !== z) return;
      zMktF += r[5]; zMktOtp += r[8];
      if (r[4] === '南方航空') { zCsnF += r[5]; zCsnOtp += r[8]; }
    });
    const m = zMktF ? (zMktOtp / zMktF) * 100 : 0;
    const c = zCsnF ? (zCsnOtp / zCsnF) * 100 : 0;
    return { zone: z, name: ZONE_ZH[z], market: Number(m.toFixed(2)), csn: Number(c.toFixed(2)), gap: Number((c - m).toFixed(2)) };
  });

  const cRadar = getChart('chartOpsRadar');
  const allVals = zoneStats.flatMap((s) => [s.market, s.csn]).filter((v) => v > 0);
  const minBound = Math.max(50, Math.floor((Math.min(...allVals) - 4) / 2) * 2);
  const maxBound = Math.min(100, Math.ceil((Math.max(...allVals) + 3) / 2) * 2);

  if (state.filters.opsRadarMode === 'radar') {
    cRadar.setOption({
      tooltip: {
        trigger: 'item',
        backgroundColor: '#0F172A',
        borderWidth: 0,
        textStyle: { color: '#F8FAFC', fontSize: 12 },
      },
      legend: { top: 0, right: 8, textStyle: { color: '#475569', fontSize: 12 } },
      radar: {
        radius: '64%',
        center: ['50%', '55%'],
        indicator: zoneStats.map((s) => ({
          name: `${s.name}\n(${s.gap >= 0 ? '+' : ''}${s.gap}pp)`,
          min: minBound,
          max: maxBound,
        })),
        axisName: { color: '#1E293B', fontSize: 12, fontWeight: 600, lineHeight: 16 },
        splitArea: { areaStyle: { color: ['#FFFFFF', '#F8FAFC'] } },
        splitLine: { lineStyle: { color: '#E2E8F0' } },
      },
      series: [{
        type: 'radar',
        data: [
          {
            value: zoneStats.map((s) => s.csn),
            name: '南方航空 CSN',
            symbol: 'circle', symbolSize: 7,
            lineStyle: { color: '#005BAC', width: 2.5 },
            itemStyle: { color: '#005BAC' },
            areaStyle: { color: 'rgba(0,91,172,0.2)' },
          },
          {
            value: zoneStats.map((s) => s.market),
            name: '市场均值 Market',
            symbol: 'diamond', symbolSize: 6,
            lineStyle: { color: '#94A3B8', width: 2, type: 'dashed' },
            itemStyle: { color: '#64748B' },
            areaStyle: { color: 'rgba(148,163,184,0.12)' },
          },
        ],
      }],
    }, true);
  } else {
    // Dumbbell comparison chart (cleaner precision reading!)
    cRadar.setOption({
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        backgroundColor: '#0F172A',
        borderWidth: 0,
        textStyle: { color: '#F8FAFC', fontSize: 12 },
        formatter: (params) => {
          const s = zoneStats[params[0].dataIndex];
          return `<strong>${s.name}</strong><br/>
            南方航空：<b>${s.csn}%</b><br/>
            市场均值：<b>${s.market}%</b><br/>
            准点优势：<b>${s.gap >= 0 ? '+' : ''}${s.gap} pp</b>`;
        },
      },
      legend: { top: 0, right: 8, textStyle: { color: '#475569', fontSize: 12 } },
      grid: { left: 16, right: 32, top: 38, bottom: 18, containLabel: true },
      xAxis: {
        type: 'value',
        min: minBound,
        max: maxBound,
        axisLabel: { color: '#64748B', formatter: '{value}%' },
        splitLine: { lineStyle: { color: '#F1F5F9' } },
      },
      yAxis: {
        type: 'category',
        data: zoneStats.map((s) => s.name),
        axisLabel: { color: '#1E293B', fontSize: 12.5, fontWeight: 600 },
        axisLine: { lineStyle: { color: '#CBD5E1' } },
      },
      series: [
        {
          type: 'custom',
          silent: true,
          renderItem: (params, api) => {
            const y = api.coord([0, api.value(0)])[1];
            const x1 = api.coord([api.value(1), api.value(0)])[0];
            const x2 = api.coord([api.value(2), api.value(0)])[0];
            return {
              type: 'line',
              shape: { x1, y1: y, x2, y2: y },
              style: { stroke: api.value(2) >= api.value(1) ? '#93C5FD' : '#FCA5A5', lineWidth: 5 },
            };
          },
          data: zoneStats.map((s, idx) => [idx, s.market, s.csn]),
        },
        {
          name: '市场均值 Market',
          type: 'scatter',
          symbolSize: 12,
          itemStyle: { color: '#64748B', borderColor: '#FFFFFF', borderWidth: 2 },
          data: zoneStats.map((s) => s.market),
        },
        {
          name: '南方航空 CSN',
          type: 'scatter',
          symbolSize: 14,
          itemStyle: { color: '#005BAC', borderColor: '#FFFFFF', borderWidth: 2 },
          label: {
            show: true,
            position: 'top',
            formatter: (p) => {
              const g = zoneStats[p.dataIndex].gap;
              return `${p.value}% (${g >= 0 ? '+' : ''}${g}pp)`;
            },
            color: '#005BAC',
            fontWeight: 700,
            fontSize: 11,
          },
          data: zoneStats.map((s) => s.csn),
        },
      ],
    }, true);
  }

  // Chart 3: Prime Time Premium Scatter (Top 15 Airlines: Avg Price vs Avg OTP)
  const alAgg = {};
  rows.forEach((r) => {
    const al = r[4];
    if (al === '其他航司') return;
    if (!alAgg[al]) alAgg[al] = { f: 0, pS: 0, oS: 0, dS: 0 };
    alAgg[al].f += r[5]; alAgg[al].pS += r[7]; alAgg[al].oS += r[8]; alAgg[al].dS += r[9];
  });
  const alPts = Object.entries(alAgg)
    .filter(([, v]) => v.f > 0)
    .map(([al, v]) => ({
      name: al,
      price: Number((v.pS / v.f).toFixed(1)),
      otp: Number(((v.oS / v.f) * 100).toFixed(2)),
      flights: v.f,
      delay: Number((v.dS / v.f).toFixed(1)),
    }));
  const maxAlF = Math.max(...alPts.map((a) => a.flights), 1);
  const avgAlPrice = alPts.reduce((s, a) => s + a.price, 0) / Math.max(alPts.length, 1);
  const avgAlOtp = alPts.reduce((s, a) => s + a.otp, 0) / Math.max(alPts.length, 1);

  const cOpsSc = getChart('chartOpsScatter');
  cOpsSc.setOption({
    tooltip: {
      trigger: 'item',
      backgroundColor: '#0F172A',
      borderWidth: 0,
      textStyle: { color: '#F8FAFC', fontSize: 12 },
      formatter: (p) => {
        const d = p.data;
        if (!d) return '';
        return `<strong>${d.name}</strong><br/>
          平均票价：<b>¥${d.value[0]}</b><br/>
          平均准点率：<b>${d.value[1]}%</b><br/>
          航班量：<b>${fmtInt(d.value[2])}</b> 班 · 平均延误 ${d.value[3]} 分钟`;
      },
    },
    grid: { left: 16, right: 24, top: 30, bottom: 26, containLabel: true },
    xAxis: {
      type: 'value',
      name: '平均票价 (¥)',
      nameLocation: 'middle',
      nameGap: 26,
      nameTextStyle: { color: '#475569', fontSize: 11.5, fontWeight: 600 },
      scale: true,
      axisLabel: { color: '#64748B', formatter: '¥{value}' },
      splitLine: { lineStyle: { color: '#F1F5F9' } },
    },
    yAxis: {
      type: 'value',
      name: '平均准点率 (%)',
      nameGap: 12,
      nameTextStyle: { color: '#475569', fontSize: 11.5, fontWeight: 600 },
      scale: true,
      axisLabel: { color: '#64748B', formatter: '{value}%' },
      splitLine: { lineStyle: { color: '#F1F5F9' } },
    },
    series: [{
      type: 'scatter',
      labelLayout: { hideOverlap: true },
      symbolSize: (v) => 12 + Math.sqrt(v[2] / maxAlF) * 30,
      data: alPts
        .sort((a, b) => (a.name === '南方航空' ? -1 : b.name === '南方航空' ? 1 : b.flights - a.flights))
        .map((a) => ({
          name: a.name,
          value: [a.price, a.otp, a.flights, a.delay],
          itemStyle: {
            color: a.name === '南方航空' ? '#005BAC' : (AIRLINE_COLORS[a.name] || '#64748B'),
            opacity: a.name === '南方航空' ? 1 : 0.72,
            borderColor: a.name === '南方航空' ? '#E6002D' : '#FFFFFF',
            borderWidth: a.name === '南方航空' ? 3 : 1.5,
          },
          label: {
            show: true,
            formatter: a.name,
            position: a.name === '南方航空' ? 'right' : 'top',
            distance: 5,
            fontSize: a.name === '南方航空' ? 12.5 : 10.5,
            fontWeight: a.name === '南方航空' ? 800 : 500,
            color: a.name === '南方航空' ? '#005BAC' : '#475569',
            backgroundColor: a.name === '南方航空' ? 'rgba(239,246,255,0.92)' : 'transparent',
            padding: a.name === '南方航空' ? [2, 5] : 0,
            borderRadius: 4,
          },
        })),
      markArea: {
        silent: true,
        itemStyle: { color: 'rgba(16, 185, 129, 0.08)', borderColor: 'rgba(16, 185, 129, 0.35)', borderType: 'dashed', borderWidth: 1 },
        label: { show: true, position: 'insideTopRight', color: '#047857', fontSize: 11, fontWeight: 700, padding: 6 },
        data: [[{ name: 'Sweet Spot · 高价值高准点区', xAxis: avgAlPrice, yAxis: avgAlOtp }, { xAxis: 'max', yAxis: 'max' }]],
      },
      markLine: {
        silent: true,
        symbol: 'none',
        lineStyle: { color: '#94A3B8', type: 'dashed', width: 1.2 },
        data: [
          { xAxis: Math.round(avgAlPrice), label: { position: 'insideStartTop', formatter: `均价 ¥${Math.round(avgAlPrice)}`, color: '#475569', fontSize: 10.5 } },
          { yAxis: Number(avgAlOtp.toFixed(1)), label: { position: 'insideEndTop', formatter: `均值 ${avgAlOtp.toFixed(1)}%`, color: '#475569', fontSize: 10.5 } },
        ],
      },
    }],
  }, true);

  // Chart 4: Sunburst (Prime Time -> Time Slot Category by CSN Passengers)
  const sunMap = {};
  rows.forEach((r) => {
    if (r[4] !== '南方航空') return;
    const pt = r[1], sl = r[2];
    if (!sunMap[pt]) sunMap[pt] = {};
    if (!sunMap[pt][sl]) sunMap[pt][sl] = { pax: 0, f: 0, otpS: 0, delS: 0 };
    sunMap[pt][sl].pax += r[6];
    sunMap[pt][sl].f += r[5];
    sunMap[pt][sl].otpS += r[8];
    sunMap[pt][sl].delS += r[9];
  });
  const slotPalette = {
    'Early Morning (0-6)': '#6366F1',
    'Morning (6-12)': '#0284C7',
    'Afternoon (12-18)': '#0D9488',
    'Evening (18-24)': '#D97706',
  };
  const slotShort = {
    'Early Morning (0-6)': '凌晨 0-6h',
    'Morning (6-12)': '上午 6-12h',
    'Afternoon (12-18)': '下午 12-18h',
    'Evening (18-24)': '晚间 18-24h',
  };
  const sunData = Object.entries(sunMap).map(([pt, slots]) => ({
    name: pt === 'Prime Time' ? '黄金时段\nPrime' : '非黄金时段\nNon-Prime',
    itemStyle: { color: pt === 'Prime Time' ? '#005BAC' : '#64748B' },
    children: Object.entries(slots).map(([sl, v]) => ({
      name: slotShort[sl] || sl,
      value: v.pax,
      flights: v.f,
      otp: v.otpS / Math.max(v.f, 1),
      delay: v.delS / Math.max(v.f, 1),
      itemStyle: { color: slotPalette[sl] || '#38BDF8', opacity: pt === 'Prime Time' ? 0.95 : 0.65 },
    })),
  }));

  const cSun = getChart('chartOpsSunburst');
  cSun.setOption({
    tooltip: {
      backgroundColor: '#0F172A',
      borderWidth: 0,
      textStyle: { color: '#F8FAFC', fontSize: 12 },
      formatter: (p) => {
        const d = p.data;
        if (!d) return '';
        if (d.flights) {
          return `<strong>${d.name}</strong><br/>
            南航客流：<b>${fmtWan(d.value)}</b> 人次<br/>
            航班量：<b>${fmtInt(d.flights)}</b> 班<br/>
            准点率：<b>${fmtPct(d.otp, 1)}</b> · 平均延误 ${d.delay.toFixed(1)} min`;
        }
        return `<strong>${d.name.replace('\n', ' ')}</strong><br/>南航客流汇总：<b>${fmtWan(p.value)}</b> 人次`;
      },
    },
    series: [{
      type: 'sunburst',
      radius: ['22%', '88%'],
      sort: null,
      minAngle: 8,
      itemStyle: { borderRadius: 6, borderWidth: 2, borderColor: '#FFFFFF' },
      levels: [
        {},
        { r0: '22%', r: '52%', label: { rotate: 0, color: '#FFFFFF', fontSize: 11, fontWeight: 700, overflow: 'truncate', width: 58 } },
        { r0: '54%', r: '88%', label: { align: 'center', color: '#FFFFFF', fontSize: 10.5, fontWeight: 600, overflow: 'truncate', width: 64 } },
      ],
      data: sunData,
    }],
  }, true);
};

// ==================== PAGE 5: REGIONAL ANALYSIS ====================
window.renderRegionalPage = function () {
  const { state, ZONES, ZONE_ZH, ZONE_COLORS, AIRLINE_COLORS, fmtInt, fmtPct, fmtPrice, getChart } = window.CSNApp;
  const reg = state.data.regional;
  const zFocus = state.filters.regZone;
  const metric = state.filters.regMapMetric;

  const metricCfg = {
    csnFlightShare: { label: 'CSN 航班市场份额', fmt: (v) => (v * 100).toFixed(1) + '%', scale: 100, unit: '%', min: 0, max: 45, colors: ['#EFF6FF', '#93C5FD', '#2563EB', '#005BAC', '#082F49'] },
    csnRoutes:      { label: 'CSN 覆盖航线数',   fmt: (v) => fmtInt(v) + ' 条',           scale: 1,   unit: '条', min: 0, max: 180, colors: ['#EFF6FF', '#93C5FD', '#1D7AE0', '#005BAC', '#0B2545'] },
    csnOtp:         { label: 'CSN 平均准点率',   fmt: (v) => (v * 100).toFixed(1) + '%', scale: 100, unit: '%', min: 74, max: 90, colors: ['#FEE2E2', '#FDE68A', '#6EE7B7', '#0D9488', '#005BAC'] },
    csnPrice:       { label: 'CSN 平均票价',     fmt: (v) => fmtPrice(v),                scale: 1,   unit: '¥', min: 650, max: 1250, colors: ['#ECFDF5', '#A7F3D0', '#FCD34D', '#F97316', '#DC2626'] },
  }[metric];

  document.getElementById('regInsightStrip').innerHTML = `
    <span class="insight-tag">区域格局</span>
    <span>南航综合竞争力指数在四大经济区均位列第一梯队，其中在<strong>东北与广东/新疆核心基地优势显著</strong>；而在<strong>东部与西部主战场</strong>（合计承载超 75% 航线）竞争最为胶着，需依托枢纽网络与准点口碑守住份额。</span>
  `;

  // Chart 1: Unified China Province Choropleth Map
  const mapData = reg.provinces.map((p) => {
    const dim = zFocus !== 'All' && p.zone !== zFocus;
    const rawVal = p[metric] || 0;
    return {
      name: p.name,
      value: Number((rawVal * metricCfg.scale).toFixed(1)),
      raw: p,
      itemStyle: dim ? { areaColor: '#F1F5F9', opacity: 0.45 } : undefined,
    };
  });

  const cMap = getChart('chartRegMap');
  cMap.setOption({
    tooltip: {
      trigger: 'item',
      backgroundColor: '#0F172A',
      borderWidth: 0,
      textStyle: { color: '#F8FAFC', fontSize: 12 },
      formatter: (p) => {
        const r = p.data && p.data.raw;
        if (!r) return `<strong>${p.name}</strong><br/>暂无国内航班记录`;
        return `<strong>${r.name}</strong> (${ZONE_ZH[r.zone] || r.zone})<br/>
          CSN 航班份额：<b>${fmtPct(r.csnFlightShare, 1)}</b> (${fmtInt(r.csnFlights)} / ${fmtInt(r.totalFlights)})<br/>
          CSN 覆盖航线：<b>${fmtInt(r.csnRoutes)}</b> 条（占省内 ${fmtPct(r.csnRouteShare, 1)}）<br/>
          CSN 准点率：<b>${fmtPct(r.csnOtp, 1)}</b> (市场 ${fmtPct(r.marketOtp, 1)})<br/>
          CSN 均价：<b>${fmtPrice(r.csnPrice)}</b>`;
      },
    },
    visualMap: {
      min: metricCfg.min,
      max: metricCfg.max,
      left: 14,
      bottom: 12,
      text: ['高', '低'],
      calculable: true,
      itemWidth: 12,
      itemHeight: 100,
      textStyle: { color: '#475569', fontSize: 11 },
      inRange: { color: metricCfg.colors },
    },
    series: [{
      name: metricCfg.label,
      type: 'map',
      map: 'china',
      roam: true,
      zoom: 1.2,
      center: [104.5, 35.5],
      itemStyle: { borderColor: '#FFFFFF', borderWidth: 0.9, areaColor: '#F1F5F9' },
      emphasis: { label: { show: true, color: '#0F172A', fontSize: 11, fontWeight: 700 }, itemStyle: { areaColor: '#FDE047' } },
      select: { disabled: true },
      data: mapData,
    }],
  }, true);

  // Chart 2: Competitive Index Radar (Top 3 Airlines across 4 Zones)
  const top3 = reg.top3ByCI;
  const radarData = top3.map((al) => {
    const vals = ZONES.map((z) => {
      const m = reg.zoneAirlineMetrics.find((r) => r.zone === z && r.airline === al);
      return m ? m.compIndexNorm : 0;
    });
    return {
      name: al,
      value: vals,
      lineStyle: { color: AIRLINE_COLORS[al] || '#64748B', width: al === '南方航空' ? 3 : 2 },
      itemStyle: { color: AIRLINE_COLORS[al] || '#64748B' },
      areaStyle: { color: al === '南方航空' ? 'rgba(0,91,172,0.2)' : 'rgba(100,116,139,0.08)' },
    };
  });

  const cRegRadar = getChart('chartRegRadar');
  cRegRadar.setOption({
    tooltip: {
      trigger: 'item',
      backgroundColor: '#0F172A',
      borderWidth: 0,
      textStyle: { color: '#F8FAFC', fontSize: 12 },
    },
    legend: { top: 0, right: 8, textStyle: { color: '#475569', fontSize: 12 } },
    radar: {
      radius: '64%',
      center: ['50%', '56%'],
      indicator: ZONES.map((z) => ({ name: ZONE_ZH[z], max: 105 })),
      axisName: { color: '#1E293B', fontSize: 12.5, fontWeight: 600 },
      splitArea: { areaStyle: { color: ['#FFFFFF', '#F8FAFC'] } },
      splitLine: { lineStyle: { color: '#E2E8F0' } },
    },
    series: [{ type: 'radar', symbolSize: 6, data: radarData }],
  }, true);

  // Chart 3: UPGRADED 100% Horizontal Stacked Bar (replacing misused 100% Area Chart!)
  const top5 = [...reg.top5ByRoutes].reverse();
  const totalsByAl = {};
  top5.forEach((al) => {
    totalsByAl[al] = ZONES.reduce((s, z) => {
      const m = reg.zoneAirlineMetrics.find((r) => r.zone === z && r.airline === al);
      return s + (m ? m.routes : 0);
    }, 0);
  });
  const cShareBar = getChart('chartRegShareBar');
  cShareBar.setOption({
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: '#0F172A',
      borderWidth: 0,
      textStyle: { color: '#F8FAFC', fontSize: 12 },
      valueFormatter: (v) => `${v}%`,
    },
    legend: { top: 0, left: 0, textStyle: { color: '#475569', fontSize: 11 }, itemWidth: 11, itemHeight: 10 },
    grid: { left: 8, right: 16, top: 36, bottom: 10, containLabel: true },
    xAxis: {
      type: 'value',
      max: 100,
      axisLabel: { color: '#64748B', fontSize: 11, formatter: '{value}%' },
      splitLine: { lineStyle: { color: '#F1F5F9' } },
    },
    yAxis: {
      type: 'category',
      data: top5,
      axisLabel: { color: '#1E293B', fontSize: 12, fontWeight: 600 },
      axisLine: { lineStyle: { color: '#CBD5E1' } },
      axisTick: { show: false },
    },
    series: ZONES.map((z) => ({
      name: ZONE_ZH[z].replace('地区', ''),
      type: 'bar',
      stack: 'pct',
      barWidth: 22,
      itemStyle: {
        color: ZONE_COLORS[z],
        opacity: zFocus === 'All' || zFocus === z ? 0.92 : 0.25,
      },
      label: {
        show: true,
        formatter: (p) => (p.value >= 12 ? `${Math.round(p.value)}%` : ''),
        color: '#FFFFFF',
        fontSize: 10.5,
        fontWeight: 700,
      },
      data: top5.map((al) => {
        const m = reg.zoneAirlineMetrics.find((r) => r.zone === z && r.airline === al);
        return totalsByAl[al] ? Number((((m ? m.routes : 0) / totalsByAl[al]) * 100).toFixed(1)) : 0;
      }),
    })),
  }, true);

  // Chart 4: Grouped Horizontal Bar (Airline Routes by Economic Zone)
  const top3Rev = [...top3].reverse();
  const cRoutesBar = getChart('chartRegRoutesBar');
  cRoutesBar.setOption({
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: '#0F172A',
      borderWidth: 0,
      textStyle: { color: '#F8FAFC', fontSize: 12 },
      valueFormatter: (v) => `${v} 条航线`,
    },
    legend: { top: 0, left: 0, textStyle: { color: '#475569', fontSize: 11 }, itemWidth: 11, itemHeight: 10 },
    grid: { left: 8, right: 20, top: 36, bottom: 10, containLabel: true },
    xAxis: {
      type: 'value',
      axisLabel: { color: '#64748B', fontSize: 11 },
      splitLine: { lineStyle: { color: '#F1F5F9' } },
    },
    yAxis: {
      type: 'category',
      data: top3Rev,
      axisLabel: { color: '#1E293B', fontSize: 12, fontWeight: 600 },
      axisLine: { lineStyle: { color: '#CBD5E1' } },
      axisTick: { show: false },
    },
    series: ZONES.map((z) => ({
      name: ZONE_ZH[z].replace('地区', ''),
      type: 'bar',
      barMaxWidth: 14,
      itemStyle: {
        color: ZONE_COLORS[z],
        borderRadius: [0, 4, 4, 0],
        opacity: zFocus === 'All' || zFocus === z ? 0.92 : 0.22,
      },
      data: top3Rev.map((al) => {
        const m = reg.zoneAirlineMetrics.find((r) => r.zone === z && r.airline === al);
        return m ? m.routes : 0;
      }),
    })),
  }, true);

  // Chart 5: Regional On-Time Performance Benchmark (Focused Y Axis 70–96% + Market Avg Line)
  const otpAls = reg.otpAirlines;
  const zonesShow = zFocus === 'All' ? ZONES : [zFocus];
  const natOtpAvg = Number((state.data.home.marketOtp * 100).toFixed(1));
  const cOtpCol = getChart('chartRegOtpCol');
  cOtpCol.setOption({
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: '#0F172A',
      borderWidth: 0,
      textStyle: { color: '#F8FAFC', fontSize: 12 },
      valueFormatter: (v) => `${v}%`,
    },
    legend: { top: 0, left: 0, textStyle: { color: '#475569', fontSize: 11 }, itemWidth: 11, itemHeight: 10 },
    grid: { left: 8, right: 12, top: 44, bottom: 10, containLabel: true },
    xAxis: {
      type: 'category',
      data: zonesShow.map((z) => ZONE_ZH[z].replace('地区', '')),
      axisLabel: { color: '#1E293B', fontSize: 12, fontWeight: 600 },
      axisLine: { lineStyle: { color: '#CBD5E1' } },
    },
    yAxis: {
      type: 'value',
      min: 70,
      max: 96,
      axisLabel: { color: '#64748B', fontSize: 11, formatter: '{value}%' },
      splitLine: { lineStyle: { color: '#F1F5F9' } },
    },
    series: otpAls.map((al, idx) => ({
      name: al,
      type: 'bar',
      barMaxWidth: 18,
      itemStyle: {
        color: AIRLINE_COLORS[al] || '#64748B',
        borderRadius: [4, 4, 0, 0],
        opacity: al === '南方航空' ? 1 : 0.78,
      },
      data: zonesShow.map((z) => {
        const m = reg.zoneAirlineMetrics.find((r) => r.zone === z && r.airline === al);
        return m ? Number((m.avgOtp * 100).toFixed(1)) : 0;
      }),
      markLine: idx === 0 ? {
        silent: true,
        symbol: 'none',
        lineStyle: { color: '#E6002D', type: 'dashed', width: 1.5 },
        label: {
          position: 'insideEndTop',
          formatter: `全国均值 ${natOtpAvg}%`,
          color: '#E6002D',
          backgroundColor: 'rgba(255,255,255,0.88)',
          padding: [1, 5],
          borderRadius: 3,
          fontSize: 10.5,
          fontWeight: 700,
        },
        data: [{ yAxis: natOtpAvg }],
      } : undefined,
    })),
  }, true);
};

// ==================== PAGE 6: ROUTE OPTIMIZATION ====================
window.renderRoutesPage = function () {
  const { state, CAT_META, fmtInt, fmtPct, fmtPrice, getChart, syncHubPills } = window.CSNApp;
  const allRoutes = state.data.routes.routes;
  const fCat = state.filters.rtCategory;
  const fProv = state.filters.rtProvince;
  const fCity = state.filters.rtCity;
  const fSearch = state.filters.rtSearch.toLowerCase();
  const fSort = state.filters.rtSort;

  // Base geographic/search filtered routes (used to compute category card counts!)
  const geoFiltered = allRoutes.filter((r) => {
    if (fProv !== 'All' && r.depProvince !== fProv) return false;
    if (fCity !== 'All' && r.depCity !== fCity && r.arrCity !== fCity) return false;
    if (fSearch && !r.route.toLowerCase().includes(fSearch) && !r.depProvince.toLowerCase().includes(fSearch)) return false;
    return true;
  });

  // Render 5 Clickable Category Cards
  const catOrder = ['Core Routes', 'Premium Routes', 'Competitive Routes', 'Potential Routes', 'Standard Routes'];
  const counts = {};
  catOrder.forEach((c) => { counts[c] = 0; });
  geoFiltered.forEach((r) => { counts[r.category] = (counts[r.category] || 0) + 1; });

  const catCardsEl = document.getElementById('rtCatCards');
  catCardsEl.innerHTML = catOrder.map((c) => {
    const meta = CAT_META[c];
    const active = fCat === c ? 'active' : '';
    return `
      <div class="cat-card ${active}" data-cat="${c}" style="--cat-color:${meta.color};">
        <div class="cat-card-name">
          <span>${meta.zh} · ${c.replace(' Routes', '')}</span>
          <span class="cat-dot"></span>
        </div>
        <div class="cat-card-val">${fmtInt(counts[c])} <span style="font-size:12px;font-weight:500;color:#64748B;">条</span></div>
        <div class="cat-card-desc">${meta.desc}</div>
      </div>
    `;
  }).join('');

  catCardsEl.querySelectorAll('.cat-card').forEach((card) => {
    card.addEventListener('click', () => {
      const clicked = card.dataset.cat;
      const next = state.filters.rtCategory === clicked ? 'All' : clicked;
      state.filters.rtCategory = next;
      document.getElementById('rtCategoryFilter').value = next;
      window.renderRoutesPage();
    });
  });

  // Final filtered routes
  const filtered = geoFiltered.filter((r) => fCat === 'All' || r.category === fCat);

  // Chart 1: 4-Quadrant Route Competition Matrix Scatter
  const maxFlights = Math.max(...filtered.map((r) => r.totalFlights), 1);
  const scatterSeries = catOrder.map((cat) => {
    const meta = CAT_META[cat];
    const pts = filtered.filter((r) => r.category === cat);
    return {
      name: `${meta.zh} (${pts.length})`,
      type: 'scatter',
      itemStyle: { color: meta.color, opacity: 0.78, borderColor: '#FFFFFF', borderWidth: 1 },
      emphasis: { scale: 1.4, itemStyle: { opacity: 1, borderColor: '#0F172A', borderWidth: 2 } },
      symbolSize: (d) => 7 + Math.sqrt(d[2] / maxFlights) * 26,
      data: pts.map((r) => [
        Number(r.priceIndex.toFixed(3)),
        Number((r.otpAdv * 100).toFixed(2)),
        r.totalFlights,
        r.route,
        r.csnFlights,
        r.marketShare,
        r.csnPrice,
        r.marketPrice,
        r.lowestShare,
        r.category,
      ]),
    };
  });

  if (scatterSeries.length) {
    scatterSeries[0].markLine = {
      silent: true,
      symbol: 'none',
      lineStyle: { color: '#64748B', type: 'dashed', width: 1.4 },
      data: [
        { xAxis: 1.0, label: { position: 'insideEndTop', formatter: 'Price Index = 1.00', color: '#475569', backgroundColor: 'rgba(255,255,255,0.88)', padding: [1, 4], borderRadius: 3, fontSize: 10.5, fontWeight: 600 } },
        { yAxis: 0, label: { position: 'insideEndTop', formatter: '准点优势 = 0pp', color: '#475569', backgroundColor: 'rgba(255,255,255,0.88)', padding: [1, 4], borderRadius: 3, fontSize: 10.5, fontWeight: 600 } },
      ],
    };
  }

  const cRtSc = getChart('chartRtScatter');
  cRtSc.setOption({
    tooltip: {
      trigger: 'item',
      backgroundColor: '#0F172A',
      borderWidth: 0,
      textStyle: { color: '#F8FAFC', fontSize: 12 },
      formatter: (p) => {
        const d = p.data;
        if (!d) return '';
        const meta = CAT_META[d[9]];
        return `<strong>${d[3]}</strong> · <span style="color:#93C5FD;">${meta.zh}</span><br/>
          价格指数：<b>${d[0]}</b>（南航 ${fmtPrice(d[6])} vs 市场 ${fmtPrice(d[7])}）<br/>
          准点率优势：<b>${d[1] >= 0 ? '+' : ''}${d[1]} pp</b><br/>
          南航/总航班：<b>${fmtInt(d[4])} / ${fmtInt(d[2])}</b>（份额 ${fmtPct(d[5], 1)}）<br/>
          最低价份额：<b>${fmtPct(d[8], 1)}</b><br/>
          <span style="color:#FDE68A;">策略：${meta.action}</span>`;
      },
    },
    legend: { top: 0, left: 0, textStyle: { color: '#475569', fontSize: 11.5 } },
    grid: { left: 48, right: 20, top: 44, bottom: 38, containLabel: true },
    dataZoom: [{ type: 'inside' }],
    xAxis: {
      type: 'value',
      name: 'CSN Price Index per Route (价格指数 >1 为溢价)',
      nameLocation: 'middle',
      nameGap: 28,
      nameTextStyle: { color: '#475569', fontSize: 11.5, fontWeight: 600 },
      min: (v) => Math.max(0.5, Math.floor(v.min * 10) / 10),
      max: (v) => Math.min(2.0, Math.ceil(v.max * 10) / 10),
      axisLabel: { color: '#64748B' },
      splitLine: { lineStyle: { color: '#F1F5F9' } },
    },
    yAxis: {
      type: 'value',
      name: 'CSN 准点率优势 (pp)',
      nameLocation: 'middle',
      nameGap: 42,
      nameTextStyle: { color: '#475569', fontSize: 11.5, fontWeight: 600 },
      axisLabel: { color: '#64748B', formatter: '{value}pp' },
      splitLine: { lineStyle: { color: '#F1F5F9' } },
    },
    series: scatterSeries,
  }, true);

  // Chart 2: Interactive Origin Province Map for Filtered Routes
  const provCount = {};
  filtered.forEach((r) => {
    if (!provCount[r.depProvince]) provCount[r.depProvince] = { routes: 0, flights: 0 };
    provCount[r.depProvince].routes += 1;
    provCount[r.depProvince].flights += r.csnFlights;
  });
  const mapEntries = Object.entries(provCount).map(([name, v]) => ({ name, value: v.routes, flights: v.flights }));
  const maxProvRt = Math.max(...mapEntries.map((m) => m.value), 1);

  const cRtMap = getChart('chartRtMap');
  cRtMap.setOption({
    tooltip: {
      trigger: 'item',
      backgroundColor: '#0F172A',
      borderWidth: 0,
      textStyle: { color: '#F8FAFC', fontSize: 12 },
      formatter: (p) => {
        if (!p.data) return `<strong>${p.name}</strong><br/>当前筛选无出发航线`;
        return `<strong>${p.name}</strong>（点击可筛选该省）<br/>
          匹配航线数：<b>${fmtInt(p.data.value)}</b> 条<br/>
          南航航班量：<b>${fmtInt(p.data.flights)}</b> 班`;
      },
    },
    visualMap: {
      min: 0,
      max: maxProvRt,
      left: 10,
      bottom: 10,
      itemWidth: 10,
      itemHeight: 86,
      text: ['多', '少'],
      textStyle: { color: '#475569', fontSize: 11 },
      inRange: { color: ['#EFF6FF', '#93C5FD', '#2563EB', '#005BAC'] },
    },
    series: [{
      type: 'map',
      map: 'china',
      roam: true,
      zoom: 1.2,
      center: [104.5, 35.5],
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
    if (nextProv !== 'All') {
      state.filters.rtCity = 'All';
      syncHubPills('All');
    }
    window.renderRoutesPage();
  });

  // Actionable Route Table (Top 50 sorted)
  const sorted = [...filtered].sort((a, b) => {
    if (fSort === 'csnFlights') return b.csnFlights - a.csnFlights;
    if (fSort === 'priceIndex') return b.priceIndex - a.priceIndex;
    if (fSort === 'otpAdv') return b.otpAdv - a.otpAdv;
    if (fSort === 'otpAdvAsc') return a.otpAdv - b.otpAdv;
    return b.totalFlights - a.totalFlights;
  });

  const shown = sorted.slice(0, 50);
  document.getElementById('rtTableCount').textContent = `共匹配 ${fmtInt(filtered.length)} 条航线（展示前 ${shown.length} 条）`;
  document.getElementById('rtTableBody').innerHTML = shown.map((r) => {
    const meta = CAT_META[r.category];
    const otpPp = (r.otpAdv * 100).toFixed(1);
    return `
      <tr>
        <td><strong>${r.route}</strong> <span style="color:#94A3B8;font-size:11px;">(${r.distance}km)</span></td>
        <td><span class="cat-pill" style="background:${meta.bg};color:${meta.color};">${meta.zh}</span></td>
        <td class="num">${fmtInt(r.csnFlights)} / ${fmtInt(r.totalFlights)}</td>
        <td class="num">${fmtPct(r.marketShare, 1)}</td>
        <td class="num">${fmtPrice(r.csnPrice)} <span style="color:#94A3B8;">/ ${fmtPrice(r.marketPrice)}</span></td>
        <td class="num"><strong>${r.priceIndex.toFixed(2)}</strong></td>
        <td class="num ${r.otpAdv >= 0 ? 'val-pos' : 'val-neg'}">${r.otpAdv >= 0 ? '+' : ''}${otpPp} pp</td>
        <td class="num">${fmtPct(r.lowestShare, 1)}</td>
        <td><span class="action-tag">${meta.action}</span></td>
      </tr>
    `;
  }).join('') || `<tr><td colspan="9" style="text-align:center;color:#64748B;padding:24px;">当前筛选条件下无匹配航线，请放宽搜索或省份条件。</td></tr>`;
};
