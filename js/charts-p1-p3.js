/* ==========================================================
   Pages 1–3 Renderers: Executive Home, Overview, Price & Yield
   ========================================================== */

// ==================== PAGE 1: EXECUTIVE HOME ====================
window.renderHomePage = function () {
  const { state, fmtInt, fmtPct, fmtPrice, fmtYield } = window.CSNApp;
  const h = state.data.home;
  const ex = h.execSummary;
  const otpGapPp = ((h.csnOtp - h.marketOtp) * 100).toFixed(2);
  const y22 = h.yoy[0], y24 = h.yoy[h.yoy.length - 1];
  const priceGrowth = (((y24.csnPrice / y22.csnPrice) - 1) * 100).toFixed(1);

  document.getElementById('homeKpiGrid').innerHTML = `
    <div class="hero-kpi-card">
      <div class="hero-kpi-label">
        <span>南航航班规模</span>
        <span class="hero-kpi-delta">份额 ${fmtPct(h.flightShare, 1)}</span>
      </div>
      <div class="hero-kpi-val">${fmtInt(h.csnFlights)}</div>
      <div class="hero-kpi-sub">全国样本 ${(h.totalFlights / 1e4).toFixed(1)} 万班 · 均座级 ${h.csnAvgGauge} 座</div>
    </div>
    <div class="hero-kpi-card">
      <div class="hero-kpi-label">
        <span>航线网络广度</span>
        <span class="hero-kpi-delta good">覆盖 ${fmtPct(h.routeShare, 1)}</span>
      </div>
      <div class="hero-kpi-val">${fmtInt(h.csnRoutes)}</div>
      <div class="hero-kpi-sub">全国 ${fmtInt(h.totalRoutes)} 条航线 · 通达 ${h.csnCities} 城</div>
    </div>
    <div class="hero-kpi-card">
      <div class="hero-kpi-label">
        <span>客公里收益 Yield</span>
        <span class="hero-kpi-delta">价格指数 ${h.priceIndex.toFixed(4)}</span>
      </div>
      <div class="hero-kpi-val">${fmtYield(h.csnYield)}</div>
      <div class="hero-kpi-sub">均价 ${fmtPrice(h.csnPrice)}（22→24 涨幅 +${priceGrowth}%）</div>
    </div>
    <div class="hero-kpi-card">
      <div class="hero-kpi-label">
        <span>平均准点率 OTP</span>
        <span class="hero-kpi-delta good">+${otpGapPp} pp vs 行业</span>
      </div>
      <div class="hero-kpi-val">${fmtPct(h.csnOtp, 2)}</div>
      <div class="hero-kpi-sub">估算年化营收池 ¥${h.csnAnnualRevYi.toFixed(1)} 亿</div>
    </div>
  `;

  document.getElementById('homeTotalOppBadge').textContent = `预计年化增量营收空间：+¥${ex.totalOppYi.toFixed(2)} 亿`;

  document.getElementById('homeExecRecs').innerHTML = `
    <article class="exec-card" data-goto="routes" data-cat="Potential Routes" style="--accent:#7C3AED;">
      <div class="exec-head">
        <span class="exec-priority">PRIORITY 01 · 增量拓展</span>
        <span class="exec-impact">+¥${ex.potentialOppYi.toFixed(2)} 亿 / 年</span>
      </div>
      <h3>加密「潜力突破」航线黄金时刻，兑现准点口碑</h3>
      <p>筛选出 ${ex.potentialCount} 条南航份额低于 15%、但准点率领先市场超 +3pp 的高口碑航线。依托运营可靠性优势投放宽体/主流窄体与早晚高峰时刻，份额提升 +3pp 即可贡献最大单项增量。</p>
      <div class="exec-meta-row">
        <span class="exec-target">涉及 ${ex.potentialCount} 条潜力航线</span>
        <span class="exec-link">定位具体航线 →</span>
      </div>
    </article>

    <article class="exec-card" data-goto="routes" data-cat="At-Risk Core" style="--accent:#DC2626;">
      <div class="exec-head">
        <span class="exec-priority">PRIORITY 02 · 核心止血</span>
        <span class="exec-impact">+¥${ex.atRiskOppYi.toFixed(2)} 亿 / 年</span>
      </div>
      <h3>专项治理「高危核心」干线，阻断价格与准点失血</h3>
      <p>在长距核心干线中识别出 ${ex.atRiskCount} 条承压航线（价格指数跌破 0.96 或准点落后超 2pp）。优先调优地面过站与动态收益阈值，防止核心现金牛航线被竞对侵蚀。</p>
      <div class="exec-meta-row">
        <span class="exec-target">预警 ${ex.atRiskCount} 条高危核心线</span>
        <span class="exec-link">查看预警清单 →</span>
      </div>
    </article>

    <article class="exec-card" data-goto="price" style="--accent:#005BAC;">
      <div class="exec-head">
        <span class="exec-priority">PRIORITY 03 · 收益优化</span>
        <span class="exec-impact">+¥${(ex.premiumAndCoreOppYi + ex.competitiveOppYi).toFixed(2)} 亿 / 年</span>
      </div>
      <h3>守住高 Yield 商务溢价，在休闲线选择性动态跟价</h3>
      <p>南航最低价份额仅 ${fmtPct(h.csnLowestPriceShare, 1)} 且 2024 年价格指数升至 ${y24.priceIndex.toFixed(4)}。建议对稳健核心与溢价线精细提价 +1.5%，同时在低价竞争线减少无序内卷。</p>
      <div class="exec-meta-row">
        <span class="exec-target">覆盖定价与 Yield 结构</span>
        <span class="exec-link">进入定价与收益 →</span>
      </div>
    </article>
  `;
};

