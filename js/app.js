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
    'At-Risk Core':       { zh: '高危核心', color: '#DC2626', bg: '#FEF2F2', alert: true,  action: '紧急修复准点/定价失血 · 守住核心份额' },
    'Core Routes':        { zh: '稳健核心', color: '#005BAC', bg: '#EFF6FF', alert: false, action: '精细收益管理 · 巩固枢纽运力优势' },
    'Premium Routes':     { zh: '溢价标杆', color: '#D97706', bg: '#FEF3C7', alert: false, action: '梯次提价与商务增值 · 兑现准点溢价' },
    'Potential Routes':   { zh: '潜力突破', color: '#7C3AED', bg: '#F3E8FF', alert: false, action: '加密黄金时刻 · 借准点口碑抢占份额' },
    'Competitive Routes': { zh: '低价竞争', color: '#0D9488', bg: '#CCFBF1', alert: false, action: '动态收益优化 · 减少低价内耗' },
    'Standard Routes':    { zh: '常规均衡', color: '#64748B', bg: '#F1F5F9', alert: false, action: '选择性动态跟价 · 提升淡季转化' },
  };

  const state = {
    data: null,
    geojson: null,
    currentPage: 'home',
    charts: {},
    filters: {
      ovYear: 'All',
      ovZone: 'All',
      prYear: 'All',
      prZone: 'All',
      prZoneMetric: 'price',      // 'price' | 'yield'
      prDeepMode: 'yieldDist',    // 'yieldDist' | 'priceGauge' | 'yoyTrend'
      opsWeekend: 'All',
      opsPrime: 'All',
      opsSlot: 'All',
      opsRadarMode: 'radar',      // 'radar' | 'dumbbell'
      regZone: 'All',
      regMapMetric: 'csnFlightShare',
      regRoutesMode: 'share',     // 'share' | 'volume'
      rtCategory: 'All',
      rtProvince: 'All',
      rtCity: 'All',
      rtSearch: '',
      rtSort: 'oppRevWan',
      simRisk: 2.5,               // %
      simPot: 3.0,                // pp
      simPrem: 1.5,               // %
    },
  };

  const fmtInt = (n) => Math.round(n || 0).toLocaleString('en-US');
  const fmtWan = (n) => {
    if (n >= 1e8) return (n / 1e8).toFixed(2) + ' 亿';
    if (n >= 1e4) return (n / 1e4).toFixed(1) + ' 万';
    return fmtInt(n);
  };
  const fmtPct = (v, d = 1) => ((v || 0) * 100).toFixed(d) + '%';
  const fmtPrice = (v) => '¥' + Math.round(v || 0).toLocaleString('en-US');
  const fmtYield = (v) => '¥' + Number(v || 0).toFixed(2) + '/km';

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

    const sb = document.getElementById('sidebar');
    if (sb) sb.classList.remove('open');

    if (pushHash && window.location.hash !== '#' + pageId) {
      history.replaceState(null, '', '#' + pageId);
    }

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

  function syncHubPills(city) {
    document.querySelectorAll('#rtHubPills .pill').forEach((b) => {
      b.classList.toggle('active', b.dataset.city === city);
    });
  }

  function bindEvents() {
    document.getElementById('navList').addEventListener('click', (e) => {
      const btn = e.target.closest('.nav-item');
      if (btn) switchPage(btn.dataset.page);
    });

    document.addEventListener('click', (e) => {
      const goto = e.target.closest('[data-goto]');
      if (goto) {
        const targetPage = goto.dataset.goto;
        const targetCat = goto.dataset.cat;
        if (targetCat) {
          state.filters.rtCategory = targetCat;
          const sel = document.getElementById('rtCategoryFilter');
          if (sel) sel.value = targetCat;
        }
        switchPage(targetPage);
      }
    });

    const menuBtn = document.getElementById('mobileMenuBtn');
    if (menuBtn) {
      menuBtn.addEventListener('click', () => {
        document.getElementById('sidebar').classList.toggle('open');
      });
    }

    // Page 2
    bindPillGroup('ovYearFilter', (v) => { state.filters.ovYear = v; renderPage('overview'); });
    document.getElementById('ovZoneFilter').addEventListener('change', (e) => {
      state.filters.ovZone = e.target.value; renderPage('overview');
    });

    // Page 3
    bindPillGroup('prYearFilter', (v) => { state.filters.prYear = v; renderPage('price'); });
    document.getElementById('prZoneFilter').addEventListener('change', (e) => {
      state.filters.prZone = e.target.value; renderPage('price');
    });
    bindPillGroup('prMetricToggle', (m) => { state.filters.prZoneMetric = m; renderPage('price'); });
    bindPillGroup('prDeepToggle', (m) => { state.filters.prDeepMode = m; renderPage('price'); });

    // Page 4
    bindPillGroup('opsWeekendFilter', (v) => { state.filters.opsWeekend = v; renderPage('operations'); });
    bindPillGroup('opsPrimeFilter', (v) => { state.filters.opsPrime = v; renderPage('operations'); });
    document.getElementById('opsSlotFilter').addEventListener('change', (e) => {
      state.filters.opsSlot = e.target.value; renderPage('operations');
    });
    bindPillGroup('opsRadarToggle', (m) => { state.filters.opsRadarMode = m; renderPage('operations'); });

    // Page 5
    bindPillGroup('regZoneFilter', (v) => { state.filters.regZone = v; renderPage('regional'); });
    document.getElementById('regMapMetric').addEventListener('change', (e) => {
      state.filters.regMapMetric = e.target.value; renderPage('regional');
    });
    bindPillGroup('regRoutesToggle', (m) => { state.filters.regRoutesMode = m; renderPage('regional'); });

    // Page 6
    document.getElementById('rtCategoryFilter').addEventListener('change', (e) => {
      state.filters.rtCategory = e.target.value; renderPage('routes');
    });
    document.getElementById('rtProvinceFilter').addEventListener('change', (e) => {
      state.filters.rtProvince = e.target.value;
      if (e.target.value !== 'All') { state.filters.rtCity = 'All'; syncHubPills('All'); }
      renderPage('routes');
    });
    document.getElementById('rtSearchInput').addEventListener('input', (e) => {
      state.filters.rtSearch = e.target.value.trim(); renderPage('routes');
    });
    document.getElementById('rtSortSelect').addEventListener('change', (e) => {
      state.filters.rtSort = e.target.value; renderPage('routes');
    });
    bindPillGroup('rtHubPills', (city) => {
      state.filters.rtCity = city;
      if (city !== 'All') {
        state.filters.rtProvince = 'All';
        document.getElementById('rtProvinceFilter').value = 'All';
      }
      renderPage('routes');
    });

    // What-If Sliders
    const bindSlider = (id, key, labelId, suffix) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', () => {
        state.filters[key] = parseFloat(el.value);
        document.getElementById(labelId).textContent = `+${parseFloat(el.value).toFixed(1)}${suffix}`;
        if (window.updateWhatIfSimulator) window.updateWhatIfSimulator();
      });
    };
    bindSlider('simRisk', 'simRisk', 'simValRisk', '%');
    bindSlider('simPot', 'simPot', 'simValPot', ' pp');
    bindSlider('simPrem', 'simPrem', 'simValPrem', '%');

    window.addEventListener('resize', resizeVisibleCharts);
    window.addEventListener('hashchange', () => {
      const h = (window.location.hash || '#home').replace('#', '');
      switchPage(h, false);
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
        `<div class="loader-card"><div class="loader-text" style="color:#B91C1C;">数据加载失败：请通过 HTTP 服务或 GitHub Pages 访问本页面。</div></div>`;
      return;
    } finally {
      const ov = document.getElementById('loadingOverlay');
      if (ov && state.data) {
        ov.classList.add('hidden');
        setTimeout(() => { ov.style.display = 'none'; }, 260);
      }
    }
  }

  document.addEventListener('DOMContentLoaded', init);

  return {
    ZONES, ZONE_ZH, ZONE_COLORS, AIRLINE_COLORS, CAT_META,
    state, fmtInt, fmtWan, fmtPct, fmtPrice, fmtYield,
    getChart, switchPage, renderPage, syncHubPills,
  };
})();
