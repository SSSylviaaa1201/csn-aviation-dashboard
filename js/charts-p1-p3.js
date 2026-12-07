/* ==========================================================
   Pages 1–3 Renderers: Home, CSN Overview, Price Analysis
   ========================================================== */

// ==================== PAGE 1: HOME ====================
window.renderHomePage = function () {
  const { state, fmtInt, fmtWan, fmtPct, fmtPrice } = window.CSNApp;
  const h = state.data.home;

  const grid = document.getElementById('homeKpiGrid');
  const otpGapPp = ((h.csnOtp - h.marketOtp) * 100).toFixed(2);
  grid.innerHTML = `
    <div class="hero-kpi-card">
      <div class="hero-kpi-label">
        <span>CSN Total Flights · 南航航班量</span>
        <span class="hero-kpi-tag">占全国 ${fmtPct(h.flightShare, 1)}</span>
      </div>
      <div class="hero-kpi-val">${fmtInt(h.csnFlights)}</div>
      <div class="hero-kpi-sub">全国样本总量 ${fmtWan(h.totalFlights)} 班 · 覆盖 ${h.airlinesCount} 家航司</div>
    </div>
    <div class="hero-kpi-card">
      <div class="hero-kpi-label">
        <span>CSN Network Routes · 航线覆盖</span>
        <span class="hero-kpi-tag tag-green">占全国 ${fmtPct(h.routeShare, 1)}</span>
      </div>
      <div class="hero-kpi-val">${fmtInt(h.csnRoutes)}</div>
      <div class="hero-kpi-sub">全国共 ${fmtInt(h.totalRoutes)} 条国内航线 · 覆盖 ${h.csnCities}/${h.coveredCities} 城市</div>
    </div>
    <div class="hero-kpi-card">
      <div class="hero-kpi-label">
        <span>CSN Passengers · 旅客吞吐量</span>
        <span class="hero-kpi-tag">占全国 ${fmtPct(h.passengerShare, 1)}</span>
      </div>
      <div class="hero-kpi-val">${fmtWan(h.csnPassengers)}</div>
      <div class="hero-kpi-sub">全国样本总客流 ${fmtWan(h.totalPassengers)} 人次</div>
    </div>
    <div class="hero-kpi-card">
      <div class="hero-kpi-label">
        <span>CSN Avg On-Time Rate · 平均准点率</span>
        <span class="hero-kpi-tag tag-green">${otpGapPp >= 0 ? '+' : ''}${otpGapPp} pp vs 行业</span>
      </div>
      <div class="hero-kpi-val">${fmtPct(h.csnOtp, 2)}</div>
      <div class="hero-kpi-sub">行业均值 ${fmtPct(h.marketOtp, 2)} · 南航均价 ${fmtPrice(h.csnPrice)} (指数 ${h.priceIndex.toFixed(4)})</div>
    </div>
  `;
};

