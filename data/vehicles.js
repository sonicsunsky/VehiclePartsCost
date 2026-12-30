/**
 * 全球与国内主流汽车品牌与车型数据库（覆盖 35+ 品牌、95+ 主流燃油 / 纯电 / 混动与增程车型）
 * 支持中英双语名称、车系地区筛选（中国 / 日系 / 德系 / 美系 / 韩系 / 欧系）与真实售后工时/配件系数
 */

export const CITY_TIERS = [
  {
    id: 'tier1',
    label: { zh: '一线城市', en: 'Tier-1 Metro' },
    sub: { zh: '北上广深', en: 'NYC / SF / London / Tier-1' },
    laborFactor: 1.15,
    paintFactor: 1.15
  },
  {
    id: 'tier2',
    label: { zh: '新一线 / 二线', en: 'Mid-Size City' },
    sub: { zh: '杭蓉宁汉等', en: 'Standard Metro' },
    laborFactor: 1.0,
    paintFactor: 1.0
  },
  {
    id: 'tier3',
    label: { zh: '三四线城市', en: 'Suburban / Small' },
    sub: { zh: '地级/县级市', en: 'Lower-Cost Area' },
    laborFactor: 0.85,
    paintFactor: 0.85
  }
];

export const ORIGIN_REGIONS = [
  { id: 'all', label: { zh: '全部车系', en: 'All Regions' } },
  { id: 'cn', label: { zh: '中国品牌', en: 'Chinese' } },
  { id: 'jp', label: { zh: '日系', en: 'Japanese' } },
  { id: 'de', label: { zh: '德系', en: 'German' } },
  { id: 'us', label: { zh: '美系', en: 'American' } },
  { id: 'kr', label: { zh: '韩系', en: 'Korean' } },
  { id: 'eu', label: { zh: '英/瑞/法/意欧系', en: 'European' } }
];

export const POWERTRAIN_META = {
  ice: {
    id: 'ice',
    label: { zh: '燃油车', en: 'Gas (ICE)' },
    shortLabel: { zh: '燃油', en: 'ICE' },
    badgeClass: 'badge-ice'
  },
  bev: {
    id: 'bev',
    label: { zh: '纯电动', en: 'Electric (BEV)' },
    shortLabel: { zh: '纯电', en: 'EV' },
    badgeClass: 'badge-bev'
  },
  phev: {
    id: 'phev',
    label: { zh: '混动 / 增程', en: 'Hybrid / PHEV' },
    shortLabel: { zh: '混动', en: 'Hybrid' },
    badgeClass: 'badge-phev'
  }
};

export const BRAND_TIERS = {
  economy: { label: { zh: '经济主流', en: 'Economy / Value' } },
  mainstream: { label: { zh: '主流品牌', en: 'Mainstream' } },
  ev_smart: { label: { zh: '智能新能源', en: 'Smart EV' } },
  luxury: { label: { zh: '豪华品牌', en: 'Luxury' } },
  super_luxury: { label: { zh: '超豪华 / 性能', en: 'Exotic / Performance' } }
};

// 默认双语质保/养车提示模板（按动力与品牌档次自动补全，具体车型可覆盖）
function defaultWarrantyNote(powertrain, tier, hasLidar) {
  if (powertrain === 'bev') {
    if (tier === 'luxury' || tier === 'super_luxury') {
      return {
        zh: '豪华纯电常规保养项目极少，但原厂覆盖件、矩阵大灯与大尺寸静音胎单价较高，建议按豪华车标准预留车损险。',
        en: 'Luxury EVs require minimal scheduled fluid maintenance, but OEM aluminum body panels, matrix headlights, and large acoustic tires carry high replacement costs.'
      };
    }
    return {
      zh: hasLidar
        ? '纯电日常保养成本低（免换机油火花塞）；外观与轮胎可在正规修理厂完成，三电质保定保及激光雷达/ADAS标定建议回官方售后。'
        : '纯电日常保养成本低（免换机油机滤）；轮胎、电瓶与漆面可在正规修理厂完成，三电系统定期检查建议留存官方记录。',
      en: hasLidar
        ? 'Low routine maintenance (no engine oil or spark plugs). Tires and paint can use independent shops, while HV battery warranty checks and LiDAR/ADAS calibrations are best done at official service.'
        : 'Low routine service costs with no oil changes. Independent shops save substantially on tires, 12V batteries, and bodywork; keep official inspection records for HV battery warranty.'
    };
  }
  if (powertrain === 'phev') {
    return {
      zh: hasLidar
        ? '混动/增程车型需同时按发动机周期更换机油机滤并检查三电系统；高阶智驾前杠与雷达碰撞维修后需专业标定。'
        : '混动/增程车型需兼顾发动机定期换油与三电检查，常规易损件和喷漆选择修理厂性价比高，核心三电建议走官方售后。',
      en: hasLidar
        ? 'Combines scheduled engine oil service with HV EV diagnostics. Front bumper, windshield, and LiDAR/ADAS repairs require post-repair calibration.'
        : 'Requires both periodic engine oil changes and hybrid/EV system checks. Independent shops offer strong savings on wear items and bodywork.'
    };
  }
  if (tier === 'super_luxury') {
    return {
      zh: '超豪华/性能品牌 4S 工时费与零整比极高；出保后选择专业德系/豪车专修厂做常规保养、刹车和钣喷可节省 50% 以上。',
      en: 'Exotic/performance dealer labor and OEM parts ratios are very high; specialist independent shops typically save 50%+ on routine service, brakes, and bodywork out of warranty.'
    };
  }
  if (tier === 'luxury') {
    return {
      zh: '豪华品牌 4S 工时与原厂件溢价较高；质保期内建议按手册定保，出保后选择专修店或连锁养车店可节省 45%～60%。',
      en: 'Luxury dealership labor and OEM markup are substantial. Once out of warranty, brand-specialist independent shops commonly save 45%–60%.'
    };
  }
  return {
    zh: '主流家用车型配件流通广、保养透明；常规滤芯、轮胎、刹车与漆面修复在专业修理厂性价比很高。',
    en: 'Widely available OEM and OES aftermarket parts keep maintenance affordable; independent repair shops offer 35%–50% savings on routine service and bodywork.'
  };
}

