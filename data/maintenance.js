/**
 * 定期保养项目与里程推荐配置（区分燃油车 / 纯电车 / 混动增程车）
 * 定价模型：
 * - unitType:
 *   - 'oil': 按机油升数 × 单升基准价计算
 *   - 'cylinder': 按发动机缸数 × 单支基准价计算（如火花塞）
 *   - 'fixed': 按单次套价 × 车型配件系数计算
 * - basePart4s / basePartShop: 15万级主流基准车的配件费（元）
 * - laborHours: 标准工时数（乘以车型对应门店工时单价与城市系数）
 */

export const MILEAGE_MILESTONES = [
  { km: 10000, label: '1万公里', tag: '首保 / 小保养' },
  { km: 20000, label: '2万公里', tag: '常规小保 + 双滤' },
  { km: 30000, label: '3万公里', tag: '中保养' },
  { km: 40000, label: '4万公里', tag: '关键大保养' },
  { km: 60000, label: '6万公里', tag: '深度大保养' },
  { km: 80000, label: '8万公里', tag: '全面养护' },
  { km: 100000, label: '10万公里', tag: '长里程大保' }
];

export const MAINTENANCE_PRESETS = [
  { id: 'minor', label: '小保养套餐', desc: '基础高频必换项' },
  { id: 'medium', label: '中保养套餐', desc: '小保 + 滤芯/基础油液' },
  { id: 'major', label: '大保养套餐', desc: '全车核心油液与点火/传动养护' },
  { id: 'mileage', label: '按里程智能匹配', desc: '根据当前公里数自动勾选' }
];