// ==================== PAGE 2: CSN OVERVIEW ====================
window.renderOverviewPage = function () {
  const { state, ZONES, ZONE_ZH, ZONE_COLORS, fmtInt, fmtWan, fmtPct, getChart } = window.CSNApp;
  const ov = state.data.overview;
  const yKey = state.filters.ovYear;
  const zKey = state.filters.ovZone;
  const kpi = ov.kpis[`${yKey}|${zKey}`] || ov.kpis['All|All'];

  // Dynamic Insight Strip
  const yLabel = yKey === 'All' ? '2022–2024 年' : `${yKey} 年`;
  const zLabel = ZONE_ZH[zKey] || zKey;
  const routeVsFlight = (kpi.routeShare / Math.max(kpi.flightShare, 0.001)).toFixed(1);
  document.getElementById('ovInsightStrip').innerHTML = `
    <span class="insight-tag">核心洞察</span>
    <span>在 <strong>${yLabel} · ${zLabel}</strong> 范围内，南航以 <strong>${fmtPct(kpi.flightShare, 1)}</strong> 的航班份额覆盖了 <strong>${fmtPct(kpi.routeShare, 1)}</strong> 的航线网络（网络广度杠杆达 <strong>${routeVsFlight}×</strong>），共运送旅客 <strong>${fmtWan(kpi.csnPax)}</strong> 人次，凸显“广覆盖网络驱动”而非单一干线堆量的结构优势。</span>
  `;

  // 4 KPI Cards with visual share progress bars
  document.getElementById('ovKpiRow').innerHTML = `
    <div class="kpi-card">
      <div class="kpi-top">
        <span class="kpi-label">CSN Route Share · 航线覆盖份额</span>
        <span class="kpi-pill pos">核心网络优势</span>
      </div>
      <div class="kpi-value">${fmtPct(kpi.routeShare, 1)}</div>
      <div class="kpi-sub">南航 ${fmtInt(kpi.csnRoutes)} 条 / 市场 ${fmtInt(kpi.totalRoutes)} 条</div>
      <div class="kpi-bar-track"><div class="kpi-bar-fill" style="width:${Math.min(kpi.routeShare * 100, 100)}%;background:#0D9488;"></div></div>
    </div>
    <div class="kpi-card">
      <div class="kpi-top">
        <span class="kpi-label">CSN Flight Share · 航班量份额</span>
        <span class="kpi-pill blue">规模第一梯队</span>
      </div>
      <div class="kpi-value">${fmtPct(kpi.flightShare, 1)}</div>
      <div class="kpi-sub">南航 ${fmtInt(kpi.csnFlights)} 班 / 市场 ${fmtInt(kpi.totalFlights)} 班</div>
      <div class="kpi-bar-track"><div class="kpi-bar-fill" style="width:${Math.min(kpi.flightShare * 100, 100)}%;"></div></div>
    </div>
    <div class="kpi-card">
      <div class="kpi-top">
        <span class="kpi-label">CSN Passenger Share · 旅客份额</span>
        <span class="kpi-pill blue">${fmtWan(kpi.csnPax)}</span>
      </div>
      <div class="kpi-value">${fmtPct(kpi.paxShare, 1)}</div>
      <div class="kpi-sub">市场总客流 ${fmtWan(kpi.totalPax)} 人次</div>
      <div class="kpi-bar-track"><div class="kpi-bar-fill" style="width:${Math.min(kpi.paxShare * 100, 100)}%;background:#1D7AE0;"></div></div>
    </div>
    <div class="kpi-card">
      <div class="kpi-top">
        <span class="kpi-label">CSN On-Time Rate · 区域准点率</span>
        <span class="kpi-pill ${kpi.csnOtp >= kpi.marketOtp ? 'pos' : 'neg'}">${((kpi.csnOtp - kpi.marketOtp) * 100 >= 0 ? '+' : '') + ((kpi.csnOtp - kpi.marketOtp) * 100).toFixed(2)} pp</span>
      </div>
      <div class="kpi-value">${fmtPct(kpi.csnOtp, 2)}</div>
      <div class="kpi-sub">对比同范围市场均值 ${fmtPct(kpi.marketOtp, 2)}</div>
      <div class="kpi-bar-track"><div class="kpi-bar-fill" style="width:${Math.min(kpi.csnOtp * 100, 100)}%;background:#005BAC;"></div></div>
    </div>
  `;

  // Chart 1: Province Treemap (grouped by Economic Zone)
  const provList = (ov.provinces[yKey] || []).filter((p) => zKey === 'All' || p.zone === zKey);
  const byZone = {};
  provList.forEach((p) => {
    if (!byZone[p.zone]) byZone[p.zone] = [];
    byZone[p.zone].push({
      name: p.province.replace(/(省|市|壮族自治区|维吾尔自治区|回族自治区|自治区)$/g, ''),
      fullName: p.province,
      zone: p.zone,
      value: p.flights,
      pax: p.pax,
      routes: p.routes,
      otp: p.otp,
    });
  });
  const treeSeries = Object.keys(byZone).map((z) => ({
    name: ZONE_ZH[z] || z,
    itemStyle: { color: ZONE_COLORS[z] || '#005BAC', borderColor: '#FFFFFF', borderWidth: 2, gapWidth: 2 },
    children: byZone[z].sort((a, b) => b.value - a.value),
  }));

  const cTree = getChart('chartOvTreemap');
  cTree.setOption({
    tooltip: {
      backgroundColor: '#0F172A',
      borderWidth: 0,
      textStyle: { color: '#F8FAFC', fontSize: 12 },
      formatter: (p) => {
        const d = p.data;
        if (!d || !d.fullName) return `<strong>${p.name}</strong><br/>南航航班：${fmtInt(p.value)} 班`;
        return `<strong>${d.fullName}</strong> (${ZONE_ZH[d.zone]})<br/>
          南航航班：<b>${fmtInt(d.value)}</b> 班<br/>
          覆盖航线：<b>${fmtInt(d.routes)}</b> 条<br/>
          运送旅客：<b>${fmtWan(d.pax)}</b><br/>
          平均准点率：<b>${fmtPct(d.otp, 1)}</b>`;
      },
    },
    series: [{
      type: 'treemap',
      left: 6, right: 6, top: 6, bottom: 6,
      roam: false,
      nodeClick: false,
      breadcrumb: { show: false },
      upperLabel: { show: true, height: 22, color: '#FFFFFF', fontWeight: 700, fontSize: 11.5, padding: [0, 6] },
      label: {
        show: true,
        formatter: (p) => `${p.name}\n${(p.value / 1000).toFixed(1)}k`,
        fontSize: 11,
        fontWeight: 600,
        lineHeight: 15,
        color: '#FFFFFF',
        textShadowColor: 'rgba(8, 24, 46, 0.55)',
        textShadowBlur: 3,
      },
      levels: [
        { itemStyle: { borderColor: '#FFFFFF', borderWidth: 3, gapWidth: 3 } },
        { colorSaturation: [0.68, 0.92], itemStyle: { borderColor: '#FFFFFF', borderWidth: 1.5, gapWidth: 1.5 } },
      ],
      data: treeSeries,
    }],
  }, true);

  // Chart 2: Top 10 CSN Routes Horizontal Bar
  const topRt = (ov.topRoutes[`${yKey}|${zKey}`] || []).slice(0, 10).reverse();
  const cTop = getChart('chartOvTopRoutes');
  cTop.setOption({
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: '#0F172A',
      borderWidth: 0,
      textStyle: { color: '#F8FAFC', fontSize: 12 },
      formatter: (params) => {
        const idx = params[0].dataIndex;
        const r = topRt[idx];
        return `<strong>${r.route}</strong><br/>
          南航航班：<b>${fmtInt(r.flights)}</b> 班<br/>
          南航客流：<b>${fmtWan(r.pax)}</b> 人次<br/>
          南航均价：<b>¥${Math.round(r.avgPrice)}</b> · 准点率 <b>${fmtPct(r.avgOtp, 1)}</b>`;
      },
    },
    grid: { left: 10, right: 54, top: 10, bottom: 10, containLabel: true },
    xAxis: {
      type: 'value',
      axisLabel: { color: '#64748B', fontSize: 11 },
      splitLine: { lineStyle: { color: '#F1F5F9' } },
    },
    yAxis: {
      type: 'category',
      data: topRt.map((r) => r.route),
      axisLabel: { color: '#1E293B', fontSize: 11.5, fontWeight: 500 },
      axisLine: { lineStyle: { color: '#E2E8F0' } },
      axisTick: { show: false },
    },
    series: [{
      type: 'bar',
      barWidth: 16,
      data: topRt.map((r, i) => ({
        value: r.flights,
        itemStyle: {
          borderRadius: [0, 6, 6, 0],
          color: i >= topRt.length - 3 ? '#005BAC' : '#3B82F6',
        },
      })),
      label: {
        show: true,
        position: 'right',
        formatter: (p) => fmtInt(p.value),
        color: '#334155',
        fontSize: 11,
        fontWeight: 600,
      },
    }],
  }, true);

  // Chart 3: Monthly Passenger Trend (2022 vs 2023 vs 2024)
  const yearsShow = yKey === 'All' ? [2022, 2023, 2024] : [Number(yKey)];
  const yearColors = { 2022: '#94A3B8', 2023: '#0D9488', 2024: '#005BAC' };
  const months = Array.from({ length: 12 }, (_, i) => i + 1);
  const monthlySeries = yearsShow.map((yr) => {
    const vals = months.map((m) => {
      return ov.monthly
        .filter((r) => r.year === yr && r.month === m && (zKey === 'All' || r.zone === zKey))
        .reduce((acc, r) => acc + r.pax, 0);
    });
    return {
      name: `${yr} 年`,
      type: 'line',
      smooth: 0.35,
      symbol: 'circle',
      symbolSize: 6,
      lineStyle: { width: yr === 2024 ? 3 : 2, color: yearColors[yr] },
      itemStyle: { color: yearColors[yr] },
      areaStyle: yr === 2024 ? {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(0,91,172,0.22)' },
          { offset: 1, color: 'rgba(0,91,172,0.01)' },
        ]),
      } : undefined,
      data: vals,
    };
  });

  const cMonth = getChart('chartOvMonthly');
  cMonth.setOption({
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#0F172A',
      borderWidth: 0,
      textStyle: { color: '#F8FAFC', fontSize: 12 },
      valueFormatter: (v) => fmtWan(v) + ' 人次',
    },
    legend: { top: 0, right: 8, textStyle: { color: '#475569', fontSize: 12 } },
    grid: { left: 10, right: 16, top: 34, bottom: 12, containLabel: true },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: months.map((m) => `${m}月`),
      axisLabel: { color: '#475569', fontSize: 11.5 },
      axisLine: { lineStyle: { color: '#CBD5E1' } },
    },
    yAxis: {
      type: 'value',
      axisLabel: { color: '#64748B', fontSize: 11, formatter: (v) => (v / 1e4).toFixed(0) + '万' },
      splitLine: { lineStyle: { color: '#F1F5F9' } },
    },
    series: monthlySeries,
  }, true);

  // Chart 4: Upgraded Bipartite Sankey (Dep Zone -> Arr Zone, zero self-loop!)
  const flows = (ov.zoneFlows[yKey] || []).filter((f) => zKey === 'All' || f.source === zKey);
  const srcNodes = [...new Set(flows.map((f) => f.source))].map((z) => ({
    name: `出发·${ZONE_ZH[z].replace('地区', '')}`,
    itemStyle: { color: ZONE_COLORS[z] || '#005BAC', borderWidth: 0 },
  }));
  const dstNodes = [...new Set(flows.map((f) => f.target))].map((z) => ({
    name: `到达·${ZONE_ZH[z].replace('地区', '')}`,
    itemStyle: { color: ZONE_COLORS[z] || '#005BAC', borderWidth: 0 },
  }));
  const links = flows.map((f) => ({
    source: `出发·${ZONE_ZH[f.source].replace('地区', '')}`,
    target: `到达·${ZONE_ZH[f.target].replace('地区', '')}`,
    value: f.routes,
    flights: f.flights,
    pax: f.pax,
  }));

  const cSankey = getChart('chartOvSankey');
  cSankey.setOption({
    tooltip: {
      trigger: 'item',
      backgroundColor: '#0F172A',
      borderWidth: 0,
      textStyle: { color: '#F8FAFC', fontSize: 12 },
      formatter: (p) => {
        if (p.dataType === 'edge') {
          return `<strong>${p.data.source} → ${p.data.target}</strong><br/>
            南航航线数：<b>${fmtInt(p.data.value)}</b> 条<br/>
            南航航班量：<b>${fmtInt(p.data.flights)}</b> 班<br/>
            旅客吞吐量：<b>${fmtWan(p.data.pax)}</b>`;
        }
        return `<strong>${p.name}</strong><br/>关联航线汇总：<b>${fmtInt(p.value)}</b> 条`;
      },
    },
    series: [{
      type: 'sankey',
      left: 14, right: 92, top: 14, bottom: 14,
      nodeWidth: 16,
      nodeGap: 14,
      draggable: false,
      emphasis: { focus: 'adjacency' },
      lineStyle: { color: 'gradient', curveness: 0.48, opacity: 0.42 },
      label: { color: '#1E293B', fontSize: 12, fontWeight: 600 },
      data: [...srcNodes, ...dstNodes],
      links,
    }],
  }, true);
};

