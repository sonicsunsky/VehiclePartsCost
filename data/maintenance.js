/**
 * 定期保养项目与里程推荐配置（中英双语 · 区分燃油车 / 纯电车 / 混动增程车）
 */

export const MILEAGE_MILESTONES = [
  { km: 10000, label: { zh: '1万公里', en: '10k km (6k mi)' }, tag: { zh: '首保 / 小保养', en: 'Initial / Minor' } },
  { km: 20000, label: { zh: '2万公里', en: '20k km (12k mi)' }, tag: { zh: '常规小保 + 双滤', en: 'Minor + Filters' } },
  { km: 30000, label: { zh: '3万公里', en: '30k km (18k mi)' }, tag: { zh: '中保养', en: 'Intermediate' } },
  { km: 40000, label: { zh: '4万公里', en: '40k km (25k mi)' }, tag: { zh: '关键大保养', en: 'Key Major Service' } },
  { km: 60000, label: { zh: '6万公里', en: '60k km (37k mi)' }, tag: { zh: '深度大保养', en: 'Full Major Service' } },
  { km: 80000, label: { zh: '8万公里', en: '80k km (50k mi)' }, tag: { zh: '全面养护', en: 'Comprehensive' } },
  { km: 100000, label: { zh: '10万公里', en: '100k km (62k mi)' }, tag: { zh: '长里程大保', en: 'High-Mileage Major' } }
];

export const MAINTENANCE_PRESETS = [
  { id: 'minor', label: { zh: '小保养套餐', en: 'Minor Service' }, desc: { zh: '基础高频必换项', en: 'Essential periodic items' } },
  { id: 'medium', label: { zh: '中保养套餐', en: 'Intermediate' }, desc: { zh: '小保 + 滤芯/基础油液', en: 'Minor + filters & brake fluid' } },
  { id: 'major', label: { zh: '大保养套餐', en: 'Major Service' }, desc: { zh: '全车核心油液与点火/传动养护', en: 'Full fluids, plugs & drivetrain' } },
  { id: 'mileage', label: { zh: '按里程智能匹配', en: 'By Odometer' }, desc: { zh: '根据当前公里数自动勾选', en: 'Auto-match by mileage' } }
];

