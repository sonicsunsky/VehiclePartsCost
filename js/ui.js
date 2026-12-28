/**
 * 车算通 — 前端状态管理、模块渲染与交互控制器
 */

import {
  CITY_TIERS,
  POWERTRAIN_META,
  getAllVehicles,
  getVehicleById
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
  formatYuan,
  getCityTier,
  calculateMaintenanceItem,
  getRecommendedMaintenanceIds,
  calculateFaultPart,
  calculatePaintRepair,
  estimateVehicleBaselinePremium,
  calculateInsuranceImpact,
  calculateIceVsEvComparison
} from './calculator.js';
import { renderCarSvg } from './carSvg.js';

const ALL_VEHICLES = getAllVehicles();

export class VehicleCostApp {
  constructor() {
    const defaultVehicle = getVehicleById('toyota-camry');
    const defaultPrem = estimateVehicleBaselinePremium(defaultVehicle, 'no_claim_2');

    this.state = {
      vehicleId: defaultVehicle.id,
      cityTierId: 'tier2',
      showFormulas: true,
      pickerOpen: true,
      vehicleSearch: '',
      powertrainFilter: 'all',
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

      // 模块四：出险保费计算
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

      // 右侧统一费用汇总清单（存储结构化条目，随车型/城市动态重算）
      cart: []
    };

    // 默认将初始小保养加入总清单，方便用户开箱即看到完整对比
    this.syncMaintenanceToCart(false);

    this.toastTimer = null;
    this.bindStaticListeners();
    this.renderAll();
  }

