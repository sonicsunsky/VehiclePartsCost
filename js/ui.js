/**
 * 车算通 / AutoCost Calc — 完整中英双语前端状态管理、币种切换与交互控制器
 */

import {
  CITY_TIERS,
  ORIGIN_REGIONS,
  POWERTRAIN_META,
  getAllVehicles,
  getVehicleById,
  getVehicleDisplayName,
  getVehicleBrandLabel,
  getVehicleModelLabel,
  getVehicleWarrantyNote
} from '../data/vehicles.js';
import {
  MILEAGE_MILESTONES,
  MAINTENANCE_PRESETS,
  MAINTENANCE_ITEMS
} from '../data/maintenance.js';
import {
  PART_CATEGORIES,
  TIRE_GRADES,
  FAULT_PARTS
} from '../data/parts.js';
import {
  BODY_PANELS,
  SCRATCH_SEVERITIES,
  PAINT_TYPES,
  NCD_HISTORY_OPTIONS
} from '../data/paint_insurance.js';
import {
  getCityTier,
  calculateMaintenanceItem,
  getRecommendedMaintenanceIds,
  calculateFaultPart,
  calculatePaintRepair,
  estimateVehicleBaselinePremium,
  calculateInsuranceImpact,
  calculateIceVsEvComparison
} from './calculator.js';
import {
  CURRENCIES,
  UI_STRINGS,
  detectInitialLang,
  detectInitialCurrency,
  convertFromCny,
  convertToCny,
  formatMoney,
  formatPriceTag,
  pickText,
  updatePageSeo
} from './i18n.js';
import { renderCarSvg } from './carSvg.js';

const ALL_VEHICLES = getAllVehicles();

export class VehicleCostApp {
  constructor() {
    const initLang = detectInitialLang();
    const initCurrency = detectInitialCurrency(initLang);
    const defaultVehicle = getVehicleById('toyota-camry');
    const defaultPrem = estimateVehicleBaselinePremium(defaultVehicle, 'no_claim_2');

    this.state = {
      lang: initLang,
      currency: initCurrency,
      vehicleId: defaultVehicle.id,
      cityTierId: 'tier2',
      showFormulas: true,
      pickerOpen: true,
      vehicleSearch: '',
      powertrainFilter: 'all',
      originFilter: 'all',
      activeTab: 'maintenance',

      // 模块一：定期保养
      maintPreset: 'minor',
      maintMileage: 20000,
      selectedMaintIds: getRecommendedMaintenanceIds(defaultVehicle, 'minor', 20000),

      // 模块二：故障与换件
      partCategory: 'all',
      partSearch: '',
      tireGrade: 'mid',
      tireSize: defaultVehicle.tireSize,
      partQuantities: Object.fromEntries(FAULT_PARTS.map((p) => [p.id, p.defaultQty || 1])),

      // 模块三：漆面与钣金
      selectedPaintPanels: ['front_bumper'],
      paintSeverity: 'paint_only',
      paintType: defaultVehicle.defaultPaint,

      // 模块四：出险保费计算（内部存储 CNY 基准值，界面按 currency 展示和输入转换）
      insurance: {
        repairCost: 2600,
        currentCommercialPremium: defaultPrem.currentCommercial,
        historyId: 'no_claim_2',
        priorClaimsThisYear: 0,
        involveThirdPartyJqx: false,
        hasSevereInjury: false,
        autonomyPenaltyPct: defaultPrem.defaultAutonomyPenaltyPct
      },

      // 模块五：油电养车对比
      compareBracket: '20w',

      // 右侧统一费用汇总清单
      cart: []
    };

    this.syncMaintenanceToCart(false);

    this.toastTimer = null;
    this.bindStaticListeners();
    this.renderAll();
  }

  get t() {
    return UI_STRINGS[this.state.lang] || UI_STRINGS.zh;
  }

  getVehicle() {
    return getVehicleById(this.state.vehicleId);
  }

  fm(cnyAmount) {
    return formatMoney(cnyAmount, this.state.currency);
  }

  setLang(newLang) {
    if (newLang !== 'zh' && newLang !== 'en') return;
    this.state.lang = newLang;
    // 切换语言时自动联动默认币种（用户仍可手动单独切币种）
    this.state.currency = newLang === 'en' ? 'USD' : 'CNY';
    try {
      localStorage.setItem('vpc_lang', newLang);
      localStorage.setItem('vpc_currency', this.state.currency);
    } catch {
      // ignore
    }
    updatePageSeo(newLang);
    this.renderAll();
  }

  setCurrency(newCur) {
    if (!CURRENCIES[newCur]) return;
    this.state.currency = newCur;
    try {
      localStorage.setItem('vpc_currency', newCur);
    } catch {
      // ignore
    }
    this.renderAll();
  }

