/**
 * 核心费用计算引擎（纯函数，支持中英双语公式输出与 CNY/USD 货币格式化）
 */

import { CITY_TIERS, getAllVehicles } from '../data/vehicles.js';
import { MAINTENANCE_ITEMS } from '../data/maintenance.js';
import { TIRE_SIZE_PRICES, TIRE_GRADES } from '../data/parts.js';
import {
  BODY_PANELS,
  SCRATCH_SEVERITIES,
  PAINT_TYPES,
  NCD_HISTORY_OPTIONS,
  getNextCommercialNcd,
  getNextJqxFactor
} from '../data/paint_insurance.js';
import { formatMoney, pickText } from './i18n.js';

export function roundYuan(num) {
  return Math.round(num);
}

export function formatYuan(num, currency = 'CNY') {
  return formatMoney(num, currency);
}

export function getCityTier(cityTierId) {
  return CITY_TIERS.find((c) => c.id === cityTierId) || CITY_TIERS[1];
}

/**
 * 计算单个定期保养项目的 4S店 与 修理厂 明细（底层均以 CNY 核算，公式按 currency & lang 输出）
 */
export function calculateMaintenanceItem(item, vehicle, cityTierId = 'tier2', lang = 'zh', currency = 'CNY') {
  const city = getCityTier(cityTierId);
  const laborRate4s = roundYuan(vehicle.laborRate4s * city.laborFactor);
  const laborRateShop = roundYuan(vehicle.laborRateShop * city.laborFactor);
  const fm = (v) => formatMoney(v, currency);

  let part4s = 0;
  let partShop = 0;
  let partFormula4s = lang === 'en' ? 'No parts' : '无配件费';
  let partFormulaShop = lang === 'en' ? 'No parts' : '无配件费';

  if (item.unitType === 'oil') {
    const liters = vehicle.oilLiters || 4.0;
    const oilScale4s = 0.68 + 0.32 * vehicle.parts4sFactor;
    const oilScaleShop = 0.78 + 0.22 * vehicle.partsShopFactor;
    const unit4s = roundYuan(item.baseUnit4s * oilScale4s);
    const unitShop = roundYuan(item.baseUnitShop * oilScaleShop);
    part4s = roundYuan(liters * unit4s);
    partShop = roundYuan(liters * unitShop);
    partFormula4s = `${liters}L × ${fm(unit4s)}/L = ${fm(part4s)}`;
    partFormulaShop = `${liters}L × ${fm(unitShop)}/L = ${fm(partShop)}`;
  } else if (item.unitType === 'cylinder') {
    const cyl = vehicle.cylinders || 4;
    const unit4s = roundYuan(item.baseUnit4s * (0.55 + 0.45 * vehicle.parts4sFactor));
    const unitShop = roundYuan(item.baseUnitShop * (0.65 + 0.35 * vehicle.partsShopFactor));
    part4s = roundYuan(cyl * unit4s);
    partShop = roundYuan(cyl * unitShop);
    partFormula4s = lang === 'en'
      ? `${cyl} plugs × ${fm(unit4s)} = ${fm(part4s)}`
      : `${cyl}支 × ${fm(unit4s)}/支 = ${fm(part4s)}`;
    partFormulaShop = lang === 'en'
      ? `${cyl} plugs × ${fm(unitShop)} = ${fm(partShop)}`
      : `${cyl}支 × ${fm(unitShop)}/支 = ${fm(partShop)}`;
  } else if (item.basePart4s > 0) {
    part4s = roundYuan(item.basePart4s * vehicle.parts4sFactor);
    partShop = roundYuan(item.basePartShop * vehicle.partsShopFactor);
    partFormula4s = lang === 'en'
      ? `Base ${fm(item.basePart4s)} × OEM ${vehicle.parts4sFactor.toFixed(2)} = ${fm(part4s)}`
      : `基准${fm(item.basePart4s)} × 配件系数${vehicle.parts4sFactor.toFixed(2)} = ${fm(part4s)}`;
    partFormulaShop = lang === 'en'
      ? `Base ${fm(item.basePartShop)} × OES ${vehicle.partsShopFactor.toFixed(2)} = ${fm(partShop)}`
      : `基准${fm(item.basePartShop)} × 副厂系数${vehicle.partsShopFactor.toFixed(2)} = ${fm(partShop)}`;
  }

  const labor4s = roundYuan(item.laborHours * laborRate4s);
  const laborShop = roundYuan(item.laborHours * laborRateShop);

  const total4s = part4s + labor4s;
  const totalShop = partShop + laborShop;
  const savings = Math.max(0, total4s - totalShop);
  const savingsPct = total4s > 0 ? Math.round((savings / total4s) * 100) : 0;

  const laborFormula4s = lang === 'en'
    ? `${item.laborHours}h × ${fm(laborRate4s)}/h = ${fm(labor4s)}`
    : `${item.laborHours}工时 × ${fm(laborRate4s)}/时 = ${fm(labor4s)}`;
  const laborFormulaShop = lang === 'en'
    ? `${item.laborHours}h × ${fm(laborRateShop)}/h = ${fm(laborShop)}`
    : `${item.laborHours}工时 × ${fm(laborRateShop)}/时 = ${fm(laborShop)}`;

  const formula4s = part4s > 0
    ? (lang === 'en' ? `Parts(${partFormula4s}) + Labor(${laborFormula4s})` : `配件(${partFormula4s}) + 工时(${laborFormula4s})`)
    : (lang === 'en' ? `Diagnostics(${laborFormula4s})` : `专检工时(${laborFormula4s})`);

  const formulaShop = partShop > 0
    ? (lang === 'en' ? `Parts(${partFormulaShop}) + Labor(${laborFormulaShop})` : `配件(${partFormulaShop}) + 工时(${laborFormulaShop})`)
    : (lang === 'en' ? `Inspection(${laborFormulaShop})` : `检测工时(${laborFormulaShop})`);

  return {
    id: item.id,
    name: pickText(item.name, lang),
    part4s,
    labor4s,
    total4s,
    partShop,
    laborShop,
    totalShop,
    savings,
    savingsPct,
    formula4s,
    formulaShop
  };
}