// ==================== PAGE 2: NETWORK & SCALE ====================
window.renderOverviewPage = function () {
  const { state, ZONE_ZH, ZONE_COLORS, fmtInt, fmtWan, fmtPct, fmtYield, getChart } = window.CSNApp;
  const ov = state.data.overview;
  const yKey = state.filters.ovYear;
  const zKey = state.filters.ovZone;
  const kpi = ov.kpis[`${yKey}|${zKey}`] || ov.kpis['All|All'];

  const yLabel = yKey === 'All' ? '2022–2024' : `${yKey} 年`;
  const zLabel = ZONE_ZH[zKey] || zKey;
  const leverage = (kpi.routeShare / Math.max(kpi.flightShare, 0.001)).toFixed(1);
  document.getElementById('ovInsightStrip').innerHTML =
    `<strong>${yLabel} · ${zLabel}</strong>：南航以 <strong>${fmtPct(kpi.flightShare, 1)}</strong> 航班份额撬动 <strong>${fmtPct(kpi.routeShare, 1)}</strong> 航线覆盖（网络广度杠杆 <strong>${leverage}×</strong>），准点率 <strong>${fmtPct(kpi.csnOtp, 2)}</strong>，呈现典型的“广覆盖枢纽网络”优势。`;

  const otpGap = (kpi.csnOtp - kpi.marketOtp) * 100;
  document.getElementById('ovKpiRow').innerHTML = `
    <div class="kpi-card">
      <div class="kpi-top"><span class="kpi-label">航线覆盖份额</span><span class="kpi-delta pos">网络杠杆 ${leverage}×</span></div>
      <div class="kpi-value">${fmtPct(kpi.routeShare, 1)}</div>
      <div class="kpi-sub">${fmtInt(kpi.csnRoutes)} / ${fmtInt(kpi.totalRoutes)} 条国内航线</div>
      <div class="kpi-bar-track"><div class="kpi-bar-fill" style="width:${Math.min(kpi.routeShare * 100, 100)}%;background:#0D9488;"></div></div>
    </div>
    <div class="kpi-card">
      <div class="kpi-top"><span class="kpi-label">航班量份额</span><span class="kpi-delta blue">规模第一梯队</span></div>
      <div class="kpi-value">${fmtPct(kpi.flightShare, 1)}</div>
      <div class="kpi-sub">${fmtInt(kpi.csnFlights)} / ${fmtInt(kpi.totalFlights)} 班</div>
      <div class="kpi-bar-track"><div class="kpi-bar-fill" style="width:${Math.min(kpi.flightShare * 100, 100)}%;"></div></div>
    </div>
    <div class="kpi-card">
      <div class="kpi-top"><span class="kpi-label">可供座位数份额</span><span class="kpi-delta">${fmtWan(kpi.csnPax)} 座</span></div>
      <div class="kpi-value">${fmtPct(kpi.paxShare, 1)}</div>
      <div class="kpi-sub">市场总可供座位 ${fmtWan(kpi.totalPax)}</div>
      <div class="kpi-bar-track"><div class="kpi-bar-fill" style="width:${Math.min(kpi.paxShare * 100, 100)}%;background:#1D7AE0;"></div></div>
    </div>
    <div class="kpi-card">
      <div class="kpi-top"><span class="kpi-label">区域平均准点率</span><span class="kpi-delta ${otpGap >= 0 ? 'pos' : 'neg'}">${otpGap >= 0 ? '+' : ''}${otpGap.toFixed(2)} pp</span></div>
      <div class="kpi-value">${fmtPct(kpi.csnOtp, 2)}</div>
      <div class="kpi-sub">对比同范围市场均值 ${fmtPct(kpi.marketOtp, 2)}</div>
      <div class="kpi-bar-track"><div class="kpi-bar-fill" style="width:${Math.min(kpi.csnOtp * 100, 100)}%;"></div></div>
    </div>
  `;

  // 1. Treemap
  const provList = (ov.provinces[yKey] || []).filter((p) => zKey === 'All' || p.zone === zKey);
  const byZone = {};
  provList.forEach((p) => {
    if (!byZone[p.zone]) byZone[p.zone] = [];
    byZone[p.zone].push({
      name: p.province.replace(/(省|市|壮族自治区|维吾尔自治区|回族自治区|自治区)$/g, ''),
      fullName: p.province, zone: p.zone, value: p.flights, pax: p.pax, routes: p.routes, otp: p.otp, yld: p.yield,
    });
  });
  const treeSeries = Object.keys(byZone).map((z) => ({
    name: ZONE_ZH[z],
    itemStyle: { color: ZONE_COLORS[z], borderColor: '#FFFFFF', borderWidth: 2, gapWidth: 2 },
    children: byZone[z].sort((a, b) => b.value - a.value),
  }));

  getChart('chartOvTreemap').setOption({
    tooltip: {
      backgroundColor: '#0F172A', borderWidth: 0, textStyle: { color: '#F8FAFC', fontSize: 12 },
      formatter: (p) => {
        const d = p.data;
        if (!d || !d.fullName) return `<strong>${p.name}</strong><br/>南航航班：${fmtInt(p.value)} 班`;
        return `<strong>${d.fullName}</strong> (${ZONE_ZH[d.zone]})<br/>
          航班量：<b>${fmtInt(d.value)}</b> 班 · 航线 <b>${fmtInt(d.routes)}</b> 条<br/>
          客公里收益：<b>${fmtYield(d.yld)}</b> · 准点率 <b>${fmtPct(d.otp, 1)}</b>`;
      },
    },
    series: [{
      type: 'treemap', left: 4, right: 4, top: 4, bottom: 4, roam: false, nodeClick: false, breadcrumb: { show: false },
      upperLabel: { show: true, height: 22, color: '#FFFFFF', fontWeight: 700, fontSize: 11.5, padding: [0, 6] },
      label: {
        show: true, formatter: (p) => `${p.name}\n${(p.value / 1000).toFixed(1)}k`,
        fontSize: 11, fontWeight: 600, lineHeight: 15, color: '#FFFFFF',
        textShadowColor: 'rgba(8, 24, 46, 0.5)', textShadowBlur: 3,
      },
      levels: [
        { itemStyle: { borderColor: '#FFFFFF', borderWidth: 3, gapWidth: 3 } },
        { colorSaturation: [0.68, 0.92], itemStyle: { borderColor: '#FFFFFF', borderWidth: 1.5, gapWidth: 1.5 } },
      ],
      data: treeSeries,
    }],
  }, true);

  // 2. Top 10 Routes
  const topRt = (ov.topRoutes[`${yKey}|${zKey}`] || []).slice(0, 10).reverse();
  getChart('chartOvTopRoutes').setOption({
    tooltip: {
      trigger: 'axis', axisPointer: { type: 'shadow' }, backgroundColor: '#0F172A', borderWidth: 0, textStyle: { color: '#F8FAFC', fontSize: 12 },
      formatter: (params) => {
        const r = topRt[params[0].dataIndex];
        return `<strong>${r.route}</strong><br/>
          南航航班：<b>${fmtInt(r.flights)}</b> 班 · 座位 ${fmtWan(r.pax)}<br/>
          均价 <b>¥${Math.round(r.avgPrice)}</b> · Yield <b>${fmtYield(r.avgYield)}</b> · 准点 <b>${fmtPct(r.avgOtp, 1)}</b>`;
      },
    },
    grid: { left: 8, right: 52, top: 8, bottom: 8, containLabel: true },
    xAxis: { type: 'value', axisLabel: { color: '#64748B', fontSize: 11 }, splitLine: { lineStyle: { color: '#F1F5F9' } } },
    yAxis: {
      type: 'category', data: topRt.map((r) => r.route),
      axisLabel: { color: '#1E293B', fontSize: 11.5, fontWeight: 500 },
      axisLine: { lineStyle: { color: '#E2E8F0' } }, axisTick: { show: false },
    },
    series: [{
      type: 'bar', barWidth: 15,
      data: topRt.map((r, i) => ({
        value: r.flights,
        itemStyle: { borderRadius: [0, 5, 5, 0], color: i >= topRt.length - 3 ? '#005BAC' : '#60A5FA' },
      })),
      label: { show: true, position: 'right', formatter: (p) => fmtInt(p.value), color: '#334155', fontSize: 11, fontWeight: 600 },
    }],
  }, true);

  // 3. Monthly Trend
  const yearsShow = yKey === 'All' ? [2022, 2023, 2024] : [Number(yKey)];
  const yearColors = { 2022: '#94A3B8', 2023: '#0D9488', 2024: '#005BAC' };
  const months = Array.from({ length: 12 }, (_, i) => i + 1);
  getChart('chartOvMonthly').setOption({
    tooltip: {
      trigger: 'axis', backgroundColor: '#0F172A', borderWidth: 0, textStyle: { color: '#F8FAFC', fontSize: 12 },
      valueFormatter: (v) => fmtWan(v) + ' 座',
    },
    legend: { top: 0, right: 4, textStyle: { color: '#475569', fontSize: 12 } },
    grid: { left: 8, right: 14, top: 34, bottom: 10, containLabel: true },
    xAxis: {
      type: 'category', boundaryGap: false, data: months.map((m) => `${m}月`),
      axisLabel: { color: '#475569', fontSize: 11.5 }, axisLine: { lineStyle: { color: '#CBD5E1' } },
    },
    yAxis: {
      type: 'value', axisLabel: { color: '#64748B', fontSize: 11, formatter: (v) => (v / 1e4).toFixed(0) + '万' },
      splitLine: { lineStyle: { color: '#F1F5F9' } },
    },
    series: yearsShow.map((yr) => ({
      name: `${yr} 年`, type: 'line', smooth: 0.35, symbol: 'circle', symbolSize: 5,
      lineStyle: { width: yr === 2024 ? 3 : 2, color: yearColors[yr] },
      itemStyle: { color: yearColors[yr] },
      areaStyle: yr === 2024 ? {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(0,91,172,0.18)' }, { offset: 1, color: 'rgba(0,91,172,0.01)' },
        ]),
      } : undefined,
      data: months.map((m) => ov.monthly.filter((r) => r.year === yr && r.month === m && (zKey === 'All' || r.zone === zKey)).reduce((a, r) => a + r.pax, 0)),
    })),
  }, true);

  // 4. Zone Flows Sankey
  const flows = (ov.zoneFlows[yKey] || []).filter((f) => zKey === 'All' || f.source === zKey);
  const srcNodes = [...new Set(flows.map((f) => f.source))].map((z) => ({
    name: `出发·${ZONE_ZH[z].replace('地区', '')}`, itemStyle: { color: ZONE_COLORS[z], borderWidth: 0 },
  }));
  const dstNodes = [...new Set(flows.map((f) => f.target))].map((z) => ({
    name: `到达·${ZONE_ZH[z].replace('地区', '')}`, itemStyle: { color: ZONE_COLORS[z], borderWidth: 0 },
  }));
  getChart('chartOvSankey').setOption({
    tooltip: {
      trigger: 'item', backgroundColor: '#0F172A', borderWidth: 0, textStyle: { color: '#F8FAFC', fontSize: 12 },
      formatter: (p) => p.dataType === 'edge'
        ? `<strong>${p.data.source} → ${p.data.target}</strong><br/>航线数：<b>${fmtInt(p.data.value)}</b> 条 · 航班 <b>${fmtInt(p.data.flights)}</b> 班`
        : `<strong>${p.name}</strong><br/>关联航线：<b>${fmtInt(p.value)}</b> 条`,
    },
    series: [{
      type: 'sankey', left: 10, right: 86, top: 12, bottom: 12, nodeWidth: 14, nodeGap: 14, draggable: false,
      emphasis: { focus: 'adjacency' },
      lineStyle: { color: 'gradient', curveness: 0.48, opacity: 0.38 },
      label: { color: '#1E293B', fontSize: 12, fontWeight: 600 },
      data: [...srcNodes, ...dstNodes],
      links: flows.map((f) => ({
        source: `出发·${ZONE_ZH[f.source].replace('地区', '')}`,
        target: `到达·${ZONE_ZH[f.target].replace('地区', '')}`,
        value: f.routes, flights: f.flights,
      })),
    }],
  }, true);
};

