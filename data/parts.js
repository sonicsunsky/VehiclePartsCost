/**
 * 故障维修、易损件更换与事故零部件价格库
 * 分类涵盖：轮胎与轮毂、制动与底盘、外观与灯光、玻璃与智驾传感、动力与三电
 */

export const PART_CATEGORIES = [
  { id: 'all', label: '全部部件' },
  { id: 'tires', label: '轮胎与轮毂' },
  { id: 'brakes_chassis', label: '制动 / 电瓶 / 底盘' },
  { id: 'exterior_lights', label: '事故外观与大灯' },
  { id: 'glass_adas', label: '玻璃与智驾雷达' },
  { id: 'powertrain', label: '动力与三电参考' }
];

// 按轮毂寸数估算单条轮胎基准价（主流舒适/原厂级，元/条）
export const TIRE_SIZE_PRICES = {
  16: { eco: 320, mid: 480, oem: 620 },
  17: { eco: 380, mid: 620, oem: 820 },
  18: { eco: 460, mid: 780, oem: 1080 },
  19: { eco: 580, mid: 980, oem: 1380 },
  20: { eco: 720, mid: 1280, oem: 1780 },
  21: { eco: 920, mid: 1620, oem: 2250 }
};

export const TIRE_GRADES = [
  { id: 'eco', label: '高性价比国产胎', desc: '朝阳/玲珑/双星等' },
  { id: 'mid', label: '一线品牌静音胎', desc: '米其林/马牌/普利司通/固特异' },
  { id: 'oem', label: '原厂配套 / 防爆 / 新能源静音棉胎', desc: '4S原厂同款规格' }
];