  getVehicle() {
    return getVehicleById(this.state.vehicleId);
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

  // ===== 静态外层事件绑定 =====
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
      this.showToast('已清空当前费用汇总单');
    });

    document.getElementById('sync-to-insurance-btn').addEventListener('click', () => {
      const totals = this.computeCartTotals();
      if (totals.total4s <= 0) {
        this.showToast('请先在左侧添加至少一项维修或保养项目');
        return;
      }
      this.state.insurance.repairCost = totals.total4s;
      this.state.activeTab = 'insurance';
      this.renderTabs();
      this.renderActiveModule();
      document.getElementById('scenario-tabs').scrollIntoView({ behavior: 'smooth', block: 'start' });
      this.showToast(`已将 4S店总计 ${formatYuan(totals.total4s)} 带入出险划算计算`);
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

  // ===== 切换车型时同步适配参数与总单 =====
  selectVehicle(newVehicleId) {
    const vehicle = getVehicleById(newVehicleId);
    this.state.vehicleId = vehicle.id;
    this.state.tireSize = vehicle.tireSize;
    this.state.paintType = vehicle.defaultPaint;

    // 重新按新车型动力类型匹配保养项目
    this.state.selectedMaintIds = getRecommendedMaintenanceIds(
      vehicle,
      this.state.maintPreset,
      this.state.maintMileage
    );

    // 同步保险基准保费
    const prem = estimateVehicleBaselinePremium(vehicle, this.state.insurance.historyId);
    this.state.insurance.currentCommercialPremium = prem.currentCommercial;
    this.state.insurance.autonomyPenaltyPct = prem.defaultAutonomyPenaltyPct;

    // 清理总单中不适用于新动力类型的条目（如切换到纯电后移除机油/火花塞）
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

    // 若总单原先只包含保养项且全部因切换动力被清空，自动同步当前推荐保养
    const hasMaint = this.state.cart.some((c) => c.type === 'maintenance');
    if (!hasMaint && this.state.cart.length === 0) {
      this.syncMaintenanceToCart(false);
    }

    this.renderAll();
    const ptLabel = POWERTRAIN_META[vehicle.powertrain].label;
    this.showToast(`已切换车型：${vehicle.fullName}（${ptLabel}），所有价格已重新核算`);
  }

  // ===== 总清单操作 =====
  syncMaintenanceToCart(showNotice = true) {
    // 替换总单中现有的保养类条目
    const others = this.state.cart.filter((c) => c.type !== 'maintenance');
    const maintEntries = this.state.selectedMaintIds.map((id) => ({
      uid: `maint:${id}`,
      type: 'maintenance',
      refId: id
    }));
    this.state.cart = [...maintEntries, ...others];
    if (showNotice) {
      this.renderSummaryPanel();
      this.showToast(`已将 ${maintEntries.length} 项定期保养同步到右侧总单`);
    }
  }

  togglePartInCart(partId) {
    const uid = `part:${partId}`;
    const existsIdx = this.state.cart.findIndex((c) => c.uid === uid);
    if (existsIdx >= 0) {
      this.state.cart.splice(existsIdx, 1);
      this.showToast('已从总单中移除该零部件');
    } else {
      this.state.cart.push({
        uid,
        type: 'part',
        refId: partId,
        qty: this.state.partQuantities[partId] || 1,
        tireGrade: this.state.tireGrade,
        tireSize: this.state.tireSize
      });
      this.showToast('已加入右侧费用总单');
    }
    this.renderActiveModule();
    this.renderSummaryPanel();
  }

  syncPaintToCart() {
    if (this.state.selectedPaintPanels.length === 0) {
      this.showToast('请先在车身图上点击至少一个受损部位');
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
    this.showToast(`已将 ${this.state.selectedPaintPanels.length} 个部位钣喷方案同步到右侧总单`);
  }

  removeCartEntry(uid) {
    this.state.cart = this.state.cart.filter((c) => c.uid !== uid);
    this.renderSummaryPanel();
    this.renderActiveModule();
  }

  computeCartTotals() {
    const vehicle = this.getVehicle();
    const cityTierId = this.state.cityTierId;
    const resolved = [];

    for (const entry of this.state.cart) {
      if (entry.type === 'maintenance') {
        const item = MAINTENANCE_ITEMS.find((m) => m.id === entry.refId);
        if (!item) continue;
        const calc = calculateMaintenanceItem(item, vehicle, cityTierId);
        resolved.push({
          uid: entry.uid,
          categoryLabel: '定期保养',
          title: item.name,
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
          paintType: this.state.paintType
        });
        resolved.push({
          uid: entry.uid,
          categoryLabel: '故障与换件',
          title: `${part.name.split('（')[0]} ×${calc.qty}${calc.unitLabel}${calc.detailTag ? ` (${calc.detailTag})` : ''}`,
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
          cityTierId
        });
        const panelNames = calc.items.map((i) => i.panelName).join('、');
        resolved.push({
          uid: entry.uid,
          categoryLabel: '漆面与钣金',
          title: `${calc.severity.shortLabel}（${calc.panelCount}面：${panelNames}）`,
          total4s: calc.total4s,
          totalShop: calc.totalShop,
          formula4s: `${calc.paintType.label} · 合计${calc.totalPanelsWeight}标准面`,
          formulaShop: `修理厂整面钣喷/抛光基准`
        });
      }
    }

    const total4s = resolved.reduce((acc, r) => acc + r.total4s, 0);
    const totalShop = resolved.reduce((acc, r) => acc + r.totalShop, 0);
    const savings = Math.max(0, total4s - totalShop);
    const savingsPct = total4s > 0 ? Math.round((savings / total4s) * 100) : 0;

    return { resolved, total4s, totalShop, savings, savingsPct };
  }

  // ===== 渲染总入口 =====
  renderAll() {
    this.renderHeaderControls();
    this.renderVehicleSelector();
    this.renderTabs();
    this.renderActiveModule();
    this.renderSummaryPanel();
  }

  renderHeaderControls() {
    const cityWrap = document.getElementById('city-tier-selector');
    cityWrap.innerHTML = CITY_TIERS.map(
      (c) => `
        <button
          type="button"
          class="city-btn ${this.state.cityTierId === c.id ? 'active' : ''}"
          data-city="${c.id}"
          title="${c.sub}（工时系数 ${c.laborFactor}）"
        >${c.label}</button>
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

    const toggleFormulaBtn = document.getElementById('toggle-formulas-btn');
    toggleFormulaBtn.textContent = `显示详细算式：${this.state.showFormulas ? '开' : '关'}`;
  }

  renderVehicleSelector() {
    const v = this.getVehicle();
    const pt = POWERTRAIN_META[v.powertrain];
    const city = getCityTier(this.state.cityTierId);

    document.getElementById('selected-vehicle-name').textContent = v.fullName;

    const ptBadge = document.getElementById('selected-vehicle-powertrain');
    ptBadge.className = `badge ${pt.badgeClass}`;
    ptBadge.textContent = pt.label;

    const labor4s = Math.round(v.laborRate4s * city.laborFactor);
    const laborShop = Math.round(v.laborRateShop * city.laborFactor);

    document.getElementById('selected-vehicle-specs').innerHTML = `
      <span class="spec-pill">参考价 <strong class="num">${v.priceWan}万</strong></span>
      <span class="spec-pill">4S工时 <strong class="num">¥${labor4s}/时</strong></span>
      <span class="spec-pill">修理厂工时 <strong class="num">¥${laborShop}/时</strong></span>
      <span class="spec-pill">原厂胎 <strong class="num">${v.tireSize}寸</strong></span>
      ${v.oilLiters > 0 ? `<span class="spec-pill">机油量 <strong class="num">${v.oilLiters}L</strong></span>` : `<span class="spec-pill">无发动机机油</span>`}
    `;

    const pickerBody = document.getElementById('vehicle-picker-body');
    const toggleBtn = document.getElementById('toggle-picker-btn');
    pickerBody.classList.toggle('collapsed', !this.state.pickerOpen);
    toggleBtn.textContent = this.state.pickerOpen ? '收起车型库' : '切换品牌 / 车型';
    toggleBtn.setAttribute('aria-expanded', String(this.state.pickerOpen));

    // 动力类型筛选按钮
    const filterBar = document.getElementById('powertrain-filter-bar');
    const filterDefs = [
      { id: 'all', label: `全部 (${ALL_VEHICLES.length})` },
      { id: 'ice', label: '燃油车' },
      { id: 'bev', label: '纯电动' },
      { id: 'phev', label: '混动 / 增程' }
    ];
    filterBar.innerHTML = filterDefs
      .map(
        (f) => `
        <button
          type="button"
          class="filter-chip ${this.state.powertrainFilter === f.id ? 'active' : ''}"
          data-pt="${f.id}"
        >${f.label}</button>
      `
      )
      .join('');

    filterBar.querySelectorAll('.filter-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.state.powertrainFilter = btn.dataset.pt;
        this.renderVehicleSelector();
      });
    });

    this.renderVehicleGrid();

    document.getElementById('vehicle-warranty-note').innerHTML = `
      <strong>养车提示：</strong>
      <span>${v.warrantyNote}</span>
    `;
  }

  renderVehicleGrid() {
    const q = this.state.vehicleSearch.toLowerCase();
    const ptFilter = this.state.powertrainFilter;

    const filtered = ALL_VEHICLES.filter((v) => {
      if (ptFilter !== 'all' && v.powertrain !== ptFilter) return false;
      if (!q) return true;
      return (
        v.fullName.toLowerCase().includes(q) ||
        v.brandEn.toLowerCase().includes(q) ||
        POWERTRAIN_META[v.powertrain].label.includes(q)
      );
    });

    const grid = document.getElementById('vehicle-grid');
    if (filtered.length === 0) {
      grid.innerHTML = `<div class="summary-empty" style="grid-column:1/-1;">未找到匹配「${this.escapeHtml(this.state.vehicleSearch)}」的车型，可尝试搜索品牌名如 丰田、比亚迪、奔驰、特斯拉。</div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((v) => {
        const pt = POWERTRAIN_META[v.powertrain];
        const selected = v.id === this.state.vehicleId ? 'selected' : '';
        return `
          <button type="button" class="vehicle-option ${selected}" data-vehicle-id="${v.id}">
            <div class="vehicle-option-top">
              <span class="vehicle-option-brand">${v.brandName}</span>
              <span class="badge ${pt.badgeClass}">${pt.shortLabel}</span>
            </div>
            <div class="vehicle-option-model">${v.name}</div>
            <div class="vehicle-option-meta num">约 ${v.priceWan}万 · 4S单面漆 ¥${v.paintPanel4s}</div>
          </button>
        `;
      })
      .join('');

    grid.querySelectorAll('.vehicle-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectVehicle(btn.dataset.vehicleId);
      });
    });
  }

  renderTabs() {
    document.querySelectorAll('#scenario-tabs .tab-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === this.state.activeTab);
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
    const pt = POWERTRAIN_META[vehicle.powertrain];
    const applicableItems = MAINTENANCE_ITEMS.filter((i) =>
      i.powertrains.includes(vehicle.powertrain)
    );

    const rows = applicableItems.map((item) => {
      const calc = calculateMaintenanceItem(item, vehicle, this.state.cityTierId);
      const checked = this.state.selectedMaintIds.includes(item.id);
      return { item, calc, checked };
    });

    const selectedRows = rows.filter((r) => r.checked);
    const sum4s = selectedRows.reduce((s, r) => s + r.calc.total4s, 0);
    const sumShop = selectedRows.reduce((s, r) => s + r.calc.totalShop, 0);
    const sumSave = Math.max(0, sum4s - sumShop);
    const savePct = sum4s > 0 ? Math.round((sumSave / sum4s) * 100) : 0;

    container.innerHTML = `
      <section class="module-card">
        <div class="module-header">
          <div>
            <h2>定期保养费用明细（${vehicle.fullName} · ${pt.label}）</h2>
            <p>${
              vehicle.powertrain === 'bev'
                ? '纯电车型无需更换机油、机滤与火花塞，保养主要围绕三电检查、空调滤芯、刹车油与减速器油。'
                : vehicle.powertrain === 'phev'
                  ? '混动/增程车型需同时关注发动机定期换油保养与三电系统检查。'
                  : '可按小保养/大保养快捷勾选，或直接选择当前公里数智能匹配该里程必换项。'
            }</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="btn-sync-maint">
            同步已选 ${selectedRows.length} 项到右侧总单
          </button>
        </div>

        <div class="module-body">
          <div class="preset-grid">
            ${MAINTENANCE_PRESETS.map(
              (p) => `
              <button type="button" class="preset-btn ${this.state.maintPreset === p.id ? 'active' : ''}" data-preset="${p.id}">
                <span class="preset-title">${p.label}</span>
                <span class="preset-desc">${p.desc}</span>
              </button>
            `
            ).join('')}
          </div>

          <div class="mileage-strip">
            <span class="mileage-label">当前行驶里程：</span>
            ${MILEAGE_MILESTONES.map(
              (m) => `
              <button
                type="button"
                class="mileage-pill ${this.state.maintPreset === 'mileage' && this.state.maintMileage === m.km ? 'active' : ''}"
                data-km="${m.km}"
                title="${m.tag}"
              >${m.label}</button>
            `
            ).join('')}
          </div>

          <div class="module-kpi-strip">
            <div class="kpi-box kpi-dealer">
              <div class="kpi-label"><span>4S店 / 官方售后合计</span><span class="badge badge-dealer">原厂件+4S工时</span></div>
              <div class="kpi-value num">${formatYuan(sum4s)}</div>
              <div class="kpi-sub">配件 ${formatYuan(selectedRows.reduce((s, r) => s + r.calc.part4s, 0))} + 工时 ${formatYuan(selectedRows.reduce((s, r) => s + r.calc.labor4s, 0))}</div>
            </div>
            <div class="kpi-box kpi-shop">
              <div class="kpi-label"><span>修理厂 / 连锁养车合计</span><span class="badge badge-shop">大牌配套件</span></div>
              <div class="kpi-value num">${formatYuan(sumShop)}</div>
              <div class="kpi-sub">配件 ${formatYuan(selectedRows.reduce((s, r) => s + r.calc.partShop, 0))} + 工时 ${formatYuan(selectedRows.reduce((s, r) => s + r.calc.laborShop, 0))}</div>
            </div>
            <div class="kpi-box">
              <div class="kpi-label"><span>选择修理厂预计节省</span></div>
              <div class="kpi-value num" style="color:var(--shop-ink)">${formatYuan(sumSave)}</div>
              <div class="kpi-sub">较 4S店 便宜约 <strong>${savePct}%</strong> · 已勾选 ${selectedRows.length} 项</div>
            </div>
          </div>

          <div class="cost-table-wrap">
            <table class="cost-table">
              <thead>
                <tr>
                  <th style="width:36px;">选</th>
                  <th>保养项目与计算公式</th>
                  <th>建议周期</th>
                  <th class="num-col">4S店预估</th>
                  <th class="num-col">修理厂预估</th>
                  <th class="num-col">差价</th>
                </tr>
              </thead>
              <tbody>
                ${rows
                  .map(
                    ({ item, calc, checked }) => `
                  <tr class="${checked ? 'row-selected' : ''}">
                    <td>
                      <input
                        type="checkbox"
                        class="row-check maint-item-check"
                        data-maint-id="${item.id}"
                        ${checked ? 'checked' : ''}
                        aria-label="勾选${item.name}"
                      />
                    </td>
                    <td class="item-name-cell">
                      <div class="item-title">
                        <span>${item.name}</span>
                        <span class="badge badge-ice">${item.category}</span>
                      </div>
                      <div class="item-note">${item.note}</div>
                      ${
                        this.state.showFormulas
                          ? `
                        <div class="formula-line formula-text">
                          <div><span class="tag-4s">4S算式：</span>${calc.formula4s} = <strong>${formatYuan(calc.total4s)}</strong></div>
                          <div><span class="tag-shop">修理厂：</span>${calc.formulaShop} = <strong>${formatYuan(calc.totalShop)}</strong></div>
                        </div>
                      `
                          : ''
                      }
                    </td>
                    <td style="white-space:nowrap;font-size:0.8rem;color:var(--ink-secondary);">${item.intervalText}</td>
                    <td class="num-col price-cell">
                      <span class="price-main price-dealer num">${formatYuan(calc.total4s)}</span>
                      <span class="price-sub num">件¥${calc.part4s} / 工¥${calc.labor4s}</span>
                    </td>
                    <td class="num-col price-cell">
                      <span class="price-main price-shop num">${formatYuan(calc.totalShop)}</span>
                      <span class="price-sub num">件¥${calc.partShop} / 工¥${calc.laborShop}</span>
                    </td>
                    <td class="num-col price-cell">
                      <span class="savings-tag num">省 ¥${calc.savings}</span>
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
        this.state.selectedMaintIds = getRecommendedMaintenanceIds(
          vehicle,
          this.state.maintPreset,
          this.state.maintMileage
        );
        this.syncMaintenanceToCart(false);
        this.renderActiveModule();
        this.renderSummaryPanel();
      });
    });

    container.querySelectorAll('.mileage-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.state.maintPreset = 'mileage';
        this.state.maintMileage = Number(btn.dataset.km);
        this.state.selectedMaintIds = getRecommendedMaintenanceIds(
          vehicle,
          'mileage',
          this.state.maintMileage
        );
        this.syncMaintenanceToCart(false);
        this.renderActiveModule();
        this.renderSummaryPanel();
      });
    });

    container.querySelectorAll('.maint-item-check').forEach((chk) => {
      chk.addEventListener('change', () => {
        const id = chk.dataset.maintId;
        if (chk.checked) {
          if (!this.state.selectedMaintIds.includes(id)) {
            this.state.selectedMaintIds.push(id);
          }
        } else {
          this.state.selectedMaintIds = this.state.selectedMaintIds.filter((x) => x !== id);
        }
        this.syncMaintenanceToCart(false);
        this.renderActiveModule();
        this.renderSummaryPanel();
      });
    });

    document.getElementById('btn-sync-maint').addEventListener('click', () => {
      this.syncMaintenanceToCart(true);
    });
  }

  // ===== 模块二：故障 / 事故零部件更换 =====
  renderPartsModule(container) {
    const vehicle = this.getVehicle();
    const q = this.state.partSearch.toLowerCase();

    const filteredParts = FAULT_PARTS.filter((part) => {
      if (!part.powertrains.includes(vehicle.powertrain)) return false;
      if (this.state.partCategory !== 'all' && part.category !== this.state.partCategory) return false;
      if (!q) return true;
      return part.name.toLowerCase().includes(q) || part.note.toLowerCase().includes(q);
    });

    const inCartPartIds = new Set(
      this.state.cart.filter((c) => c.type === 'part').map((c) => c.refId)
    );

    container.innerHTML = `
      <section class="module-card">
        <div class="module-header">
          <div>
            <h2>故障维修与事故零部件换件计算</h2>
            <p>涵盖换轮胎/轮毂、刹车片盘、电瓶、大灯保险杠、风挡雷达与三电部件；点击「加入总单」即可组合累加。</p>
          </div>
        </div>

        <div class="module-body">
          <div class="parts-toolbar">
            <div class="powertrain-filters">
              ${PART_CATEGORIES.map(
                (cat) => `
                <button
                  type="button"
                  class="filter-chip ${this.state.partCategory === cat.id ? 'active' : ''}"
                  data-part-cat="${cat.id}"
                >${cat.label}</button>
              `
              ).join('')}
            </div>

            <div class="search-input-wrap" style="max-width:240px;">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input
                type="search"
                id="part-search-input"
                class="text-input"
                placeholder="搜轮胎、大灯、电池..."
                value="${this.escapeHtml(this.state.partSearch)}"
              />
            </div>
          </div>

          <div class="tire-options-bar">
            <strong>轮胎核算规格：</strong>
            <label>
              轮毂寸数
              <select class="inline-select" id="tire-size-select">
                ${[16, 17, 18, 19, 20, 21]
                  .map(
                    (s) =>
                      `<option value="${s}" ${Number(this.state.tireSize) === s ? 'selected' : ''}>${s}寸${s === vehicle.tireSize ? '（原厂默认）' : ''}</option>`
                  )
                  .join('')}
              </select>
            </label>
            <label>
              修理厂/网购胎档次
              <select class="inline-select" id="tire-grade-select">
                ${TIRE_GRADES.map(
                  (g) =>
                    `<option value="${g.id}" ${this.state.tireGrade === g.id ? 'selected' : ''}>${g.label}（${g.desc}）</option>`
                ).join('')}
              </select>
            </label>
          </div>

          <div class="cost-table-wrap">
            <table class="cost-table">
              <thead>
                <tr>
                  <th>零部件与计算过程</th>
                  <th style="width:104px;">数量</th>
                  <th class="num-col">4S店原厂预估</th>
                  <th class="num-col">修理厂预估</th>
                  <th class="num-col" style="width:108px;">操作</th>
                </tr>
              </thead>
              <tbody>
                ${
                  filteredParts.length === 0
                    ? `<tr><td colspan="5" class="summary-empty">未找到匹配零部件，请切换分类或清空搜索关键词。</td></tr>`
                    : filteredParts
                        .map((part) => {
                          const qty = this.state.partQuantities[part.id] || 1;
                          const calc = calculateFaultPart(part, vehicle, this.state.cityTierId, {
                            qty,
                            tireGrade: this.state.tireGrade,
                            tireSize: this.state.tireSize,
                            paintType: this.state.paintType
                          });
                          const added = inCartPartIds.has(part.id);
                          return `
                            <tr class="${added ? 'row-selected' : ''}">
                              <td class="item-name-cell">
                                <div class="item-title">
                                  <span>${part.name}</span>
                                  ${calc.detailTag ? `<span class="badge badge-dealer">${calc.detailTag}</span>` : ''}
                                  ${part.id === 'lidar_sensor' && vehicle.hasLidar ? `<span class="badge badge-alert">本车常见配置</span>` : ''}
                                </div>
                                <div class="item-note">${part.note}</div>
                                ${
                                  this.state.showFormulas
                                    ? `
                                  <div class="formula-line formula-text">
                                    <div><span class="tag-4s">4S算式：</span>${calc.formula4s} = <strong>${formatYuan(calc.total4s)}</strong></div>
                                    <div><span class="tag-shop">修理厂：</span>${calc.formulaShop} = <strong>${formatYuan(calc.totalShop)}</strong></div>
                                  </div>
                                `
                                    : ''
                                }
                              </td>
                              <td>
                                <div class="qty-stepper">
                                  <button type="button" class="qty-btn" data-qty-dec="${part.id}" aria-label="减少数量">−</button>
                                  <span class="qty-val num">${qty}${part.unitLabel}</span>
                                  <button type="button" class="qty-btn" data-qty-inc="${part.id}" aria-label="增加数量">+</button>
                                </div>
                              </td>
                              <td class="num-col price-cell">
                                <span class="price-main price-dealer num">${formatYuan(calc.total4s)}</span>
                                <span class="price-sub num">省 ${calc.savingsPct}% 可选修理厂</span>
                              </td>
                              <td class="num-col price-cell">
                                <span class="price-main price-shop num">${formatYuan(calc.totalShop)}</span>
                                <span class="price-sub num">差价 ¥${calc.savings}</span>
                              </td>
                              <td class="num-col">
                                <button
                                  type="button"
                                  class="btn btn-sm ${added ? 'btn-shop' : 'btn-primary'}"
                                  data-toggle-part="${part.id}"
                                >${added ? '已加入 ✓' : '+ 加入总单'}</button>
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
      btn.addEventListener('click', () => {
        this.togglePartInCart(btn.dataset.togglePart);
      });
    });
  }

  // ===== 模块三：漆面剐蹭与钣金修复 =====
  renderPaintModule(container) {
    const vehicle = this.getVehicle();
    const calc = calculatePaintRepair({
      selectedPanelIds: this.state.selectedPaintPanels,
      severityId: this.state.paintSeverity,
      paintTypeId: this.state.paintType,
      vehicle,
      cityTierId: this.state.cityTierId
    });

    container.innerHTML = `
      <section class="module-card">
        <div class="module-header">
          <div>
            <h2>漆面剐蹭、划痕与钣金修复费用计算</h2>
            <p>直接在左侧车身图点选剐蹭部位，按损伤程度和车漆类型自动按「面数」透明核算 4S店与修理厂报价。</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="btn-sync-paint">
            将已选 ${calc.panelCount} 个部位加入右侧总单
          </button>
        </div>

        <div class="module-body">
          <div class="paint-workspace">
            <div class="car-map-box">
              <div class="car-map-hint">点击车身部位选择 / 取消受损面（已选 <strong>${calc.panelCount}</strong> 处）</div>
              <div id="car-svg-host">${renderCarSvg(this.state.selectedPaintPanels)}</div>
              <div class="panel-chips-grid">
                ${BODY_PANELS.map((p) => {
                  const sel = this.state.selectedPaintPanels.includes(p.id);
                  return `<button type="button" class="panel-chip ${sel ? 'selected' : ''}" data-panel-chip="${p.id}">${p.short}</button>`;
                }).join('')}
              </div>
            </div>

            <div>
              <div style="margin-bottom:14px;">
                <div style="font-size:0.84rem;font-weight:700;margin-bottom:8px;">1. 选择划痕与凹陷损伤程度</div>
                <div class="severity-cards">
                  ${SCRATCH_SEVERITIES.map(
                    (s) => `
                    <button type="button" class="severity-card ${this.state.paintSeverity === s.id ? 'active' : ''}" data-sev="${s.id}">
                      <span class="severity-title">${s.label}</span>
                      <span class="severity-desc">${s.desc}</span>
                    </button>
                  `
                  ).join('')}
                </div>
                <div class="field-hint" style="background:var(--alert-bg);color:var(--alert-ink);padding:8px 11px;border-radius:6px;">
                  <strong>省钱建议：</strong>${calc.severity.tip}
                </div>
              </div>

              <div style="margin-bottom:16px;">
                <div style="font-size:0.84rem;font-weight:700;margin-bottom:8px;">2. 确认车身车漆工艺类型</div>
                <div class="powertrain-filters">
                  ${PAINT_TYPES.map(
                    (pt) => `
                    <button
                      type="button"
                      class="filter-chip ${this.state.paintType === pt.id ? 'active' : ''}"
                      data-paint-type="${pt.id}"
                      title="${pt.desc}"
                    >${pt.label} (×${pt.factor})</button>
                  `
                  ).join('')}
                </div>
              </div>

              <div class="module-kpi-strip">
                <div class="kpi-box kpi-dealer">
                  <div class="kpi-label"><span>4S店原厂钣喷</span></div>
                  <div class="kpi-value num">${formatYuan(calc.total4s)}</div>
                  <div class="kpi-sub">折合 ${calc.totalPanelsWeight} 标准面</div>
                </div>
                <div class="kpi-box kpi-shop">
                  <div class="kpi-label"><span>专业钣喷修理厂</span></div>
                  <div class="kpi-value num">${formatYuan(calc.totalShop)}</div>
                  <div class="kpi-sub">同工艺烤漆房</div>
                </div>
                <div class="kpi-box">
                  <div class="kpi-label"><span>修理厂可节省</span></div>
                  <div class="kpi-value num" style="color:var(--shop-ink)">${formatYuan(calc.savings)}</div>
                  <div class="kpi-sub">节省比例约 <strong>${calc.savingsPct}%</strong></div>
                </div>
              </div>

              ${
                calc.items.length === 0
                  ? `<div class="summary-empty">请在左侧车身图点击至少一个剐蹭部位开始计算。</div>`
                  : `
                <div class="cost-table-wrap">
                  <table class="cost-table">
                    <thead>
                      <tr>
                        <th>受损部位与算式明细</th>
                        <th class="num-col">面数</th>
                        <th class="num-col">4S店</th>
                        <th class="num-col">修理厂</th>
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
                                <div><span class="tag-4s">4S：</span>${it.formula4s}</div>
                                <div><span class="tag-shop">修理厂：</span>${it.formulaShop}</div>
                              </div>
                            `
                                : ''
                            }
                          </td>
                          <td class="num-col num" style="white-space:nowrap;">${it.panelWeight}面</td>
                          <td class="num-col price-main price-dealer num">${formatYuan(it.total4s)}</td>
                          <td class="num-col price-main price-shop num">${formatYuan(it.totalShop)}</td>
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

    document.getElementById('btn-sync-paint').addEventListener('click', () => {
      this.syncPaintToCart();
    });
  }

  // ===== 模块四：出险后保费增长与「自费 vs 出险」决策器 =====
  renderInsuranceModule(container) {
    const vehicle = this.getVehicle();
    const ins = this.state.insurance;
    const cartTotals = this.computeCartTotals();

    const result = calculateInsuranceImpact({
      repairCost: ins.repairCost,
      currentCommercialPremium: ins.currentCommercialPremium,
      historyId: ins.historyId,
      priorClaimsThisYear: ins.priorClaimsThisYear,
      involveThirdPartyJqx: ins.involveThirdPartyJqx,
      hasSevereInjury: ins.hasSevereInjury,
      seats: vehicle.seats,
      autonomyPenaltyPct: ins.autonomyPenaltyPct
    });

    const maxYearSum = Math.max(...result.years.map((y) => Math.max(y.sumA, y.sumB)), 1);

    container.innerHTML = `
      <section class="module-card">
        <div class="module-header">
          <div>
            <h2>出险后保费涨幅 & 「自费 vs 出险」3年总账决策器</h2>
            <p>基于车险综合改革后 NCD（无赔款优待系数）与交强险浮动规则，算清未来 3 年累计多交保费与盈亏临界线。</p>
          </div>
          <button type="button" class="btn btn-sm" id="btn-reset-ins-base">
            按当前车型重置参考保费
          </button>
        </div>

        <div class="module-body">
          <div class="insurance-form-grid">
            <div class="form-field">
              <label for="ins-repair-cost">
                <span>本次预估维修 / 赔偿总金额</span>
                <span class="field-hint">决定是否值得报保险</span>
              </label>
              <div class="input-with-prefix">
                <span class="input-prefix">¥</span>
                <input type="number" min="0" step="100" id="ins-repair-cost" class="text-input num" value="${ins.repairCost}" />
              </div>
              <div class="quick-sync-row">
                ${
                  cartTotals.total4s > 0
                    ? `<button type="button" class="btn btn-xs" id="fill-4s-cost">填入总单4S价 (${formatYuan(cartTotals.total4s)})</button>
                       <button type="button" class="btn btn-xs btn-shop" id="fill-shop-cost">填入总单修理厂价 (${formatYuan(cartTotals.totalShop)})</button>`
                    : `<span class="field-hint">提示：在左侧添加换件或喷漆后可一键填入维修额</span>`
                }
              </div>
            </div>

            <div class="form-field">
              <label for="ins-comm-prem">
                <span>去年 / 本年实缴商业险保费</span>
                <span class="field-hint">不含交强险与车船税</span>
              </label>
              <div class="input-with-prefix">
                <span class="input-prefix">¥</span>
                <input type="number" min="500" step="100" id="ins-comm-prem" class="text-input num" value="${ins.currentCommercialPremium}" />
              </div>
              <span class="field-hint">已按 ${vehicle.fullName}（${POWERTRAIN_META[vehicle.powertrain].shortLabel}）自动预估，可按保单实际金额修改</span>
            </div>

            <div class="form-field">
              <label for="ins-history">
                <span>本次事故前的历史未出险记录</span>
              </label>
              <select id="ins-history" class="text-input">
                ${NCD_HISTORY_OPTIONS.map(
                  (h) =>
                    `<option value="${h.id}" ${ins.historyId === h.id ? 'selected' : ''}>${h.label}（当前 NCD = ${h.currentNcd}）</option>`
                ).join('')}
              </select>
            </div>

            <div class="form-field">
              <label for="ins-prior-claims">
                <span>本保单年度此前已出险次数</span>
              </label>
              <select id="ins-prior-claims" class="text-input">
                <option value="0" ${Number(ins.priorClaimsThisYear) === 0 ? 'selected' : ''}>0 次（本次将是本年第 1 次出险）</option>
                <option value="1" ${Number(ins.priorClaimsThisYear) === 1 ? 'selected' : ''}>已出险 1 次（本次将是第 2 次，保费大涨）</option>
                <option value="2" ${Number(ins.priorClaimsThisYear) === 2 ? 'selected' : ''}>已出险 2 次（本次将是第 3 次，高风险）</option>
              </select>
            </div>
          </div>

          <div class="checkbox-row">
            <label class="checkbox-label">
              <input type="checkbox" id="ins-jqx-3rd" ${ins.involveThirdPartyJqx ? 'checked' : ''} />
              涉及第三方车损/财损（需动用交强险）
            </label>
            <label class="checkbox-label">
              <input type="checkbox" id="ins-severe" ${ins.hasSevereInjury ? 'checked' : ''} />
              涉及第三方人伤/死亡伤残责任（交强险次年 +30%）
            </label>
            <label class="checkbox-label" style="margin-left:auto;">
              次年自主定价系数收紧：
              <select id="ins-autonomy" class="inline-select">
                ${[0, 5, 10, 15, 20]
                  .map(
                    (pct) =>
                      `<option value="${pct}" ${Number(ins.autonomyPenaltyPct) === pct ? 'selected' : ''}>+${pct}%${pct === 5 ? '（油车常见）' : pct === 10 ? '（新能源常见）' : ''}</option>`
                  )
                  .join('')}
              </select>
            </label>
          </div>

          <!-- 决策结论大卡片 -->
          <div class="verdict-banner verdict-${result.verdict}">
            <div class="verdict-header">
              <div class="verdict-title">${result.verdictTitle}</div>
              <span class="badge ${result.verdict === 'self_pay' ? 'badge-shop' : result.verdict === 'claim' ? 'badge-dealer' : 'badge-alert'}">
                盈亏临界维修线：${formatYuan(result.breakEvenAmount)}
              </span>
            </div>
            <p class="verdict-desc">${result.verdictDesc}</p>
          </div>

          <div class="module-kpi-strip">
            <div class="kpi-box">
              <div class="kpi-label"><span>明年（第1年）直接多交</span></div>
              <div class="kpi-value num" style="color:var(--alert-ink)">+${formatYuan(result.year1Extra)}</div>
              <div class="kpi-sub">NCD ${result.years[0].ncdA} → ${result.years[0].ncdB}</div>
            </div>
            <div class="kpi-box kpi-dealer">
              <div class="kpi-label"><span>未来 3 年累计多交保费</span></div>
              <div class="kpi-value num">+${formatYuan(result.total3YearExtra)}</div>
              <div class="kpi-sub">商业险 +¥${result.total3YearCommDiff} · 交强险 +¥${result.total3YearJqxDiff}</div>
            </div>
            <div class="kpi-box kpi-shop">
              <div class="kpi-label"><span>${result.netBenefitOfClaim >= 0 ? '走保险净减损' : '自费净节省'}</span></div>
              <div class="kpi-value num">${formatYuan(Math.abs(result.netBenefitOfClaim))}</div>
              <div class="kpi-sub">对比维修费 ${formatYuan(result.repairCost)} 与 3年涨幅</div>
            </div>
          </div>

          <!-- 未来3年明细表 -->
          <div class="cost-table-wrap">
            <table class="cost-table">
              <thead>
                <tr>
                  <th>保单年度</th>
                  <th>商业险 NCD 变化</th>
                  <th class="num-col">方案A：自费不出险</th>
                  <th class="num-col">方案B：本次出险</th>
                  <th class="num-col">当年多交</th>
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
                          <span style="width:32px;color:var(--shop-ink)">自费</span>
                          <div class="bar-track"><div class="bar-fill-shop" style="width:${Math.round((y.sumA / maxYearSum) * 100)}%"></div></div>
                        </div>
                        <div class="bar-row">
                          <span style="width:32px;color:var(--alert-ink)">出险</span>
                          <div class="bar-track"><div class="bar-fill-alert" style="width:${Math.round((y.sumB / maxYearSum) * 100)}%"></div></div>
                        </div>
                      </div>
                    </td>
                    <td class="num" style="font-size:0.8125rem;">
                      <div>商业险：${y.ncdA} → <strong style="color:var(--alert-ink)">${y.ncdB}</strong></div>
                      <div class="field-hint">交强险：${y.jqxFactorA} → ${y.jqxFactorB}</div>
                    </td>
                    <td class="num-col price-cell">
                      <span class="price-main price-shop num">${formatYuan(y.sumA)}</span>
                      <span class="price-sub num">商¥${y.commA} + 交¥${y.jqxA}</span>
                    </td>
                    <td class="num-col price-cell">
                      <span class="price-main price-dealer num">${formatYuan(y.sumB)}</span>
                      <span class="price-sub num">商¥${y.commB} + 交¥${y.jqxB}</span>
                    </td>
                    <td class="num-col price-cell">
                      <span class="price-main num" style="color:${y.diff > 0 ? 'var(--alert-ink)' : 'var(--ink-muted)'}">+${formatYuan(y.diff)}</span>
                    </td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>

          <div class="formula-steps-box">
            <h3>透明计算推导过程（每一步都看得清）</h3>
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

    bindInsInput('ins-repair-cost', 'repairCost', (t) => Math.max(0, Number(t.value) || 0));
    bindInsInput('ins-comm-prem', 'currentCommercialPremium', (t) => Math.max(500, Number(t.value) || 3000));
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
      this.showToast(`已重置为 ${vehicle.fullName} 参考保费 ${formatYuan(prem.currentCommercial)}`);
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
    const data = calculateIceVsEvComparison(this.state.compareBracket, this.state.cityTierId);

    container.innerHTML = `
      <section class="module-card">
        <div class="module-header">
          <div>
            <h2>同价位 油车 vs 混动/增程 vs 纯电 · 3年 / 6万公里维保对比</h2>
            <p>直观对比 6 次定期大小保养（4S店 & 修理厂）、常规易损件（4条胎+刹车片）与 3 年车险综合支出。</p>
          </div>
          <div class="powertrain-filters">
            <button type="button" class="filter-chip ${this.state.compareBracket === '12w' ? 'active' : ''}" data-bracket="12w">10~15万级</button>
            <button type="button" class="filter-chip ${this.state.compareBracket === '20w' ? 'active' : ''}" data-bracket="20w">20~25万级</button>
            <button type="button" class="filter-chip ${this.state.compareBracket === '35w' ? 'active' : ''}" data-bracket="35w">30~40万级</button>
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
                        <div class="compare-card-title">${r.vehicle.fullName}</div>
                        <div class="field-hint">参考价 ${r.vehicle.priceWan}万 · ${r.vehicle.tireSize}寸轮毂</div>
                      </div>
                      <span class="badge ${pt.badgeClass}">${pt.label}</span>
                    </div>

                    <div>
                      <div class="compare-metric-row">
                        <span>6万公里保养（全4S店）</span>
                        <strong class="price-dealer num">${formatYuan(r.maint4sTotal)}</strong>
                      </div>
                      <div class="compare-metric-row">
                        <span>6万公里保养（修理厂）</span>
                        <strong class="price-shop num">${formatYuan(r.maintShopTotal)}</strong>
                      </div>
                      <div class="compare-metric-row">
                        <span>常规易损（4条胎${r.wearBrakes > 0 ? '+前刹车片' : '·省刹车片'}）</span>
                        <strong class="num">${formatYuan(r.wearTotal)}</strong>
                      </div>
                      <div class="compare-metric-row">
                        <span>3年车险参考（无出险）</span>
                        <strong class="num">${formatYuan(r.insurance3Yr)}</strong>
                      </div>
                      <div class="compare-metric-row" style="border-top:1px solid var(--border-default);margin-top:4px;padding-top:8px;">
                        <strong>3年维保+保险合计(4S)</strong>
                        <strong class="num" style="font-size:1.05rem;color:var(--dealer-ink)">${formatYuan(r.grand4s)}</strong>
                      </div>
                      <div class="compare-metric-row">
                        <strong>3年维保+保险合计(修理厂)</strong>
                        <strong class="num" style="font-size:1.05rem;color:var(--shop-ink)">${formatYuan(r.grandShop)}</strong>
                      </div>
                    </div>

                    <button type="button" class="btn btn-sm" data-switch-vehicle="${r.vehicle.id}">
                      切换到此车型详细测算 →
                    </button>
                  </article>
                `;
              })
              .join('')}
          </div>

          <div class="formula-steps-box" style="margin-top:18px;">
            <h3>油车与新能源维保核心规律总结</h3>
            <div class="formula-step-item">
              <div class="formula-step-title">1. 常规保养：纯电最省，混动居中，豪华油车最贵</div>
              <div class="formula-step-math">纯电车免换机油、机滤、火花塞与变速箱油，6万公里常规保养费通常仅为同级燃油车的 25%~40%。</div>
            </div>
            <div class="formula-step-item">
              <div class="formula-step-title">2. 易损与保险：新能源轮胎与保费略高，刹车片极省</div>
              <div class="formula-step-math">新能源车因自重大、轮胎寸数大且车险零整比高，3年保费与换胎成本普遍高于同价位油车；但强动能回收使刹车片寿命往往翻倍。</div>
            </div>
            <div class="formula-step-item">
              <div class="formula-step-title">3. 4S店 vs 修理厂：豪华车差价最大，出保后去专修店可省一半</div>
              <div class="formula-step-math">常规易损件（轮胎、电瓶、滤芯、喷漆）在专业修理厂或连锁养车店性价比极高；涉及三电质保定保、智驾雷达标定建议优先官方售后。</div>
            </div>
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

    document.getElementById('summary-count-label').textContent = `已加入 ${totals.resolved.length} 项`;
    document.getElementById('summary-total-4s').textContent = formatYuan(totals.total4s);
    document.getElementById('summary-total-shop').textContent = formatYuan(totals.totalShop);
    document.getElementById('summary-total-savings').textContent = `${formatYuan(totals.savings)} (${totals.savingsPct}%)`;

    // 移动端底栏
    document.getElementById('mob-4s').textContent = formatYuan(totals.total4s);
    document.getElementById('mob-shop').textContent = formatYuan(totals.totalShop);
    document.getElementById('mob-count').textContent = `已选 ${totals.resolved.length} 项 · 可省 ${formatYuan(totals.savings)}`;

    const listEl = document.getElementById('summary-list');
    if (totals.resolved.length === 0) {
      listEl.innerHTML = `
        <div class="summary-empty">
          当前清单为空。<br />
          在左侧勾选保养项、添加故障换件或点选车身漆面，即可在此自动生成 4S店 vs 修理厂透明总报价单。
        </div>
      `;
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
            <button type="button" class="btn-remove-item" data-remove-uid="${item.uid}" title="移出清单" aria-label="移出${item.title}">✕</button>
          </div>
          <div class="summary-item-prices num">
            <span class="price-dealer">4S：<strong>${formatYuan(item.total4s)}</strong></span>
            <span class="price-shop">修理厂：<strong>${formatYuan(item.totalShop)}</strong></span>
          </div>
          ${
            this.state.showFormulas
              ? `<div class="field-hint formula-text" style="margin-top:4px;font-size:0.71rem;">4S: ${item.formula4s}</div>`
              : ''
          }
        </div>
      `
      )
      .join('');

    listEl.querySelectorAll('[data-remove-uid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.removeCartEntry(btn.dataset.removeUid);
      });
    });
  }

  preparePrintHeader() {
    const v = this.getVehicle();
    const city = getCityTier(this.state.cityTierId);
    const now = new Date().toLocaleDateString('zh-CN');
    document.getElementById('print-only-header').innerHTML = `
      <h2 style="font-size:18px;margin-bottom:4px;">车算通 · 车辆保养维修费用预估明细单</h2>
      <p style="font-size:12px;color:#4B5563;">
        车型：${v.fullName}（${POWERTRAIN_META[v.powertrain].label}） | 城市档次：${city.label} | 生成日期：${now}
      </p>
    `;
  }

  async copyQuoteText() {
    const totals = this.computeCartTotals();
    if (totals.resolved.length === 0) {
      this.showToast('当前清单为空，暂无可复制的报价内容');
      return;
    }
    const v = this.getVehicle();
    const city = getCityTier(this.state.cityTierId);

    const lines = [
      `【车算通 · 汽车保养维修费用预估单】`,
      `车型：${v.fullName}（${POWERTRAIN_META[v.powertrain].label}）`,
      `地区档次：${city.label}（${city.sub}）`,
      `----------------------------------------`,
      ...totals.resolved.map(
        (it, idx) =>
          `${idx + 1}. [${it.categoryLabel}] ${it.title}\n   4S店：${formatYuan(it.total4s)} | 修理厂：${formatYuan(it.totalShop)}`
      ),
      `----------------------------------------`,
      `4S店预估合计：${formatYuan(totals.total4s)}`,
      `修理厂预估合计：${formatYuan(totals.totalShop)}`,
      `选择修理厂预计可省：${formatYuan(totals.savings)}（约 ${totals.savingsPct}%）`
    ];
    const text = lines.join('\n');

    try {
      await navigator.clipboard.writeText(text);
      this.showToast('已复制清晰文字报价单到剪贴板');
    } catch {
      // Fallback copy
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      this.showToast('已复制文字报价单到剪贴板');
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
