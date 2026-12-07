/* ==========================================================
   CSN Aviation Analytics Dashboard - Core App & State Engine
   ========================================================== */

window.CSNApp = (function () {
  const ZONES = ['Eastern Region', 'Western Region', 'Central Region', 'Northeast Region'];
  const ZONE_ZH = {
    'All': '全国',
    'Eastern Region': '东部地区',
    'Western Region': '西部地区',
    'Central Region': '中部地区',
    'Northeast Region': '东北地区',
  };
  const ZONE_SHORT = {
    'Eastern Region': '东部 Eastern',
    'Western Region': '西部 Western',
    'Central Region': '中部 Central',
    'Northeast Region': '东北 Northeast',
  };
  const ZONE_COLORS = {
    'Eastern Region': '#005BAC',
    'Western Region': '#0D9488',
    'Central Region': '#D97706',
    'Northeast Region': '#7C3AED',
  };
  const AIRLINE_COLORS = {
    '南方航空': '#005BAC',
    '中国国航': '#DC2626',
    '东方航空': '#0D9488',
    '上海航空': '#6366F1',
    '春秋航空': '#D97706',
    '首都航空': '#64748B',
    '扬子江航空': '#8B5CF6',
    '深圳航空': '#0891B2',
    '厦门航空': '#0284C7',
    '海南航空': '#EA580C',
    '山东航空': '#4F46E5',
    '四川航空': '#E11D48',
  };
  const CAT_META = {
    'Core Routes':        { zh: '核心干线', color: '#005BAC', bg: '#EFF6FF', desc: '里程>1000km 且份额≥25%', action: '精细收益管理 · 稳固核心枢纽份额' },
    'Premium Routes':     { zh: '溢价标杆', color: '#D97706', bg: '#FEF3C7', desc: '价格指数≥1.1 且准点优势≥5%', action: '梯次提价与商务增值 · 强化准点品牌' },
    'Competitive Routes': { zh: '低价竞争', color: '#0D9488', bg: '#CCFBF1', desc: '最低价份额≥40%', action: '动态收益优化 · 避免过度低价内耗' },
    'Potential Routes':   { zh: '潜力突破', color: '#7C3AED', bg: '#F3E8FF', desc: '份额<15% 但准点优势>3%', action: '加密黄金时刻 · 借准点口碑抢占份额' },
    'Standard Routes':    { zh: '常规均衡', color: '#64748B', bg: '#F1F5F9', desc: '其余均衡竞争航线', action: '选择性动态跟价 · 提升休闲客流转化' },
  };

  const state = {
    data: null,
    geojson: null,
    currentPage: 'home',
    charts: {},
    renderedPages: {},
    filters: {
      ovYear: 'All',
      ovZone: 'All',
      prYear: 'All',
      prZone: 'All',
      opsWeekend: 'All',
      opsPrime: 'All',
      opsSlot: 'All',
      opsRadarMode: 'radar',
      regZone: 'All',
      regMapMetric: 'csnFlightShare',
      rtCategory: 'All',
      rtProvince: 'All',
      rtCity: 'All',
      rtSearch: '',
      rtSort: 'totalFlights',
    },
  };

  // Format helpers
  const fmtInt = (n) => Math.round(n || 0).toLocaleString('en-US');
  const fmtWan = (n) => {
    if (n >= 1e8) return (n / 1e8).toFixed(2) + ' 亿';
    if (n >= 1e4) return (n / 1e4).toFixed(1) + ' 万';
    return fmtInt(n);
  };
  const fmtPct = (v, d = 1) => ((v || 0) * 100).toFixed(d) + '%';
  const fmtPrice = (v) => '¥' + Math.round(v || 0).toLocaleString('en-US');

  function getChart(domId) {
    const el = document.getElementById(domId);
    if (!el) return null;
    let inst = echarts.getInstanceByDom(el);
    if (!inst) {
      inst = echarts.init(el, null, { renderer: 'canvas' });
      state.charts[domId] = inst;
    }
    return inst;
  }

  function resizeVisibleCharts() {
    Object.values(state.charts).forEach((inst) => {
      if (inst && !inst.isDisposed()) {
        try { inst.resize(); } catch (_) {}
      }
    });
  }

  function switchPage(pageId, pushHash = true) {
    const valid = ['home', 'overview', 'price', 'operations', 'regional', 'routes'];
    if (!valid.includes(pageId)) pageId = 'home';
    state.currentPage = pageId;

    document.querySelectorAll('.page-view').forEach((sec) => {
      sec.classList.toggle('active', sec.id === 'page-' + pageId);
    });
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.page === pageId);
    });

    // Close mobile sidebar if open
    const sb = document.getElementById('sidebar');
    if (sb) sb.classList.remove('open');

    if (pushHash && window.location.hash !== '#' + pageId) {
      history.replaceState(null, '', '#' + pageId);
    }

    // Scroll top
    window.scrollTo({ top: 0, behavior: 'instant' });

    if (state.data) {
      renderPage(pageId);
      requestAnimationFrame(() => resizeVisibleCharts());
      setTimeout(resizeVisibleCharts, 120);
    }
  }

  function renderPage(pageId) {
    if (!state.data) return;
    if (pageId === 'home' && window.renderHomePage) window.renderHomePage();
    if (pageId === 'overview' && window.renderOverviewPage) window.renderOverviewPage();
    if (pageId === 'price' && window.renderPricePage) window.renderPricePage();
    if (pageId === 'operations' && window.renderOperationsPage) window.renderOperationsPage();
    if (pageId === 'regional' && window.renderRegionalPage) window.renderRegionalPage();
    if (pageId === 'routes' && window.renderRoutesPage) window.renderRoutesPage();
  }

  function bindPillGroup(containerId, onSelect) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn || !el.contains(btn)) return;
      el.querySelectorAll('button').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      onSelect(btn.dataset.val || btn.dataset.mode || btn.dataset.city);
    });
  }

  function bindEvents() {
    // Sidebar nav
    document.getElementById('navList').addEventListener('click', (e) => {
      const btn = e.target.closest('.nav-item');
      if (btn) switchPage(btn.dataset.page);
    });

    // Home story cards & CTA buttons
    document.addEventListener('click', (e) => {
      const goto = e.target.closest('[data-goto]');
      if (goto) switchPage(goto.dataset.goto);
    });

    // Mobile drawer
    const menuBtn = document.getElementById('mobileMenuBtn');
    if (menuBtn) {
      menuBtn.addEventListener('click', () => {
        document.getElementById('sidebar').classList.toggle('open');
      });
    }

    // Page 2 filters
    bindPillGroup('ovYearFilter', (v) => { state.filters.ovYear = v; renderPage('overview'); });
    document.getElementById('ovZoneFilter').addEventListener('change', (e) => {
      state.filters.ovZone = e.target.value;
      renderPage('overview');
    });

    // Page 3 filters
    bindPillGroup('prYearFilter', (v) => { state.filters.prYear = v; renderPage('price'); });
    document.getElementById('prZoneFilter').addEventListener('change', (e) => {
      state.filters.prZone = e.target.value;
      renderPage('price');
    });

    // Page 4 filters
    bindPillGroup('opsWeekendFilter', (v) => { state.filters.opsWeekend = v; renderPage('operations'); });
    bindPillGroup('opsPrimeFilter', (v) => { state.filters.opsPrime = v; renderPage('operations'); });
    document.getElementById('opsSlotFilter').addEventListener('change', (e) => {
      state.filters.opsSlot = e.target.value;
      renderPage('operations');
    });
    bindPillGroup('opsRadarToggle', (m) => {
      state.filters.opsRadarMode = m;
      renderPage('operations');
    });

    // Page 5 filters
    bindPillGroup('regZoneFilter', (v) => { state.filters.regZone = v; renderPage('regional'); });
    document.getElementById('regMapMetric').addEventListener('change', (e) => {
      state.filters.regMapMetric = e.target.value;
      renderPage('regional');
    });

    // Page 6 filters
    document.getElementById('rtCategoryFilter').addEventListener('change', (e) => {
      state.filters.rtCategory = e.target.value;
      renderPage('routes');
    });
    document.getElementById('rtProvinceFilter').addEventListener('change', (e) => {
      state.filters.rtProvince = e.target.value;
      if (e.target.value !== 'All') {
        state.filters.rtCity = 'All';
        syncHubPills('All');
      }
      renderPage('routes');
    });
    document.getElementById('rtSearchInput').addEventListener('input', (e) => {
      state.filters.rtSearch = e.target.value.trim();
      renderPage('routes');
    });
    document.getElementById('rtSortSelect').addEventListener('change', (e) => {
      state.filters.rtSort = e.target.value;
      renderPage('routes');
    });
    bindPillGroup('rtHubPills', (city) => {
      state.filters.rtCity = city;
      if (city !== 'All') {
        state.filters.rtProvince = 'All';
        document.getElementById('rtProvinceFilter').value = 'All';
      }
      renderPage('routes');
    });

    window.addEventListener('resize', resizeVisibleCharts);
    window.addEventListener('hashchange', () => {
      const h = (window.location.hash || '#home').replace('#', '');
      switchPage(h, false);
    });
  }

  function syncHubPills(city) {
    document.querySelectorAll('#rtHubPills .pill').forEach((b) => {
      b.classList.toggle('active', b.dataset.city === city);
    });
  }

  function populateProvinceDropdown() {
    const sel = document.getElementById('rtProvinceFilter');
    const provs = [...new Set(state.data.routes.routes.map((r) => r.depProvince))].sort();
    provs.forEach((p) => {
      const opt = document.createElement('option');
      opt.value = p;
      opt.textContent = p;
      sel.appendChild(opt);
    });
  }

  async function init() {
    bindEvents();
    try {
      const [dataRes, geoRes] = await Promise.all([
        fetch('./data/dashboard_data.json'),
        fetch('./data/china_provinces.geojson.json'),
      ]);
      state.data = await dataRes.json();
      state.geojson = await geoRes.json();
      echarts.registerMap('china', state.geojson);
      populateProvinceDropdown();

      const initHash = (window.location.hash || '#home').replace('#', '');
      switchPage(initHash, false);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
      document.getElementById('loadingOverlay').innerHTML =
        `<div class="loader-card"><div class="loader-text" style="color:#B91C1C;">数据加载失败：请通过 HTTP 本地服务器或网页托管打开本页面（不要直接双击 file:// 打开，以免浏览器拦截 JSON 请求）。</div></div>`;
      return;
    } finally {
      const ov = document.getElementById('loadingOverlay');
      if (ov && state.data) {
        ov.classList.add('hidden');
        setTimeout(() => { ov.style.display = 'none'; }, 280);
      }
    }
  }

  document.addEventListener('DOMContentLoaded', init);

  return {
    ZONES, ZONE_ZH, ZONE_SHORT, ZONE_COLORS, AIRLINE_COLORS, CAT_META,
    state, fmtInt, fmtWan, fmtPct, fmtPrice, getChart, switchPage, renderPage, syncHubPills,
  };
})();
