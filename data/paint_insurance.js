/**
 * 漆面剐蹭修复（车身交互面数 + 损伤程度 + 车漆类型）
 * 与中国车险综合改革后保费浮动（NCD系数 + 交强险）规则配置
 */

export const BODY_PANELS = [
  { id: 'front_bumper', name: '前保险杠', short: '前杠', panelWeight: 1.0, area: '前部' },
  { id: 'hood', name: '引擎盖 / 前机盖', short: '引擎盖', panelWeight: 1.2, area: '前部' },
  { id: 'fl_fender', name: '左前翼子板', short: '左前翼', panelWeight: 0.85, area: '左侧' },
  { id: 'fr_fender', name: '右前翼子板', short: '右前翼', panelWeight: 0.85, area: '右侧' },
  { id: 'fl_door', name: '左前车门', short: '左前门', panelWeight: 1.0, area: '左侧' },
  { id: 'fr_door', name: '右前车门', short: '右前门', panelWeight: 1.0, area: '右侧' },
  { id: 'rl_door', name: '左后车门', short: '左后门', panelWeight: 1.0, area: '左侧' },
  { id: 'rr_door', name: '右后车门', short: '右后门', panelWeight: 1.0, area: '右侧' },
  { id: 'rl_fender', name: '左后翼子板', short: '左后翼', panelWeight: 1.0, area: '左侧' },
  { id: 'rr_fender', name: '右后翼子板', short: '右后翼', panelWeight: 1.0, area: '右侧' },
  { id: 'roof', name: '车顶（非全景玻璃区）', short: '车顶', panelWeight: 1.3, area: '顶部' },
  { id: 'trunk', name: '后备箱盖 / 尾门', short: '尾门', panelWeight: 1.0, area: '后部' },
  { id: 'rear_bumper', name: '后保险杠', short: '后杠', panelWeight: 1.0, area: '后部' }
];

export const SCRATCH_SEVERITIES = [
  {
    id: 'polish',
    label: '1级 · 轻度发丝纹 / 蹭漆',
    shortLabel: '轻度划痕（未露底漆）',
    desc: '手指甲划过无明显卡顿，未伤及底漆或仅沾染对方车漆，只需抛光还原，无需喷漆。',
    paintRatio: 0,
    polishFee4s: 260,
    polishFeeShop: 120,
    sheetMetal4s: 0,
    sheetMetalShop: 0,
    tip: '建议先尝试局部抛光或补漆笔，保留原厂漆面最划算且保值。'
  },
  {
    id: 'paint_only',
    label: '2级 · 中度划痕露底漆',
    shortLabel: '露底漆 / 漏黑底（无凹陷）',
    desc: '划痕较深已露出白色/黑色底漆甚至金属层，但钣金无凹陷，需要打磨后整面或局部补漆。',
    paintRatio: 1.0,
    polishFee4s: 0,
    polishFeeShop: 0,
    sheetMetal4s: 0,
    sheetMetalShop: 0,
    tip: '保险杠等塑料件不会生锈，小刮蹭可攒一起修；铁质车门/翼子板露铁皮建议尽早补漆防锈。'
  },
  {
    id: 'light_dent',
    label: '3级 · 划痕 + 轻度凹陷',
    shortLabel: '轻度凹陷 + 掉漆',
    desc: '碰撞造成轻微瘪坑或筋线轻微变形并伴随掉漆，需要基础钣金整形 + 刮腻子 + 整面喷漆。',
    paintRatio: 1.0,
    polishFee4s: 0,
    polishFeeShop: 0,
    sheetMetal4s: 380,
    sheetMetalShop: 180,
    tip: '如果只是凹陷未掉漆，可咨询修理厂「无痕凹陷修复(PDR)」，单处约150~400元，能保留原厂漆！'
  },
  {
    id: 'heavy_dent',
    label: '4级 · 严重凹陷 / 筋线褶皱',
    shortLabel: '重度凹陷变形',
    desc: '大面积塌陷或核心棱线严重折皱，需复杂拉拔钣金整形 + 整面喷漆（铝车身4S通常建议直接换件）。',
    paintRatio: 1.0,
    polishFee4s: 0,
    polishFeeShop: 0,
    sheetMetal4s: 880,
    sheetMetalShop: 420,
    tip: '若车门/翼子板变形面积超过40%或为全铝覆盖件，建议在「故障与换件」对比直接更换总成的成本。'
  }
];