export const FAULT_PARTS = [
  // ===== 轮胎与轮毂 =====
  {
    id: 'tire_replace',
    category: 'tires',
    name: '更换轮胎（按当前车型寸数动态核算）',
    powertrains: ['ice', 'bev', 'phev'],
    pricingMode: 'tire',
    defaultQty: 2,
    maxQty: 4,
    unitLabel: '条',
    laborHoursPerUnit: 0.25,
    note: '包含拆装与动平衡；同轴轮胎磨损差异较大时建议至少成对（2条）更换以保证制动跑偏安全。'
  },
  {
    id: 'tire_patch_mushroom',
    category: 'tires',
    name: '扎钉补胎（蘑菇钉专业内补）',
    powertrains: ['ice', 'bev', 'phev'],
    pricingMode: 'fixed_flat',
    basePart4s: 120,
    basePartShop: 65,
    laborHoursPerUnit: 0.2,
    defaultQty: 1,
    maxQty: 4,
    unitLabel: '处',
    note: '胎面扎钉孔径≤6mm可用蘑菇钉；若胎侧鼓包或划破则不可修补，必须换新胎。'
  },
  {
    id: 'wheel_repair',
    category: 'tires',
    name: '轮毂拉丝 / 刮花翻新修复',
    powertrains: ['ice', 'bev', 'phev'],
    pricingMode: 'scaled',
    basePart4s: 380,
    basePartShop: 200,
    laborHoursPerUnit: 0.35,
    defaultQty: 1,
    maxQty: 4,
    unitLabel: '只',
    note: '蹭马路牙子导致的轮毂表面划伤翻新；CNC拉丝工艺略高于纯色烤漆。'
  },
  {
    id: 'wheel_rim_replace',
    category: 'tires',
    name: '更换全新铝合金轮毂',
    powertrains: ['ice', 'bev', 'phev'],
    pricingMode: 'scaled',
    basePart4s: 1650,
    basePartShop: 880,
    laborHoursPerUnit: 0.4,
    defaultQty: 1,
    maxQty: 4,
    unitLabel: '只',
    note: '轮毂发生开裂、失圆变形无法修复时更换；4S店仅售原厂件，修理厂可选品牌锻造/原厂拆车件。'
  },
  {
    id: 'wheel_alignment',
    category: 'tires',
    name: '四轮定位（吃胎 / 跑偏校正）',
    powertrains: ['ice', 'bev', 'phev'],
    pricingMode: 'fixed_flat',
    basePart4s: 0,
    basePartShop: 0,
    laborHoursPerUnit: 0.9,
    defaultQty: 1,
    maxQty: 1,
    unitLabel: '次',
    note: '过坑剧烈撞击、更换底盘拉杆/减震或换胎后方向盘不正时需做四轮定位。'
  },

  // ===== 制动 / 电瓶 / 底盘 =====
  {
    id: 'brake_pads_front',
    category: 'brakes_chassis',
    name: '前轮刹车片（一对/两轮）',
    powertrains: ['ice', 'bev', 'phev'],
    pricingMode: 'scaled',
    basePart4s: 520,
    basePartShop: 280,
    laborHoursPerUnit: 0.6,
    defaultQty: 1,
    maxQty: 2,
    unitLabel: '套',
    note: '油车一般4~6万公里更换；新能源因有动能回收，刹车片寿命通常可达8~12万公里。'
  },
  {
    id: 'brake_disc_pair',
    category: 'brakes_chassis',
    name: '刹车盘（一对/两轮）',
    powertrains: ['ice', 'bev', 'phev'],
    pricingMode: 'scaled',
    basePart4s: 980,
    basePartShop: 520,
    laborHoursPerUnit: 0.85,
    defaultQty: 1,
    maxQty: 2,
    unitLabel: '对',
    note: '通常每换2次刹车片（约8~10万公里）或刹车盘起槽抖动严重时成对更换。'
  },
  {
    id: 'battery_12v',
    category: 'brakes_chassis',
    name: '12V 低压蓄电池（小电瓶）',
    powertrains: ['ice', 'bev', 'phev'],
    pricingMode: 'scaled',
    basePart4s: 780,
    basePartShop: 480,
    laborHoursPerUnit: 0.3,
    defaultQty: 1,
    maxQty: 1,
    unitLabel: '块',
    note: '含带启停AGM电瓶及新能源低压电瓶（使用寿命约3~5年）；瓦尔塔/骆驼上门更换性价比极高。'
  },
  {
    id: 'shock_absorber',
    category: 'brakes_chassis',
    name: '减震器总成（普通液压/电磁参考）',
    powertrains: ['ice', 'bev', 'phev'],
    pricingMode: 'scaled',
    basePart4s: 1150,
    basePartShop: 620,
    laborHoursPerUnit: 1.0,
    defaultQty: 2,
    maxQty: 4,
    unitLabel: '根',
    note: '发生漏油或过减速带异响松散时建议同轴成对更换（带空气悬架车型单根费用为基准的3~5倍）。'
  },
  {
    id: 'wiper_blades',
    category: 'brakes_chassis',
    name: '无骨雨刮片（一对）',
    powertrains: ['ice', 'bev', 'phev'],
    pricingMode: 'scaled',
    basePart4s: 180,
    basePartShop: 75,
    laborHoursPerUnit: 0.1,
    defaultQty: 1,
    maxQty: 1,
    unitLabel: '对',
    note: '建议每年更换一次；网购品牌胶条自行替换成本可低至50元内。'
  },

  // ===== 事故外观与大灯 =====
  {
    id: 'front_bumper_replace',
    category: 'exterior_lights',
    name: '前保险杠总成更换（含新杠喷漆）',
    powertrains: ['ice', 'bev', 'phev'],
    pricingMode: 'scaled_with_paint',
    basePart4s: 2100,
    basePartShop: 1050,
    paintPanels: 1,
    laborHoursPerUnit: 1.3,
    defaultQty: 1,
    maxQty: 1,
    unitLabel: '套',
    note: '保险杠撕裂、卡扣大面积断裂无法塑料焊修复时需更换总成并整杠喷漆。'
  },
  {
    id: 'rear_bumper_replace',
    category: 'exterior_lights',
    name: '后保险杠总成更换（含新杠喷漆）',
    powertrains: ['ice', 'bev', 'phev'],
    pricingMode: 'scaled_with_paint',
    basePart4s: 1950,
    basePartShop: 980,
    paintPanels: 1,
    laborHoursPerUnit: 1.2,
    defaultQty: 1,
    maxQty: 1,
    unitLabel: '套',
    note: '追尾事故最常见更换件；如伤及后防撞梁或雷达探头需额外计算。'
  },
  {
    id: 'headlight_led',
    category: 'exterior_lights',
    name: '前大灯总成（LED / 矩阵大灯）',
    powertrains: ['ice', 'bev', 'phev'],
    pricingMode: 'scaled_luxury_heavy',
    basePart4s: 3600,
    basePartShop: 1850,
    laborHoursPerUnit: 1.1,
    defaultQty: 1,
    maxQty: 2,
    unitLabel: '只',
    note: '全车零整比最高的易损外观件之一！豪华品牌及智能投影大灯4S店单只可达1.5万~4万元；若仅灯罩破裂可选择修理厂单换灯罩。'
  },
  {
    id: 'side_mirror',
    category: 'exterior_lights',
    name: '外后视镜总成（含电折/加热/环视镜头）',
    powertrains: ['ice', 'bev', 'phev'],
    pricingMode: 'scaled',
    basePart4s: 1450,
    basePartShop: 720,
    laborHoursPerUnit: 0.65,
    defaultQty: 1,
    maxQty: 2,
    unitLabel: '只',
    note: '会车/窄库刮擦高发件；如果仅外壳或镜片受损，单独换壳/换镜片只需总成价的20%~30%。'
  },
  {
    id: 'door_shell_replace',
    category: 'exterior_lights',
    name: '单个车门总成壳体更换（含喷漆装复）',
    powertrains: ['ice', 'bev', 'phev'],
    pricingMode: 'scaled_with_paint',
    basePart4s: 3200,
    basePartShop: 1750,
    paintPanels: 1.2,
    laborHoursPerUnit: 2.2,
    defaultQty: 1,
    maxQty: 4,
    unitLabel: '扇',
    note: '侧面严重撞击导致防撞梁变形时需换门壳（原门内饰板、玻璃升降器等附件可沿用）。'
  },

  // ===== 玻璃与智驾雷达 =====
  {
    id: 'windshield_replace',
    category: 'glass_adas',
    name: '前挡风玻璃更换（含ADAS镜头标定）',
    powertrains: ['ice', 'bev', 'phev'],
    pricingMode: 'scaled',
    basePart4s: 2300,
    basePartShop: 1250,
    laborHoursPerUnit: 1.4,
    defaultQty: 1,
    maxQty: 1,
    unitLabel: '块',
    note: '高速飞石砸裂高发项；带HUD抬头显示或隔音镀膜的前挡价格会上浮30%~60%，福耀玻璃授权店性价比很高。'
  },
  {
    id: 'parking_sensor',
    category: 'glass_adas',
    name: '泊车超声波雷达探头',
    powertrains: ['ice', 'bev', 'phev'],
    pricingMode: 'scaled',
    basePart4s: 420,
    basePartShop: 180,
    laborHoursPerUnit: 0.4,
    defaultQty: 1,
    maxQty: 4,
    unitLabel: '颗',
    note: '保险杠刮蹭常导致单颗雷达损坏报警，需匹配对应车身漆色。'
  },
  {
    id: 'mmwave_radar',
    category: 'glass_adas',
    name: '前向毫米波雷达（含标定）',
    powertrains: ['ice', 'bev', 'phev'],
    pricingMode: 'scaled',
    basePart4s: 3200,
    basePartShop: 1850,
    laborHoursPerUnit: 1.5,
    defaultQty: 1,
    maxQty: 1,
    unitLabel: '颗',
    note: '位于车标后或前杠下方，负责ACC自适应巡航与AEB自动刹车，碰撞移位后必须做专业标定。'
  },
  {
    id: 'lidar_sensor',
    category: 'glass_adas',
    name: '车顶/前杠激光雷达总成（含标定）',
    powertrains: ['bev', 'phev'],
    pricingMode: 'fixed_lidar',
    basePart4s: 8800,
    basePartShop: 5600,
    laborHoursPerUnit: 2.0,
    defaultQty: 1,
    maxQty: 2,
    unitLabel: '颗',
    note: '高阶智驾新能源车型核心件，原厂标定强依赖官方诊断权限，发生损坏通常建议走保险并在官方售后更换。'
  },

  // ===== 动力与三电参考 =====
  {
    id: 'water_pump',
    category: 'powertrain',
    name: '发动机电子水泵 / 节温器总成',
    powertrains: ['ice', 'phev'],
    pricingMode: 'scaled',
    basePart4s: 1550,
    basePartShop: 820,
    laborHoursPerUnit: 1.8,
    defaultQty: 1,
    maxQty: 1,
    unitLabel: '套',
    note: '德系及高里程油车常见防冻液渗漏故障点，6~10万公里需重点留意。'
  },
  {
    id: 'charge_port',
    category: 'powertrain',
    name: '快慢充电口总成（含电子锁）',
    powertrains: ['bev', 'phev'],
    pricingMode: 'scaled',
    basePart4s: 1350,
    basePartShop: 760,
    laborHoursPerUnit: 1.2,
    defaultQty: 1,
    maxQty: 1,
    unitLabel: '套',
    note: '拔枪卡滞强行拉拽或后翼子板剐蹭易损件，非人为故障在质保期内可免费索赔。'
  },
  {
    id: 'battery_guard_plate',
    category: 'powertrain',
    name: '底盘动力电池下护板（锰钢/铝合金）',
    powertrains: ['bev', 'phev'],
    pricingMode: 'scaled',
    basePart4s: 1600,
    basePartShop: 780,
    laborHoursPerUnit: 0.8,
    defaultQty: 1,
    maxQty: 1,
    unitLabel: '块',
    note: '新能源车托底时用于保护电池包壳体，轻微磕碰护板若未伤及电芯托盘，仅换护板即可。'
  },
  {
    id: 'battery_module_repair',
    category: 'powertrain',
    name: '动力电池托底磕碰 / 单模组维护参考',
    powertrains: ['bev', 'phev'],
    pricingMode: 'battery_ref',
    basePart4s: 14000,
    basePartShop: 7500,
    laborHoursPerUnit: 6.0,
    defaultQty: 1,
    maxQty: 1,
    unitLabel: '项',
    note: '【参考项】电池自然衰减或电芯故障享受8年/16万公里三电质保（免费）；仅因托底外伤磕破电池包底部需自费或走车损险，整包更换通常占车价30%~45%。'
  }
];