/**
 * 获取当前车型适用的保养项目，并根据套餐或里程返回推荐勾选 ID 列表
 */
export function getRecommendedMaintenanceIds(vehicle, mode = 'minor', mileageKm = 20000) {
  const applicable = MAINTENANCE_ITEMS.filter((item) =>
    item.powertrains.includes(vehicle.powertrain)
  );

  if (mode === 'minor' || mode === 'medium' || mode === 'major') {
    return applicable
      .filter((item) => {
        if (mode === 'minor' && item.onlyMinorForBev && vehicle.powertrain !== 'bev') {
          return false;
        }
        return item.presetLevels.includes(mode);
      })
      .map((item) => item.id);
  }

  const km = Number(mileageKm) || 10000;
  return applicable
    .filter((item) => {
      if (item.id === 'engine_oil' || item.id === 'oil_filter' || item.id === 'ev_tri_check') {
        return true;
      }
      if (item.id === 'cabin_filter') {
        return vehicle.powertrain === 'bev' || km % 20000 === 0 || km === 10000;
      }
      if (item.id === 'air_filter' || item.id === 'tire_rotation') {
        return km % 20000 === 0;
      }
      if (item.id === 'brake_fluid') {
        return km >= 30000 && (km % 40000 === 0 || km === 30000);
      }
      if (item.id === 'spark_plugs' || item.id === 'throttle_clean') {
        return km >= 40000 && km % 40000 === 0;
      }
      if (item.id === 'ev_reducer_oil') {
        return km >= 40000 && (km % 40000 === 0 || km === 60000);
      }
      if (item.id === 'gearbox_oil' || item.id === 'coolant' || item.id === 'fuel_filter') {
        return km >= 60000 && km % 60000 === 0;
      }
      return false;
    })
    .map((item) => item.id);
}

/**
 * 计算故障 / 事故零部件的 4S店 与 修理厂 明细
 */
