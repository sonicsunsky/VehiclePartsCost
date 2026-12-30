/**
 * 故障维修、易损件更换与事故零部件价格库（中英双语）
 */

export const PART_CATEGORIES = [
  { id: 'all', label: { zh: '全部部件', en: 'All Parts' } },
  { id: 'tires', label: { zh: '轮胎与轮毂', en: 'Tires & Rims' } },
  { id: 'brakes_chassis', label: { zh: '制动 / 电瓶 / 底盘', en: 'Brakes / 12V / Chassis' } },
  { id: 'exterior_lights', label: { zh: '事故外观与大灯', en: 'Body & Headlights' } },
  { id: 'glass_adas', label: { zh: '玻璃与智驾雷达', en: 'Glass & ADAS' } },
  { id: 'powertrain', label: { zh: '动力与三电参考', en: 'Powertrain & EV' } }
];

export const TIRE_SIZE_PRICES = {
  16: { eco: 320, mid: 480, oem: 620 },
  17: { eco: 380, mid: 620, oem: 820 },
  18: { eco: 460, mid: 780, oem: 1080 },
  19: { eco: 580, mid: 980, oem: 1380 },
  20: { eco: 720, mid: 1280, oem: 1780 },
  21: { eco: 920, mid: 1620, oem: 2250 }
};

export const TIRE_GRADES = [
  { id: 'eco', label: { zh: '高性价比经济胎', en: 'Value / Budget Tire' }, desc: { zh: '朝阳/玲珑/双星等', en: 'Chaoyang / Kumho / Hankook' } },
  { id: 'mid', label: { zh: '一线品牌静音胎', en: 'Premium Touring Tire' }, desc: { zh: '米其林/马牌/普利司通/固特异', en: 'Michelin / Continental / Bridgestone' } },
  { id: 'oem', label: { zh: '原厂配套 / 防爆 / 新能源静音棉胎', en: 'OEM / Run-Flat / EV Acoustic' }, desc: { zh: '4S原厂同款规格', en: 'Factory OEM spec' } }
];