export const MAINTENANCE_ITEMS = [
  {
    id: 'engine_oil',
    name: { zh: '全合成机油', en: 'Full Synthetic Engine Oil' },
    powertrains: ['ice', 'phev'],
    category: { zh: '核心润滑', en: 'Lubrication' },
    intervalText: { zh: '每 1万公里 / 12个月', en: 'Every 10k km / 12 mo' },
    intervalKm: 10000,
    presetLevels: ['minor', 'medium', 'major'],
    unitType: 'oil',
    baseUnit4s: 115,
    baseUnitShop: 72,
    laborHours: 0.45,
    note: {
      zh: '按发动机实际加注升数核算，涡轮增压建议选用SP/GF-6全合成机油。',
      en: 'Calculated by engine oil capacity (L). SP/GF-6 full synthetic is recommended for turbocharged engines.'
    }
  },
  {
    id: 'oil_filter',
    name: { zh: '机油滤清器（机滤）', en: 'Engine Oil Filter' },
    powertrains: ['ice', 'phev'],
    category: { zh: '核心润滑', en: 'Lubrication' },
    intervalText: { zh: '随每次换机油更换', en: 'Every oil change' },
    intervalKm: 10000,
    presetLevels: ['minor', 'medium', 'major'],
    unitType: 'fixed',
    basePart4s: 65,
    basePartShop: 38,
    laborHours: 0.15,
    note: {
      zh: '每次更换机油必须同步更换，防止旧滤芯杂质污染新机油。',
      en: 'Must be replaced with every oil change to keep fresh oil free of debris.'
    }
  },
  {
    id: 'ev_tri_check',
    name: { zh: '三电系统与高压线束专检', en: 'EV Battery, Motor & HV System Inspection' },
    powertrains: ['bev', 'phev'],
    category: { zh: '三电养护', en: 'EV System' },
    intervalText: { zh: '每 1万~2万公里 / 12个月', en: 'Every 10k–20k km / 12 mo' },
    intervalKm: 10000,
    presetLevels: ['minor', 'medium', 'major'],
    unitType: 'fixed',
    basePart4s: 0,
    basePartShop: 0,
    laborHours: 0.6,
    note: {
      zh: '含动力电池SOH健康度诊断、电控故障码扫描、底盘高压线束与电池护板外观检查。建议在官方售后留存记录。',
      en: 'Includes HV battery SOH diagnostics, inverter scan, and underbody HV harness/shield inspection. Keep official records for battery warranty.'
    }
  },
  {
    id: 'cabin_filter',
    name: { zh: '空调滤清器（含PM2.5/活性炭）', en: 'Cabin Air Filter (Activated Carbon / PM2.5)' },
    powertrains: ['ice', 'bev', 'phev'],
    category: { zh: '滤芯养护', en: 'Filters' },
    intervalText: { zh: '每 1万~2万公里 / 12个月', en: 'Every 10k–20k km / 12 mo' },
    intervalKm: 20000,
    presetLevels: ['minor', 'medium', 'major'],
    onlyMinorForBev: true,
    unitType: 'fixed',
    basePart4s: 120,
    basePartShop: 55,
    laborHours: 0.2,
    note: {
      zh: '车内空气质量核心过滤件，4S店溢价较高，自己动手或修理厂更换可省一半以上。',
      en: 'High dealer markup item—replacing at an independent shop or DIY easily saves 50%+.'
    }
  },
  {
    id: 'air_filter',
    name: { zh: '发动机空气滤清器（空滤）', en: 'Engine Air Filter' },
    powertrains: ['ice', 'phev'],
    category: { zh: '滤芯养护', en: 'Filters' },
    intervalText: { zh: '每 2万公里', en: 'Every 20k km' },
    intervalKm: 20000,
    presetLevels: ['medium', 'major'],
    unitType: 'fixed',
    basePart4s: 105,
    basePartShop: 52,
    laborHours: 0.15,
    note: {
      zh: '过滤进入发动机的灰尘杂质，沙尘或工地路段建议缩短至1万公里。',
      en: 'Protects engine intake from dust; shorten interval to 10k km in dusty driving environments.'
    }
  },
  {
    id: 'brake_fluid',
    name: { zh: '制动液（刹车油 DOT4）', en: 'Brake Fluid Flush (DOT4)' },
    powertrains: ['ice', 'bev', 'phev'],
    category: { zh: '制动安全', en: 'Braking' },
    intervalText: { zh: '每 3万~4万公里 / 2~3年', en: 'Every 30k–40k km / 2–3 yr' },
    intervalKm: 40000,
    presetLevels: ['medium', 'major'],
    unitType: 'fixed',
    basePart4s: 130,
    basePartShop: 75,
    laborHours: 0.65,
    note: {
      zh: '刹车油易吸水导致沸点降低，含水量超过3%需及时更换，油车与电车均需定期换。',
      en: 'Brake fluid absorbs moisture over time, lowering boiling point—essential for both gas cars and EVs.'
    }
  },
  {
    id: 'spark_plugs',
    name: { zh: '火花塞（铱金 / 双铂金）', en: 'Spark Plugs (Iridium / Double Platinum)' },
    powertrains: ['ice', 'phev'],
    category: { zh: '点火系统', en: 'Ignition' },
    intervalText: { zh: '每 4万~6万公里', en: 'Every 40k–60k km' },
    intervalKm: 40000,
    presetLevels: ['major'],
    unitType: 'cylinder',
    baseUnit4s: 110,
    baseUnitShop: 65,
    laborHours: 0.6,
    note: {
      zh: '按发动机缸数成套更换（4缸车需4支，6缸需6支）；直喷涡轮机型建议3~4万公里检查。',
      en: 'Priced by engine cylinder count (4-cyl or 6-cyl set). Direct-injection turbos wear plugs faster.'
    }
  },
  {
    id: 'gearbox_oil',
    name: { zh: '变速箱油（AT / DCT / CVT）', en: 'Transmission Fluid (AT / DCT / CVT)' },
    powertrains: ['ice'],
    category: { zh: '传动系统', en: 'Drivetrain' },
    intervalText: { zh: '每 6万公里（CVT建议4~6万）', en: 'Every 60k km (CVT 40k–60k)' },
    intervalKm: 60000,
    presetLevels: ['major'],
    unitType: 'fixed',
    basePart4s: 780,
    basePartShop: 460,
    laborHours: 1.2,
    note: {
      zh: '重力更换基准估算（循环机换油用量翻倍）；建议严格匹配原厂认证规格油液。',
      en: 'Drain-and-fill baseline (full flush uses ~2x fluid). Always match exact OEM transmission fluid spec.'
    }
  },
  {
    id: 'ev_reducer_oil',
    name: { zh: '电驱减速器齿轮油', en: 'EV Reduction Gearbox Oil' },
    powertrains: ['bev', 'phev'],
    category: { zh: '传动系统', en: 'Drivetrain' },
    intervalText: { zh: '每 4万~6万公里', en: 'Every 40k–60k km' },
    intervalKm: 40000,
    presetLevels: ['major'],
    unitType: 'fixed',
    basePart4s: 260,
    basePartShop: 150,
    laborHours: 0.55,
    note: {
      zh: '纯电及混动电驱总成单速减速箱润滑油，费用远低于油车自动变速箱油。',
      en: 'Single-speed EV drive unit gear oil—far simpler and cheaper than multi-speed ICE transmission fluid.'
    }
  },
  {
    id: 'coolant',
    name: { zh: '发动机防冻液 / 电池冷却液', en: 'Engine / HV Battery Coolant' },
    powertrains: ['ice', 'bev', 'phev'],
    category: { zh: '热管理系统', en: 'Thermal' },
    intervalText: { zh: '每 4万~6万公里 / 3~4年', en: 'Every 40k–60k km / 3–4 yr' },
    intervalKm: 60000,
    presetLevels: ['major'],
    unitType: 'fixed',
    basePart4s: 240,
    basePartShop: 135,
    laborHours: 0.6,
    note: {
      zh: '新能源车型采用专用低电导率电池冷却液，切勿混加普通油车防冻液。',
      en: 'EVs require low-conductivity thermal coolant—never mix standard ICE antifreeze into HV battery loops.'
    }
  },
  {
    id: 'fuel_filter',
    name: { zh: '燃油滤清器（汽滤）', en: 'Fuel Filter' },
    powertrains: ['ice', 'phev'],
    category: { zh: '供油系统', en: 'Fuel System' },
    intervalText: { zh: '每 4万~6万公里', en: 'Every 40k–60k km' },
    intervalKm: 60000,
    presetLevels: ['major'],
    unitType: 'fixed',
    basePart4s: 190,
    basePartShop: 95,
    laborHours: 0.45,
    note: {
      zh: '外置式更换简便；内置于油箱内的长效汽滤通常6~8万公里更换。',
      en: 'External inline filters are quick to swap; in-tank long-life filters typically last 60k–80k km.'
    }
  },
  {
    id: 'throttle_clean',
    name: { zh: '节气门清洗与积碳检查', en: 'Throttle Body & Carbon Cleaning' },
    powertrains: ['ice', 'phev'],
    category: { zh: '进阶养护', en: 'Tune-Up' },
    intervalText: { zh: '每 3万~4万公里（按需）', en: 'Every 30k–40k km (As needed)' },
    intervalKm: 40000,
    presetLevels: ['major'],
    unitType: 'fixed',
    basePart4s: 70,
    basePartShop: 40,
    laborHours: 0.45,
    note: {
      zh: '出现怠速抖动、油耗明显上升时清洗即可，不必每次保养过度清洗。',
      en: 'Only needed when experiencing rough idling or sluggish throttle response—avoid unnecessary upsells.'
    }
  },
  {
    id: 'tire_rotation',
    name: { zh: '四轮换位 + 动平衡检查', en: '4-Wheel Tire Rotation & Balance' },
    powertrains: ['ice', 'bev', 'phev'],
    category: { zh: '底盘轮胎', en: 'Tires' },
    intervalText: { zh: '每 1万~2万公里', en: 'Every 10k–20k km' },
    intervalKm: 20000,
    presetLevels: ['medium'],
    unitType: 'fixed',
    basePart4s: 0,
    basePartShop: 0,
    laborHours: 0.4,
    note: {
      zh: '新能源车自重大、扭矩高，定期前后对调轮胎可显著延长轮胎使用寿命。',
      en: 'Especially helpful on heavy, high-torque EVs to equalize tread wear and maximize tire lifespan.'
    }
  }
];