export function calculateFaultPart(part, vehicle, cityTierId = 'tier2', options = {}) {
  const lang = options.lang || 'zh';
  const currency = options.currency || 'CNY';
  const fm = (v) => formatMoney(v, currency);
  const city = getCityTier(cityTierId);
  const qty = Math.max(1, Math.min(part.maxQty || 4, Number(options.qty ?? part.defaultQty ?? 1)));
  const laborRate4s = roundYuan(vehicle.laborRate4s * city.laborFactor);
  const laborRateShop = roundYuan(vehicle.laborRateShop * city.laborFactor);
  const unitLabel = pickText(part.unitLabel, lang);

  let unitPart4s = 0;
  let unitPartShop = 0;
  let paint4s = 0;
  let paintShop = 0;
  let detailTag = '';

  if (part.pricingMode === 'tire') {
    const size = Number(options.tireSize || vehicle.tireSize || 18);
    const clampedSize = Math.max(16, Math.min(21, size));
    const sizeTable = TIRE_SIZE_PRICES[clampedSize] || TIRE_SIZE_PRICES[18];
    const grade = options.tireGrade || 'mid';
    const gradeMeta = TIRE_GRADES.find((g) => g.id === grade) || TIRE_GRADES[1];
    const brandSurcharge = vehicle.brandTier === 'super_luxury' ? 1.32 : vehicle.brandTier === 'luxury' ? 1.15 : 1.0;
    unitPart4s = roundYuan(sizeTable.oem * 1.15 * brandSurcharge);
    unitPartShop = roundYuan(sizeTable[grade] * (vehicle.brandTier === 'super_luxury' ? 1.18 : 1.0));
    detailTag = lang === 'en'
      ? `${clampedSize}" · ${pickText(gradeMeta.label, lang)}`
      : `${clampedSize}寸 · ${pickText(gradeMeta.label, lang)}`;
  } else if (part.pricingMode === 'fixed_flat') {
    unitPart4s = part.basePart4s;
    unitPartShop = part.basePartShop;
  } else if (part.pricingMode === 'scaled_luxury_heavy') {
    const heavyFactor4s = Math.pow(vehicle.parts4sFactor, 1.25);
    const heavyFactorShop = Math.pow(vehicle.partsShopFactor, 1.12);
    unitPart4s = roundYuan(part.basePart4s * heavyFactor4s);
    unitPartShop = roundYuan(part.basePartShop * heavyFactorShop);
  } else if (part.pricingMode === 'fixed_lidar') {
    const scale = 0.85 + 0.15 * vehicle.parts4sFactor;
    unitPart4s = roundYuan(part.basePart4s * scale);
    unitPartShop = roundYuan(part.basePartShop * scale);
  } else if (part.pricingMode === 'battery_ref') {
    const priceScale = Math.max(0.75, vehicle.priceWan / 22);
    unitPart4s = roundYuan(part.basePart4s * priceScale);
    unitPartShop = roundYuan(part.basePartShop * priceScale);
  } else {
    unitPart4s = roundYuan(part.basePart4s * vehicle.parts4sFactor);
    unitPartShop = roundYuan(part.basePartShop * vehicle.partsShopFactor);
  }

  if (part.pricingMode === 'scaled_with_paint') {
    const panels = (part.paintPanels || 1) * qty;
    const paintType = PAINT_TYPES.find((p) => p.id === (options.paintType || vehicle.defaultPaint)) || PAINT_TYPES[1];
    paint4s = roundYuan(vehicle.paintPanel4s * panels * paintType.factor * city.paintFactor);
    paintShop = roundYuan(vehicle.paintPanelShop * panels * paintType.factor * city.paintFactor);
  }

  const part4s = unitPart4s * qty;
  const partShop = unitPartShop * qty;
  const laborHoursTotal = Number((part.laborHoursPerUnit * qty).toFixed(2));
  const labor4s = roundYuan(laborHoursTotal * laborRate4s);
  const laborShop = roundYuan(laborHoursTotal * laborRateShop);

  const total4s = part4s + paint4s + labor4s;
  const totalShop = partShop + paintShop + laborShop;
  const savings = Math.max(0, total4s - totalShop);
  const savingsPct = total4s > 0 ? Math.round((savings / total4s) * 100) : 0;

  const buildFormula = (unitP, totalP, paintCost, labCost, labRate) => {
    const segs = [];
    if (totalP > 0) {
      segs.push(
        lang === 'en'
          ? `Parts(${fm(unitP)}×${qty}=${fm(totalP)})`
          : `配件(${fm(unitP)}×${qty}${unitLabel}=${fm(totalP)})`
      );
    }
    if (paintCost > 0) {
      segs.push(lang === 'en' ? `Paint(${fm(paintCost)})` : `新件喷漆(${fm(paintCost)})`);
    }
    if (labCost > 0) {
      segs.push(
        lang === 'en'
          ? `Labor(${laborHoursTotal}h×${fm(labRate)}=${fm(labCost)})`
          : `工时(${laborHoursTotal}h×${fm(labRate)}=${fm(labCost)})`
      );
    }
    return segs.join(' + ');
  };

  return {
    id: part.id,
    name: pickText(part.name, lang),
    shortName: pickText(part.shortName || part.name, lang),
    qty,
    unitLabel,
    detailTag,
    unitPart4s,
    unitPartShop,
    part4s,
    partShop,
    paint4s,
    paintShop,
    labor4s,
    laborShop,
    total4s,
    totalShop,
    savings,
    savingsPct,
    formula4s: buildFormula(unitPart4s, part4s, paint4s, labor4s, laborRate4s),
    formulaShop: buildFormula(unitPartShop, partShop, paintShop, laborShop, laborRateShop)
  };
}