/**
 * 紧凑车型构建器：减少样板代码并确保每个车型参数齐全
 */
function m(id, nameZh, nameEn, powertrain, priceWan, p4s, pShop, l4s, lShop, paint4s, paintShop, oil, cyl, tire, paint = 'metallic', extra = {}) {
  return {
    id,
    name: nameZh,
    nameEn,
    powertrain,
    priceWan,
    parts4sFactor: p4s,
    partsShopFactor: pShop,
    laborRate4s: l4s,
    laborRateShop: lShop,
    paintPanel4s: paint4s,
    paintPanelShop: paintShop,
    oilLiters: oil,
    cylinders: cyl,
    tireSize: tire,
    defaultPaint: paint,
    hasLidar: Boolean(extra.lidar),
    seats: extra.seats || 5,
    warrantyNote: extra.note || null
  };
}

export const VEHICLE_BRANDS = [
  // ================= 中国品牌 & 智能新能源 (CN) =================
  {
    id: 'byd', name: '比亚迪', en: 'BYD', origin: 'cn', tier: 'economy',
    models: [
      m('byd-seagull', '海鸥', 'Seagull / Dolphin Mini', 'bev', 7.38, 0.78, 0.60, 220, 110, 460, 260, 0, 0, 16, 'solid'),
      m('byd-qin-plus-dmi', '秦PLUS DM-i', 'Qin PLUS DM-i', 'phev', 9.98, 0.85, 0.65, 240, 120, 520, 300, 3.5, 4, 16, 'metallic', {
        note: {
          zh: '首任车主享受三电终身质保，需按手册在比亚迪授权店进行定期保养；日常轮胎与漆面可在修理厂处理。',
          en: 'First-owner lifetime battery/motor warranty requires scheduled service at authorized BYD centers; tires and bodywork can use independent shops.'
        }
      }),
      m('byd-yuan-plus', '元PLUS', 'Atto 3 / Yuan PLUS', 'bev', 13.58, 0.90, 0.68, 250, 125, 560, 320, 0, 0, 18, 'metallic'),
      m('byd-song-plus-ev', '宋PLUS EV / DM-i', 'Seal U / Song PLUS', 'bev', 15.98, 0.95, 0.72, 260, 130, 600, 340, 0, 0, 19, 'metallic'),
      m('byd-seal', '海豹 EV', 'Seal EV', 'bev', 18.98, 1.08, 0.78, 280, 140, 680, 370, 0, 0, 19, 'pearl', { lidar: true }),
      m('byd-han-ev', '汉 EV', 'Han EV', 'bev', 19.98, 1.12, 0.82, 280, 140, 700, 380, 0, 0, 19, 'pearl', { lidar: true }),
      m('byd-denza-d9', '腾势 D9 DM-i', 'Denza D9 PHEV', 'phev', 34.98, 1.65, 1.12, 380, 180, 1150, 520, 4.5, 4, 18, 'metallic', { seats: 7 })
    ]
  },
  {
    id: 'xiaomi', name: '小米汽车', en: 'Xiaomi', origin: 'cn', tier: 'ev_smart',
    models: [
      m('xiaomi-su7', '小米 SU7', 'SU7', 'bev', 24.59, 1.42, 0.98, 380, 170, 1150, 520, 0, 0, 19, 'pearl', {
        lidar: true,
        note: {
          zh: '海湾蓝/霞光紫等特殊车漆官方调色还原度更高；Pro/Max配激光雷达，车顶前部碰撞需留意传感器标定费。',
          en: 'Signature multi-layer paints match best at official centers; Pro/Max roof LiDAR adds calibration cost in frontal collisions.'
        }
      }),
      m('xiaomi-yu7', '小米 YU7', 'YU7 SUV', 'bev', 27.99, 1.50, 1.04, 400, 180, 1250, 560, 0, 0, 20, 'pearl', { lidar: true })
    ]
  },
  {
    id: 'lixiang', name: '理想汽车', en: 'Li Auto', origin: 'cn', tier: 'ev_smart',
    models: [
      m('li-l6', '理想 L6', 'L6 EREV', 'phev', 24.98, 1.48, 1.02, 380, 180, 1100, 500, 4.5, 4, 20, 'metallic', { lidar: true }),
      m('li-l7', '理想 L7', 'L7 EREV', 'phev', 30.18, 1.65, 1.12, 410, 195, 1250, 560, 4.5, 4, 20, 'metallic', { lidar: true }),
      m('li-l8', '理想 L8', 'L8 EREV', 'phev', 32.18, 1.72, 1.15, 420, 200, 1300, 580, 4.5, 4, 20, 'metallic', { lidar: true, seats: 6 }),
      m('li-l9', '理想 L9', 'L9 EREV', 'phev', 40.98, 2.05, 1.35, 460, 220, 1550, 680, 4.5, 4, 21, 'pearl', { lidar: true, seats: 6 })
    ]
  },
  {
    id: 'aito', name: '问界', en: 'AITO', origin: 'cn', tier: 'ev_smart',
    models: [
      m('aito-m7', '问界 新M7', 'M7 EREV', 'phev', 26.98, 1.45, 1.00, 360, 170, 1050, 480, 4.2, 4, 20, 'metallic', { lidar: true }),
      m('aito-m9', '问界 M9', 'M9 Flagship', 'phev', 46.98, 2.35, 1.55, 520, 240, 1850, 780, 4.5, 4, 21, 'pearl', { lidar: true, seats: 6 })
    ]
  },
  {
    id: 'nio', name: '蔚来 / 乐道', en: 'NIO / ONVO', origin: 'cn', tier: 'ev_smart',
    models: [
      m('nio-es6', '蔚来 ES6', 'NIO ES6', 'bev', 33.80, 1.88, 1.25, 450, 200, 1500, 650, 0, 0, 20, 'pearl', { lidar: true }),
      m('nio-et5t', '蔚来 ET5T', 'NIO ET5 Touring', 'bev', 29.80, 1.75, 1.18, 430, 190, 1380, 600, 0, 0, 19, 'pearl', { lidar: true }),
      m('onvo-l60', '乐道 L60', 'ONVO L60', 'bev', 20.69, 1.25, 0.90, 340, 155, 920, 440, 0, 0, 19, 'metallic')
    ]
  },
  {
    id: 'xpeng', name: '小鹏汽车', en: 'XPeng', origin: 'cn', tier: 'ev_smart',
    models: [
      m('xpeng-m03', '小鹏 MONA M03', 'MONA M03', 'bev', 12.98, 0.96, 0.72, 280, 135, 680, 360, 0, 0, 18, 'metallic'),
      m('xpeng-g6', '小鹏 G6', 'G6', 'bev', 19.99, 1.22, 0.88, 320, 150, 880, 430, 0, 0, 18, 'metallic', { lidar: true }),
      m('xpeng-p7-plus', '小鹏 P7+', 'P7+', 'bev', 18.68, 1.20, 0.86, 320, 150, 860, 420, 0, 0, 18, 'metallic')
    ]
  },
  {
    id: 'geely', name: '吉利 / 极氪 / 领克', en: 'Geely / Zeekr / Lynk', origin: 'cn', tier: 'economy',
    models: [
      m('geely-xingyuel', '吉利 星越L', 'Geely Monjaro', 'ice', 14.77, 1.00, 0.72, 260, 130, 620, 340, 5.6, 4, 19, 'metallic'),
      m('geely-galaxy-e5', '吉利 银河E5', 'Geely EX5 / Galaxy E5', 'bev', 12.58, 0.90, 0.68, 250, 120, 560, 320, 0, 0, 18, 'metallic'),
      m('zeekr-001', '极氪 001', 'Zeekr 001', 'bev', 26.90, 1.58, 1.08, 400, 185, 1250, 560, 0, 0, 21, 'pearl', { lidar: true }),
      m('zeekr-7x', '极氪 7X', 'Zeekr 7X', 'bev', 23.99, 1.42, 0.98, 380, 175, 1100, 500, 0, 0, 19, 'metallic', { lidar: true }),
      m('lynk-08', '领克 08 EM-P', 'Lynk & Co 08 PHEV', 'phev', 20.88, 1.28, 0.88, 340, 155, 920, 440, 4.5, 4, 19, 'metallic')
    ]
  },
  {
    id: 'changan', name: '长安 / 深蓝 / 阿维塔', en: 'Changan / Deepal / Avatr', origin: 'cn', tier: 'economy',
    models: [
      m('changan-cs75p', '长安 CS75 PLUS', 'Changan CS75 PLUS', 'ice', 12.19, 0.88, 0.64, 240, 115, 540, 300, 4.5, 4, 19, 'metallic'),
      m('deepal-s07', '深蓝 S07', 'Deepal S07 EREV', 'phev', 15.99, 0.98, 0.72, 270, 130, 660, 350, 3.8, 4, 19, 'metallic'),
      m('avatr-12', '阿维塔 12', 'Avatr 12', 'bev', 28.99, 1.68, 1.15, 420, 190, 1350, 600, 0, 0, 20, 'matte', { lidar: true })
    ]
  },
  {
    id: 'chery', name: '奇瑞 / 智界', en: 'Chery / Luxeed', origin: 'cn', tier: 'economy',
    models: [
      m('chery-tiggo8', '奇瑞 瑞虎8 PRO', 'Chery Tiggo 8 PRO', 'ice', 12.69, 0.88, 0.64, 240, 115, 540, 300, 4.8, 4, 18, 'metallic'),
      m('luxeed-r7', '智界 R7', 'Luxeed R7', 'bev', 25.98, 1.48, 1.02, 380, 175, 1150, 520, 0, 0, 20, 'pearl', { lidar: true })
    ]
  },
  {
    id: 'gwm', name: '长城 / 坦克 / 魏牌', en: 'GWM / Tank / Wey', origin: 'cn', tier: 'economy',
    models: [
      m('haval-h6', '哈弗 H6', 'Haval H6', 'ice', 11.79, 0.86, 0.62, 240, 115, 520, 290, 4.5, 4, 18, 'metallic'),
      m('tank-300', '坦克 300', 'Tank 300 4x4', 'ice', 19.98, 1.18, 0.85, 300, 145, 760, 400, 5.2, 4, 17, 'solid'),
      m('wey-lanshan', '魏牌 蓝山', 'Wey Lanshan PHEV', 'phev', 29.98, 1.52, 1.05, 360, 170, 1080, 490, 4.5, 4, 20, 'metallic', { lidar: true, seats: 6 })
    ]
  },
  {
    id: 'leapmotor', name: '零跑汽车', en: 'Leapmotor', origin: 'cn', tier: 'economy',
    models: [
      m('leap-c10', '零跑 C10', 'C10', 'phev', 13.58, 0.90, 0.68, 250, 125, 580, 320, 3.8, 4, 18, 'metallic', { lidar: true }),
      m('leap-c16', '零跑 C16', 'C16 6-Seater', 'bev', 16.58, 0.98, 0.74, 270, 130, 640, 350, 0, 0, 20, 'metallic', { lidar: true, seats: 6 })
    ]
  },
  {
    id: 'saic', name: '五菱 / 名爵 / 智己', en: 'Wuling / MG / IM', origin: 'cn', tier: 'economy',
    models: [
      m('wuling-miniev', '五菱宏光 MINIEV', 'Wuling Hongguang MINIEV', 'bev', 4.38, 0.68, 0.52, 190, 95, 400, 220, 0, 0, 16, 'solid'),
      m('mg4-ev', '名爵 MG4 EV', 'MG4 Electric', 'bev', 13.98, 0.95, 0.72, 260, 130, 600, 330, 0, 0, 17, 'metallic'),
      m('im-ls6', '智己 LS6', 'IM LS6', 'bev', 23.99, 1.40, 0.96, 360, 170, 1080, 490, 0, 0, 20, 'pearl', { lidar: true })
    ]
  },
  {
    id: 'gac', name: '广汽埃安 / 传祺', en: 'GAC Aion / Trumpchi', origin: 'cn', tier: 'economy',
    models: [
      m('aion-y', '埃安 AION Y Plus', 'AION Y Plus', 'bev', 11.98, 0.85, 0.64, 240, 115, 520, 290, 0, 0, 17, 'metallic'),
      m('gac-m8', '传祺 M8', 'Trumpchi M8 MPV', 'ice', 22.98, 1.22, 0.88, 300, 145, 800, 420, 5.2, 4, 18, 'pearl', { seats: 7 })
    ]
  },

  // ================= 日系品牌 (JP) =================
  {
    id: 'toyota', name: '丰田', en: 'Toyota', origin: 'jp', tier: 'mainstream',
    models: [
      m('toyota-corolla', '卡罗拉 / 雷凌', 'Corolla', 'ice', 11.68, 0.90, 0.65, 280, 120, 600, 300, 4.0, 4, 16, 'solid'),
      m('toyota-camry', '凯美瑞', 'Camry', 'ice', 18.98, 1.10, 0.78, 320, 140, 750, 380, 4.5, 4, 18, 'pearl'),
      m('toyota-camry-hev', '凯美瑞 双擎', 'Camry Hybrid', 'phev', 19.98, 1.14, 0.80, 330, 145, 780, 390, 4.3, 4, 18, 'pearl'),
      m('toyota-rav4', 'RAV4 荣放', 'RAV4', 'ice', 19.68, 1.12, 0.80, 320, 140, 780, 380, 4.5, 4, 18, 'metallic'),
      m('toyota-prius', '普锐斯', 'Prius Hybrid', 'phev', 21.50, 1.18, 0.84, 340, 150, 820, 400, 4.2, 4, 17, 'pearl'),
      m('toyota-highlander', '汉兰达 双擎', 'Highlander Hybrid', 'phev', 28.98, 1.38, 0.95, 360, 160, 960, 460, 4.5, 4, 19, 'pearl', { seats: 7 }),
      m('toyota-sienna', '赛那 / 格瑞维亚', 'Sienna Hybrid', 'phev', 32.98, 1.48, 1.00, 380, 165, 1050, 490, 4.5, 4, 18, 'pearl', { seats: 7 })
    ]
  },
  {
    id: 'honda', name: '本田', en: 'Honda', origin: 'jp', tier: 'mainstream',
    models: [
      m('honda-civic', '思域', 'Civic', 'ice', 13.99, 0.98, 0.70, 290, 130, 650, 320, 4.0, 4, 17, 'metallic'),
      m('honda-accord', '雅阁', 'Accord', 'ice', 18.98, 1.12, 0.80, 320, 140, 750, 360, 4.2, 4, 18, 'pearl'),
      m('honda-crv', 'CR-V', 'CR-V', 'ice', 19.99, 1.14, 0.82, 320, 140, 780, 380, 4.2, 4, 18, 'metallic'),
      m('honda-crv-hev', 'CR-V e:HEV 混动', 'CR-V Hybrid', 'phev', 21.99, 1.20, 0.85, 340, 150, 820, 400, 4.0, 4, 18, 'pearl'),
      m('honda-odyssey', '奥德赛', 'Odyssey', 'phev', 27.58, 1.32, 0.92, 350, 155, 920, 440, 4.2, 4, 17, 'pearl', { seats: 7 })
    ]
  },
  {
    id: 'nissan', name: '日产', en: 'Nissan', origin: 'jp', tier: 'mainstream',
    models: [
      m('nissan-sylphy', '轩逸', 'Sentra / Sylphy', 'ice', 10.86, 0.85, 0.60, 260, 115, 560, 280, 3.8, 4, 16, 'pearl'),
      m('nissan-altima', '天籁', 'Altima', 'ice', 17.98, 1.08, 0.76, 300, 135, 720, 350, 4.3, 4, 17, 'pearl'),
      m('nissan-rogue', '奇骏', 'Rogue / X-Trail', 'ice', 18.99, 1.12, 0.80, 310, 140, 760, 370, 4.5, 4, 18, 'metallic'),
      m('nissan-ariya', '艾睿雅 Ariya', 'Ariya EV', 'bev', 22.49, 1.28, 0.90, 340, 155, 880, 420, 0, 0, 19, 'pearl')
    ]
  },
  {
    id: 'mazda', name: '马自达', en: 'Mazda', origin: 'jp', tier: 'mainstream',
    models: [
      m('mazda-3', '马自达3 昂克赛拉', 'Mazda3', 'ice', 11.99, 0.96, 0.68, 280, 125, 700, 360, 4.2, 4, 18, 'pearl', {
        note: {
          zh: '魂动红/铂钢灰等匠涂工艺车漆对补漆工艺要求极高，轻微剐蹭建议找专修调色或回官方售后。',
          en: 'Soul Red Crystal multi-layer paint requires specialized blending; expect a noticeable paint surcharge over standard finishes.'
        }
      }),
      m('mazda-cx5', '马自达 CX-5 / CX-50', 'CX-5 / CX-50', 'ice', 16.98, 1.08, 0.76, 310, 135, 780, 390, 4.5, 4, 19, 'pearl')
    ]
  },
  {
    id: 'subaru', name: '斯巴鲁', en: 'Subaru', origin: 'jp', tier: 'mainstream',
    models: [
      m('subaru-forester', '森林人', 'Forester AWD', 'ice', 22.38, 1.38, 0.95, 360, 160, 920, 440, 4.8, 4, 18, 'metallic'),
      m('subaru-outback', '傲虎', 'Outback AWD', 'ice', 29.98, 1.52, 1.04, 390, 175, 1050, 490, 4.8, 4, 18, 'metallic')
    ]
  },
  {
    id: 'lexus', name: '雷克萨斯', en: 'Lexus', origin: 'jp', tier: 'luxury',
    models: [
      m('lexus-es', '雷克萨斯 ES 200 / 300h', 'ES 250 / 300h', 'ice', 29.99, 2.30, 1.22, 600, 220, 2000, 720, 4.5, 4, 17, 'pearl', {
        note: {
          zh: '燃油享4年/10万公里、混动享6年/15万公里免费基础保养，但进口外观件零整比高。',
          en: 'High mechanical reliability with complimentary early maintenance in many markets, but imported OEM body & lighting parts are pricey.'
        }
      }),
      m('lexus-rx', '雷克萨斯 RX 350h', 'RX 350h Hybrid', 'phev', 43.90, 2.55, 1.38, 650, 240, 2250, 800, 4.5, 4, 19, 'pearl')
    ]
  },

  // ================= 德系品牌 (DE) =================
  {
    id: 'vw', name: '大众', en: 'Volkswagen', origin: 'de', tier: 'mainstream',
    models: [
      m('vw-lavida', '朗逸 / 速腾', 'Jetta / Lavida', 'ice', 11.29, 0.92, 0.62, 280, 120, 620, 300, 4.0, 4, 16, 'solid'),
      m('vw-golf', '高尔夫', 'Golf', 'ice', 14.98, 1.04, 0.70, 310, 135, 700, 340, 4.3, 4, 17, 'metallic'),
      m('vw-passat', '帕萨特 / 迈腾', 'Passat', 'ice', 19.99, 1.22, 0.82, 350, 150, 820, 400, 5.5, 4, 18, 'metallic'),
      m('vw-tiguan', '途观L', 'Tiguan', 'ice', 21.98, 1.26, 0.85, 360, 155, 860, 420, 5.5, 4, 19, 'metallic'),
      m('vw-id4', 'ID.4 X / CROZZ', 'ID.4 EV', 'bev', 16.98, 1.15, 0.85, 320, 140, 780, 380, 0, 0, 19, 'metallic')
    ]
  },
  {
    id: 'mercedes', name: '奔驰', en: 'Mercedes-Benz', origin: 'de', tier: 'luxury',
    models: [
      m('benz-c-class', '奔驰 C级', 'C-Class', 'ice', 33.48, 2.35, 1.25, 680, 240, 2200, 750, 5.5, 4, 18, 'metallic'),
      m('benz-e-class', '奔驰 E级', 'E-Class', 'ice', 44.90, 2.75, 1.45, 740, 260, 2500, 850, 6.0, 4, 19, 'metallic'),
      m('benz-glc', '奔驰 GLC', 'GLC SUV', 'ice', 42.78, 2.68, 1.42, 720, 260, 2450, 820, 6.0, 4, 19, 'metallic'),
      m('benz-gle', '奔驰 GLE', 'GLE SUV', 'ice', 69.98, 3.25, 1.72, 820, 290, 3000, 980, 7.0, 6, 20, 'metallic'),
      m('benz-eqe', '奔驰 EQE / EQE SUV', 'EQE EV', 'bev', 47.80, 2.65, 1.45, 720, 260, 2450, 840, 0, 0, 19, 'metallic')
    ]
  },
  {
    id: 'bmw', name: '宝马', en: 'BMW', origin: 'de', tier: 'luxury',
    models: [
      m('bmw-3-series', '宝马 3系', '3 Series', 'ice', 31.99, 2.15, 1.18, 620, 230, 2000, 700, 5.25, 4, 18, 'metallic'),
      m('bmw-5-series', '宝马 5系', '5 Series', 'ice', 43.99, 2.55, 1.38, 680, 250, 2350, 800, 5.5, 4, 19, 'metallic'),
      m('bmw-x3', '宝马 X3', 'X3 SUV', 'ice', 39.96, 2.45, 1.32, 660, 245, 2250, 780, 5.25, 4, 19, 'metallic'),
      m('bmw-x5', '宝马 X5', 'X5 SUV', 'ice', 61.50, 3.05, 1.65, 760, 280, 2800, 950, 6.5, 6, 20, 'metallic'),
      m('bmw-i3', '宝马 i3 / i4', 'i3 / i4 EV', 'bev', 24.50, 2.05, 1.15, 600, 220, 1950, 680, 0, 0, 18, 'metallic')
    ]
  },
  {
    id: 'audi', name: '奥迪', en: 'Audi', origin: 'de', tier: 'luxury',
    models: [
      m('audi-a4l', '奥迪 A4L', 'A4', 'ice', 28.98, 2.05, 1.12, 580, 220, 1900, 680, 5.2, 4, 18, 'metallic'),
      m('audi-a6l', '奥迪 A6L', 'A6', 'ice', 42.79, 2.48, 1.32, 650, 240, 2250, 780, 5.5, 4, 19, 'metallic'),
      m('audi-q5l', '奥迪 Q5L', 'Q5', 'ice', 39.88, 2.42, 1.30, 640, 240, 2200, 760, 5.5, 4, 19, 'metallic'),
      m('audi-q4-etron', '奥迪 Q4 e-tron', 'Q4 e-tron EV', 'bev', 28.99, 1.98, 1.12, 560, 215, 1850, 660, 0, 0, 19, 'metallic')
    ]
  },
  {
    id: 'porsche', name: '保时捷', en: 'Porsche', origin: 'de', tier: 'super_luxury',
    models: [
      m('porsche-macan', '保时捷 Macan', 'Macan', 'ice', 57.80, 3.60, 1.95, 1080, 360, 4000, 1350, 5.5, 4, 20, 'metallic'),
      m('porsche-cayenne', '保时捷 卡宴', 'Cayenne', 'ice', 94.80, 4.15, 2.25, 1180, 400, 4600, 1550, 7.6, 6, 20, 'metallic'),
      m('porsche-911', '保时捷 911', '911 Carrera', 'ice', 138.0, 4.65, 2.55, 1300, 450, 5200, 1750, 8.2, 6, 20, 'pearl', { seats: 4 }),
      m('porsche-taycan', '保时捷 Taycan', 'Taycan EV', 'bev', 91.80, 4.10, 2.25, 1150, 380, 4500, 1500, 0, 0, 20, 'pearl', { seats: 4 })
    ]
  },

  // ================= 美系品牌 (US) =================
  {
    id: 'tesla', name: '特斯拉', en: 'Tesla', origin: 'us', tier: 'ev_smart',
    models: [
      m('tesla-model-3', 'Model 3 焕新版', 'Model 3 Highland', 'bev', 23.59, 1.45, 1.00, 420, 180, 1200, 520, 0, 0, 18, 'pearl'),
      m('tesla-model-y', 'Model Y', 'Model Y', 'bev', 24.99, 1.52, 1.05, 420, 180, 1300, 550, 0, 0, 19, 'pearl'),
      m('tesla-model-s', 'Model S', 'Model S', 'bev', 68.49, 2.65, 1.65, 580, 250, 2400, 920, 0, 0, 19, 'pearl'),
      m('tesla-model-x', 'Model X', 'Model X', 'bev', 72.49, 2.85, 1.75, 620, 260, 2600, 980, 0, 0, 20, 'pearl', { seats: 6 }),
      m('tesla-cybertruck', 'Cybertruck', 'Cybertruck', 'bev', 58.00, 2.50, 1.60, 580, 250, 2200, 900, 0, 0, 20, 'matte', {
        note: {
          zh: '不锈钢外车身无需传统喷漆，但大型压铸结构件、巨幅前风挡与专用越野大尺寸轮胎维修成本高。',
          en: 'Unpainted stainless steel panels eliminate traditional paint work, but panel replacement, massive windshield, and 35" tires are costly.'
        }
      })
    ]
  },
  {
    id: 'ford', name: '福特', en: 'Ford', origin: 'us', tier: 'mainstream',
    models: [
      m('ford-mondeo', '蒙迪欧', 'Mondeo / Fusion', 'ice', 15.98, 1.05, 0.74, 300, 135, 700, 340, 5.2, 4, 18, 'metallic'),
      m('ford-edge', '锐界L / 探险者', 'Edge / Explorer', 'ice', 24.98, 1.28, 0.88, 350, 155, 880, 420, 5.5, 4, 20, 'metallic', { seats: 7 }),
      m('ford-mache', '电马 Mustang Mach-E', 'Mustang Mach-E EV', 'bev', 23.98, 1.42, 0.98, 380, 170, 1080, 490, 0, 0, 19, 'pearl'),
      m('ford-f150', '福特 F-150', 'F-150 / Lightning', 'ice', 39.80, 1.75, 1.18, 440, 195, 1350, 620, 6.0, 6, 20, 'metallic')
    ]
  },
  {
    id: 'gm', name: '别克 / 雪佛兰 / 凯迪拉克', en: 'Buick / Chevy / Cadillac', origin: 'us', tier: 'mainstream',
    models: [
      m('buick-gl8', '别克 GL8', 'Buick GL8 MPV', 'ice', 25.99, 1.25, 0.86, 340, 150, 880, 420, 5.0, 4, 18, 'pearl', { seats: 7 }),
      m('chevy-equinox-ev', '雪佛兰 Equinox EV', 'Chevrolet Equinox EV', 'bev', 23.50, 1.22, 0.88, 340, 155, 880, 420, 0, 0, 19, 'metallic'),
      m('cadillac-ct5', '凯迪拉克 CT5', 'Cadillac CT5', 'ice', 28.97, 1.72, 1.05, 480, 195, 1450, 580, 5.0, 4, 18, 'metallic'),
      m('cadillac-lyriq', '凯迪拉克 锐歌 LYRIQ', 'Cadillac LYRIQ EV', 'bev', 31.97, 1.85, 1.18, 500, 210, 1600, 650, 0, 0, 20, 'pearl')
    ]
  },
  {
    id: 'us-ev-offroad', name: 'Jeep / Rivian / Lucid', en: 'Jeep / Rivian / Lucid', origin: 'us', tier: 'luxury',
    models: [
      m('jeep-wrangler', 'Jeep 牧马人', 'Jeep Wrangler', 'ice', 45.99, 1.95, 1.22, 520, 210, 1550, 620, 5.0, 4, 17, 'solid'),
      m('rivian-r1s', 'Rivian R1S', 'Rivian R1S EV', 'bev', 55.00, 2.55, 1.65, 620, 260, 2400, 950, 0, 0, 21, 'metallic', { seats: 7 }),
      m('lucid-air', 'Lucid Air', 'Lucid Air EV', 'bev', 52.00, 2.65, 1.70, 640, 270, 2500, 980, 0, 0, 20, 'pearl')
    ]
  },

  // ================= 韩系品牌 (KR) =================
  {
    id: 'hyundai', name: '现代', en: 'Hyundai', origin: 'kr', tier: 'mainstream',
    models: [
      m('hyundai-elantra', '伊兰特', 'Elantra', 'ice', 10.98, 0.86, 0.60, 260, 115, 560, 280, 4.0, 4, 16, 'solid'),
      m('hyundai-tucson', '途胜L', 'Tucson', 'ice', 16.98, 1.04, 0.74, 290, 130, 680, 340, 4.5, 4, 18, 'metallic'),
      m('hyundai-ioniq5', '现代 IONIQ 5', 'IONIQ 5 EV', 'bev', 27.50, 1.42, 0.98, 380, 170, 1100, 490, 0, 0, 19, 'matte')
    ]
  },
  {
    id: 'kia', name: '起亚', en: 'Kia', origin: 'kr', tier: 'mainstream',
    models: [
      m('kia-k5', '起亚 K5', 'K5', 'ice', 15.98, 0.98, 0.68, 280, 125, 640, 320, 4.3, 4, 18, 'metallic'),
      m('kia-sportage', '狮铂拓界', 'Sportage', 'ice', 17.98, 1.04, 0.74, 290, 130, 680, 340, 4.5, 4, 18, 'metallic'),
      m('kia-ev6', '起亚 EV6', 'EV6 EV', 'bev', 28.28, 1.45, 1.00, 390, 175, 1120, 500, 0, 0, 19, 'pearl'),
      m('kia-ev9', '起亚 EV9', 'EV9 3-Row EV', 'bev', 42.00, 1.85, 1.25, 460, 200, 1480, 640, 0, 0, 20, 'matte', { seats: 7 })
    ]
  },
  {
    id: 'genesis', name: '捷尼赛思', en: 'Genesis', origin: 'kr', tier: 'luxury',
    models: [
      m('genesis-gv70', '捷尼赛思 GV70', 'GV70', 'ice', 32.98, 2.05, 1.20, 560, 215, 1850, 680, 5.5, 4, 19, 'matte')
    ]
  },

  // ================= 欧系其他（瑞典 / 英国 / 法国 / 意大利）(EU) =================
  {
    id: 'volvo', name: '沃尔沃', en: 'Volvo', origin: 'eu', tier: 'luxury',
    models: [
      m('volvo-xc60', '沃尔沃 XC60', 'XC60', 'ice', 35.99, 2.28, 1.25, 600, 220, 1950, 700, 5.6, 4, 19, 'metallic'),
      m('volvo-xc90', '沃尔沃 XC90 T8', 'XC90 Recharge PHEV', 'phev', 63.89, 2.85, 1.55, 700, 255, 2550, 880, 5.6, 4, 20, 'pearl', { seats: 7 }),
      m('volvo-ex30', '沃尔沃 EX30', 'EX30 EV', 'bev', 20.08, 1.55, 1.05, 460, 190, 1380, 560, 0, 0, 18, 'metallic')
    ]
  },
  {
    id: 'jlr-mini', name: '路虎 / MINI', en: 'Land Rover / MINI', origin: 'eu', tier: 'luxury',
    models: [
      m('lr-evoque', '路虎 揽胜极光', 'Range Rover Evoque', 'ice', 38.98, 2.45, 1.35, 680, 245, 2250, 780, 5.5, 4, 19, 'metallic'),
      m('lr-defender', '路虎 卫士', 'Land Rover Defender', 'ice', 68.80, 3.15, 1.72, 820, 290, 2950, 980, 7.0, 6, 20, 'metallic'),
      m('mini-cooper', 'MINI Cooper', 'MINI Cooper', 'ice', 23.38, 1.85, 1.08, 560, 210, 1750, 620, 4.5, 4, 17, 'metallic')
    ]
  },
  {
    id: 'french', name: '标致 / 雪铁龙', en: 'Peugeot / Citroën', origin: 'eu', tier: 'mainstream',
    models: [
      m('peugeot-408', '标致 408 / 408X', 'Peugeot 408', 'ice', 12.57, 0.96, 0.68, 270, 125, 620, 310, 4.2, 4, 17, 'metallic'),
      m('citroen-c5x', '雪铁龙 凡尔赛 C5 X', 'Citroën C5 X', 'ice', 14.37, 1.02, 0.72, 280, 130, 660, 330, 4.2, 4, 19, 'pearl')
    ]
  },
  {
    id: 'italian', name: '阿尔法·罗密欧 / 玛莎拉蒂', en: 'Alfa Romeo / Maserati', origin: 'eu', tier: 'super_luxury',
    models: [
      m('alfa-giulia', '阿尔法·罗密欧 Giulia', 'Alfa Romeo Giulia', 'ice', 31.30, 2.45, 1.38, 660, 245, 2250, 800, 5.2, 4, 18, 'pearl'),
      m('maserati-grecale', '玛莎拉蒂 Grecale', 'Maserati Grecale', 'ice', 65.08, 3.80, 2.10, 1100, 380, 4200, 1450, 6.0, 4, 20, 'pearl')
    ]
  }
];