  showToast(message) {
    const el = document.getElementById('app-toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('visible');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      el.classList.remove('visible');
    }, 2600);
  }

  bindStaticListeners() {
    document.getElementById('toggle-formulas-btn').addEventListener('click', () => {
      this.state.showFormulas = !this.state.showFormulas;
      this.renderHeaderControls();
      this.renderActiveModule();
      this.renderSummaryPanel();
    });

    document.getElementById('toggle-picker-btn').addEventListener('click', () => {
      this.state.pickerOpen = !this.state.pickerOpen;
      this.renderVehicleSelector();
    });

    document.getElementById('vehicle-search-input').addEventListener('input', (e) => {
      this.state.vehicleSearch = e.target.value.trim();
      this.renderVehicleGrid();
    });

    document.getElementById('scenario-tabs').addEventListener('click', (e) => {
      const btn = e.target.closest('.tab-btn');
      if (!btn) return;
      this.state.activeTab = btn.dataset.tab;
      this.renderTabs();
      this.renderActiveModule();
    });

    document.getElementById('clear-cart-btn').addEventListener('click', () => {
      if (this.state.cart.length === 0) return;
      this.state.cart = [];
      this.renderSummaryPanel();
      this.renderActiveModule();
      this.showToast(this.t.toasts.cleared);
    });

    document.getElementById('sync-to-insurance-btn').addEventListener('click', () => {
      const totals = this.computeCartTotals();
      if (totals.total4s <= 0) {
        this.showToast(this.t.toasts.needItemForIns);
        return;
      }
      this.state.insurance.repairCost = totals.total4s;
      this.state.activeTab = 'insurance';
      this.renderTabs();
      this.renderActiveModule();
      document.getElementById('scenario-tabs').scrollIntoView({ behavior: 'smooth', block: 'start' });
      this.showToast(this.t.toasts.syncedIns(this.fm(totals.total4s)));
    });

    document.getElementById('copy-quote-btn').addEventListener('click', () => {
      this.copyQuoteText();
    });

    document.getElementById('print-quote-btn').addEventListener('click', () => {
      this.preparePrintHeader();
      window.print();
    });

    document.getElementById('scroll-to-summary-btn').addEventListener('click', () => {
      document.getElementById('summary-panel').scrollIntoView({ behavior: 'smooth' });
    });
  }

  selectVehicle(newVehicleId) {
    const vehicle = getVehicleById(newVehicleId);
    this.state.vehicleId = vehicle.id;
    this.state.tireSize = vehicle.tireSize;
    this.state.paintType = vehicle.defaultPaint;

    this.state.selectedMaintIds = getRecommendedMaintenanceIds(
      vehicle,
      this.state.maintPreset,
      this.state.maintMileage
    );

    const prem = estimateVehicleBaselinePremium(vehicle, this.state.insurance.historyId);
    this.state.insurance.currentCommercialPremium = prem.currentCommercial;
    this.state.insurance.autonomyPenaltyPct = prem.defaultAutonomyPenaltyPct;

    this.state.cart = this.state.cart.filter((entry) => {
      if (entry.type === 'maintenance') {
        const item = MAINTENANCE_ITEMS.find((m) => m.id === entry.refId);
        return item && item.powertrains.includes(vehicle.powertrain);
      }
      if (entry.type === 'part') {
        const part = FAULT_PARTS.find((p) => p.id === entry.refId);
        return part && part.powertrains.includes(vehicle.powertrain);
      }
      return true;
    });

    if (this.state.cart.length === 0) {
      this.syncMaintenanceToCart(false);
    }

    this.renderAll();
    const ptLabel = pickText(POWERTRAIN_META[vehicle.powertrain].label, this.state.lang);
    this.showToast(this.t.toasts.switchedVehicle(getVehicleDisplayName(vehicle, this.state.lang), ptLabel));
  }

  syncMaintenanceToCart(showNotice = true) {
    const others = this.state.cart.filter((c) => c.type !== 'maintenance');
    const maintEntries = this.state.selectedMaintIds.map((id) => ({
      uid: `maint:${id}`,
      type: 'maintenance',
      refId: id
    }));
    this.state.cart = [...maintEntries, ...others];
    if (showNotice) {
      this.renderSummaryPanel();
      this.showToast(this.t.toasts.syncedMaint(maintEntries.length));
    }
  }

  togglePartInCart(partId) {
    const uid = `part:${partId}`;
    const existsIdx = this.state.cart.findIndex((c) => c.uid === uid);
    if (existsIdx >= 0) {
      this.state.cart.splice(existsIdx, 1);
      this.showToast(this.t.toasts.removedPart);
    } else {
      this.state.cart.push({
        uid,
        type: 'part',
        refId: partId,
        qty: this.state.partQuantities[partId] || 1
      });
      this.showToast(this.t.toasts.addedPart);
    }
    this.renderActiveModule();
    this.renderSummaryPanel();
  }

  syncPaintToCart() {
    if (this.state.selectedPaintPanels.length === 0) {
      this.showToast(this.t.toasts.needPanel);
      return;
    }
    const others = this.state.cart.filter((c) => c.type !== 'paint');
    others.push({
      uid: 'paint:current',
      type: 'paint',
      panelIds: [...this.state.selectedPaintPanels],
      severityId: this.state.paintSeverity,
      paintTypeId: this.state.paintType
    });
    this.state.cart = others;
    this.renderSummaryPanel();
    this.showToast(this.t.toasts.syncedPaint(this.state.selectedPaintPanels.length));
  }

  removeCartEntry(uid) {
    this.state.cart = this.state.cart.filter((c) => c.uid !== uid);
    this.renderSummaryPanel();
    this.renderActiveModule();
  }

  computeCartTotals() {
    const vehicle = this.getVehicle();
    const { cityTierId, lang, currency } = this.state;
    const resolved = [];

    for (const entry of this.state.cart) {
      if (entry.type === 'maintenance') {
        const item = MAINTENANCE_ITEMS.find((m) => m.id === entry.refId);
        if (!item) continue;
        const calc = calculateMaintenanceItem(item, vehicle, cityTierId, lang, currency);
        resolved.push({
          uid: entry.uid,
          categoryLabel: this.t.summary.catMaint,
          title: calc.name,
          total4s: calc.total4s,
          totalShop: calc.totalShop,
          formula4s: calc.formula4s,
          formulaShop: calc.formulaShop
        });
      } else if (entry.type === 'part') {
        const part = FAULT_PARTS.find((p) => p.id === entry.refId);
        if (!part) continue;
        const qty = this.state.partQuantities[part.id] || entry.qty || 1;
        const calc = calculateFaultPart(part, vehicle, cityTierId, {
          qty,
          tireGrade: this.state.tireGrade,
          tireSize: this.state.tireSize,
          paintType: this.state.paintType,
          lang,
          currency
        });
        resolved.push({
          uid: entry.uid,
          categoryLabel: this.t.summary.catParts,
          title: `${calc.shortName} ×${calc.qty}${calc.unitLabel}${calc.detailTag ? ` (${calc.detailTag})` : ''}`,
          total4s: calc.total4s,
          totalShop: calc.totalShop,
          formula4s: calc.formula4s,
          formulaShop: calc.formulaShop
        });
      } else if (entry.type === 'paint') {
        const calc = calculatePaintRepair({
          selectedPanelIds: entry.panelIds,
          severityId: entry.severityId,
          paintTypeId: entry.paintTypeId,
          vehicle,
          cityTierId,
          lang,
          currency
        });
        const sep = lang === 'en' ? ', ' : '、';
        const panelNames = calc.items.map((i) => i.panelName).join(sep);
        resolved.push({
          uid: entry.uid,
          categoryLabel: this.t.summary.catPaint,
          title: `${pickText(calc.severity.shortLabel, lang)} (${panelNames})`,
          total4s: calc.total4s,
          totalShop: calc.totalShop,
          formula4s: lang === 'en'
            ? `${pickText(calc.paintType.label, lang)} · ${calc.totalPanelsWeight} std. panels`
            : `${pickText(calc.paintType.label, lang)} · 合计${calc.totalPanelsWeight}标准面`,
          formulaShop: ''
        });
      }
    }

    const total4s = resolved.reduce((acc, r) => acc + r.total4s, 0);
    const totalShop = resolved.reduce((acc, r) => acc + r.totalShop, 0);
    const savings = Math.max(0, total4s - totalShop);
    const savingsPct = total4s > 0 ? Math.round((savings / total4s) * 100) : 0;

    return { resolved, total4s, totalShop, savings, savingsPct };
  }

  renderAll() {
    updatePageSeo(this.state.lang);
    this.renderHeaderControls();
    this.renderVehicleSelector();
    this.renderTabs();
    this.renderActiveModule();
    this.renderSummaryPanel();
    this.renderFaqAndFooter();
  }

  renderHeaderControls() {
    const s = this.t;
    const { lang, currency } = this.state;

    document.getElementById('brand-h1').textContent = s.siteTitle;
    document.getElementById('brand-sub').textContent = s.siteSubtitle;

    // 语言切换
    const langWrap = document.getElementById('lang-switcher');
    langWrap.innerHTML = `
      <button type="button" class="city-btn ${lang === 'zh' ? 'active' : ''}" data-lang="zh">中文</button>
      <button type="button" class="city-btn ${lang === 'en' ? 'active' : ''}" data-lang="en">EN</button>
    `;
    langWrap.querySelectorAll('[data-lang]').forEach((btn) => {
      btn.addEventListener('click', () => this.setLang(btn.dataset.lang));
    });

    // 币种切换
    const curWrap = document.getElementById('currency-switcher');
    curWrap.innerHTML = `
      <button type="button" class="city-btn ${currency === 'CNY' ? 'active' : ''}" data-cur="CNY">¥ CNY</button>
      <button type="button" class="city-btn ${currency === 'USD' ? 'active' : ''}" data-cur="USD">$ USD</button>
    `;
    curWrap.querySelectorAll('[data-cur]').forEach((btn) => {
      btn.addEventListener('click', () => this.setCurrency(btn.dataset.cur));
    });

    // 城市档次
    const cityWrap = document.getElementById('city-tier-selector');
    cityWrap.innerHTML = CITY_TIERS.map(
      (c) => `
        <button
          type="button"
          class="city-btn ${this.state.cityTierId === c.id ? 'active' : ''}"
          data-city="${c.id}"
          title="${pickText(c.sub, lang)} (×${c.laborFactor})"
        >${pickText(c.label, lang)}</button>
      `
    ).join('');

    cityWrap.querySelectorAll('.city-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.state.cityTierId = btn.dataset.city;
        this.renderHeaderControls();
        this.renderVehicleSelector();
        this.renderActiveModule();
        this.renderSummaryPanel();
      });
    });

    document.getElementById('toggle-formulas-btn').textContent = this.state.showFormulas
      ? s.toggleFormulasOn
      : s.toggleFormulasOff;
  }

  renderVehicleSelector() {
    const v = this.getVehicle();
    const { lang, currency } = this.state;
    const s = this.t;
    const pt = POWERTRAIN_META[v.powertrain];
    const city = getCityTier(this.state.cityTierId);

    document.getElementById('selected-vehicle-name').textContent = getVehicleDisplayName(v, lang);

    const ptBadge = document.getElementById('selected-vehicle-powertrain');
    ptBadge.className = `badge ${pt.badgeClass}`;
    ptBadge.textContent = pickText(pt.label, lang);

    const labor4s = Math.round(v.laborRate4s * city.laborFactor);
    const laborShop = Math.round(v.laborRateShop * city.laborFactor);

    document.getElementById('selected-vehicle-specs').innerHTML = `
      <span class="spec-pill">${s.specPrice} <strong class="num">${formatPriceTag(v.priceWan, lang, currency)}</strong></span>
      <span class="spec-pill">${s.specLabor4s} <strong class="num">${this.fm(labor4s)}${s.perHour}</strong></span>
      <span class="spec-pill">${s.specLaborShop} <strong class="num">${this.fm(laborShop)}${s.perHour}</strong></span>
      <span class="spec-pill">${s.specTire} <strong class="num">${v.tireSize}${s.inchUnit}</strong></span>
      ${v.oilLiters > 0 ? `<span class="spec-pill">${s.specOil} <strong class="num">${v.oilLiters}L</strong></span>` : `<span class="spec-pill">${s.specNoOil}</span>`}
    `;

    const pickerBody = document.getElementById('vehicle-picker-body');
    const toggleBtn = document.getElementById('toggle-picker-btn');
    pickerBody.classList.toggle('collapsed', !this.state.pickerOpen);
    toggleBtn.textContent = this.state.pickerOpen ? s.togglePickerCollapse : s.togglePickerExpand;
    toggleBtn.setAttribute('aria-expanded', String(this.state.pickerOpen));

    const searchEl = document.getElementById('vehicle-search-input');
    searchEl.placeholder = s.searchVehiclePlaceholder;

    // 动力类型筛选
    const ptBar = document.getElementById('powertrain-filter-bar');
    const ptDefs = [
      { id: 'all', label: `${s.allPowertrains} (${ALL_VEHICLES.length})` },
      { id: 'ice', label: pickText(POWERTRAIN_META.ice.label, lang) },
      { id: 'bev', label: pickText(POWERTRAIN_META.bev.label, lang) },
      { id: 'phev', label: pickText(POWERTRAIN_META.phev.label, lang) }
    ];
    ptBar.innerHTML = ptDefs
      .map(
        (f) => `
        <button type="button" class="filter-chip ${this.state.powertrainFilter === f.id ? 'active' : ''}" data-pt="${f.id}">${f.label}</button>
      `
      )
      .join('');
    ptBar.querySelectorAll('.filter-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.state.powertrainFilter = btn.dataset.pt;
        this.renderVehicleSelector();
      });
    });

    // 车系地区筛选（国内外全覆盖）
    const originBar = document.getElementById('origin-filter-bar');
    originBar.innerHTML = ORIGIN_REGIONS.map(
      (o) => `
      <button type="button" class="filter-chip filter-chip-sm ${this.state.originFilter === o.id ? 'active' : ''}" data-origin="${o.id}">${pickText(o.label, lang)}</button>
    `
    ).join('');
    originBar.querySelectorAll('[data-origin]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.state.originFilter = btn.dataset.origin;
        this.renderVehicleSelector();
      });
    });

    this.renderVehicleGrid();

    document.getElementById('vehicle-warranty-note').innerHTML = `
      <strong>${s.warrantyTipTitle}</strong>
      <span>${getVehicleWarrantyNote(v, lang)}</span>
    `;
  }

  renderVehicleGrid() {
    const { lang, currency } = this.state;
    const s = this.t;
    const q = this.state.vehicleSearch.toLowerCase();
    const ptFilter = this.state.powertrainFilter;
    const originFilter = this.state.originFilter;

    const filtered = ALL_VEHICLES.filter((v) => {
      if (ptFilter !== 'all' && v.powertrain !== ptFilter) return false;
      if (originFilter !== 'all' && v.origin !== originFilter) return false;
      if (!q) return true;
      return (
        v.fullNameZh.toLowerCase().includes(q) ||
        v.fullNameEn.toLowerCase().includes(q) ||
        v.brandName.toLowerCase().includes(q) ||
        v.brandEn.toLowerCase().includes(q) ||
        v.name.toLowerCase().includes(q) ||
        v.nameEn.toLowerCase().includes(q)
      );
    });

    const countEl = document.getElementById('vehicle-match-count');
    if (countEl) countEl.textContent = s.modelsCount(filtered.length);

    const grid = document.getElementById('vehicle-grid');
    if (filtered.length === 0) {
      grid.innerHTML = `<div class="summary-empty" style="grid-column:1/-1;">${s.noVehicleMatch(this.escapeHtml(this.state.vehicleSearch))}</div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((v) => {
        const pt = POWERTRAIN_META[v.powertrain];
        const selected = v.id === this.state.vehicleId ? 'selected' : '';
        return `
          <button type="button" class="vehicle-option ${selected}" data-vehicle-id="${v.id}">
            <div class="vehicle-option-top">
              <span class="vehicle-option-brand">${getVehicleBrandLabel(v, lang)}</span>
              <span class="badge ${pt.badgeClass}">${pickText(pt.shortLabel, lang)}</span>
            </div>
            <div class="vehicle-option-model">${getVehicleModelLabel(v, lang)}</div>
            <div class="vehicle-option-meta num">${formatPriceTag(v.priceWan, lang, currency)} · ${s.paintBaseLabel} ${this.fm(v.paintPanel4s)}</div>
          </button>
        `;
      })
      .join('');

    grid.querySelectorAll('.vehicle-option').forEach((btn) => {
      btn.addEventListener('click', () => this.selectVehicle(btn.dataset.vehicleId));
    });
  }

  renderTabs() {
    const tabsText = this.t.tabs;
    document.querySelectorAll('#scenario-tabs .tab-btn').forEach((btn) => {
      const key = btn.dataset.tab;
      btn.classList.toggle('active', key === this.state.activeTab);
      if (tabsText[key]) {
        btn.innerHTML = `
          <span>${tabsText[key].title}</span>
          <span class="tab-btn-sub">${tabsText[key].sub}</span>
        `;
      }
    });
  }

  renderActiveModule() {
    const container = document.getElementById('module-container');
    switch (this.state.activeTab) {
      case 'maintenance':
        this.renderMaintenanceModule(container);
        break;
      case 'parts':
        this.renderPartsModule(container);
        break;
      case 'paint':
        this.renderPaintModule(container);
        break;
      case 'insurance':
        this.renderInsuranceModule(container);
        break;
      case 'compare':
        this.renderCompareModule(container);
        break;
      default:
        this.renderMaintenanceModule(container);
    }
  }

  // ===== 模块一：定期保养 =====
  renderMaintenanceModule(container) {
    const vehicle = this.getVehicle();
    const { lang, currency, cityTierId } = this.state;
    const m = this.t.maint;
    const ptLabel = pickText(POWERTRAIN_META[vehicle.powertrain].label, lang);

    const applicableItems = MAINTENANCE_ITEMS.filter((i) =>
      i.powertrains.includes(vehicle.powertrain)
    );

    const rows = applicableItems.map((item) => {
      const calc = calculateMaintenanceItem(item, vehicle, cityTierId, lang, currency);
      const checked = this.state.selectedMaintIds.includes(item.id);
      return { item, calc, checked };
    });

    const selectedRows = rows.filter((r) => r.checked);
    const sum4s = selectedRows.reduce((s, r) => s + r.calc.total4s, 0);
    const sumShop = selectedRows.reduce((s, r) => s + r.calc.totalShop, 0);
    const sumSave = Math.max(0, sum4s - sumShop);
    const savePct = sum4s > 0 ? Math.round((sumSave / sum4s) * 100) : 0;

    const descText =
      vehicle.powertrain === 'bev'
        ? m.descBev
        : vehicle.powertrain === 'phev'
          ? m.descPhev
          : m.descIce;

    container.innerHTML = `
      <section class="module-card">
        <div class="module-header">
          <div>
            <h2>${m.heading(getVehicleDisplayName(vehicle, lang), ptLabel)}</h2>
            <p>${descText}</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="btn-sync-maint">
            ${m.syncBtn(selectedRows.length)}
          </button>
        </div>

        <div class="module-body">
          <div class="preset-grid">
            ${MAINTENANCE_PRESETS.map(
              (p) => `
              <button type="button" class="preset-btn ${this.state.maintPreset === p.id ? 'active' : ''}" data-preset="${p.id}">
                <span class="preset-title">${pickText(p.label, lang)}</span>
                <span class="preset-desc">${pickText(p.desc, lang)}</span>
              </button>
            `
            ).join('')}
          </div>

          <div class="mileage-strip">
            <span class="mileage-label">${m.mileageLabel}</span>
            ${MILEAGE_MILESTONES.map(
              (ms) => `
              <button
                type="button"
                class="mileage-pill ${this.state.maintPreset === 'mileage' && this.state.maintMileage === ms.km ? 'active' : ''}"
                data-km="${ms.km}"
                title="${pickText(ms.tag, lang)}"
              >${pickText(ms.label, lang)}</button>
            `
            ).join('')}
          </div>

          <div class="module-kpi-strip">
            <div class="kpi-box kpi-dealer">
              <div class="kpi-label"><span>${m.kpiDealer}</span><span class="badge badge-dealer">${m.kpiDealerBadge}</span></div>
              <div class="kpi-value num">${this.fm(sum4s)}</div>
              <div class="kpi-sub">${m.kpiPartsLabor(this.fm(selectedRows.reduce((s, r) => s + r.calc.part4s, 0)), this.fm(selectedRows.reduce((s, r) => s + r.calc.labor4s, 0)))}</div>
            </div>
            <div class="kpi-box kpi-shop">
              <div class="kpi-label"><span>${m.kpiShop}</span><span class="badge badge-shop">${m.kpiShopBadge}</span></div>
              <div class="kpi-value num">${this.fm(sumShop)}</div>
              <div class="kpi-sub">${m.kpiPartsLabor(this.fm(selectedRows.reduce((s, r) => s + r.calc.partShop, 0)), this.fm(selectedRows.reduce((s, r) => s + r.calc.laborShop, 0)))}</div>
            </div>
            <div class="kpi-box">
              <div class="kpi-label"><span>${m.kpiSave}</span></div>
              <div class="kpi-value num" style="color:var(--shop-ink)">${this.fm(sumSave)}</div>
              <div class="kpi-sub">${m.kpiSaveSub(savePct, selectedRows.length)}</div>
            </div>
          </div>

          <div class="cost-table-wrap">
            <table class="cost-table">
              <thead>
                <tr>
                  <th style="width:36px;">${m.colCheck}</th>
                  <th>${m.colItem}</th>
                  <th>${m.colInterval}</th>
                  <th class="num-col">${m.colDealer}</th>
                  <th class="num-col">${m.colShop}</th>
                  <th class="num-col">${m.colDiff}</th>
                </tr>
              </thead>
              <tbody>
                ${rows
                  .map(
                    ({ item, calc, checked }) => `
                  <tr class="${checked ? 'row-selected' : ''}">
                    <td>
                      <input type="checkbox" class="row-check maint-item-check" data-maint-id="${item.id}" ${checked ? 'checked' : ''} aria-label="${calc.name}" />
                    </td>
                    <td class="item-name-cell">
                      <div class="item-title">
                        <span>${calc.name}</span>
                        <span class="badge badge-ice">${pickText(item.category, lang)}</span>
                      </div>
                      <div class="item-note">${pickText(item.note, lang)}</div>
                      ${
                        this.state.showFormulas
                          ? `
                        <div class="formula-line formula-text">
                          <div><span class="tag-4s">${m.formula4sTag}</span>${calc.formula4s} = <strong>${this.fm(calc.total4s)}</strong></div>
                          <div><span class="tag-shop">${m.formulaShopTag}</span>${calc.formulaShop} = <strong>${this.fm(calc.totalShop)}</strong></div>
                        </div>
                      `
                          : ''
                      }
                    </td>
                    <td style="white-space:nowrap;font-size:0.8rem;color:var(--ink-secondary);">${pickText(item.intervalText, lang)}</td>
                    <td class="num-col price-cell">
                      <span class="price-main price-dealer num">${this.fm(calc.total4s)}</span>
                      <span class="price-sub num">${m.partsShort}${this.fm(calc.part4s)} / ${m.laborShort}${this.fm(calc.labor4s)}</span>
                    </td>
                    <td class="num-col price-cell">
                      <span class="price-main price-shop num">${this.fm(calc.totalShop)}</span>
                      <span class="price-sub num">${m.partsShort}${this.fm(calc.partShop)} / ${m.laborShort}${this.fm(calc.laborShop)}</span>
                    </td>
                    <td class="num-col price-cell">
                      <span class="savings-tag num">${m.saveBadge(this.fm(calc.savings))}</span>
                    </td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    `;

    container.querySelectorAll('.preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.state.maintPreset = btn.dataset.preset;
        this.state.selectedMaintIds = getRecommendedMaintenanceIds(vehicle, this.state.maintPreset, this.state.maintMileage);
        this.syncMaintenanceToCart(false);
        this.renderActiveModule();
        this.renderSummaryPanel();
      });
    });

    container.querySelectorAll('.mileage-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.state.maintPreset = 'mileage';
        this.state.maintMileage = Number(btn.dataset.km);
        this.state.selectedMaintIds = getRecommendedMaintenanceIds(vehicle, 'mileage', this.state.maintMileage);
        this.syncMaintenanceToCart(false);
        this.renderActiveModule();
        this.renderSummaryPanel();
      });
    });

    container.querySelectorAll('.maint-item-check').forEach((chk) => {
      chk.addEventListener('change', () => {
        const id = chk.dataset.maintId;
        if (chk.checked) {
          if (!this.state.selectedMaintIds.includes(id)) this.state.selectedMaintIds.push(id);
        } else {
          this.state.selectedMaintIds = this.state.selectedMaintIds.filter((x) => x !== id);
        }
        this.syncMaintenanceToCart(false);
        this.renderActiveModule();
        this.renderSummaryPanel();
      });
    });

    document.getElementById('btn-sync-maint').addEventListener('click', () => this.syncMaintenanceToCart(true));
  }

  // ===== 模块二：故障 / 事故零部件更换 =====
  renderPartsModule(container) {
    const vehicle = this.getVehicle();
    const { lang, currency, cityTierId } = this.state;
    const pText = this.t.parts;
    const q = this.state.partSearch.toLowerCase();

    const filteredParts = FAULT_PARTS.filter((part) => {
      if (!part.powertrains.includes(vehicle.powertrain)) return false;
      if (this.state.partCategory !== 'all' && part.category !== this.state.partCategory) return false;
      if (!q) return true;
      return (
        part.name.zh.toLowerCase().includes(q) ||
        part.name.en.toLowerCase().includes(q) ||
        part.note.zh.toLowerCase().includes(q) ||
        part.note.en.toLowerCase().includes(q)
      );
    });

    const inCartPartIds = new Set(this.state.cart.filter((c) => c.type === 'part').map((c) => c.refId));

    container.innerHTML = `
      <section class="module-card">
        <div class="module-header">
          <div>
            <h2>${pText.heading}</h2>
            <p>${pText.desc}</p>
          </div>
        </div>

        <div class="module-body">
          <div class="parts-toolbar">
            <div class="powertrain-filters">
              ${PART_CATEGORIES.map(
                (cat) => `
                <button type="button" class="filter-chip ${this.state.partCategory === cat.id ? 'active' : ''}" data-part-cat="${cat.id}">${pickText(cat.label, lang)}</button>
              `
              ).join('')}
            </div>

            <div class="search-input-wrap" style="max-width:240px;">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input type="search" id="part-search-input" class="text-input" placeholder="${pText.searchPlaceholder}" value="${this.escapeHtml(this.state.partSearch)}" />
            </div>
          </div>

          <div class="tire-options-bar">
            <strong>${pText.tireSpecTitle}</strong>
            <label>
              ${pText.tireSizeLabel}
              <select class="inline-select" id="tire-size-select">
                ${[16, 17, 18, 19, 20, 21]
                  .map(
                    (s) => `<option value="${s}" ${Number(this.state.tireSize) === s ? 'selected' : ''}>${s}${this.t.inchUnit}${s === vehicle.tireSize ? pText.tireSizeDefault : ''}</option>`
                  )
                  .join('')}
              </select>
            </label>
            <label>
              ${pText.tireGradeLabel}
              <select class="inline-select" id="tire-grade-select">
                ${TIRE_GRADES.map(
                  (g) => `<option value="${g.id}" ${this.state.tireGrade === g.id ? 'selected' : ''}>${pickText(g.label, lang)} (${pickText(g.desc, lang)})</option>`
                ).join('')}
              </select>
            </label>
          </div>

          <div class="cost-table-wrap">
            <table class="cost-table">
              <thead>
                <tr>
                  <th>${pText.colItem}</th>
                  <th style="width:108px;">${pText.colQty}</th>
                  <th class="num-col">${pText.colDealer}</th>
                  <th class="num-col">${pText.colShop}</th>
                  <th class="num-col" style="width:108px;">${pText.colAction}</th>
                </tr>
              </thead>
              <tbody>
                ${
                  filteredParts.length === 0
                    ? `<tr><td colspan="5" class="summary-empty">${pText.noMatch}</td></tr>`
                    : filteredParts
                        .map((part) => {
                          const qty = this.state.partQuantities[part.id] || 1;
                          const calc = calculateFaultPart(part, vehicle, cityTierId, {
                            qty,
                            tireGrade: this.state.tireGrade,
                            tireSize: this.state.tireSize,
                            paintType: this.state.paintType,
                            lang,
                            currency
                          });
                          const added = inCartPartIds.has(part.id);
                          return `
                            <tr class="${added ? 'row-selected' : ''}">
                              <td class="item-name-cell">
                                <div class="item-title">
                                  <span>${calc.name}</span>
                                  ${calc.detailTag ? `<span class="badge badge-dealer">${calc.detailTag}</span>` : ''}
                                  ${part.id === 'lidar_sensor' && vehicle.hasLidar ? `<span class="badge badge-alert">${pText.lidarBadge}</span>` : ''}
                                </div>
                                <div class="item-note">${pickText(part.note, lang)}</div>
                                ${
                                  this.state.showFormulas
                                    ? `
                                  <div class="formula-line formula-text">
                                    <div><span class="tag-4s">${this.t.maint.formula4sTag}</span>${calc.formula4s} = <strong>${this.fm(calc.total4s)}</strong></div>
                                    <div><span class="tag-shop">${this.t.maint.formulaShopTag}</span>${calc.formulaShop} = <strong>${this.fm(calc.totalShop)}</strong></div>
                                  </div>
                                `
                                    : ''
                                }
                              </td>
                              <td>
                                <div class="qty-stepper">
                                  <button type="button" class="qty-btn" data-qty-dec="${part.id}">−</button>
                                  <span class="qty-val num">${qty}${calc.unitLabel}</span>
                                  <button type="button" class="qty-btn" data-qty-inc="${part.id}">+</button>
                                </div>
                              </td>
                              <td class="num-col price-cell">
                                <span class="price-main price-dealer num">${this.fm(calc.total4s)}</span>
                                <span class="price-sub num">${pText.saveHint(calc.savingsPct)}</span>
                              </td>
                              <td class="num-col price-cell">
                                <span class="price-main price-shop num">${this.fm(calc.totalShop)}</span>
                                <span class="price-sub num">${pText.diffHint(this.fm(calc.savings))}</span>
                              </td>
                              <td class="num-col">
                                <button type="button" class="btn btn-sm ${added ? 'btn-shop' : 'btn-primary'}" data-toggle-part="${part.id}">
                                  ${added ? pText.addedBtn : pText.addBtn}
                                </button>
                              </td>
                            </tr>
                          `;
                        })
                        .join('')
                }
              </tbody>
            </table>
          </div>
        </div>
      </section>
    `;

    container.querySelectorAll('[data-part-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.state.partCategory = btn.dataset.partCat;
        this.renderActiveModule();
      });
    });

    const searchInput = document.getElementById('part-search-input');
    searchInput.addEventListener('input', (e) => {
      this.state.partSearch = e.target.value;
      const pos = e.target.selectionStart;
      this.renderActiveModule();
      const nextInput = document.getElementById('part-search-input');
      if (nextInput) {
        nextInput.focus();
        nextInput.setSelectionRange(pos, pos);
      }
    });

    document.getElementById('tire-size-select').addEventListener('change', (e) => {
      this.state.tireSize = Number(e.target.value);
      this.renderActiveModule();
      this.renderSummaryPanel();
    });

    document.getElementById('tire-grade-select').addEventListener('change', (e) => {
      this.state.tireGrade = e.target.value;
      this.renderActiveModule();
      this.renderSummaryPanel();
    });

    container.querySelectorAll('[data-qty-dec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.qtyDec;
        const cur = this.state.partQuantities[id] || 1;
        if (cur > 1) {
          this.state.partQuantities[id] = cur - 1;
          this.renderActiveModule();
          this.renderSummaryPanel();
        }
      });
    });

    container.querySelectorAll('[data-qty-inc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.qtyInc;
        const part = FAULT_PARTS.find((p) => p.id === id);
        const cur = this.state.partQuantities[id] || 1;
        if (cur < (part?.maxQty || 4)) {
          this.state.partQuantities[id] = cur + 1;
          this.renderActiveModule();
          this.renderSummaryPanel();
        }
      });
    });

    container.querySelectorAll('[data-toggle-part]').forEach((btn) => {
      btn.addEventListener('click', () => this.togglePartInCart(btn.dataset.togglePart));
    });
  }

  // ===== 模块三：漆面剐蹭与钣金修复 =====
  renderPaintModule(container) {
    const vehicle = this.getVehicle();
    const { lang, currency, cityTierId } = this.state;
    const ptText = this.t.paint;

    const calc = calculatePaintRepair({
      selectedPanelIds: this.state.selectedPaintPanels,
      severityId: this.state.paintSeverity,
      paintTypeId: this.state.paintType,
      vehicle,
      cityTierId,
      lang,
      currency
    });

    container.innerHTML = `
      <section class="module-card">
        <div class="module-header">
          <div>
            <h2>${ptText.heading}</h2>
            <p>${ptText.desc}</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="btn-sync-paint">
            ${ptText.syncBtn(calc.panelCount)}
          </button>
        </div>

        <div class="module-body">
          <div class="paint-workspace">
            <div class="car-map-box">
              <div class="car-map-hint">${ptText.mapHint(calc.panelCount)}</div>
              <div id="car-svg-host">${renderCarSvg(this.state.selectedPaintPanels, lang)}</div>
              <div class="panel-chips-grid">
                ${BODY_PANELS.map((p) => {
                  const sel = this.state.selectedPaintPanels.includes(p.id);
                  return `<button type="button" class="panel-chip ${sel ? 'selected' : ''}" data-panel-chip="${p.id}">${pickText(p.short, lang)}</button>`;
                }).join('')}
              </div>
            </div>

            <div>
              <div style="margin-bottom:14px;">
                <div style="font-size:0.84rem;font-weight:700;margin-bottom:8px;">${ptText.stepSeverity}</div>
                <div class="severity-cards">
                  ${SCRATCH_SEVERITIES.map(
                    (sev) => `
                    <button type="button" class="severity-card ${this.state.paintSeverity === sev.id ? 'active' : ''}" data-sev="${sev.id}">
                      <span class="severity-title">${pickText(sev.label, lang)}</span>
                      <span class="severity-desc">${pickText(sev.desc, lang)}</span>
                    </button>
                  `
                  ).join('')}
                </div>
                <div class="field-hint" style="background:var(--alert-bg);color:var(--alert-ink);padding:8px 11px;border-radius:6px;">
                  <strong>${ptText.tipPrefix}</strong>${pickText(calc.severity.tip, lang)}
                </div>
              </div>

              <div style="margin-bottom:16px;">
                <div style="font-size:0.84rem;font-weight:700;margin-bottom:8px;">${ptText.stepPaintType}</div>
                <div class="powertrain-filters">
                  ${PAINT_TYPES.map(
                    (pt) => `
                    <button
                      type="button"
                      class="filter-chip ${this.state.paintType === pt.id ? 'active' : ''}"
                      data-paint-type="${pt.id}"
                      title="${pickText(pt.desc, lang)}"
                    >${pickText(pt.label, lang)} (×${pt.factor})</button>
                  `
                  ).join('')}
                </div>
              </div>

              <div class="module-kpi-strip">
                <div class="kpi-box kpi-dealer">
                  <div class="kpi-label"><span>${ptText.kpiDealer}</span></div>
                  <div class="kpi-value num">${this.fm(calc.total4s)}</div>
                  <div class="kpi-sub">${ptText.kpiDealerSub(calc.totalPanelsWeight)}</div>
                </div>
                <div class="kpi-box kpi-shop">
                  <div class="kpi-label"><span>${ptText.kpiShop}</span></div>
                  <div class="kpi-value num">${this.fm(calc.totalShop)}</div>
                  <div class="kpi-sub">${ptText.kpiShopSub}</div>
                </div>
                <div class="kpi-box">
                  <div class="kpi-label"><span>${ptText.kpiSave}</span></div>
                  <div class="kpi-value num" style="color:var(--shop-ink)">${this.fm(calc.savings)}</div>
                  <div class="kpi-sub">${ptText.kpiSaveSub(calc.savingsPct)}</div>
                </div>
              </div>

              ${
                calc.items.length === 0
                  ? `<div class="summary-empty">${ptText.emptyHint}</div>`
                  : `
                <div class="cost-table-wrap">
                  <table class="cost-table">
                    <thead>
                      <tr>
                        <th>${ptText.colPanel}</th>
                        <th class="num-col">${ptText.colWeight}</th>
                        <th class="num-col">${ptText.colDealer}</th>
                        <th class="num-col">${ptText.colShop}</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${calc.items
                        .map(
                          (it) => `
                        <tr>
                          <td>
                            <div class="item-title">${it.panelName}</div>
                            ${
                              this.state.showFormulas
                                ? `
                              <div class="formula-line formula-text">
                                <div><span class="tag-4s">${ptText.tag4s}</span>${it.formula4s}</div>
                                <div><span class="tag-shop">${ptText.tagShop}</span>${it.formulaShop}</div>
                              </div>
                            `
                                : ''
                            }
                          </td>
                          <td class="num-col num" style="white-space:nowrap;">${it.panelWeight}${ptText.panelUnit}</td>
                          <td class="num-col price-main price-dealer num">${this.fm(it.total4s)}</td>
                          <td class="num-col price-main price-shop num">${this.fm(it.totalShop)}</td>
                        </tr>
                      `
                        )
                        .join('')}
                    </tbody>
                  </table>
                </div>
              `
              }
            </div>
          </div>
        </div>
      </section>
    `;

    const togglePanel = (panelId) => {
      if (this.state.selectedPaintPanels.includes(panelId)) {
        this.state.selectedPaintPanels = this.state.selectedPaintPanels.filter((p) => p !== panelId);
      } else {
        this.state.selectedPaintPanels.push(panelId);
      }
      this.renderActiveModule();
    };

    container.querySelectorAll('#car-svg-host [data-panel-id]').forEach((g) => {
      g.addEventListener('click', () => togglePanel(g.dataset.panelId));
    });
    container.querySelectorAll('[data-panel-chip]').forEach((chip) => {
      chip.addEventListener('click', () => togglePanel(chip.dataset.panelChip));
    });
    container.querySelectorAll('[data-sev]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.state.paintSeverity = btn.dataset.sev;
        this.renderActiveModule();
      });
    });
    container.querySelectorAll('[data-paint-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.state.paintType = btn.dataset.paintType;
        this.renderActiveModule();
      });
    });
    document.getElementById('btn-sync-paint').addEventListener('click', () => this.syncPaintToCart());
  }

  // ===== 模块四：出险后保费增长与「自费 vs 出险」决策器 =====
  renderInsuranceModule(container) {
    const vehicle = this.getVehicle();
    const { lang, currency } = this.state;
    const curSym = (CURRENCIES[currency] || CURRENCIES.CNY).symbol;
    const ins = this.state.insurance;
    const insText = this.t.insurance;
    const cartTotals = this.computeCartTotals();

    const result = calculateInsuranceImpact({
      repairCost: ins.repairCost,
      currentCommercialPremium: ins.currentCommercialPremium,
      historyId: ins.historyId,
      priorClaimsThisYear: ins.priorClaimsThisYear,
      involveThirdPartyJqx: ins.involveThirdPartyJqx,
      hasSevereInjury: ins.hasSevereInjury,
      seats: vehicle.seats,
      autonomyPenaltyPct: ins.autonomyPenaltyPct,
      lang,
      currency
    });

    const maxYearSum = Math.max(...result.years.map((y) => Math.max(y.sumA, y.sumB)), 1);
    const displayRepair = convertFromCny(ins.repairCost, currency);
    const displayPrem = convertFromCny(ins.currentCommercialPremium, currency);
    const stepVal = currency === 'USD' ? 20 : 100;

    container.innerHTML = `
      <section class="module-card">
        <div class="module-header">
          <div>
            <h2>${insText.heading}</h2>
            <p>${insText.desc}</p>
          </div>
          <button type="button" class="btn btn-sm" id="btn-reset-ins-base">${insText.resetBtn}</button>
        </div>

        <div class="module-body">
          <div class="insurance-form-grid">
            <div class="form-field">
              <label for="ins-repair-cost">
                <span>${insText.repairLabel}</span>
                <span class="field-hint">${insText.repairHint}</span>
              </label>
              <div class="input-with-prefix">
                <span class="input-prefix">${curSym}</span>
                <input type="number" min="0" step="${stepVal}" id="ins-repair-cost" class="text-input num" value="${displayRepair}" />
              </div>
              <div class="quick-sync-row">
                ${
                  cartTotals.total4s > 0
                    ? `<button type="button" class="btn btn-xs" id="fill-4s-cost">${insText.fill4sBtn(this.fm(cartTotals.total4s))}</button>
                       <button type="button" class="btn btn-xs btn-shop" id="fill-shop-cost">${insText.fillShopBtn(this.fm(cartTotals.totalShop))}</button>`
                    : `<span class="field-hint">${insText.fillEmptyHint}</span>`
                }
              </div>
            </div>

            <div class="form-field">
              <label for="ins-comm-prem">
                <span>${insText.premLabel}</span>
                <span class="field-hint">${insText.premHint}</span>
              </label>
              <div class="input-with-prefix">
                <span class="input-prefix">${curSym}</span>
                <input type="number" min="50" step="${stepVal}" id="ins-comm-prem" class="text-input num" value="${displayPrem}" />
              </div>
              <span class="field-hint">${insText.premAutoHint(getVehicleDisplayName(vehicle, lang), pickText(POWERTRAIN_META[vehicle.powertrain].shortLabel, lang))}</span>
            </div>

            <div class="form-field">
              <label for="ins-history"><span>${insText.historyLabel}</span></label>
              <select id="ins-history" class="text-input">
                ${NCD_HISTORY_OPTIONS.map(
                  (h) => `<option value="${h.id}" ${ins.historyId === h.id ? 'selected' : ''}>${pickText(h.label, lang)} (NCD = ${h.currentNcd})</option>`
                ).join('')}
              </select>
            </div>

            <div class="form-field">
              <label for="ins-prior-claims"><span>${insText.priorClaimsLabel}</span></label>
              <select id="ins-prior-claims" class="text-input">
                <option value="0" ${Number(ins.priorClaimsThisYear) === 0 ? 'selected' : ''}>${insText.priorOpt0}</option>
                <option value="1" ${Number(ins.priorClaimsThisYear) === 1 ? 'selected' : ''}>${insText.priorOpt1}</option>
                <option value="2" ${Number(ins.priorClaimsThisYear) === 2 ? 'selected' : ''}>${insText.priorOpt2}</option>
              </select>
            </div>
          </div>

          <div class="checkbox-row">
            <label class="checkbox-label">
              <input type="checkbox" id="ins-jqx-3rd" ${ins.involveThirdPartyJqx ? 'checked' : ''} />
              ${insText.chk3rdParty}
            </label>
            <label class="checkbox-label">
              <input type="checkbox" id="ins-severe" ${ins.hasSevereInjury ? 'checked' : ''} />
              ${insText.chkSevere}
            </label>
            <label class="checkbox-label" style="margin-left:auto;">
              ${insText.autonomyLabel}
              <select id="ins-autonomy" class="inline-select">
                ${[0, 5, 10, 15, 20]
                  .map(
                    (pct) => `<option value="${pct}" ${Number(ins.autonomyPenaltyPct) === pct ? 'selected' : ''}>+${pct}%${pct === 5 ? insText.autonomyIce : pct === 10 ? insText.autonomyEv : ''}</option>`
                  )
                  .join('')}
              </select>
            </label>
          </div>

          <div class="verdict-banner verdict-${result.verdict}">
            <div class="verdict-header">
              <div class="verdict-title">${result.verdictTitle}</div>
              <span class="badge ${result.verdict === 'self_pay' ? 'badge-shop' : result.verdict === 'claim' ? 'badge-dealer' : 'badge-alert'}">
                ${insText.breakEvenBadge(this.fm(result.breakEvenAmount))}
              </span>
            </div>
            <p class="verdict-desc">${result.verdictDesc}</p>
          </div>

          <div class="module-kpi-strip">
            <div class="kpi-box">
              <div class="kpi-label"><span>${insText.kpiYear1}</span></div>
              <div class="kpi-value num" style="color:var(--alert-ink)">+${this.fm(result.year1Extra)}</div>
              <div class="kpi-sub">NCD ${result.years[0].ncdA} → ${result.years[0].ncdB}</div>
            </div>
            <div class="kpi-box kpi-dealer">
              <div class="kpi-label"><span>${insText.kpi3Yr}</span></div>
              <div class="kpi-value num">+${this.fm(result.total3YearExtra)}</div>
              <div class="kpi-sub">${insText.kpi3YrSub(this.fm(result.total3YearCommDiff), this.fm(result.total3YearJqxDiff))}</div>
            </div>
            <div class="kpi-box kpi-shop">
              <div class="kpi-label"><span>${result.netBenefitOfClaim >= 0 ? insText.kpiNetClaim : insText.kpiNetSelf}</span></div>
              <div class="kpi-value num">${this.fm(Math.abs(result.netBenefitOfClaim))}</div>
              <div class="kpi-sub">${insText.kpiNetSub(this.fm(result.repairCost))}</div>
            </div>
          </div>

          <div class="cost-table-wrap">
            <table class="cost-table">
              <thead>
                <tr>
                  <th>${insText.colYear}</th>
                  <th>${insText.colNcd}</th>
                  <th class="num-col">${insText.colPlanA}</th>
                  <th class="num-col">${insText.colPlanB}</th>
                  <th class="num-col">${insText.colDiff}</th>
                </tr>
              </thead>
              <tbody>
                ${result.years
                  .map(
                    (y) => `
                  <tr>
                    <td>
                      <strong>${y.label}</strong>
                      <div class="bar-compare">
                        <div class="bar-row">
                          <span style="width:36px;color:var(--shop-ink)">${insText.barSelf}</span>
                          <div class="bar-track"><div class="bar-fill-shop" style="width:${Math.round((y.sumA / maxYearSum) * 100)}%"></div></div>
                        </div>
                        <div class="bar-row">
                          <span style="width:36px;color:var(--alert-ink)">${insText.barClaim}</span>
                          <div class="bar-track"><div class="bar-fill-alert" style="width:${Math.round((y.sumB / maxYearSum) * 100)}%"></div></div>
                        </div>
                      </div>
                    </td>
                    <td class="num" style="font-size:0.8125rem;">
                      <div>${insText.commLabel}${y.ncdA} → <strong style="color:var(--alert-ink)">${y.ncdB}</strong></div>
                      <div class="field-hint">${insText.jqxLabel}${y.jqxFactorA} → ${y.jqxFactorB}</div>
                    </td>
                    <td class="num-col price-cell">
                      <span class="price-main price-shop num">${this.fm(y.sumA)}</span>
                      <span class="price-sub num">${insText.commShort}${this.fm(y.commA)} + ${insText.jqxShort}${this.fm(y.jqxA)}</span>
                    </td>
                    <td class="num-col price-cell">
                      <span class="price-main price-dealer num">${this.fm(y.sumB)}</span>
                      <span class="price-sub num">${insText.commShort}${this.fm(y.commB)} + ${insText.jqxShort}${this.fm(y.jqxB)}</span>
                    </td>
                    <td class="num-col price-cell">
                      <span class="price-main num" style="color:${y.diff > 0 ? 'var(--alert-ink)' : 'var(--ink-muted)'}">+${this.fm(y.diff)}</span>
                    </td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>

          <div class="formula-steps-box">
            <h3>${insText.stepsHeading}</h3>
            ${result.steps
              .map(
                (st) => `
              <div class="formula-step-item">
                <div class="formula-step-title">${st.title}</div>
                <div class="formula-step-math formula-text">${st.formula}</div>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      </section>
    `;

    const bindInsInput = (id, key, parseFn) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('change', (e) => {
        this.state.insurance[key] = parseFn(e.target);
        this.renderActiveModule();
      });
    };

    bindInsInput('ins-repair-cost', 'repairCost', (t) => Math.max(0, convertToCny(Number(t.value) || 0, currency)));
    bindInsInput('ins-comm-prem', 'currentCommercialPremium', (t) => Math.max(500, convertToCny(Number(t.value) || 3000, currency)));
    bindInsInput('ins-history', 'historyId', (t) => t.value);
    bindInsInput('ins-prior-claims', 'priorClaimsThisYear', (t) => Number(t.value) || 0);
    bindInsInput('ins-jqx-3rd', 'involveThirdPartyJqx', (t) => t.checked);
    bindInsInput('ins-severe', 'hasSevereInjury', (t) => t.checked);
    bindInsInput('ins-autonomy', 'autonomyPenaltyPct', (t) => Number(t.value) || 0);

    document.getElementById('btn-reset-ins-base').addEventListener('click', () => {
      const prem = estimateVehicleBaselinePremium(vehicle, this.state.insurance.historyId);
      this.state.insurance.currentCommercialPremium = prem.currentCommercial;
      this.state.insurance.autonomyPenaltyPct = prem.defaultAutonomyPenaltyPct;
      this.renderActiveModule();
      this.showToast(this.t.toasts.resetIns(getVehicleDisplayName(vehicle, lang), this.fm(prem.currentCommercial)));
    });

    const fill4s = document.getElementById('fill-4s-cost');
    if (fill4s) {
      fill4s.addEventListener('click', () => {
        this.state.insurance.repairCost = cartTotals.total4s;
        this.renderActiveModule();
      });
    }
    const fillShop = document.getElementById('fill-shop-cost');
    if (fillShop) {
      fillShop.addEventListener('click', () => {
        this.state.insurance.repairCost = cartTotals.totalShop;
        this.renderActiveModule();
      });
    }
  }

  // ===== 模块五：油车 vs 混动 vs 纯电 3年/6万公里全周期对比 =====
  renderCompareModule(container) {
    const { lang, currency, cityTierId } = this.state;
    const cText = this.t.compare;
    const data = calculateIceVsEvComparison(this.state.compareBracket, cityTierId, lang, currency);

    container.innerHTML = `
      <section class="module-card">
        <div class="module-header">
          <div>
            <h2>${cText.heading}</h2>
            <p>${cText.desc}</p>
          </div>
          <div class="powertrain-filters">
            <button type="button" class="filter-chip ${this.state.compareBracket === '12w' ? 'active' : ''}" data-bracket="12w">${cText.b12}</button>
            <button type="button" class="filter-chip ${this.state.compareBracket === '20w' ? 'active' : ''}" data-bracket="20w">${cText.b20}</button>
            <button type="button" class="filter-chip ${this.state.compareBracket === '35w' ? 'active' : ''}" data-bracket="35w">${cText.b35}</button>
          </div>
        </div>

        <div class="module-body">
          <div class="compare-grid">
            ${data.rows
              .map((r) => {
                const pt = POWERTRAIN_META[r.vehicle.powertrain];
                return `
                  <article class="compare-card">
                    <div class="compare-card-head">
                      <div>
                        <div class="compare-card-title">${getVehicleDisplayName(r.vehicle, lang)}</div>
                        <div class="field-hint">${formatPriceTag(r.vehicle.priceWan, lang, currency)} · ${r.vehicle.tireSize}${this.t.inchUnit}</div>
                      </div>
                      <span class="badge ${pt.badgeClass}">${pickText(pt.shortLabel, lang)}</span>
                    </div>

                    <div>
                      <div class="compare-metric-row">
                        <span>${cText.mMaint4s}</span>
                        <strong class="price-dealer num">${this.fm(r.maint4sTotal)}</strong>
                      </div>
                      <div class="compare-metric-row">
                        <span>${cText.mMaintShop}</span>
                        <strong class="price-shop num">${this.fm(r.maintShopTotal)}</strong>
                      </div>
                      <div class="compare-metric-row">
                        <span>${r.wearBrakes > 0 ? cText.mWearIce : cText.mWearEv}</span>
                        <strong class="num">${this.fm(r.wearTotal)}</strong>
                      </div>
                      <div class="compare-metric-row">
                        <span>${cText.mIns}</span>
                        <strong class="num">${this.fm(r.insurance3Yr)}</strong>
                      </div>
                      <div class="compare-metric-row" style="border-top:1px solid var(--border-default);margin-top:4px;padding-top:8px;">
                        <strong>${cText.mGrand4s}</strong>
                        <strong class="num" style="font-size:1.05rem;color:var(--dealer-ink)">${this.fm(r.grand4s)}</strong>
                      </div>
                      <div class="compare-metric-row">
                        <strong>${cText.mGrandShop}</strong>
                        <strong class="num" style="font-size:1.05rem;color:var(--shop-ink)">${this.fm(r.grandShop)}</strong>
                      </div>
                    </div>

                    <button type="button" class="btn btn-sm" data-switch-vehicle="${r.vehicle.id}">
                      ${cText.switchBtn}
                    </button>
                  </article>
                `;
              })
              .join('')}
          </div>

          <div class="formula-steps-box" style="margin-top:18px;">
            <h3>${cText.takeawayTitle}</h3>
            ${cText.takeaways
              .map(
                (tk) => `
              <div class="formula-step-item">
                <div class="formula-step-title">${tk.t}</div>
                <div class="formula-step-math">${tk.d}</div>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      </section>
    `;

    container.querySelectorAll('[data-bracket]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.state.compareBracket = btn.dataset.bracket;
        this.renderActiveModule();
      });
    });

    container.querySelectorAll('[data-switch-vehicle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.state.activeTab = 'maintenance';
        this.selectVehicle(btn.dataset.switchVehicle);
      });
    });
  }

  // ===== 右侧实时费用汇总单 =====
  renderSummaryPanel() {
    const totals = this.computeCartTotals();
    const s = this.t.summary;

    document.getElementById('summary-heading').textContent = s.heading;
    document.getElementById('summary-count-label').textContent = s.countLabel(totals.resolved.length);
    document.getElementById('clear-cart-btn').textContent = s.clearBtn;
    document.getElementById('summary-dealer-label').textContent = s.dealerLabel;
    document.getElementById('summary-shop-label').textContent = s.shopLabel;
    document.getElementById('summary-savings-label').textContent = s.savingsLabel;
    document.getElementById('sync-to-insurance-btn').textContent = s.syncInsBtn;
    document.getElementById('copy-quote-btn').textContent = s.copyBtn;
    document.getElementById('print-quote-btn').textContent = s.printBtn;
    document.getElementById('scroll-to-summary-btn').textContent = s.mobViewBtn;

    document.getElementById('summary-total-4s').textContent = this.fm(totals.total4s);
    document.getElementById('summary-total-shop').textContent = this.fm(totals.totalShop);
    document.getElementById('summary-total-savings').textContent = `${this.fm(totals.savings)} (${totals.savingsPct}%)`;

    document.getElementById('mob-4s').textContent = this.fm(totals.total4s);
    document.getElementById('mob-shop').textContent = this.fm(totals.totalShop);
    document.getElementById('mob-count').textContent = s.mobSummary(totals.resolved.length, this.fm(totals.savings));

    const listEl = document.getElementById('summary-list');
    if (totals.resolved.length === 0) {
      listEl.innerHTML = `<div class="summary-empty">${s.emptyHtml}</div>`;
      return;
    }

    listEl.innerHTML = totals.resolved
      .map(
        (item) => `
        <div class="summary-item">
          <div class="summary-item-top">
            <div>
              <div class="summary-item-name">${item.title}</div>
              <div class="summary-item-cat">${item.categoryLabel}</div>
            </div>
            <button type="button" class="btn-remove-item" data-remove-uid="${item.uid}" title="${s.removeTitle}" aria-label="${s.removeTitle}">✕</button>
          </div>
          <div class="summary-item-prices num">
            <span class="price-dealer">${s.dealerPrefix}<strong>${this.fm(item.total4s)}</strong></span>
            <span class="price-shop">${s.shopPrefix}<strong>${this.fm(item.totalShop)}</strong></span>
          </div>
          ${
            this.state.showFormulas
              ? `<div class="field-hint formula-text" style="margin-top:4px;font-size:0.71rem;">${s.dealerPrefix}${item.formula4s}</div>`
              : ''
          }
        </div>
      `
      )
      .join('');

    listEl.querySelectorAll('[data-remove-uid]').forEach((btn) => {
      btn.addEventListener('click', () => this.removeCartEntry(btn.dataset.removeUid));
    });
  }

  renderFaqAndFooter() {
    const faqHost = document.getElementById('seo-faq-section');
    if (faqHost) {
      const faq = this.t.faq;
      faqHost.innerHTML = `
        <div class="faq-card">
          <h2>${faq.heading}</h2>
          <div class="faq-grid">
            ${faq.items
              .map(
                (item) => `
              <details class="faq-item" open>
                <summary>${item.q}</summary>
                <p>${item.a}</p>
              </details>
            `
              )
              .join('')}
          </div>
        </div>
      `;
    }

    const fLeft = document.getElementById('footer-left');
    const fRight = document.getElementById('footer-right');
    if (fLeft) fLeft.textContent = this.t.footerLeft;
    if (fRight) fRight.textContent = this.t.footerRight;
  }

  preparePrintHeader() {
    const v = this.getVehicle();
    const { lang } = this.state;
    const city = getCityTier(this.state.cityTierId);
    const now = new Date().toLocaleDateString(lang === 'en' ? 'en-US' : 'zh-CN');
    const s = this.t.summary;
    document.getElementById('print-only-header').innerHTML = `
      <h2 style="font-size:18px;margin-bottom:4px;">${s.printHeading}</h2>
      <p style="font-size:12px;color:#4B5563;">
        ${s.printMeta(getVehicleDisplayName(v, lang), pickText(POWERTRAIN_META[v.powertrain].label, lang), pickText(city.label, lang), now)}
      </p>
    `;
  }

  async copyQuoteText() {
    const totals = this.computeCartTotals();
    if (totals.resolved.length === 0) {
      this.showToast(this.t.toasts.copyEmpty);
      return;
    }
    const v = this.getVehicle();
    const { lang } = this.state;
    const city = getCityTier(this.state.cityTierId);
    const s = this.t.summary;

    const lines = [
      `【${s.printHeading}】`,
      `${s.printMeta(getVehicleDisplayName(v, lang), pickText(POWERTRAIN_META[v.powertrain].label, lang), pickText(city.label, lang), new Date().toLocaleDateString(lang === 'en' ? 'en-US' : 'zh-CN'))}`,
      `----------------------------------------`,
      ...totals.resolved.map(
        (it, idx) =>
          `${idx + 1}. [${it.categoryLabel}] ${it.title}\n   ${s.dealerPrefix}${this.fm(it.total4s)} | ${s.shopPrefix}${this.fm(it.totalShop)}`
      ),
      `----------------------------------------`,
      `${s.dealerLabel}: ${this.fm(totals.total4s)}`,
      `${s.shopLabel}: ${this.fm(totals.totalShop)}`,
      `${s.savingsLabel}: ${this.fm(totals.savings)} (${totals.savingsPct}%)`
    ];
    const text = lines.join('\n');

    try {
      await navigator.clipboard.writeText(text);
      this.showToast(this.t.toasts.copied);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      this.showToast(this.t.toasts.copied);
    }
  }

  escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}