/**
 * 计算漆面剐蹭与钣金修复费用
 */
export function calculatePaintRepair({
  selectedPanelIds = [],
  severityId = 'paint_only',
  paintTypeId = 'metallic',
  vehicle,
  cityTierId = 'tier2',
  lang = 'zh',
  currency = 'CNY'
}) {
  const fm = (v) => formatMoney(v, currency);
  const city = getCityTier(cityTierId);
  const severity = SCRATCH_SEVERITIES.find((s) => s.id === severityId) || SCRATCH_SEVERITIES[1];
  const paintType = PAINT_TYPES.find((p) => p.id === paintTypeId) || PAINT_TYPES[1];

  const sheetScale4s = Math.max(0.85, vehicle.laborRate4s / 320);
  const sheetScaleShop = Math.max(0.85, vehicle.laborRateShop / 140);

  const items = selectedPanelIds
    .map((id) => BODY_PANELS.find((p) => p.id === id))
    .filter(Boolean)
    .map((panel) => {
      const panelName = pickText(panel.name, lang);
      if (severity.paintRatio === 0) {
        const total4s = roundYuan(severity.polishFee4s * sheetScale4s * city.paintFactor);
        const totalShop = roundYuan(severity.polishFeeShop * sheetScaleShop * city.paintFactor);
        return {
          panelId: panel.id,
          panelName,
          panelWeight: panel.panelWeight,
          paint4s: 0,
          sheet4s: 0,
          polish4s: total4s,
          total4s,
          paintShop: 0,
          sheetShop: 0,
          polishShop: totalShop,
          totalShop,
          savings: Math.max(0, total4s - totalShop),
          formula4s: lang === 'en' ? `Machine polish ${fm(total4s)} (no repaint)` : `精抛还原 ${fm(total4s)}（未伤底漆无需喷漆）`,
          formulaShop: lang === 'en' ? `Buff & polish ${fm(totalShop)} (keeps OEM paint)` : `抛光打蜡 ${fm(totalShop)}（保留原厂漆）`
        };
      }

      const paint4s = roundYuan(vehicle.paintPanel4s * panel.panelWeight * paintType.factor * city.paintFactor);
      const paintShop = roundYuan(vehicle.paintPanelShop * panel.panelWeight * paintType.factor * city.paintFactor);
      const sheet4s = roundYuan(severity.sheetMetal4s * sheetScale4s * city.laborFactor);
      const sheetShop = roundYuan(severity.sheetMetalShop * sheetScaleShop * city.laborFactor);

      const total4s = paint4s + sheet4s;
      const totalShop = paintShop + sheetShop;

      const formula4s = lang === 'en'
        ? (sheet4s > 0
            ? `Paint(${fm(vehicle.paintPanel4s)}×${panel.panelWeight}×finish ${paintType.factor}×city ${city.paintFactor}=${fm(paint4s)}) + Bodywork(${fm(sheet4s)})`
            : `Paint(${fm(vehicle.paintPanel4s)}×${panel.panelWeight}×finish ${paintType.factor}×city ${city.paintFactor}=${fm(paint4s)})`)
        : (sheet4s > 0
            ? `喷漆(${fm(vehicle.paintPanel4s)}×面数${panel.panelWeight}×漆系${paintType.factor}×城市${city.paintFactor}=${fm(paint4s)}) + 钣金整形(${fm(sheet4s)})`
            : `喷漆(${fm(vehicle.paintPanel4s)}×面数${panel.panelWeight}×漆系${paintType.factor}×城市${city.paintFactor}=${fm(paint4s)})`);

      const formulaShop = lang === 'en'
        ? (sheetShop > 0
            ? `Paint(${fm(vehicle.paintPanelShop)}×${panel.panelWeight}×finish ${paintType.factor}×city ${city.paintFactor}=${fm(paintShop)}) + Bodywork(${fm(sheetShop)})`
            : `Paint(${fm(vehicle.paintPanelShop)}×${panel.panelWeight}×finish ${paintType.factor}×city ${city.paintFactor}=${fm(paintShop)})`)
        : (sheetShop > 0
            ? `喷漆(${fm(vehicle.paintPanelShop)}×面数${panel.panelWeight}×漆系${paintType.factor}×城市${city.paintFactor}=${fm(paintShop)}) + 钣金整形(${fm(sheetShop)})`
            : `喷漆(${fm(vehicle.paintPanelShop)}×面数${panel.panelWeight}×漆系${paintType.factor}×城市${city.paintFactor}=${fm(paintShop)})`);

      return {
        panelId: panel.id,
        panelName,
        panelWeight: panel.panelWeight,
        paint4s,
        sheet4s,
        polish4s: 0,
        total4s,
        paintShop,
        sheetShop,
        polishShop: 0,
        totalShop,
        savings: Math.max(0, total4s - totalShop),
        formula4s,
        formulaShop
      };
    });

  const totalPanelsWeight = Number(items.reduce((acc, it) => acc + it.panelWeight, 0).toFixed(2));
  const total4s = items.reduce((acc, it) => acc + it.total4s, 0);
  const totalShop = items.reduce((acc, it) => acc + it.totalShop, 0);
  const savings = Math.max(0, total4s - totalShop);
  const savingsPct = total4s > 0 ? Math.round((savings / total4s) * 100) : 0;

  return {
    severity,
    paintType,
    panelCount: items.length,
    totalPanelsWeight,
    items,
    total4s,
    totalShop,
    savings,
    savingsPct
  };
}