let _cachedAllVehicles = null;

export function getAllVehicles() {
  if (_cachedAllVehicles) return _cachedAllVehicles;
  const list = [];
  for (const brand of VEHICLE_BRANDS) {
    const brandShort = brand.name.replace(/汽车$/, '');
    for (const model of brand.models) {
      const fullNameZh =
        model.name.startsWith(brand.name) ||
        model.name.startsWith(brandShort) ||
        brand.name.includes('/')
          ? model.name
          : `${brand.name} ${model.name}`;

      const fullNameEn =
        brand.en.includes('/') ||
        model.nameEn.toLowerCase().startsWith(brand.en.toLowerCase())
          ? model.nameEn
          : `${brand.en} ${model.nameEn}`;

      list.push({
        ...model,
        brandId: brand.id,
        brandName: brand.name,
        brandEn: brand.en,
        origin: brand.origin,
        brandTier: brand.tier,
        fullName: fullNameZh,
        fullNameZh,
        fullNameEn,
        warrantyNoteObj: model.warrantyNote || defaultWarrantyNote(model.powertrain, brand.tier, model.hasLidar)
      });
    }
  }
  _cachedAllVehicles = list;
  return list;
}

export function getVehicleDisplayName(vehicle, lang = 'zh') {
  return lang === 'en' ? vehicle.fullNameEn : vehicle.fullNameZh;
}

export function getVehicleBrandLabel(vehicle, lang = 'zh') {
  return lang === 'en' ? vehicle.brandEn : vehicle.brandName;
}

export function getVehicleModelLabel(vehicle, lang = 'zh') {
  return lang === 'en' ? vehicle.nameEn : vehicle.name;
}

export function getVehicleWarrantyNote(vehicle, lang = 'zh') {
  const noteObj = vehicle.warrantyNoteObj;
  if (!noteObj) return '';
  return lang === 'en' ? noteObj.en : noteObj.zh;
}

export function getVehicleById(id) {
  return getAllVehicles().find((v) => v.id === id) || getAllVehicles()[0];
}
