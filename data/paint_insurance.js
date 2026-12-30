/**
 * 漆面剐蹭修复（车身交互面数 + 损伤程度 + 车漆类型）与车险 NCD/交强险浮动规则（中英双语）
 */

export const BODY_PANELS = [
  { id: 'front_bumper', name: { zh: '前保险杠', en: 'Front Bumper' }, short: { zh: '前杠', en: 'Fr. Bumper' }, panelWeight: 1.0 },
  { id: 'hood', name: { zh: '引擎盖 / 前机盖', en: 'Hood / Bonnet' }, short: { zh: '引擎盖', en: 'Hood' }, panelWeight: 1.2 },
  { id: 'fl_fender', name: { zh: '左前翼子板', en: 'Front-Left Fender' }, short: { zh: '左前翼', en: 'FL Fender' }, panelWeight: 0.85 },
  { id: 'fr_fender', name: { zh: '右前翼子板', en: 'Front-Right Fender' }, short: { zh: '右前翼', en: 'FR Fender' }, panelWeight: 0.85 },
  { id: 'fl_door', name: { zh: '左前车门', en: 'Front-Left Door' }, short: { zh: '左前门', en: 'FL Door' }, panelWeight: 1.0 },
  { id: 'fr_door', name: { zh: '右前车门', en: 'Front-Right Door' }, short: { zh: '右前门', en: 'FR Door' }, panelWeight: 1.0 },
  { id: 'rl_door', name: { zh: '左后车门', en: 'Rear-Left Door' }, short: { zh: '左后门', en: 'RL Door' }, panelWeight: 1.0 },
  { id: 'rr_door', name: { zh: '右后车门', en: 'Rear-Right Door' }, short: { zh: '右后门', en: 'RR Door' }, panelWeight: 1.0 },
  { id: 'rl_fender', name: { zh: '左后翼子板', en: 'Rear-Left Quarter' }, short: { zh: '左后翼', en: 'RL Qtr' }, panelWeight: 1.0 },
  { id: 'rr_fender', name: { zh: '右后翼子板', en: 'Rear-Right Quarter' }, short: { zh: '右后翼', en: 'RR Qtr' }, panelWeight: 1.0 },
  { id: 'roof', name: { zh: '车顶（非全景玻璃区）', en: 'Roof Panel' }, short: { zh: '车顶', en: 'Roof' }, panelWeight: 1.3 },
  { id: 'trunk', name: { zh: '后备箱盖 / 尾门', en: 'Trunk / Liftgate' }, short: { zh: '尾门', en: 'Trunk' }, panelWeight: 1.0 },
  { id: 'rear_bumper', name: { zh: '后保险杠', en: 'Rear Bumper' }, short: { zh: '后杠', en: 'Rr. Bumper' }, panelWeight: 1.0 }
];