/**
 * 按车型价格与动力类型估算当前年度参考保费（CNY 基准）
 */
export function estimateVehicleBaselinePremium(vehicle, historyId = 'no_claim_1') {
  const history = NCD_HISTORY_OPTIONS.find((h) => h.id === historyId) || NCD_HISTORY_OPTIONS[2];
  const baseCommercialIce = 2300 + vehicle.priceWan * 155;
  const evMultiplier = vehicle.powertrain === 'bev' ? 1.22 : vehicle.powertrain === 'phev' ? 1.12 : 1.0;
  const baseCommercial = roundYuan(baseCommercialIce * evMultiplier);
  const currentCommercial = roundYuan(baseCommercial * history.currentNcd);

  const jqxBase = (vehicle.seats || 5) >= 6 ? 1100 : 950;
  const jqxFactorMap = { 3: 0.7, 2: 0.8, 1: 0.9, 0: 1.0, '-1': 1.1 };
  const currentJqx = roundYuan(jqxBase * (jqxFactorMap[history.noClaimLevel] || 1.0));

  return {
    baseCommercial,
    currentCommercial,
    jqxBase,
    currentJqx,
    defaultAutonomyPenaltyPct: vehicle.powertrain === 'ice' ? 5 : 10
  };
}

/**
 * 出险后保费增长 & 「自费 vs 出险」3年累计总账决策计算
 */
