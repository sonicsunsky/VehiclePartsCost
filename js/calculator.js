/**
 * 核心费用计算引擎（纯函数，无 DOM 依赖）
 * 所有计算函数均同时返回：明细数值 + 清晰可读的计算过程公式字符串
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

export function roundYuan(num) {
  return Math.round(num);
}

export function formatYuan(num) {
  const rounded = Math.round(num);
  return `¥${rounded.toLocaleString('zh-CN')}`;
}

export function getCityTier(cityTierId) {
  return CITY_TIERS.find((c) => c.id === cityTierId) || CITY_TIERS[1];
}

/**
 * 计算单个定期保养项目的 4S店 与 修理厂 明细
 */
export function calculateMaintenanceItem(item, vehicle, cityTierId = 'tier2') {
  const city = getCityTier(cityTierId);
  const laborRate4s = roundYuan(vehicle.laborRate4s * city.laborFactor);
  const laborRateShop = roundYuan(vehicle.laborRateShop * city.laborFactor);

  let part4s = 0;
  let partShop = 0;
  let partFormula4s = '无配件费';
  let partFormulaShop = '无配件费';

  if (item.unitType === 'oil') {
    const liters = vehicle.oilLiters || 4.0;
    // 机油单价随品牌微调，避免超豪华车机油单价失真
    const oilScale4s = 0.68 + 0.32 * vehicle.parts4sFactor;
    const oilScaleShop = 0.78 + 0.22 * vehicle.partsShopFactor;
    const unit4s = roundYuan(item.baseUnit4s * oilScale4s);
    const unitShop = roundYuan(item.baseUnitShop * oilScaleShop);
    part4s = roundYuan(liters * unit4s);
    partShop = roundYuan(liters * unitShop);
    partFormula4s = `${liters}L × ¥${unit4s}/L = ¥${part4s}`;
    partFormulaShop = `${liters}L × ¥${unitShop}/L = ¥${partShop}`;
  } else if (item.unitType === 'cylinder') {
    const cyl = vehicle.cylinders || 4;
    const unit4s = roundYuan(item.baseUnit4s * (0.55 + 0.45 * vehicle.parts4sFactor));
    const unitShop = roundYuan(item.baseUnitShop * (0.65 + 0.35 * vehicle.partsShopFactor));
    part4s = roundYuan(cyl * unit4s);
    partShop = roundYuan(cyl * unitShop);
    partFormula4s = `${cyl}支 × ¥${unit4s}/支 = ¥${part4s}`;
    partFormulaShop = `${cyl}支 × ¥${unitShop}/支 = ¥${partShop}`;
  } else {
    if (item.basePart4s > 0) {
      part4s = roundYuan(item.basePart4s * vehicle.parts4sFactor);
      partShop = roundYuan(item.basePartShop * vehicle.partsShopFactor);
      partFormula4s = `基准¥${item.basePart4s} × 配件系数${vehicle.parts4sFactor.toFixed(2)} = ¥${part4s}`;
      partFormulaShop = `基准¥${item.basePartShop} × 副厂系数${vehicle.partsShopFactor.toFixed(2)} = ¥${partShop}`;
    }
  }

  const labor4s = roundYuan(item.laborHours * laborRate4s);
  const laborShop = roundYuan(item.laborHours * laborRateShop);

  const total4s = part4s + labor4s;
  const totalShop = partShop + laborShop;
  const savings = Math.max(0, total4s - totalShop);
  const savingsPct = total4s > 0 ? Math.round((savings / total4s) * 100) : 0;

  const laborFormula4s = `${item.laborHours}工时 × ¥${laborRate4s}/时 = ¥${labor4s}`;
  const laborFormulaShop = `${item.laborHours}工时 × ¥${laborRateShop}/时 = ¥${laborShop}`;

  const formula4s = part4s > 0
    ? `配件(${partFormula4s}) + 工时(${laborFormula4s})`
    : `专检工时(${laborFormula4s})`;

  const formulaShop = partShop > 0
    ? `配件(${partFormulaShop}) + 工时(${laborFormulaShop})`
    : `检测工时(${laborFormulaShop})`;

  return {
    id: item.id,
    name: item.name,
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

  // 按里程智能匹配
  const km = Number(mileageKm) || 10000;
  return applicable
    .filter((item) => {
      if (item.id === 'engine_oil' || item.id === 'oil_filter' || item.id === 'ev_tri_check') {
        return true;
      }
      if (item.id === 'cabin_filter') {
        return vehicle.powertrain === 'bev' || km % 20000 === 0 || km === 10000;
      }
      if (item.id === 'air_filter') {
        return km % 20000 === 0;
      }
      if (item.id === 'tire_rotation') {
        return km % 20000 === 0;
      }
      if (item.id === 'brake_fluid') {
        return km >= 30000 && (km % 40000 === 0 || km === 30000);
      }
      if (item.id === 'spark_plugs') {
        return km >= 40000 && km % 40000 === 0;
      }
      if (item.id === 'ev_reducer_oil') {
        return km >= 40000 && (km % 40000 === 0 || km === 60000);
      }
      if (item.id === 'gearbox_oil' || item.id === 'coolant' || item.id === 'fuel_filter') {
        return km >= 60000 && km % 60000 === 0;
      }
      if (item.id === 'throttle_clean') {
        return km >= 40000 && km % 40000 === 0;
      }
      return false;
    })
    .map((item) => item.id);
}

/**
 * 计算故障 / 事故零部件的 4S店 与 修理厂 明细
 */
export function calculateFaultPart(part, vehicle, cityTierId = 'tier2', options = {}) {
  const city = getCityTier(cityTierId);
  const qty = Math.max(1, Math.min(part.maxQty || 4, Number(options.qty ?? part.defaultQty ?? 1)));
  const laborRate4s = roundYuan(vehicle.laborRate4s * city.laborFactor);
  const laborRateShop = roundYuan(vehicle.laborRateShop * city.laborFactor);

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
    // 4S店通常只提供原厂规格（并加价约12%~18%），修理厂/途虎可按所选胎档次购买
    const brandSurcharge = vehicle.brandTier === 'super_luxury' ? 1.32 : vehicle.brandTier === 'luxury' ? 1.15 : 1.0;
    unitPart4s = roundYuan(sizeTable.oem * 1.15 * brandSurcharge);
    unitPartShop = roundYuan(sizeTable[grade] * (vehicle.brandTier === 'super_luxury' ? 1.18 : 1.0));
    detailTag = `${clampedSize}寸 · ${gradeMeta.label}`;
  } else if (part.pricingMode === 'fixed_flat') {
    unitPart4s = part.basePart4s;
    unitPartShop = part.basePartShop;
  } else if (part.pricingMode === 'scaled_luxury_heavy') {
    // 矩阵LED大灯等在豪华品牌零整比陡升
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
      segs.push(`配件(¥${unitP}×${qty}${part.unitLabel}=¥${totalP})`);
    }
    if (paintCost > 0) {
      segs.push(`新件喷漆(¥${paintCost})`);
    }
    if (labCost > 0) {
      segs.push(`工时(${laborHoursTotal}h×¥${labRate}=¥${labCost})`);
    }
    return segs.join(' + ');
  };

  return {
    id: part.id,
    name: part.name,
    qty,
    unitLabel: part.unitLabel,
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
 * 计算漆面剐蹭与钣金修复费用（支持多部位点选、划痕等级与车漆工艺）
 */
export function calculatePaintRepair({
  selectedPanelIds = [],
  severityId = 'paint_only',
  paintTypeId = 'metallic',
  vehicle,
  cityTierId = 'tier2'
}) {
  const city = getCityTier(cityTierId);
  const severity = SCRATCH_SEVERITIES.find((s) => s.id === severityId) || SCRATCH_SEVERITIES[1];
  const paintType = PAINT_TYPES.find((p) => p.id === paintTypeId) || PAINT_TYPES[1];

  // 豪华品牌钣金工时单价同步上浮
  const sheetScale4s = Math.max(0.85, vehicle.laborRate4s / 320);
  const sheetScaleShop = Math.max(0.85, vehicle.laborRateShop / 140);

  const items = selectedPanelIds
    .map((id) => BODY_PANELS.find((p) => p.id === id))
    .filter(Boolean)
    .map((panel) => {
      if (severity.paintRatio === 0) {
        // 仅抛光
        const total4s = roundYuan(severity.polishFee4s * sheetScale4s * city.paintFactor);
        const totalShop = roundYuan(severity.polishFeeShop * sheetScaleShop * city.paintFactor);
        return {
          panelId: panel.id,
          panelName: panel.name,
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
          formula4s: `精抛还原 ¥${total4s}（未伤底漆无需喷漆）`,
          formulaShop: `抛光打蜡 ¥${totalShop}（保留原厂漆）`
        };
      }

      const paint4s = roundYuan(
        vehicle.paintPanel4s * panel.panelWeight * paintType.factor * city.paintFactor
      );
      const paintShop = roundYuan(
        vehicle.paintPanelShop * panel.panelWeight * paintType.factor * city.paintFactor
      );

      const sheet4s = roundYuan(severity.sheetMetal4s * sheetScale4s * city.laborFactor);
      const sheetShop = roundYuan(severity.sheetMetalShop * sheetScaleShop * city.laborFactor);

      const total4s = paint4s + sheet4s;
      const totalShop = paintShop + sheetShop;

      const formula4s = sheet4s > 0
        ? `喷漆(¥${vehicle.paintPanel4s}×面数${panel.panelWeight}×漆系${paintType.factor}×城市${city.paintFactor}=¥${paint4s}) + 钣金整形(¥${sheet4s})`
        : `喷漆(¥${vehicle.paintPanel4s}×面数${panel.panelWeight}×漆系${paintType.factor}×城市${city.paintFactor}=¥${paint4s})`;

      const formulaShop = sheetShop > 0
        ? `喷漆(¥${vehicle.paintPanelShop}×面数${panel.panelWeight}×漆系${paintType.factor}×城市${city.paintFactor}=¥${paintShop}) + 钣金整形(¥${sheetShop})`
        : `喷漆(¥${vehicle.paintPanelShop}×面数${panel.panelWeight}×漆系${paintType.factor}×城市${city.paintFactor}=¥${paintShop})`;

      return {
        panelId: panel.id,
        panelName: panel.name,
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

  const totalPanelsWeight = Number(
    items.reduce((acc, it) => acc + it.panelWeight, 0).toFixed(2)
  );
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
 * 按车型价格与动力类型估算当前年度参考保费（商业险 + 交强险）
 */
export function estimateVehicleBaselinePremium(vehicle, historyId = 'no_claim_1') {
  const history = NCD_HISTORY_OPTIONS.find((h) => h.id === historyId) || NCD_HISTORY_OPTIONS[2];
  // 商业险（车损 + 200万/300万三者 + 医保外）基准保费（NCD=1.0 时）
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
  autonomyPenaltyPct = 6
}) {
  const history = NCD_HISTORY_OPTIONS.find((h) => h.id === historyId) || NCD_HISTORY_OPTIONS[1];
  const safeRepair = Math.max(0, Number(repairCost) || 0);
  const safeCurrentCommercial = Math.max(500, Number(currentCommercialPremium) || 3000);
  const jqxBase = seats >= 6 ? 1100 : 950;
  const autonomyRate = Math.max(0, Math.min(30, Number(autonomyPenaltyPct) || 0)) / 100;

  // 反推商业险基准保费（NCD = 1.0 时对应的纯商业险基准）
  const commercialBase = safeCurrentCommercial / history.currentNcd;

  // 模拟未来 3 个保单年度：方案A（本次自费，不新增出险） vs 方案B（本次出险，+1次出险）
  const claimsA = Math.max(0, Number(priorClaimsThisYear) || 0);
  const claimsB = claimsA + 1;

  // 交强险出险次数（仅涉及第三方财产或人伤才动用交强险）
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
    // 仅第1年受本年出险影响，第2、3年假设平稳驾驶无新出险
    const cA = y === 1 ? claimsA : 0;
    const cB = y === 1 ? claimsB : 0;

    const nextCommA = getNextCommercialNcd(levelCommA, cA);
    const nextCommB = getNextCommercialNcd(levelCommB, cB);
    levelCommA = nextCommA.nextNoClaimLevel;
    levelCommB = nextCommB.nextNoClaimLevel;

    // 保险公司自主定价系数通常在出险后次年收紧最明显，第2年减半，第3年恢复
    const autonomyMultiplierB =
      y === 1 ? 1 + autonomyRate : y === 2 ? 1 + autonomyRate * 0.5 : 1.0;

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
      label: y === 1 ? '明年（第1年）' : y === 2 ? '后年（第2年）' : '第3年',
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
  let verdictTitle = '建议自费维修，不要走保险';
  let verdictDesc = '';

  if (safeRepair <= breakEvenAmount * 0.92) {
    verdict = 'self_pay';
    verdictTitle = '建议自费维修（更省钱）';
    verdictDesc = `本次维修费 ${formatYuan(safeRepair)} 低于未来3年累计多交保费 ${formatYuan(total3YearExtra)}，自费相当于为您净省 ${formatYuan(total3YearExtra - safeRepair)}，且保留无出险优惠记录。`;
  } else if (safeRepair <= breakEvenAmount * 1.12) {
    verdict = 'borderline';
    verdictTitle = '处于盈亏临界区间（可权衡选择）';
    verdictDesc = `本次维修费 ${formatYuan(safeRepair)} 与未来3年多交保费 ${formatYuan(total3YearExtra)} 非常接近。若打算1~2年内换车或已在4S维修建议走保险；若希望保持良好出险记录避免次年被拒保，建议优先修理厂自费。`;
  } else {
    verdict = 'claim';
    verdictTitle = '建议直接走保险理赔';
    verdictDesc = `本次维修费 ${formatYuan(safeRepair)} 明显高于未来3年累计多交保费 ${formatYuan(total3YearExtra)}，走保险理赔可为您净减损约 ${formatYuan(netBenefitOfClaim)}。`;
  }

  const steps = [
    {
      title: '1. 反推商业险标准基准保费（NCD = 1.0）',
      formula: `当前实缴 ¥${safeCurrentCommercial.toLocaleString('zh-CN')} ÷ 当前NCD系数 ${history.currentNcd} = 基准保费 ¥${roundYuan(commercialBase).toLocaleString('zh-CN')}`
    },
    {
      title: '2. 计算明年（第1年）出险后保费涨幅',
      formula: `不出险(NCD ${years[0].ncdA}) ¥${years[0].sumA.toLocaleString('zh-CN')} → 出险后(NCD ${years[0].ncdB}${autonomyRate > 0 ? ` × 自主系数${years[0].autonomyMultiplierB}` : ''}) ¥${years[0].sumB.toLocaleString('zh-CN')}，次年多交 ¥${year1Extra.toLocaleString('zh-CN')}`
    },
    {
      title: '3. 核算未来 3 年累计保费差额（核心盈亏线）',
      formula: `第1年(+¥${years[0].diff}) + 第2年(+¥${years[1].diff}) + 第3年(+¥${years[2].diff}) = 累计多交 ¥${total3YearExtra.toLocaleString('zh-CN')}（其中商业险 +¥${total3YearCommDiff}，交强险 +¥${total3YearJqxDiff}）`
    },
    {
      title: '4. 决策对比（维修费 vs 3年保费总涨幅）',
      formula: `维修费 ¥${safeRepair.toLocaleString('zh-CN')} ${safeRepair >= total3YearExtra ? '≥' : '<'} 盈亏线 ¥${total3YearExtra.toLocaleString('zh-CN')} → 净差额 ${netBenefitOfClaim >= 0 ? '走险省' : '自费省'} ¥${Math.abs(netBenefitOfClaim).toLocaleString('zh-CN')}`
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
export function calculateIceVsEvComparison(bracket = '20w', cityTierId = 'tier2') {
  const all = getAllVehicles();
  const brackets = {
    '12w': {
      label: '10~15万 家用代步级',
      ids: ['toyota-corolla', 'byd-qin-plus-dmi', 'geely-galaxy-e5']
    },
    '20w': {
      label: '20~25万 主流中级/智能级',
      ids: ['vw-passat', 'li-l6', 'tesla-model-y']
    },
    '35w': {
      label: '30~40万 豪华进阶级',
      ids: ['bmw-3-series', 'li-l8', 'nio-es6']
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
      const perVisit = [];

      for (const km of milestones) {
        const recIds = getRecommendedMaintenanceIds(vehicle, 'mileage', km);
        let visit4s = 0;
        let visitShop = 0;
        for (const itemId of recIds) {
          const item = MAINTENANCE_ITEMS.find((m) => m.id === itemId);
          if (!item) continue;
          const res = calculateMaintenanceItem(item, vehicle, cityTierId);
          visit4s += res.total4s;
          visitShop += res.totalShop;
        }
        maint4sTotal += visit4s;
        maintShopTotal += visitShop;
        perVisit.push({ km, visit4s, visitShop });
      }

      // 估算 3 年保险累计（第1年1.0 -> 第2年0.8 -> 第3年0.7，不含出险）
      const premInfo = estimateVehicleBaselinePremium(vehicle, 'new_or_1');
      const insurance3Yr = roundYuan(
        premInfo.baseCommercial * (1.0 + 0.8 + 0.7) + premInfo.jqxBase * (1.0 + 0.9 + 0.8)
      );

      // 6万公里常规易损件（1次4条中档轮胎 + 油车1次前刹车片 / 电车动能回收6万公里通常免换刹车片）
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
        grandShop: maintShopTotal + insurance3Yr + wearTotal,
        perVisit
      };
    });

  return {
    bracket,
    label: cfg.label,
    milestones,
    rows
  };
}