export const PAINT_TYPES = [
  { id: 'solid', label: '普通纯色漆', factor: 0.95, desc: '如普通黑、普通白' },
  { id: 'metallic', label: '标准金属漆', factor: 1.0, desc: '含金属粉，最常见原厂车漆' },
  { id: 'pearl', label: '珠光漆 / 特殊工艺漆', factor: 1.25, desc: '如珍珠白、魂动红、烈焰红、海湾蓝等三层漆' },
  { id: 'matte', label: '哑光漆 / 定制色', factor: 1.55, desc: '工艺复杂，难以局部点补，色差控制要求极高' }
];

/**
 * 中国车险综合改革后商业险无赔款优待系数（NCD系数）标准阶梯
 * 状态索引：
 * -3: 连续3年未出险 -> 0.60
 * -2: 连续2年未出险 -> 0.70
 * -1: 连续1年未出险 -> 0.80
 *  0: 新车首年 / 上年出险1次 -> 1.00
 *  1: 上年出险2次 -> 1.25
 *  2: 上年出险3次 -> 1.50
 *  3: 上年出险4次 -> 1.75
 *  4: 上年出险5次及以上 -> 2.00
 */
export const NCD_HISTORY_OPTIONS = [
  { id: 'no_claim_3', label: '连续 3 年及以上未出险', currentNcd: 0.6, noClaimLevel: 3 },
  { id: 'no_claim_2', label: '连续 2 年未出险', currentNcd: 0.7, noClaimLevel: 2 },
  { id: 'no_claim_1', label: '连续 1 年未出险', currentNcd: 0.8, noClaimLevel: 1 },
  { id: 'new_or_1', label: '新车首年 / 上年已出险 1 次', currentNcd: 1.0, noClaimLevel: 0 },
  { id: 'prev_2', label: '上年已出险 2 次', currentNcd: 1.25, noClaimLevel: -1 }
];

// 根据本年出险总次数确定下一年商业险 NCD 系数
export function getNextCommercialNcd(currentNoClaimLevel, claimsThisYear) {
  if (claimsThisYear <= 0) {
    const nextLevel = Math.min(3, Math.max(0, currentNoClaimLevel) + 1);
    const map = { 1: 0.8, 2: 0.7, 3: 0.6 };
    return { ncd: map[nextLevel] || 0.8, nextNoClaimLevel: nextLevel };
  }
  const penaltyMap = {
    1: 1.0,
    2: 1.25,
    3: 1.5,
    4: 1.75
  };
  return {
    ncd: penaltyMap[claimsThisYear] || 2.0,
    nextNoClaimLevel: 0
  };
}

/**
 * 交强险浮动系数规则（6座以下基准 950 元，6座及以上基准 1,100 元）
 * - 连续3年未出险: 0.70 (-30%)
 * - 连续2年未出险: 0.80 (-20%)
 * - 连续1年未出险: 0.90 (-10%)
 * - 上年出险1次（无死亡伤残）: 1.00 (0%)
 * - 上年出险2次及以上（无死亡伤残）: 1.10 (+10%)
 * - 涉及死亡伤残责任: 1.30 (+30%)
 */
export function getNextJqxFactor(currentNoClaimLevel, jqxClaimsThisYear, hasFatalityOrSevereInjury) {
  if (hasFatalityOrSevereInjury) {
    return { factor: 1.3, nextLevel: 0 };
  }
  if (jqxClaimsThisYear <= 0) {
    const nextLevel = Math.min(3, Math.max(0, currentNoClaimLevel) + 1);
    const map = { 1: 0.9, 2: 0.8, 3: 0.7 };
    return { factor: map[nextLevel] || 0.9, nextLevel };
  }
  if (jqxClaimsThisYear === 1) {
    return { factor: 1.0, nextLevel: 0 };
  }
  return { factor: 1.1, nextLevel: 0 };
}