export function calculateInsuranceImpact({
  repairCost = 2500,
  currentCommercialPremium = 3500,
  historyId = 'no_claim_2',
  priorClaimsThisYear = 0,
  involveThirdPartyJqx = false,
  hasSevereInjury = false,
  seats = 5,
  autonomyPenaltyPct = 6,
  lang = 'zh',
  currency = 'CNY'
}) {
  const fm = (v) => formatMoney(v, currency);
  const history = NCD_HISTORY_OPTIONS.find((h) => h.id === historyId) || NCD_HISTORY_OPTIONS[1];
  const safeRepair = Math.max(0, Number(repairCost) || 0);
  const safeCurrentCommercial = Math.max(500, Number(currentCommercialPremium) || 3000);
  const jqxBase = seats >= 6 ? 1100 : 950;
  const autonomyRate = Math.max(0, Math.min(30, Number(autonomyPenaltyPct) || 0)) / 100;

  const commercialBase = safeCurrentCommercial / history.currentNcd;
  const claimsA = Math.max(0, Number(priorClaimsThisYear) || 0);
  const claimsB = claimsA + 1;
  const jqxClaimsA = 0;
  const jqxClaimsB = involveThirdPartyJqx || hasSevereInjury ? 1 : 0;

  const years = [];
  let levelCommA = history.noClaimLevel;
  let levelCommB = history.noClaimLevel;
  let levelJqxA = history.noClaimLevel;
  let levelJqxB = history.noClaimLevel;

  let total3YearA = 0;
  let total3YearB = 0;
  let total3YearCommDiff = 0;
  let total3YearJqxDiff = 0;

  for (let y = 1; y <= 3; y++) {
    const cA = y === 1 ? claimsA : 0;
    const cB = y === 1 ? claimsB : 0;

    const nextCommA = getNextCommercialNcd(levelCommA, cA);
    const nextCommB = getNextCommercialNcd(levelCommB, cB);
    levelCommA = nextCommA.nextNoClaimLevel;
    levelCommB = nextCommB.nextNoClaimLevel;

    const autonomyMultiplierB = y === 1 ? 1 + autonomyRate : y === 2 ? 1 + autonomyRate * 0.5 : 1.0;

    const commA = roundYuan(commercialBase * nextCommA.ncd);
    const commB = roundYuan(commercialBase * nextCommB.ncd * autonomyMultiplierB);

    const jA = y === 1 ? jqxClaimsA : 0;
    const jB = y === 1 ? jqxClaimsB : 0;
    const nextJqxA = getNextJqxFactor(levelJqxA, jA, false);
    const nextJqxB = getNextJqxFactor(levelJqxB, jB, y === 1 && hasSevereInjury);
    levelJqxA = nextJqxA.nextLevel;
    levelJqxB = nextJqxB.nextLevel;

    const jqxA = roundYuan(jqxBase * nextJqxA.factor);
    const jqxB = roundYuan(jqxBase * nextJqxB.factor);

    const sumA = commA + jqxA;
    const sumB = commB + jqxB;
    const diff = Math.max(0, sumB - sumA);

    total3YearA += sumA;
    total3YearB += sumB;
    total3YearCommDiff += Math.max(0, commB - commA);
    total3YearJqxDiff += Math.max(0, jqxB - jqxA);

    years.push({
      year: y,
      label: lang === 'en'
        ? (y === 1 ? 'Year 1 (Next Renewal)' : y === 2 ? 'Year 2' : 'Year 3')
        : (y === 1 ? '明年（第1年）' : y === 2 ? '后年（第2年）' : '第3年'),
      ncdA: nextCommA.ncd,
      ncdB: nextCommB.ncd,
      autonomyMultiplierB: Number(autonomyMultiplierB.toFixed(3)),
      commA,
      commB,
      jqxFactorA: nextJqxA.factor,
      jqxFactorB: nextJqxB.factor,
      jqxA,
      jqxB,
      sumA,
      sumB,
      diff
    });
  }

  const year1Extra = years[0].diff;
  const total3YearExtra = Math.max(0, total3YearB - total3YearA);
  const breakEvenAmount = total3YearExtra;
  const netBenefitOfClaim = safeRepair - total3YearExtra;

  let verdict = 'self_pay';
  let verdictTitle = '';
  let verdictDesc = '';

  if (safeRepair <= breakEvenAmount * 0.92) {
    verdict = 'self_pay';
    verdictTitle = lang === 'en' ? 'Recommendation: Pay Cash (Saves Money)' : '建议自费维修（更省钱）';
    verdictDesc = lang === 'en'
      ? `Repair cost (${fm(safeRepair)}) is below your 3-year cumulative premium surcharge (${fm(total3YearExtra)}). Paying out-of-pocket saves roughly ${fm(total3YearExtra - safeRepair)} and preserves your claims-free record.`
      : `本次维修费 ${fm(safeRepair)} 低于未来3年累计多交保费 ${fm(total3YearExtra)}，自费相当于为您净省 ${fm(total3YearExtra - safeRepair)}，且保留无出险优惠记录。`;
  } else if (safeRepair <= breakEvenAmount * 1.12) {
    verdict = 'borderline';
    verdictTitle = lang === 'en' ? 'Borderline Zone (Evaluate Case-by-Case)' : '处于盈亏临界区间（可权衡选择）';
    verdictDesc = lang === 'en'
      ? `Repair cost (${fm(safeRepair)}) is very close to the 3-year surcharge (${fm(total3YearExtra)}). File a claim if using an authorized dealer or selling soon; pay cash at an independent shop if preserving a clean record matters.`
      : `本次维修费 ${fm(safeRepair)} 与未来3年多交保费 ${fm(total3YearExtra)} 非常接近。若打算1~2年内换车或已在4S维修建议走保险；若希望保持良好出险记录，建议优先修理厂自费。`;
  } else {
    verdict = 'claim';
    verdictTitle = lang === 'en' ? 'Recommendation: File an Insurance Claim' : '建议直接走保险理赔';
    verdictDesc = lang === 'en'
      ? `Repair cost (${fm(safeRepair)}) significantly exceeds the 3-year cumulative surcharge (${fm(total3YearExtra)}). Filing a claim saves roughly ${fm(netBenefitOfClaim)} overall.`
      : `本次维修费 ${fm(safeRepair)} 明显高于未来3年累计多交保费 ${fm(total3YearExtra)}，走保险理赔可为您净减损约 ${fm(netBenefitOfClaim)}。`;
  }

  const steps = lang === 'en'
    ? [
        {
          title: '1. Reverse-Calculate Baseline Comprehensive Premium (NCD = 1.0)',
          formula: `Current Premium ${fm(safeCurrentCommercial)} ÷ Current NCD ${history.currentNcd} = Baseline ${fm(roundYuan(commercialBase))}`
        },
        {
          title: '2. Estimate Year-1 Renewal Surcharge After Claim',
          formula: `No Claim (NCD ${years[0].ncdA}) ${fm(years[0].sumA)} → Claimed (NCD ${years[0].ncdB}${autonomyRate > 0 ? ` × Underwriting ${years[0].autonomyMultiplierB}` : ''}) ${fm(years[0].sumB)} → +${fm(year1Extra)}`
        },
        {
          title: '3. Sum 3-Year Cumulative Extra Premium (Break-Even Line)',
          formula: `Yr1 (+${fm(years[0].diff)}) + Yr2 (+${fm(years[1].diff)}) + Yr3 (+${fm(years[2].diff)}) = +${fm(total3YearExtra)} (Comp +${fm(total3YearCommDiff)}, Liability +${fm(total3YearJqxDiff)})`
        },
        {
          title: '4. Compare Repair Cost vs. 3-Year Surcharge',
          formula: `Repair ${fm(safeRepair)} ${safeRepair >= total3YearExtra ? '≥' : '<'} Break-Even ${fm(total3YearExtra)} → Net ${netBenefitOfClaim >= 0 ? 'Claim Saves' : 'Cash Saves'} ${fm(Math.abs(netBenefitOfClaim))}`
        }
      ]
    : [
        {
          title: '1. 反推商业险标准基准保费（NCD = 1.0）',
          formula: `当前实缴 ${fm(safeCurrentCommercial)} ÷ 当前NCD系数 ${history.currentNcd} = 基准保费 ${fm(roundYuan(commercialBase))}`
        },
        {
          title: '2. 计算明年（第1年）出险后保费涨幅',
          formula: `不出险(NCD ${years[0].ncdA}) ${fm(years[0].sumA)} → 出险后(NCD ${years[0].ncdB}${autonomyRate > 0 ? ` × 自主系数${years[0].autonomyMultiplierB}` : ''}) ${fm(years[0].sumB)}，次年多交 ${fm(year1Extra)}`
        },
        {
          title: '3. 核算未来 3 年累计保费差额（核心盈亏线）',
          formula: `第1年(+${fm(years[0].diff)}) + 第2年(+${fm(years[1].diff)}) + 第3年(+${fm(years[2].diff)}) = 累计多交 ${fm(total3YearExtra)}（其中商业险 +${fm(total3YearCommDiff)}，交强险 +${fm(total3YearJqxDiff)}）`
        },
        {
          title: '4. 决策对比（维修费 vs 3年保费总涨幅）',
          formula: `维修费 ${fm(safeRepair)} ${safeRepair >= total3YearExtra ? '≥' : '<'} 盈亏线 ${fm(total3YearExtra)} → 净差额 ${netBenefitOfClaim >= 0 ? '走险省' : '自费省'} ${fm(Math.abs(netBenefitOfClaim))}`
        }
      ];

  return {
    history,
    commercialBase: roundYuan(commercialBase),
    jqxBase,
    repairCost: safeRepair,
    year1Extra,
    total3YearExtra,
    total3YearCommDiff,
    total3YearJqxDiff,
    breakEvenAmount,
    netBenefitOfClaim,
    verdict,
    verdictTitle,
    verdictDesc,
    years,
    steps
  };
}