// ==================== PAGE 3: PRICE ANALYSIS ====================
window.renderPricePage = function () {
  const { state, ZONES, ZONE_ZH, ZONE_COLORS, AIRLINE_COLORS, fmtInt, fmtWan, fmtPct, fmtPrice, getChart } = window.CSNApp;
  const pr = state.data.price;
  const yKey = state.filters.prYear;
  const zKey = state.filters.prZone;
  const kpi = pr.kpis[`${yKey}|${zKey}`] || pr.kpis['All|All'];

  const yLabel = yKey === 'All' ? '2022–2024 年' : `${yKey} 年`;
  const zLabel = ZONE_ZH[zKey] || zKey;
  const diffPct = ((kpi.priceIndex - 1) * 100).toFixed(2);
  document.getElementById('prInsightStrip').innerHTML = `
    <span class="insight-tag">定价结论</span>
    <span><strong>${yLabel} · ${zLabel}</strong>：南航均价 <strong>${fmtPrice(kpi.csnAvgPrice)}</strong> vs 市场均价 <strong>${fmtPrice(kpi.marketAvgPrice)}</strong>（价格指数 <strong>${kpi.priceIndex.toFixed(4)}</strong>，仅偏差 ${diffPct >= 0 ? '+' : ''}${diffPct}%），但最低价份额仅 <strong>${fmtPct(kpi.lowestPriceShare, 1)}</strong>——说明南航坚持“不打低价战”的理性定价策略，收益稳健，可在高客流休闲航线选择性跟价增份额。</span>
  `;

  document.getElementById('prKpiRow').innerHTML = `
    <div class="kpi-card">
      <div class="kpi-top">
        <span class="kpi-label">CSN Price Index · 价格指数</span>
        <span class="kpi-pill blue">1.00 = 市场均价</span>
      </div>
      <div class="kpi-value">${kpi.priceIndex.toFixed(4)}</div>
      <div class="kpi-sub">较市场均价 ${diffPct >= 0 ? '略高 +' : '略低 '}${diffPct}%（稳健平价定位）</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-top">
        <span class="kpi-label">CSN Average Price · 南航均价</span>
        <span class="kpi-pill">vs 市场 ${fmtPrice(kpi.marketAvgPrice)}</span>
      </div>
      <div class="kpi-value">${fmtPrice(kpi.csnAvgPrice)}</div>
      <div class="kpi-sub">单张机票均价差：${(kpi.csnAvgPrice - kpi.marketAvgPrice >= 0 ? '+' : '') + (kpi.csnAvgPrice - kpi.marketAvgPrice).toFixed(1)} 元</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-top">
        <span class="kpi-label">CSN Lowest-Price Share · 最低价占比</span>
        <span class="kpi-pill amber">克制价格战</span>
      </div>
      <div class="kpi-value">${fmtPct(kpi.lowestPriceShare, 1)}</div>
      <div class="kpi-sub">南航最低价班次 ${fmtInt(kpi.csnLowestFlights)} / 全场 ${fmtInt(kpi.allLowestFlights)}</div>
      <div class="kpi-bar-track"><div class="kpi-bar-fill" style="width:${Math.min(kpi.lowestPriceShare * 100, 100)}%;background:#D97706;"></div></div>
    </div>
    <div class="kpi-card">
      <div class="kpi-top">
        <span class="kpi-label">Market Average Price · 行业均价</span>
        <span class="kpi-pill">全市场基准</span>
      </div>
      <div class="kpi-value">${fmtPrice(kpi.marketAvgPrice)}</div>
      <div class="kpi-sub">覆盖当前筛选范围内全部航空公司</div>
    </div>
  `;

  // Chart 1: Average Ticket Price by Zone & Airline (6 Airlines)
  const zaRaw = pr.zoneAirline[yKey] || [];
  const zonesShow = zKey === 'All' ? ZONES : [zKey];
  const airlines = pr.airlines;
  const zaSeries = airlines.map((al) => ({
    name: al,
    type: 'bar',
    barGap: '12%',
    barMaxWidth: 22,
    itemStyle: {
      color: AIRLINE_COLORS[al] || '#64748B',
      borderRadius: [4, 4, 0, 0],
      opacity: al === '南方航空' ? 1 : 0.78,
    },
    emphasis: { focus: 'series' },
    data: zonesShow.map((z) => {
      const m = zaRaw.find((r) => r.zone === z && r.airline === al);
      return m ? Math.round(m.avgPrice) : 0;
    }),
  }));

  const cZA = getChart('chartPrZoneAirline');
  cZA.setOption({
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: '#0F172A',
      borderWidth: 0,
      textStyle: { color: '#F8FAFC', fontSize: 12 },
      valueFormatter: (v) => `¥${v}`,
    },
    legend: { top: 0, left: 0, textStyle: { color: '#475569', fontSize: 11.5 }, itemWidth: 12, itemHeight: 10 },
    grid: { left: 10, right: 14, top: 64, bottom: 10, containLabel: true },
    xAxis: {
      type: 'category',
      data: zonesShow.map((z) => ZONE_ZH[z]),
      axisLabel: { color: '#1E293B', fontSize: 12, fontWeight: 600 },
      axisLine: { lineStyle: { color: '#CBD5E1' } },
    },
    yAxis: {
      type: 'value',
      name: '均价 (¥)',
      nameGap: 14,
      nameTextStyle: { color: '#64748B', fontSize: 11, align: 'left' },
      min: 400,
      axisLabel: { color: '#64748B', fontSize: 11, formatter: '¥{value}' },
      splitLine: { lineStyle: { color: '#F1F5F9' } },
    },
    series: zaSeries,
  }, true);

  // Chart 2: UPGRADED Horizontal Ranked Bar for CSN Lowest-Price Share on Top 12 Busy Routes
  const lpList = (pr.topLowest[`${yKey}|${zKey}`] || []).slice(0, 12).reverse();
  const avgPct = Number((kpi.lowestPriceShare * 100).toFixed(1));
  const cLP = getChart('chartPrLowestShare');
  cLP.setOption({
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: '#0F172A',
      borderWidth: 0,
      textStyle: { color: '#F8FAFC', fontSize: 12 },
      formatter: (params) => {
        const r = lpList[params[0].dataIndex];
        return `<strong>${r.route}</strong><br/>
          南航最低价占比：<b>${fmtPct(r.lowestShare, 1)}</b><br/>
          南航均价：<b>${fmtPrice(r.csnPrice)}</b> vs 市场 <b>${fmtPrice(r.marketPrice)}</b><br/>
          总航班：${fmtInt(r.totalFlights)} 班（南航 ${fmtInt(r.csnFlights)} 班）`;
      },
    },
    grid: { left: 8, right: 54, top: 36, bottom: 14, containLabel: true },
    xAxis: {
      type: 'value',
      max: (v) => Math.max(40, Math.ceil(v.max / 10) * 10 + 5),
      axisLabel: { color: '#64748B', fontSize: 11, formatter: '{value}%' },
      splitLine: { lineStyle: { color: '#F1F5F9' } },
    },
    yAxis: {
      type: 'category',
      data: lpList.map((r) => r.route),
      axisLabel: { color: '#1E293B', fontSize: 11.5, fontWeight: 500 },
      axisLine: { lineStyle: { color: '#E2E8F0' } },
      axisTick: { show: false },
    },
    series: [{
      type: 'bar',
      barWidth: 15,
      data: lpList.map((r) => {
        const pct = Number((r.lowestShare * 100).toFixed(1));
        return {
          value: pct,
          itemStyle: {
            borderRadius: [0, 6, 6, 0],
            color: pct >= avgPct ? '#005BAC' : '#94A3B8',
          },
        };
      }),
      label: {
        show: true,
        position: 'right',
        formatter: '{c}%',
        color: '#334155',
        fontSize: 11,
        fontWeight: 600,
        backgroundColor: 'rgba(255,255,255,0.85)',
        padding: [1, 3],
        borderRadius: 3,
      },
      markLine: {
        symbol: 'none',
        lineStyle: { color: '#E6002D', type: 'dashed', width: 1.5 },
        label: {
          formatter: `均值 ${avgPct}%`,
          color: '#E6002D',
          backgroundColor: '#FEF2F2',
          borderColor: '#FECACA',
          borderWidth: 1,
          borderRadius: 4,
          padding: [2, 6],
          fontSize: 11,
          fontWeight: 700,
          position: 'end',
          distance: 6,
        },
        data: [{ xAxis: avgPct }],
      },
    }],
  }, true);

  // Chart 3: UPGRADED Quadrant Bubble Scatter (Price vs Load Factor Proxy)
  const scRaw = pr.scatter[`${yKey}|${zKey}`] || [];
  const avgX = scRaw.length ? scRaw.reduce((s, r) => s + r.csnPrice, 0) / scRaw.length : 866;
  const avgY = scRaw.length ? scRaw.reduce((s, r) => s + r.loadProxy, 0) / scRaw.length : 185;
  const maxPax = Math.max(...scRaw.map((r) => r.csnPax), 1);

  const scSeries = ZONES.map((z) => {
    const pts = scRaw.filter((r) => r.zone === z);
    return {
      name: ZONE_ZH[z],
      type: 'scatter',
      itemStyle: { color: ZONE_COLORS[z], opacity: 0.82, borderColor: '#FFFFFF', borderWidth: 1.5 },
      emphasis: { scale: 1.25, itemStyle: { opacity: 1, borderColor: '#0F172A', borderWidth: 2 } },
      symbolSize: (d) => 12 + Math.sqrt(d[2] / maxPax) * 34,
      label: {
        show: true,
        formatter: (p) => (p.data[2] > maxPax * 0.42 ? p.data[3] : ''),
        position: 'top',
        fontSize: 10.5,
        color: '#1E293B',
        fontWeight: 600,
      },
      data: pts.map((r) => [r.csnPrice, r.loadProxy, r.csnPax, r.route, r.priceIndex, r.csnFlights, r.csnOtp]),
    };
  });

  // Add reference cross-lines on first series
  if (scSeries.length) {
    scSeries[0].markLine = {
      silent: true,
      symbol: 'none',
      lineStyle: { color: '#94A3B8', type: 'dashed', width: 1.3 },
      data: [
        { xAxis: Math.round(avgX), label: { formatter: `均价 ¥${Math.round(avgX)}`, color: '#475569', fontSize: 11 } },
        { yAxis: Math.round(avgY), label: { formatter: `均值 ${Math.round(avgY)} 人/班`, color: '#475569', fontSize: 11 } },
      ],
    };
  }

  const cSc = getChart('chartPrScatter');
  cSc.setOption({
    tooltip: {
      trigger: 'item',
      backgroundColor: '#0F172A',
      borderWidth: 0,
      textStyle: { color: '#F8FAFC', fontSize: 12 },
      formatter: (p) => {
        const d = p.data;
        if (!d) return '';
        return `<strong>${d[3]}</strong> (${p.seriesName})<br/>
          南航均价：<b>¥${Math.round(d[0])}</b> (指数 ${Number(d[4]).toFixed(2)})<br/>
          单班客量代理：<b>${Number(d[1]).toFixed(1)} 人/班</b><br/>
          南航总客流：<b>${fmtWan(d[2])}</b> (${fmtInt(d[5])} 班)<br/>
          南航准点率：<b>${fmtPct(d[6], 1)}</b>`;
      },
    },
    legend: { top: 0, right: 12, textStyle: { color: '#475569', fontSize: 12 } },
    grid: { left: 16, right: 28, top: 38, bottom: 26, containLabel: true },
    dataZoom: [{ type: 'inside' }],
    xAxis: {
      type: 'value',
      name: '南航航线均价 (¥)',
      nameLocation: 'middle',
      nameGap: 28,
      nameTextStyle: { color: '#475569', fontSize: 12, fontWeight: 600 },
      scale: true,
      axisLabel: { color: '#64748B', formatter: '¥{value}' },
      splitLine: { lineStyle: { color: '#F1F5F9' } },
    },
    yAxis: {
      type: 'value',
      name: '单班客量代理 (人/班)',
      nameTextStyle: { color: '#475569', fontSize: 12, fontWeight: 600 },
      scale: true,
      axisLabel: { color: '#64748B' },
      splitLine: { lineStyle: { color: '#F1F5F9' } },
    },
    series: scSeries,
  }, true);
};