export const SCRATCH_SEVERITIES = [
  {
    id: 'polish',
    label: { zh: '1级 · 轻度发丝纹 / 蹭漆', en: 'Level 1 · Clear-Coat Scuff / Swirl' },
    shortLabel: { zh: '轻度划痕（未露底漆）', en: 'Light Scuff (Polish Only)' },
    desc: {
      zh: '手指甲划过无明显卡顿，未伤及底漆或仅沾染对方车漆，只需抛光还原，无需喷漆。',
      en: 'Does not catch a fingernail; clear-coat scuff or paint transfer fixed by machine polishing without repainting.'
    },
    paintRatio: 0,
    polishFee4s: 260,
    polishFeeShop: 120,
    sheetMetal4s: 0,
    sheetMetalShop: 0,
    tip: {
      zh: '建议先尝试局部抛光或补漆笔，保留原厂漆面最划算且保值。',
      en: 'Try compounding/polishing first—preserving factory paint keeps resale value higher.'
    }
  },
  {
    id: 'paint_only',
    label: { zh: '2级 · 中度划痕露底漆', en: 'Level 2 · Deep Scratch to Primer' },
    shortLabel: { zh: '露底漆（无凹陷）', en: 'Deep Scratch (Repaint)' },
    desc: {
      zh: '划痕较深已露出白色/黑色底漆甚至金属层，但钣金无凹陷，需要打磨后整面或局部补漆。',
      en: 'Scratch penetrates down to primer or bare metal with no dent; requires sanding, priming, and panel refinishing.'
    },
    paintRatio: 1.0,
    polishFee4s: 0,
    polishFeeShop: 0,
    sheetMetal4s: 0,
    sheetMetalShop: 0,
    tip: {
      zh: '保险杠等塑料件不会生锈，小刮蹭可攒一起修；铁质车门/翼子板露铁皮建议尽早补漆防锈。',
      en: 'Plastic bumpers won’t rust, so minor scuffs can wait; repair bare metal scratches on steel doors/fenders promptly to prevent rust.'
    }
  },
  {
    id: 'light_dent',
    label: { zh: '3级 · 划痕 + 轻度凹陷', en: 'Level 3 · Scratch + Minor Dent' },
    shortLabel: { zh: '轻度凹陷 + 掉漆', en: 'Minor Dent + Paint' },
    desc: {
      zh: '碰撞造成轻微瘪坑或筋线轻微变形并伴随掉漆，需要基础钣金整形 + 刮腻子 + 整面喷漆。',
      en: 'Shallow dent or mild crease with paint loss; requires dent pulling, body filler, and full-panel repainting.'
    },
    paintRatio: 1.0,
    polishFee4s: 0,
    polishFeeShop: 0,
    sheetMetal4s: 380,
    sheetMetalShop: 180,
    tip: {
      zh: '如果只是凹陷未掉漆，可咨询修理厂「无痕凹陷修复(PDR)」，能保留原厂漆且费用低很多！',
      en: 'If paint is unbroken, ask a body shop about Paintless Dent Repair (PDR) to keep original paint at a fraction of the cost.'
    }
  },
  {
    id: 'heavy_dent',
    label: { zh: '4级 · 严重凹陷 / 筋线褶皱', en: 'Level 4 · Severe Dent / Crease' },
    shortLabel: { zh: '重度凹陷变形', en: 'Heavy Bodywork + Paint' },
    desc: {
      zh: '大面积塌陷或核心棱线严重折皱，需复杂拉拔钣金整形 + 整面喷漆（铝车身4S通常建议直接换件）。',
      en: 'Deep deformation or sharp body-line crease requiring heavy metalwork + repainting (dealers often replace aluminum panels).'
    },
    paintRatio: 1.0,
    polishFee4s: 0,
    polishFeeShop: 0,
    sheetMetal4s: 880,
    sheetMetalShop: 420,
    tip: {
      zh: '若车门/翼子板变形面积超过40%或为全铝覆盖件，建议在「故障与换件」对比直接更换总成的成本。',
      en: 'For severe aluminum panel damage, compare replacing the door/bumper shell directly in the Repairs & Parts tab.'
    }
  }
];

export const PAINT_TYPES = [
  { id: 'solid', label: { zh: '普通纯色漆', en: 'Solid Paint' }, factor: 0.95, desc: { zh: '如普通黑、普通白', en: 'Standard non-metallic' } },
  { id: 'metallic', label: { zh: '标准金属漆', en: 'Metallic Paint' }, factor: 1.0, desc: { zh: '含金属粉，最常见原厂车漆', en: 'Most common factory finish' } },
  { id: 'pearl', label: { zh: '珠光漆 / 特殊工艺漆', en: 'Pearl / Tri-Coat' }, factor: 1.25, desc: { zh: '如珍珠白、魂动红、海湾蓝等三层漆', en: 'Pearl white, Soul Red, multi-coat' } },
  { id: 'matte', label: { zh: '哑光漆 / 定制色', en: 'Matte / Satin Custom' }, factor: 1.55, desc: { zh: '工艺复杂，难以局部点补', en: 'Complex finish, cannot spot-blend' } }
];

export const NCD_HISTORY_OPTIONS = [
  { id: 'no_claim_3', label: { zh: '连续 3 年及以上未出险', en: '3+ Years Claims-Free' }, currentNcd: 0.6, noClaimLevel: 3 },
  { id: 'no_claim_2', label: { zh: '连续 2 年未出险', en: '2 Years Claims-Free' }, currentNcd: 0.7, noClaimLevel: 2 },
  { id: 'no_claim_1', label: { zh: '连续 1 年未出险', en: '1 Year Claims-Free' }, currentNcd: 0.8, noClaimLevel: 1 },
  { id: 'new_or_1', label: { zh: '新车首年 / 上年已出险 1 次', en: 'New Policy / 1 Claim Last Yr' }, currentNcd: 1.0, noClaimLevel: 0 },
  { id: 'prev_2', label: { zh: '上年已出险 2 次', en: '2 Claims Last Year' }, currentNcd: 1.25, noClaimLevel: -1 }
];

export function getNextCommercialNcd(currentNoClaimLevel, claimsThisYear) {
  if (claimsThisYear <= 0) {
    const nextLevel = Math.min(3, Math.max(0, currentNoClaimLevel) + 1);
    const map = { 1: 0.8, 2: 0.7, 3: 0.6 };
    return { ncd: map[nextLevel] || 0.8, nextNoClaimLevel: nextLevel };
  }
  const penaltyMap = { 1: 1.0, 2: 1.25, 3: 1.5, 4: 1.75 };
  return {
    ncd: penaltyMap[claimsThisYear] || 2.0,
    nextNoClaimLevel: 0
  };
}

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