// ==================== PAGE 3: PRICE, YIELD & YoY ====================
window.renderPricePage = function () {
  const { state, ZONES, ZONE_ZH, ZONE_COLORS, AIRLINE_COLORS, fmtInt, fmtPct, fmtPrice, fmtYield, getChart } = window.CSNApp;
  const pr = state.data.price;
  const yoy = state.data.home.yoy;
  const yKey = state.filters.prYear;
  const zKey = state.filters.prZone;
  const zMetric = state.filters.prZoneMetric;
  const deepMode = state.filters.prDeepMode;
  const kpi = pr.kpis[`${yKey}|${zKey}`] || pr.kpis['All|All'];

  const diffPct = ((kpi.priceIndex - 1) * 100).toFixed(2);
  const y22 = yoy[0], y24 = yoy[yoy.length - 1];
  const yoyP = (((y24.csnPrice / y22.csnPrice) - 1) * 100).toFixed(1);

  document.getElementById('prInsightStrip').innerHTML =
    `南航均价 <strong>${fmtPrice(kpi.csnAvgPrice)}</strong>（指数 <strong>${kpi.priceIndex.toFixed(4)}</strong>），客公里收益 <strong>${fmtYield(kpi.csnYield)}</strong>，但最低价份额仅 <strong>${fmtPct(kpi.lowestPriceShare, 1)}</strong>；2022→2024 票价累计上涨 <strong>+${yoyP}%</strong> 且溢价持续走强，证明南航坚持不打无序低价战。`;

  document.getElementById('prKpiRow').innerHTML = `
    <div class="kpi-card">
      <div class="kpi-top"><span class="kpi-label">价格指数 Price Index</span><span class="kpi-delta blue">${diffPct >= 0 ? '+' : ''}${diffPct}% vs 市场</span></div>
      <div class="kpi-value">${kpi.priceIndex.toFixed(4)}</div>
      <div class="kpi-sub">南航 ${fmtPrice(kpi.csnAvgPrice)} vs 行业 ${fmtPrice(kpi.marketAvgPrice)}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-top"><span class="kpi-label">客公里收益 Yield</span><span class="kpi-delta">行业 ${fmtYield(kpi.marketYield)}</span></div>
      <div class="kpi-value">${fmtYield(kpi.csnYield)}</div>
      <div class="kpi-sub">剔除航距影响后的真实单位定价能力</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-top"><span class="kpi-label">最低价份额</span><span class="kpi-delta">克制价格战</span></div>
      <div class="kpi-value">${fmtPct(kpi.lowestPriceShare, 1)}</div>
      <div class="kpi-sub">${fmtInt(kpi.csnLowestFlights)} / ${fmtInt(kpi.allLowestFlights)} 最低价班次</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-top"><span class="kpi-label">2022→2024 票价涨幅</span><span class="kpi-delta pos">溢价走强</span></div>
      <div class="kpi-value">+${yoyP}%</div>
      <div class="kpi-sub">价格指数由 ${y22.priceIndex.toFixed(4)} 升至 ${y24.priceIndex.toFixed(4)}</div>
    </div>
  `;

  // Chart 1: Zone x Airline (Toggle Price vs Yield!)
  const zaRaw = pr.zoneAirline[yKey] || [];
  const zonesShow = zKey === 'All' ? ZONES : [zKey];
  const isYield = zMetric === 'yield';
  getChart('chartPrZoneAirline').setOption({
    tooltip: {
      trigger: 'axis', axisPointer: { type: 'shadow' }, backgroundColor: '#0F172A', borderWidth: 0, textStyle: { color: '#F8FAFC', fontSize: 12 },
      valueFormatter: (v) => isYield ? `¥${Number(v).toFixed(2)}/km` : `¥${v}`,
    },
    legend: { top: 0, left: 0, textStyle: { color: '#475569', fontSize: 11.5 }, itemWidth: 11, itemHeight: 10 },
    grid: { left: 10, right: 12, top: 62, bottom: 8, containLabel: true },
    xAxis: {
      type: 'category', data: zonesShow.map((z) => ZONE_ZH[z]),
      axisLabel: { color: '#1E293B', fontSize: 12, fontWeight: 600 }, axisLine: { lineStyle: { color: '#CBD5E1' } },
    },
    yAxis: {
      type: 'value', name: isYield ? 'Yield (¥/km)' : '均价 (¥)', nameGap: 14,
      nameTextStyle: { color: '#64748B', fontSize: 11, align: 'left' },
      min: isYield ? 0.3 : 400,
      axisLabel: { color: '#64748B', fontSize: 11, formatter: isYield ? '¥{value}' : '¥{value}' },
      splitLine: { lineStyle: { color: '#F1F5F9' } },
    },
    series: pr.airlines.map((al) => ({
      name: al, type: 'bar', barGap: '12%', barMaxWidth: 20,
      itemStyle: { color: AIRLINE_COLORS[al] || '#64748B', borderRadius: [4, 4, 0, 0], opacity: al === '南方航空' ? 1 : 0.75 },
      emphasis: { focus: 'series' },
      data: zonesShow.map((z) => {
        const m = zaRaw.find((r) => r.zone === z && r.airline === al);
        return m ? (isYield ? Number(m.avgYield.toFixed(2)) : Math.round(m.avgPrice)) : 0;
      }),
    })),
  }, true);

  // Chart 2: Top 12 Busy Routes Lowest Price Share
  const lpList = (pr.topLowest[`${yKey}|${zKey}`] || []).slice(0, 12).reverse();
  const avgPct = Number((kpi.lowestPriceShare * 100).toFixed(1));
  getChart('chartPrLowestShare').setOption({
    tooltip: {
      trigger: 'axis', axisPointer: { type: 'shadow' }, backgroundColor: '#0F172A', borderWidth: 0, textStyle: { color: '#F8FAFC', fontSize: 12 },
      formatter: (params) => {
        const r = lpList[params[0].dataIndex];
        return `<strong>${r.route}</strong><br/>
          最低价占比：<b>${fmtPct(r.lowestShare, 1)}</b><br/>
          南航 ${fmtPrice(r.csnPrice)} vs 市场 ${fmtPrice(r.marketPrice)} · Yield ${fmtYield(r.csnYield)}`;
      },
    },
    grid: { left: 8, right: 52, top: 44, bottom: 10, containLabel: true },
    xAxis: {
      type: 'value', max: (v) => Math.max(40, Math.ceil(v.max / 10) * 10 + 5),
      axisLabel: { color: '#64748B', fontSize: 11, formatter: '{value}%' }, splitLine: { lineStyle: { color: '#F1F5F9' } },
    },
    yAxis: {
      type: 'category', data: lpList.map((r) => r.route),
      axisLabel: { color: '#1E293B', fontSize: 11.5, fontWeight: 500 },
      axisLine: { lineStyle: { color: '#E2E8F0' } }, axisTick: { show: false },
    },
    series: [{
      type: 'bar', barWidth: 14,
      data: lpList.map((r) => {
        const pct = Number((r.lowestShare * 100).toFixed(1));
        return { value: pct, itemStyle: { borderRadius: [0, 5, 5, 0], color: pct >= avgPct ? '#005BAC' : '#94A3B8' } };
      }),
      label: {
        show: true, position: 'right', formatter: '{c}%', color: '#334155', fontSize: 11, fontWeight: 600,
        backgroundColor: 'rgba(255,255,255,0.88)', padding: [1, 3], borderRadius: 3,
      },
      markLine: {
        symbol: 'none', lineStyle: { color: '#DC2626', type: 'dashed', width: 1.4 },
        label: {
          formatter: `均值 ${avgPct}%`, color: '#DC2626', backgroundColor: '#FEF2F2',
          borderColor: '#FECACA', borderWidth: 1, borderRadius: 4, padding: [2, 6],
          fontSize: 11, fontWeight: 700, position: 'end', distance: 12,
        },
        data: [{ xAxis: avgPct }],
      },
    }],
  }, true);

  // Chart 3: Multi-Perspective Deep Card (Yield vs Distance | Price vs Gauge | 2022-2024 YoY)
  const scRaw = pr.scatter[`${yKey}|${zKey}`] || [];
  const cDeep = getChart('chartPrDeep');
  const titleEl = document.getElementById('prDeepTitle');
  const subEl = document.getElementById('prDeepSub');

  if (deepMode === 'yieldDist') {
    titleEl.textContent = '头部航线客公里收益（Yield）与航距关系';
    subEl.textContent = '气泡大小代表估算年化营收，观察航距收益衰减曲线并识别高 Yield 明星干线';
    const maxRev = Math.max(...scRaw.map((r) => r.estAnnualRevWan), 1);
    const avgYld = scRaw.length ? scRaw.reduce((s, r) => s + r.csnYield, 0) / scRaw.length : 0.65;
    const avgDist = scRaw.length ? scRaw.reduce((s, r) => s + r.distance, 0) / scRaw.length : 1400;
    const series = ZONES.map((z) => ({
      name: ZONE_ZH[z], type: 'scatter',
      itemStyle: { color: ZONE_COLORS[z], opacity: 0.82, borderColor: '#FFFFFF', borderWidth: 1.5 },
      symbolSize: (d) => 12 + Math.sqrt(d[2] / maxRev) * 32,
      label: { show: true, formatter: (p) => (p.data[2] > maxRev * 0.48 ? p.data[3] : ''), position: 'top', fontSize: 10.5, color: '#1E293B', fontWeight: 600 },
      data: scRaw.filter((r) => r.zone === z && r.distance > 0).map((r) => [r.distance, r.csnYield, r.estAnnualRevWan, r.route, r.csnPrice, r.avgGauge, r.csnOtp]),
    }));
    if (series.length) {
      series[0].markLine = {
        silent: true, symbol: 'none', lineStyle: { color: '#94A3B8', type: 'dashed', width: 1.2 },
        data: [
          { xAxis: Math.round(avgDist), label: { position: 'insideEndTop', formatter: `均距 ${Math.round(avgDist)}km`, color: '#475569', fontSize: 10.5 } },
          { yAxis: Number(avgYld.toFixed(2)), label: { position: 'insideEndTop', formatter: `均值 ¥${avgYld.toFixed(2)}/km`, color: '#475569', fontSize: 10.5 } },
        ],
      };
    }
    cDeep.setOption({
      tooltip: {
        trigger: 'item', backgroundColor: '#0F172A', borderWidth: 0, textStyle: { color: '#F8FAFC', fontSize: 12 },
        formatter: (p) => {
          const d = p.data; if (!d) return '';
          return `<strong>${d[3]}</strong> (${p.seriesName})<br/>
            航距：<b>${fmtInt(d[0])} km</b> · Yield：<b>¥${Number(d[1]).toFixed(2)}/km</b><br/>
            南航均价：<b>¥${Math.round(d[4])}</b> · 估算年营收 <b>¥${(d[2] / 1e4).toFixed(2)} 亿</b><br/>
            平均机型座级：<b>${Number(d[5]).toFixed(0)} 座</b> · 准点率 ${fmtPct(d[6], 1)}`;
        },
      },
      legend: { top: 0, right: 8, textStyle: { color: '#475569', fontSize: 12 } },
      grid: { left: 20, right: 24, top: 44, bottom: 28, containLabel: true },
      dataZoom: [{ type: 'inside' }],
      xAxis: { type: 'value', name: '航线里程 (km)', nameLocation: 'middle', nameGap: 26, scale: true, axisLabel: { color: '#64748B' }, splitLine: { lineStyle: { color: '#F1F5F9' } } },
      yAxis: { type: 'value', name: '客公里收益 Yield (¥/km)', nameGap: 14, nameTextStyle: { align: 'left', color: '#475569', fontSize: 11.5 }, scale: true, axisLabel: { color: '#64748B', formatter: '¥{value}' }, splitLine: { lineStyle: { color: '#F1F5F9' } } },
      series,
    }, true);
  } else if (deepMode === 'priceGauge') {
    titleEl.textContent = '头部航线均价 vs 平均机型座级（运力投放匹配）';
    subEl.textContent = '气泡大小代表总可供座位，审视高价干线是否匹配宽体/高座级运力投放';
    const maxPax = Math.max(...scRaw.map((r) => r.csnPax), 1);
    const avgX = scRaw.length ? scRaw.reduce((s, r) => s + r.csnPrice, 0) / scRaw.length : 866;
    const avgY = scRaw.length ? scRaw.reduce((s, r) => s + r.avgGauge, 0) / scRaw.length : 190;
    const series = ZONES.map((z) => ({
      name: ZONE_ZH[z], type: 'scatter',
      itemStyle: { color: ZONE_COLORS[z], opacity: 0.82, borderColor: '#FFFFFF', borderWidth: 1.5 },
      symbolSize: (d) => 12 + Math.sqrt(d[2] / maxPax) * 32,
      label: { show: true, formatter: (p) => (p.data[2] > maxPax * 0.48 ? p.data[3] : ''), position: 'top', fontSize: 10.5, color: '#1E293B', fontWeight: 600 },
      data: scRaw.filter((r) => r.zone === z).map((r) => [r.csnPrice, r.avgGauge, r.csnPax, r.route, r.priceIndex, r.csnFlights, r.csnYield]),
    }));
    if (series.length) {
      series[0].markLine = {
        silent: true, symbol: 'none', lineStyle: { color: '#94A3B8', type: 'dashed', width: 1.2 },
        data: [
          { xAxis: Math.round(avgX), label: { position: 'insideEndTop', formatter: `均价 ¥${Math.round(avgX)}`, color: '#475569', fontSize: 10.5 } },
          { yAxis: Math.round(avgY), label: { position: 'insideEndTop', formatter: `均座级 ${Math.round(avgY)}座`, color: '#475569', fontSize: 10.5 } },
        ],
      };
    }
    cDeep.setOption({
      tooltip: {
        trigger: 'item', backgroundColor: '#0F172A', borderWidth: 0, textStyle: { color: '#F8FAFC', fontSize: 12 },
        formatter: (p) => {
          const d = p.data; if (!d) return '';
          return `<strong>${d[3]}</strong> (${p.seriesName})<br/>
            南航均价：<b>¥${Math.round(d[0])}</b> (指数 ${Number(d[4]).toFixed(2)} · Yield ¥${Number(d[6]).toFixed(2)}/km)<br/>
            平均机型座级：<b>${Number(d[1]).toFixed(1)} 座/班</b> · 航班 ${fmtInt(d[5])} 班`;
        },
      },
      legend: { top: 0, right: 8, textStyle: { color: '#475569', fontSize: 12 } },
      grid: { left: 16, right: 24, top: 36, bottom: 28, containLabel: true },
      dataZoom: [{ type: 'inside' }],
      xAxis: { type: 'value', name: '南航航线均价 (¥)', nameLocation: 'middle', nameGap: 26, scale: true, axisLabel: { color: '#64748B', formatter: '¥{value}' }, splitLine: { lineStyle: { color: '#F1F5F9' } } },
      yAxis: { type: 'value', name: '平均机型座级 (座/班)', scale: true, axisLabel: { color: '#64748B' }, splitLine: { lineStyle: { color: '#F1F5F9' } } },
      series,
    }, true);
  } else {
    // 2022–2024 Airline YoY Price Evolution
    titleEl.textContent = '2022–2024 主要航司均价演变趋势（YoY 动态对标）';
    subEl.textContent = '追踪三年周期内各大航司票价走势，验证南航与三大航/低成本航司的价差演变';
    const yrs = [2022, 2023, 2024];
    cDeep.setOption({
      tooltip: {
        trigger: 'axis', backgroundColor: '#0F172A', borderWidth: 0, textStyle: { color: '#F8FAFC', fontSize: 12 },
        valueFormatter: (v) => `¥${Math.round(v)}`,
      },
      legend: { top: 0, right: 8, textStyle: { color: '#475569', fontSize: 12 } },
      grid: { left: 16, right: 24, top: 40, bottom: 16, containLabel: true },
      xAxis: { type: 'category', data: yrs.map((y) => `${y} 年`), axisLabel: { color: '#1E293B', fontSize: 12.5, fontWeight: 600 } },
      yAxis: { type: 'value', name: '年均票价 (¥)', min: 600, axisLabel: { color: '#64748B', formatter: '¥{value}' }, splitLine: { lineStyle: { color: '#F1F5F9' } } },
      series: pr.airlines.map((al) => ({
        name: al, type: 'line', smooth: 0.25, symbolSize: al === '南方航空' ? 9 : 6,
        lineStyle: { width: al === '南方航空' ? 3.5 : 2, color: AIRLINE_COLORS[al] || '#64748B' },
        itemStyle: { color: AIRLINE_COLORS[al] || '#64748B' },
        data: yrs.map((yr) => {
          const m = pr.airlineYoy.find((r) => r.year === yr && r.airline === al);
          return m ? m.avgPrice : null;
        }),
      })),
    }, true);
  }
};