/**
 * 同价位 油车 vs 混动/增程 vs 纯电 3年/6万公里 养车周期透明对比
 */
export function calculateIceVsEvComparison(bracket = '20w', cityTierId = 'tier2', lang = 'zh', currency = 'CNY') {
  const all = getAllVehicles();
  const brackets = {
    '12w': {
      ids: ['toyota-corolla', 'byd-qin-plus-dmi', 'geely-galaxy-e5']
    },
    '20w': {
      ids: ['toyota-camry', 'li-l6', 'tesla-model-y']
    },
    '35w': {
      ids: ['bmw-3-series', 'lexus-rx', 'nio-es6']
    }
  };
  const cfg = brackets[bracket] || brackets['20w'];
  const milestones = [10000, 20000, 30000, 40000, 50000, 60000];

  const rows = cfg.ids
    .map((id) => all.find((v) => v.id === id))
    .filter(Boolean)
    .map((vehicle) => {
      let maint4sTotal = 0;
      let maintShopTotal = 0;

      for (const km of milestones) {
        const recIds = getRecommendedMaintenanceIds(vehicle, 'mileage', km);
        for (const itemId of recIds) {
          const item = MAINTENANCE_ITEMS.find((m) => m.id === itemId);
          if (!item) continue;
          const res = calculateMaintenanceItem(item, vehicle, cityTierId, lang, currency);
          maint4sTotal += res.total4s;
          maintShopTotal += res.totalShop;
        }
      }

      const premInfo = estimateVehicleBaselinePremium(vehicle, 'new_or_1');
      const insurance3Yr = roundYuan(
        premInfo.baseCommercial * (1.0 + 0.8 + 0.7) + premInfo.jqxBase * (1.0 + 0.9 + 0.8)
      );

      const sizePrice = (TIRE_SIZE_PRICES[vehicle.tireSize] || TIRE_SIZE_PRICES[18]).mid;
      const wearTires = sizePrice * 4;
      const wearBrakes = vehicle.powertrain === 'bev' ? 0 : roundYuan(520 * vehicle.partsShopFactor + 120);
      const wearTotal = wearTires + wearBrakes;

      return {
        vehicle,
        maint4sTotal,
        maintShopTotal,
        maintSavings: maint4sTotal - maintShopTotal,
        insurance3Yr,
        wearTires,
        wearBrakes,
        wearTotal,
        grand4s: maint4sTotal + insurance3Yr + wearTotal,
        grandShop: maintShopTotal + insurance3Yr + wearTotal
      };
    });

  return { bracket, milestones, rows };
}