export const MAINTENANCE_ITEMS = [
  {
    id: 'engine_oil',
    name: '全合成机油',
    powertrains: ['ice', 'phev'],
    category: '核心润滑',
    intervalText: '每 1万公里 / 12个月',
    intervalKm: 10000,
    presetLevels: ['minor', 'medium', 'major'],
    unitType: 'oil',
    // 每升基准价格（元/L），乘以(0.65 + 0.35 * partsFactor)避免豪华车机油虚高离谱
    baseUnit4s: 115,
    baseUnitShop: 72,
    laborHours: 0.45,
    note: '按发动机实际加注升数核算，涡轮增压建议选用SP/GF-6全合成机油。'
  },
  {
    id: 'oil_filter',
    name: '机油滤清器（机滤）',
    powertrains: ['ice', 'phev'],
    category: '核心润滑',
    intervalText: '随每次换机油更换',
    intervalKm: 10000,
    presetLevels: ['minor', 'medium', 'major'],
    unitType: 'fixed',
    basePart4s: 65,
    basePartShop: 38,
    laborHours: 0.15,
    note: '每次更换机油必须同步更换，防止旧滤芯杂质污染新机油。'
  },
  {
    id: 'ev_tri_check',
    name: '三电系统与高压线束专检',
    powertrains: ['bev', 'phev'],
    category: '三电养护',
    intervalText: '每 1万~2万公里 / 12个月',
    intervalKm: 10000,
    presetLevels: ['minor', 'medium', 'major'],
    unitType: 'fixed',
    basePart4s: 0,
    basePartShop: 0,
    laborHours: 0.6,
    note: '含动力电池SOH健康度诊断、电控故障码扫描、底盘高压线束与电池护板外观检查。建议在官方售后留存记录以保障三电质保。'
  },
  {
    id: 'cabin_filter',
    name: '空调滤清器（含PM2.5/活性炭）',
    powertrains: ['ice', 'bev', 'phev'],
    category: '滤芯养护',
    intervalText: '每 1万~2万公里 / 12个月',
    intervalKm: 20000,
    presetLevels: ['minor', 'medium', 'major'],
    onlyMinorForBev: true,
    unitType: 'fixed',
    basePart4s: 120,
    basePartShop: 55,
    laborHours: 0.2,
    note: '车内空气质量核心过滤件，4S店溢价较高，自己动手或修理厂更换可省一半以上。'
  },
  {
    id: 'air_filter',
    name: '发动机空气滤清器（空滤）',
    powertrains: ['ice', 'phev'],
    category: '滤芯养护',
    intervalText: '每 2万公里',
    intervalKm: 20000,
    presetLevels: ['medium', 'major'],
    unitType: 'fixed',
    basePart4s: 105,
    basePartShop: 52,
    laborHours: 0.15,
    note: '过滤进入发动机的灰尘杂质，北方沙尘或工地路段建议缩短至1万公里。'
  },
  {
    id: 'brake_fluid',
    name: '制动液（刹车油 DOT4）',
    powertrains: ['ice', 'bev', 'phev'],
    category: '制动安全',
    intervalText: '每 3万~4万公里 / 2~3年',
    intervalKm: 40000,
    presetLevels: ['medium', 'major'],
    unitType: 'fixed',
    basePart4s: 130,
    basePartShop: 75,
    laborHours: 0.65,
    note: '刹车油易吸水导致沸点降低，含水量超过3%需及时更换，油车与电车均需定期换。'
  },
  {
    id: 'spark_plugs',
    name: '火花塞（铱金 / 双铂金）',
    powertrains: ['ice', 'phev'],
    category: '点火系统',
    intervalText: '每 4万~6万公里',
    intervalKm: 40000,
    presetLevels: ['major'],
    unitType: 'cylinder',
    baseUnit4s: 110,
    baseUnitShop: 65,
    laborHours: 0.6,
    note: '按发动机缸数成套更换（4缸车需4支）；直喷涡轮增压车型建议3~4万公里检查。'
  },
  {
    id: 'gearbox_oil',
    name: '变速箱油（AT / DCT / CVT）',
    powertrains: ['ice'],
    category: '传动系统',
    intervalText: '每 6万公里（CVT建议4~6万）',
    intervalKm: 60000,
    presetLevels: ['major'],
    unitType: 'fixed',
    basePart4s: 780,
    basePartShop: 460,
    laborHours: 1.2,
    note: '重力更换基准估算（循环机换油用量翻倍）；建议严格匹配原厂认证规格油液。'
  },
  {
    id: 'ev_reducer_oil',
    name: '电驱减速器齿轮油',
    powertrains: ['bev', 'phev'],
    category: '传动系统',
    intervalText: '每 4万~6万公里',
    intervalKm: 40000,
    presetLevels: ['major'],
    unitType: 'fixed',
    basePart4s: 260,
    basePartShop: 150,
    laborHours: 0.55,
    note: '纯电及混动电驱总成单速减速箱润滑油，费用远低于油车自动变速箱油。'
  },
  {
    id: 'coolant',
    name: '发动机防冻液 / 电池冷却液',
    powertrains: ['ice', 'bev', 'phev'],
    category: '热管理系统',
    intervalText: '每 4万~6万公里 / 3~4年',
    intervalKm: 60000,
    presetLevels: ['major'],
    unitType: 'fixed',
    basePart4s: 240,
    basePartShop: 135,
    laborHours: 0.6,
    note: '新能源车型采用专用低电导率电池冷却液，切勿混加普通油车防冻液。'
  },
  {
    id: 'fuel_filter',
    name: '燃油滤清器（汽滤）',
    powertrains: ['ice', 'phev'],
    category: '供油系统',
    intervalText: '每 4万~6万公里',
    intervalKm: 60000,
    presetLevels: ['major'],
    unitType: 'fixed',
    basePart4s: 190,
    basePartShop: 95,
    laborHours: 0.45,
    note: '外置式更换简便；内置于油箱内的长效汽滤通常6~8万公里更换。'
  },
  {
    id: 'throttle_clean',
    name: '节气门清洗与积碳检查',
    powertrains: ['ice', 'phev'],
    category: '进阶养护',
    intervalText: '每 3万~4万公里（按需）',
    intervalKm: 40000,
    presetLevels: ['major'],
    unitType: 'fixed',
    basePart4s: 70,
    basePartShop: 40,
    laborHours: 0.45,
    note: '出现怠速抖动、油耗明显上升时清洗即可，不必每次保养过度清洗。'
  },
  {
    id: 'tire_rotation',
    name: '四轮换位 + 动平衡检查',
    powertrains: ['ice', 'bev', 'phev'],
    category: '底盘轮胎',
    intervalText: '每 1万~2万公里',
    intervalKm: 20000,
    presetLevels: ['medium'],
    unitType: 'fixed',
    basePart4s: 0,
    basePartShop: 0,
    laborHours: 0.4,
    note: '新能源车自重大、扭矩高，定期前后对调轮胎可显著延长轮胎使用寿命。'
  }
];