export const FAULT_PARTS = [
  // ===== 轮胎与轮毂 =====
  {
    id: 'tire_replace',
    category: 'tires',
    name: { zh: '更换轮胎（按当前车型寸数动态核算）', en: 'Tire Replacement (Dynamic by Wheel Size)' },
    shortName: { zh: '更换轮胎', en: 'Tire Replacement' },
    powertrains: ['ice', 'bev', 'phev'],
    pricingMode: 'tire',
    defaultQty: 2,
    maxQty: 4,
    unitLabel: { zh: '条', en: ' pc' },
    laborHoursPerUnit: 0.25,
    note: {
      zh: '包含拆装与动平衡；同轴轮胎磨损差异较大时建议至少成对（2条）更换以保证制动安全。',
      en: 'Includes mounting & balancing. Replace in axle pairs (2 tires) when tread depth differs significantly.'
    }
  },
  {
    id: 'tire_patch_mushroom',
    category: 'tires',
    name: { zh: '扎钉补胎（蘑菇钉专业内补）', en: 'Tire Puncture Repair (Mushroom Plug-Patch)' },
    shortName: { zh: '蘑菇钉补胎', en: 'Tire Patch' },
    powertrains: ['ice', 'bev', 'phev'],
    pricingMode: 'fixed_flat',
    basePart4s: 120,
    basePartShop: 65,
    laborHoursPerUnit: 0.2,
    defaultQty: 1,
    maxQty: 4,
    unitLabel: { zh: '处', en: 'x' },
    note: {
      zh: '胎面扎钉孔径≤6mm可用蘑菇钉；若胎侧鼓包或划破则不可修补，必须换新胎。',
      en: 'Safe for tread punctures ≤6mm; sidewall bulges or tears cannot be patched and require replacement.'
    }
  },
  {
    id: 'wheel_repair',
    category: 'tires',
    name: { zh: '轮毂拉丝 / 刮花翻新修复', en: 'Alloy Wheel Curb-Rash Refinishing' },
    shortName: { zh: '轮毂翻新修复', en: 'Wheel Refinishing' },
    powertrains: ['ice', 'bev', 'phev'],
    pricingMode: 'scaled',
    basePart4s: 380,
    basePartShop: 200,
    laborHoursPerUnit: 0.35,
    defaultQty: 1,
    maxQty: 4,
    unitLabel: { zh: '只', en: ' rim' },
    note: {
      zh: '蹭马路牙子导致的轮毂表面划伤翻新；CNC拉丝工艺略高于纯色烤漆。',
      en: 'Repairs curb rash on painted or diamond-cut CNC alloy wheels without replacing the rim.'
    }
  },
  {
    id: 'wheel_rim_replace',
    category: 'tires',
    name: { zh: '更换全新铝合金轮毂', en: 'New Alloy Wheel Rim Replacement' },
    shortName: { zh: '更换铝合金轮毂', en: 'Alloy Rim Replace' },
    powertrains: ['ice', 'bev', 'phev'],
    pricingMode: 'scaled',
    basePart4s: 1650,
    basePartShop: 880,
    laborHoursPerUnit: 0.4,
    defaultQty: 1,
    maxQty: 4,
    unitLabel: { zh: '只', en: ' rim' },
    note: {
      zh: '轮毂发生开裂、失圆变形无法修复时更换；4S店仅售原厂件，修理厂可选品牌轮毂或原厂拆车件。',
      en: 'Required for cracked or bent rims; dealers supply OEM only while shops offer OES or refurbished OEM rims.'
    }
  },
  {
    id: 'wheel_alignment',
    category: 'tires',
    name: { zh: '四轮定位（吃胎 / 跑偏校正）', en: '4-Wheel Alignment' },
    shortName: { zh: '四轮定位', en: '4-Wheel Alignment' },
    powertrains: ['ice', 'bev', 'phev'],
    pricingMode: 'fixed_flat',
    basePart4s: 0,
    basePartShop: 0,
    laborHoursPerUnit: 0.9,
    defaultQty: 1,
    maxQty: 1,
    unitLabel: { zh: '次', en: 'x' },
    note: {
      zh: '过坑剧烈撞击、更换底盘拉杆/减震或换胎后方向盘不正时需做四轮定位。',
      en: 'Recommended after pothole impacts, suspension work, or uneven tire wear / steering pull.'
    }
  },

  // ===== 制动 / 电瓶 / 底盘 =====
  {
    id: 'brake_pads_front',
    category: 'brakes_chassis',
    name: { zh: '前轮刹车片（一对/两轮）', en: 'Front Brake Pads (Axle Set)' },
    shortName: { zh: '前刹车片', en: 'Front Brake Pads' },
    powertrains: ['ice', 'bev', 'phev'],
    pricingMode: 'scaled',
    basePart4s: 520,
    basePartShop: 280,
    laborHoursPerUnit: 0.6,
    defaultQty: 1,
    maxQty: 2,
    unitLabel: { zh: '套', en: ' set' },
    note: {
      zh: '油车一般4~6万公里更换；新能源因有动能回收，刹车片寿命通常可达8~12万公里。',
      en: 'Typically replaced every 40k–60k km on ICE cars; EV regen braking often stretches pad life to 80k–120k km.'
    }
  },
  {
    id: 'brake_disc_pair',
    category: 'brakes_chassis',
    name: { zh: '刹车盘（一对/两轮）', en: 'Brake Rotors / Discs (Pair)' },
    shortName: { zh: '刹车盘(对)', en: 'Brake Rotors' },
    powertrains: ['ice', 'bev', 'phev'],
    pricingMode: 'scaled',
    basePart4s: 980,
    basePartShop: 520,
    laborHoursPerUnit: 0.85,
    defaultQty: 1,
    maxQty: 2,
    unitLabel: { zh: '对', en: ' pair' },
    note: {
      zh: '通常每换2次刹车片（约8~10万公里）或刹车盘起槽抖动严重时成对更换。',
      en: 'Typically replaced every second brake pad change or when warped/grooved.'
    }
  },
  {
    id: 'battery_12v',
    category: 'brakes_chassis',
    name: { zh: '12V 低压蓄电池（小电瓶）', en: '12V Auxiliary / Starter Battery' },
    shortName: { zh: '12V小电瓶', en: '12V Battery' },
    powertrains: ['ice', 'bev', 'phev'],
    pricingMode: 'scaled',
    basePart4s: 780,
    basePartShop: 480,
    laborHoursPerUnit: 0.3,
    defaultQty: 1,
    maxQty: 1,
    unitLabel: { zh: '块', en: ' pc' },
    note: {
      zh: '含启停AGM电瓶及新能源低压电瓶（使用寿命约3~5年）；瓦尔塔/博世等独立渠道性价比极高。',
      en: 'Covers AGM start-stop and EV 12V batteries (3–5 yr lifespan); independent replacement saves significantly.'
    }
  },
  {
    id: 'shock_absorber',
    category: 'brakes_chassis',
    name: { zh: '减震器总成（普通液压/电磁参考）', en: 'Shock Absorber / Strut Assembly' },
    shortName: { zh: '减震器总成', en: 'Shock Absorber' },
    powertrains: ['ice', 'bev', 'phev'],
    pricingMode: 'scaled',
    basePart4s: 1150,
    basePartShop: 620,
    laborHoursPerUnit: 1.0,
    defaultQty: 2,
    maxQty: 4,
    unitLabel: { zh: '根', en: ' pc' },
    note: {
      zh: '漏油或异响建议同轴成对更换（带空气悬架车型单根费用通常为基准的3~5倍）。',
      en: 'Replace in axle pairs if leaking (air suspension struts typically cost 3–5x standard units).'
    }
  },
  {
    id: 'wiper_blades',
    category: 'brakes_chassis',
    name: { zh: '无骨雨刮片（一对）', en: 'Frameless Wiper Blades (Pair)' },
    shortName: { zh: '无骨雨刮片', en: 'Wiper Blades' },
    powertrains: ['ice', 'bev', 'phev'],
    pricingMode: 'scaled',
    basePart4s: 180,
    basePartShop: 75,
    laborHoursPerUnit: 0.1,
    defaultQty: 1,
    maxQty: 1,
    unitLabel: { zh: '对', en: ' pair' },
    note: {
      zh: '建议每年更换一次；网购品牌胶条自行替换成本极低。',
      en: 'Replace annually for clear visibility; easy DIY swap at minimal cost.'
    }
  },

  // ===== 事故外观与大灯 =====
  {
    id: 'front_bumper_replace',
    category: 'exterior_lights',
    name: { zh: '前保险杠总成更换（含新杠喷漆）', en: 'Front Bumper Assembly (Incl. Paint)' },
    shortName: { zh: '前保险杠更换', en: 'Front Bumper' },
    powertrains: ['ice', 'bev', 'phev'],
    pricingMode: 'scaled_with_paint',
    basePart4s: 2100,
    basePartShop: 1050,
    paintPanels: 1,
    laborHoursPerUnit: 1.3,
    defaultQty: 1,
    maxQty: 1,
    unitLabel: { zh: '套', en: ' unit' },
    note: {
      zh: '保险杠撕裂、卡扣大面积断裂无法塑料焊修复时需更换总成并整杠喷漆。',
      en: 'Full replacement + refinish when cracked or mounting tabs are broken beyond plastic-weld repair.'
    }
  },
  {
    id: 'rear_bumper_replace',
    category: 'exterior_lights',
    name: { zh: '后保险杠总成更换（含新杠喷漆）', en: 'Rear Bumper Assembly (Incl. Paint)' },
    shortName: { zh: '后保险杠更换', en: 'Rear Bumper' },
    powertrains: ['ice', 'bev', 'phev'],
    pricingMode: 'scaled_with_paint',
    basePart4s: 1950,
    basePartShop: 980,
    paintPanels: 1,
    laborHoursPerUnit: 1.2,
    defaultQty: 1,
    maxQty: 1,
    unitLabel: { zh: '套', en: ' unit' },
    note: {
      zh: '追尾事故最常见更换件；如伤及后防撞梁或雷达探头需额外计算。',
      en: 'Most common rear-end collision item; impact bar or parking sensors priced separately if damaged.'
    }
  },
  {
    id: 'headlight_led',
    category: 'exterior_lights',
    name: { zh: '前大灯总成（LED / 矩阵大灯）', en: 'Headlight Assembly (LED / Matrix)' },
    shortName: { zh: '前大灯总成', en: 'LED Headlight' },
    powertrains: ['ice', 'bev', 'phev'],
    pricingMode: 'scaled_luxury_heavy',
    basePart4s: 3600,
    basePartShop: 1850,
    laborHoursPerUnit: 1.1,
    defaultQty: 1,
    maxQty: 2,
    unitLabel: { zh: '只', en: ' unit' },
    note: {
      zh: '全车零整比最高的易损外观件之一！豪华品牌及智能投影大灯单只极贵；若仅灯罩破裂可选择修理厂单换灯罩。',
      en: 'One of the priciest collision parts—luxury matrix/laser units can run thousands. Lens-only swaps save big if LEDs still work.'
    }
  },
  {
    id: 'side_mirror',
    category: 'exterior_lights',
    name: { zh: '外后视镜总成（含电折/加热/环视镜头）', en: 'Side Mirror Assembly (Power/Heated/Cam)' },
    shortName: { zh: '外后视镜总成', en: 'Side Mirror' },
    powertrains: ['ice', 'bev', 'phev'],
    pricingMode: 'scaled',
    basePart4s: 1450,
    basePartShop: 720,
    laborHoursPerUnit: 0.65,
    defaultQty: 1,
    maxQty: 2,
    unitLabel: { zh: '只', en: ' unit' },
    note: {
      zh: '窄库刮擦高发件；若仅外壳或镜片受损，单独换壳/镜片只需总成价的20%~30%。',
      en: 'Frequent parking scrape item; replacing only the cap or glass costs just 20%–30% of the full assembly.'
    }
  },
  {
    id: 'door_shell_replace',
    category: 'exterior_lights',
    name: { zh: '单个车门总成壳体更换（含喷漆装复）', en: 'Door Shell Replacement (Incl. Paint)' },
    shortName: { zh: '车门壳体更换', en: 'Door Shell' },
    powertrains: ['ice', 'bev', 'phev'],
    pricingMode: 'scaled_with_paint',
    basePart4s: 3200,
    basePartShop: 1750,
    paintPanels: 1.2,
    laborHoursPerUnit: 2.2,
    defaultQty: 1,
    maxQty: 4,
    unitLabel: { zh: '扇', en: ' door' },
    note: {
      zh: '侧面严重撞击导致防撞梁变形时需换门壳（原门内饰板与玻璃等附件可沿用）。',
      en: 'Needed when side-impact beams bend; interior trim, window regulator, and glass are transferred over.'
    }
  },

  // ===== 玻璃与智驾雷达 =====
  {
    id: 'windshield_replace',
    category: 'glass_adas',
    name: { zh: '前挡风玻璃更换（含ADAS镜头标定）', en: 'Windshield Replacement (Incl. ADAS Calibration)' },
    shortName: { zh: '前挡风玻璃', en: 'Windshield' },
    powertrains: ['ice', 'bev', 'phev'],
    pricingMode: 'scaled',
    basePart4s: 2300,
    basePartShop: 1250,
    laborHoursPerUnit: 1.4,
    defaultQty: 1,
    maxQty: 1,
    unitLabel: { zh: '块', en: ' pc' },
    note: {
      zh: '高速飞石砸裂高发项；带HUD抬头显示或声学镀膜的前挡会上浮30%~60%，专业汽车玻璃店性价比很高。',
      en: 'HUD and acoustic laminated windshields run 30%–60% higher; specialist auto glass shops save substantially.'
    }
  },
  {
    id: 'parking_sensor',
    category: 'glass_adas',
    name: { zh: '泊车超声波雷达探头', en: 'Ultrasonic Parking Sensor' },
    shortName: { zh: '泊车雷达探头', en: 'Parking Sensor' },
    powertrains: ['ice', 'bev', 'phev'],
    pricingMode: 'scaled',
    basePart4s: 420,
    basePartShop: 180,
    laborHoursPerUnit: 0.4,
    defaultQty: 1,
    maxQty: 4,
    unitLabel: { zh: '颗', en: ' pc' },
    note: {
      zh: '保险杠刮蹭常导致单颗雷达损坏报警，需匹配对应车身漆色。',
      en: 'Common casualty in bumper taps; painted to match bumper color.'
    }
  },
  {
    id: 'mmwave_radar',
    category: 'glass_adas',
    name: { zh: '前向毫米波雷达（含标定）', en: 'Front Millimeter-Wave Radar (Incl. Calibration)' },
    shortName: { zh: '前向毫米波雷达', en: 'Front ADAS Radar' },
    powertrains: ['ice', 'bev', 'phev'],
    pricingMode: 'scaled',
    basePart4s: 3200,
    basePartShop: 1850,
    laborHoursPerUnit: 1.5,
    defaultQty: 1,
    maxQty: 1,
    unitLabel: { zh: '颗', en: ' unit' },
    note: {
      zh: '负责ACC自适应巡航与AEB自动刹车，碰撞移位后必须做专业标定。',
      en: 'Drives ACC & AEB emergency braking; requires precision static/dynamic calibration after impact.'
    }
  },
  {
    id: 'lidar_sensor',
    category: 'glass_adas',
    name: { zh: '车顶/前杠激光雷达总成（含标定）', en: 'LiDAR Sensor Unit (Incl. Calibration)' },
    shortName: { zh: '激光雷达总成', en: 'LiDAR Sensor' },
    powertrains: ['bev', 'phev'],
    pricingMode: 'fixed_lidar',
    basePart4s: 8800,
    basePartShop: 5600,
    laborHoursPerUnit: 2.0,
    defaultQty: 1,
    maxQty: 2,
    unitLabel: { zh: '颗', en: ' unit' },
    note: {
      zh: '高阶智驾车型核心件，原厂标定强依赖官方诊断权限，损坏通常建议走保险并在官方售后更换。',
      en: 'High-value autonomous driving hardware requiring OEM diagnostic coding; typically claimed via insurance.'
    }
  },

  // ===== 动力与三电参考 =====
  {
    id: 'water_pump',
    category: 'powertrain',
    name: { zh: '发动机电子水泵 / 节温器总成', en: 'Engine Water Pump & Thermostat' },
    shortName: { zh: '电子水泵/节温器', en: 'Water Pump' },
    powertrains: ['ice', 'phev'],
    pricingMode: 'scaled',
    basePart4s: 1550,
    basePartShop: 820,
    laborHoursPerUnit: 1.8,
    defaultQty: 1,
    maxQty: 1,
    unitLabel: { zh: '套', en: ' set' },
    note: {
      zh: '德系及高里程油车常见防冻液渗漏故障点，6~10万公里需重点留意。',
      en: 'Common coolant leak point on higher-mileage European/ICE engines around 60k–100k km.'
    }
  },
  {
    id: 'charge_port',
    category: 'powertrain',
    name: { zh: '快慢充电口总成（含电子锁）', en: 'EV Charge Port Assembly & Actuator' },
    shortName: { zh: '充电口总成', en: 'EV Charge Port' },
    powertrains: ['bev', 'phev'],
    pricingMode: 'scaled',
    basePart4s: 1350,
    basePartShop: 760,
    laborHoursPerUnit: 1.2,
    defaultQty: 1,
    maxQty: 1,
    unitLabel: { zh: '套', en: ' unit' },
    note: {
      zh: '拔枪卡滞强行拉拽或翼子板剐蹭易损件，非人为故障在质保期内可免费索赔。',
      en: 'Vulnerable to forced connector removal or fender scrapes; defects covered under warranty.'
    }
  },
  {
    id: 'battery_guard_plate',
    category: 'powertrain',
    name: { zh: '底盘动力电池下护板（锰钢/铝合金）', en: 'HV Battery Underbody Skid Plate' },
    shortName: { zh: '电池底盘护板', en: 'Battery Skid Plate' },
    powertrains: ['bev', 'phev'],
    pricingMode: 'scaled',
    basePart4s: 1600,
    basePartShop: 780,
    laborHoursPerUnit: 0.8,
    defaultQty: 1,
    maxQty: 1,
    unitLabel: { zh: '块', en: ' pc' },
    note: {
      zh: '新能源车托底时用于保护电池包壳体，轻微磕碰护板若未伤及电芯托盘，仅换护板即可。',
      en: 'Protects the HV battery enclosure from road debris; swap the shield alone if the battery tray is intact.'
    }
  },
  {
    id: 'battery_module_repair',
    category: 'powertrain',
    name: { zh: '动力电池托底磕碰 / 单模组维护参考', en: 'HV Battery Impact / Single Module Repair (Ref)' },
    shortName: { zh: '动力电池模组参考', en: 'HV Battery Module' },
    powertrains: ['bev', 'phev'],
    pricingMode: 'battery_ref',
    basePart4s: 14000,
    basePartShop: 7500,
    laborHoursPerUnit: 6.0,
    defaultQty: 1,
    maxQty: 1,
    unitLabel: { zh: '项', en: ' job' },
    note: {
      zh: '【参考项】自然衰减或电芯故障享8年/16万公里质保（免费）；仅托底外伤磕破电池需自费或走车损险，整包更换约占车价30%~45%。',
      en: '[Reference] Degradation/defects are covered under 8-yr/160k km EV warranty. Road-impact damage is typically claimed via comprehensive insurance.'
    }
  }
];
