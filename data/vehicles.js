/**
 * 车辆品牌与主流车型数据库（覆盖燃油 ICE / 纯电 BEV / 混动与增程 PHEV）
 * 参数说明：
 * - tier: 'economy' | 'mainstream' | 'ev_smart' | 'luxury' | 'super_luxury'
 * - powertrain: 'ice' | 'bev' | 'phev'
 * - priceWan: 参考指导价（万元），用于保费估算与零整比参考
 * - parts4sFactor: 4S店原厂配件价格系数（以主流15万级家用车=1.0为基准）
 * - partsShopFactor: 修理厂/连锁养车品牌配套件价格系数
 * - laborRate4s: 4S店/官方售后标准工时单价（元/工时，二线基准）
 * - laborRateShop: 独立修理厂/专修店标准工时单价（元/工时，二线基准）
 * - paintPanel4s: 4S店单面标准金属漆喷漆基准价（元，二线基准）
 * - paintPanelShop: 修理厂单面标准金属漆喷漆基准价（元，二线基准）
 * - oilLiters: 发动机机油加注量（升，纯电为 0）
 * - cylinders: 发动机缸数（影响火花塞数量，纯电为 0）
 * - tireSize: 默认原厂轮胎寸数（影响轮胎/轮毂参考价）
 * - defaultPaint: 默认漆面工艺 ('solid' | 'metallic' | 'pearl' | 'matte')
 * - hasLidar: 是否常见配备激光雷达（影响前部碰撞配件提示）
 * - seats: 座位数（影响交强险基准：6座以下950，6座及以上1100）
 * - warrantyNote: 售后质保提示
 */

export const CITY_TIERS = [
  { id: 'tier1', label: '一线城市', sub: '北上广深', laborFactor: 1.15, paintFactor: 1.15 },
  { id: 'tier2', label: '新一线 / 二线', sub: '杭蓉宁汉等', laborFactor: 1.0, paintFactor: 1.0 },
  { id: 'tier3', label: '三四线城市', sub: '地级/县级市', laborFactor: 0.85, paintFactor: 0.85 }
];

export const POWERTRAIN_META = {
  ice: { id: 'ice', label: '燃油车', shortLabel: '燃油', badgeClass: 'badge-ice' },
  bev: { id: 'bev', label: '纯电动', shortLabel: '纯电', badgeClass: 'badge-bev' },
  phev: { id: 'phev', label: '混动 / 增程', shortLabel: '混动/增程', badgeClass: 'badge-phev' }
};

export const BRAND_TIERS = {
  economy: { label: '主流国产 / 经济合资' },
  mainstream: { label: '主流合资' },
  ev_smart: { label: '智能新能源' },
  luxury: { label: '豪华品牌' },
  super_luxury: { label: '超豪华 / 性能' }
};

export const VEHICLE_BRANDS = [
  {
    id: 'byd',
    name: '比亚迪',
    en: 'BYD',
    tier: 'economy',
    models: [
      {
        id: 'byd-qin-plus-dmi',
        name: '秦PLUS DM-i',
        powertrain: 'phev',
        priceWan: 9.98,
        parts4sFactor: 0.85,
        partsShopFactor: 0.65,
        laborRate4s: 240,
        laborRateShop: 120,
        paintPanel4s: 520,
        paintPanelShop: 300,
        oilLiters: 3.5,
        cylinders: 4,
        tireSize: 16,
        defaultPaint: 'metallic',
        hasLidar: false,
        seats: 5,
        warrantyNote: '首任车主享受三电终身质保，需严格按手册在比亚迪授权服务店进行定期保养。'
      },
      {
        id: 'byd-song-plus-ev',
        name: '宋PLUS EV',
        powertrain: 'bev',
        priceWan: 15.98,
        parts4sFactor: 0.95,
        partsShopFactor: 0.72,
        laborRate4s: 260,
        laborRateShop: 130,
        paintPanel4s: 600,
        paintPanelShop: 340,
        oilLiters: 0,
        cylinders: 0,
        tireSize: 19,
        defaultPaint: 'metallic',
        hasLidar: false,
        seats: 5,
        warrantyNote: '纯电保养项目少、成本低；外观钣喷与轮胎可在正规修理厂完成，三电保养建议回官方售后。'
      },
      {
        id: 'byd-han-ev',
        name: '汉 EV',
        powertrain: 'bev',
        priceWan: 19.98,
        parts4sFactor: 1.12,
        partsShopFactor: 0.82,
        laborRate4s: 280,
        laborRateShop: 140,
        paintPanel4s: 700,
        paintPanelShop: 380,
        oilLiters: 0,
        cylinders: 0,
        tireSize: 19,
        defaultPaint: 'pearl',
        hasLidar: true,
        seats: 5,
        warrantyNote: '配备多连杆底盘及智驾传感器，前杠/风挡维修后需做ADAS标定。'
      }
    ]
  },
  {
    id: 'tesla',
    name: '特斯拉',
    en: 'Tesla',
    tier: 'ev_smart',
    models: [
      {
        id: 'tesla-model-3',
        name: 'Model 3 焕新版',
        powertrain: 'bev',
        priceWan: 23.59,
        parts4sFactor: 1.45,
        partsShopFactor: 1.0,
        laborRate4s: 420,
        laborRateShop: 180,
        paintPanel4s: 1200,
        paintPanelShop: 520,
        oilLiters: 0,
        cylinders: 0,
        tireSize: 18,
        defaultPaint: 'pearl',
        hasLidar: false,
        seats: 5,
        warrantyNote: '官方无强制保养绑定三电质保，直营售后工时透明；一体化压铸后车身发生重度追尾时修复成本较高。'
      },
      {
        id: 'tesla-model-y',
        name: 'Model Y',
        powertrain: 'bev',
        priceWan: 24.99,
        parts4sFactor: 1.52,
        partsShopFactor: 1.05,
        laborRate4s: 420,
        laborRateShop: 180,
        paintPanel4s: 1300,
        paintPanelShop: 550,
        oilLiters: 0,
        cylinders: 0,
        tireSize: 19,
        defaultPaint: 'pearl',
        hasLidar: false,
        seats: 5,
        warrantyNote: '标配19/20寸静音棉轮胎与全景玻璃顶，轮胎和玻璃更换成本高于同价位家用油车。'
      }
    ]
  },
  {
    id: 'xiaomi',
    name: '小米汽车',
    en: 'Xiaomi',
    tier: 'ev_smart',
    models: [
      {
        id: 'xiaomi-su7',
        name: '小米 SU7',
        powertrain: 'bev',
        priceWan: 24.59,
        parts4sFactor: 1.42,
        partsShopFactor: 0.98,
        laborRate4s: 380,
        laborRateShop: 170,
        paintPanel4s: 1150,
        paintPanelShop: 520,
        oilLiters: 0,
        cylinders: 0,
        tireSize: 19,
        defaultPaint: 'pearl',
        hasLidar: true,
        seats: 5,
        warrantyNote: '海湾蓝/霞光紫等特殊车漆在官方售后调色还原度更高；Pro/Max版本配激光雷达，车顶前部碰撞需注意传感器费用。'
      }
    ]
  },
  {
    id: 'lixiang',
    name: '理想汽车',
    en: 'Li Auto',
    tier: 'ev_smart',
    models: [
      {
        id: 'li-l6',
        name: '理想 L6',
        powertrain: 'phev',
        priceWan: 24.98,
        parts4sFactor: 1.48,
        partsShopFactor: 1.02,
        laborRate4s: 380,
        laborRateShop: 180,
        paintPanel4s: 1100,
        paintPanelShop: 500,
        oilLiters: 4.5,
        cylinders: 4,
        tireSize: 20,
        defaultPaint: 'metallic',
        hasLidar: true,
        seats: 5,
        warrantyNote: '增程式需按增程器运行里程（通常1万公里或1年）更换机油机滤，星环灯带及激光雷达属于高价值外观件。'
      },
      {
        id: 'li-l8',
        name: '理想 L8',
        powertrain: 'phev',
        priceWan: 32.18,
        parts4sFactor: 1.72,
        partsShopFactor: 1.15,
        laborRate4s: 420,
        laborRateShop: 200,
        paintPanel4s: 1300,
        paintPanelShop: 580,
        oilLiters: 4.5,
        cylinders: 4,
        tireSize: 20,
        defaultPaint: 'metallic',
        hasLidar: true,
        seats: 6,
        warrantyNote: '6座车型交强险基准为1,100元；空气悬架与双腔减震器建议在官方售后检修。'
      }
    ]
  },
  {
    id: 'aito',
    name: '问界',
    en: 'AITO',
    tier: 'ev_smart',
    models: [
      {
        id: 'aito-m7',
        name: '问界 新M7',
        powertrain: 'phev',
        priceWan: 26.98,
        parts4sFactor: 1.45,
        partsShopFactor: 1.0,
        laborRate4s: 360,
        laborRateShop: 170,
        paintPanel4s: 1050,
        paintPanelShop: 480,
        oilLiters: 4.2,
        cylinders: 4,
        tireSize: 20,
        defaultPaint: 'metallic',
        hasLidar: true,
        seats: 5,
        warrantyNote: '鸿蒙智行用户中心工时与配件统一透明，ADS智驾版前风挡与激光雷达维修后需专业标定。'
      },
      {
        id: 'aito-m9',
        name: '问界 M9',
        powertrain: 'phev',
        priceWan: 46.98,
        parts4sFactor: 2.35,
        partsShopFactor: 1.55,
        laborRate4s: 520,
        laborRateShop: 240,
        paintPanel4s: 1850,
        paintPanelShop: 780,
        oilLiters: 4.5,
        cylinders: 4,
        tireSize: 21,
        defaultPaint: 'pearl',
        hasLidar: true,
        seats: 6,
        warrantyNote: '配备百万像素智慧投影大灯及全铝底盘，大灯总成与激光雷达单价极高，建议配齐足额车损险。'
      }
    ]
  },
  {
    id: 'nio',
    name: '蔚来',
    en: 'NIO',
    tier: 'ev_smart',
    models: [
      {
        id: 'nio-es6',
        name: '蔚来 ES6',
        powertrain: 'bev',
        priceWan: 33.8,
        parts4sFactor: 1.88,
        partsShopFactor: 1.25,
        laborRate4s: 450,
        laborRateShop: 200,
        paintPanel4s: 1500,
        paintPanelShop: 650,
        oilLiters: 0,
        cylinders: 0,
        tireSize: 20,
        defaultPaint: 'pearl',
        hasLidar: true,
        seats: 5,
        warrantyNote: '全铝车身钣金工艺要求较高，普通修理厂难以修复铝车身变形；如购买官方服务无忧包可大幅降低维修支出。'
      },
      {
        id: 'nio-et5t',
        name: '蔚来 ET5T',
        powertrain: 'bev',
        priceWan: 29.8,
        parts4sFactor: 1.75,
        partsShopFactor: 1.18,
        laborRate4s: 430,
        laborRateShop: 190,
        paintPanel4s: 1380,
        paintPanelShop: 600,
        oilLiters: 0,
        cylinders: 0,
        tireSize: 19,
        defaultPaint: 'pearl',
        hasLidar: true,
        seats: 5,
        warrantyNote: '支持换电体系，电池健康度由换电站自动检测，日常常规保养花费极低。'
      }
    ]
  },
  {
    id: 'xpeng',
    name: '小鹏汽车',
    en: 'XPeng',
    tier: 'ev_smart',
    models: [
      {
        id: 'xpeng-g6',
        name: '小鹏 G6',
        powertrain: 'bev',
        priceWan: 19.99,
        parts4sFactor: 1.22,
        partsShopFactor: 0.88,
        laborRate4s: 320,
        laborRateShop: 150,
        paintPanel4s: 880,
        paintPanelShop: 430,
        oilLiters: 0,
        cylinders: 0,
        tireSize: 18,
        defaultPaint: 'metallic',
        hasLidar: true,
        seats: 5,
        warrantyNote: '前后一体化压铸车身结构刚性高，常规小剐蹭走普通钣喷即可。'
      }
    ]
  },
  {
    id: 'toyota',
    name: '丰田',
    en: 'Toyota',
    tier: 'mainstream',
    models: [
      {
        id: 'toyota-corolla',
        name: '卡罗拉 / 雷凌',
        powertrain: 'ice',
        priceWan: 11.68,
        parts4sFactor: 0.9,
        partsShopFactor: 0.65,
        laborRate4s: 280,
        laborRateShop: 120,
        paintPanel4s: 600,
        paintPanelShop: 300,
        oilLiters: 4.0,
        cylinders: 4,
        tireSize: 16,
        defaultPaint: 'solid',
        hasLidar: false,
        seats: 5,
        warrantyNote: '保养周期长（1万公里/次），配件流通性极广，出保后在连锁养车店或修理厂性价比很高。'
      },
      {
        id: 'toyota-camry',
        name: '凯美瑞',
        powertrain: 'ice',
        priceWan: 18.98,
        parts4sFactor: 1.1,
        partsShopFactor: 0.78,
        laborRate4s: 320,
        laborRateShop: 140,
        paintPanel4s: 750,
        paintPanelShop: 380,
        oilLiters: 4.5,
        cylinders: 4,
        tireSize: 18,
        defaultPaint: 'pearl',
        hasLidar: false,
        seats: 5,
        warrantyNote: '自然吸气发动机与E-CVT/AT耐用性高，常规保养稳定透明；珍珠白车漆补漆略有加价。'
      },
      {
        id: 'toyota-rav4',
        name: 'RAV4 荣放',
        powertrain: 'ice',
        priceWan: 19.68,
        parts4sFactor: 1.12,
        partsShopFactor: 0.8,
        laborRate4s: 320,
        laborRateShop: 140,
        paintPanel4s: 780,
        paintPanelShop: 380,
        oilLiters: 4.5,
        cylinders: 4,
        tireSize: 18,
        defaultPaint: 'metallic',
        hasLidar: false,
        seats: 5,
        warrantyNote: 'SUV轮胎规格略大于轿车，日常保养每1万公里一次较为省心。'
      }
    ]
  },
  {
    id: 'honda',
    name: '本田',
    en: 'Honda',
    tier: 'mainstream',
    models: [
      {
        id: 'honda-civic',
        name: '思域',
        powertrain: 'ice',
        priceWan: 13.99,
        parts4sFactor: 0.98,
        partsShopFactor: 0.7,
        laborRate4s: 290,
        laborRateShop: 130,
        paintPanel4s: 650,
        paintPanelShop: 320,
        oilLiters: 4.0,
        cylinders: 4,
        tireSize: 17,
        defaultPaint: 'metallic',
        hasLidar: false,
        seats: 5,
        warrantyNote: '1.5T涡轮机型官方建议5,000~7,500公里小保养，全合成机油可适当延长至8,000~10,000公里。'
      },
      {
        id: 'honda-accord',
        name: '雅阁',
        powertrain: 'ice',
        priceWan: 18.98,
        parts4sFactor: 1.12,
        partsShopFactor: 0.8,
        laborRate4s: 320,
        laborRateShop: 140,
        paintPanel4s: 750,
        paintPanelShop: 360,
        oilLiters: 4.2,
        cylinders: 4,
        tireSize: 18,
        defaultPaint: 'pearl',
        hasLidar: false,
        seats: 5,
        warrantyNote: 'CVT变速箱油建议每4万公里更换原厂专用油，切勿混用非原厂标准油液。'
      }
    ]
  },
  {
    id: 'vw',
    name: '大众',
    en: 'Volkswagen',
    tier: 'mainstream',
    models: [
      {
        id: 'vw-lavida',
        name: '朗逸',
        powertrain: 'ice',
        priceWan: 11.29,
        parts4sFactor: 0.92,
        partsShopFactor: 0.62,
        laborRate4s: 280,
        laborRateShop: 120,
        paintPanel4s: 620,
        paintPanelShop: 300,
        oilLiters: 4.0,
        cylinders: 4,
        tireSize: 16,
        defaultPaint: 'solid',
        hasLidar: false,
        seats: 5,
        warrantyNote: '国民级合资车，副厂及品牌配套件极其丰富，修理厂养护费用低廉。'
      },
      {
        id: 'vw-passat',
        name: '帕萨特 / 迈腾',
        powertrain: 'ice',
        priceWan: 19.99,
        parts4sFactor: 1.22,
        partsShopFactor: 0.82,
        laborRate4s: 350,
        laborRateShop: 150,
        paintPanel4s: 820,
        paintPanelShop: 400,
        oilLiters: 5.5,
        cylinders: 4,
        tireSize: 18,
        defaultPaint: 'metallic',
        hasLidar: false,
        seats: 5,
        warrantyNote: 'EA888 2.0T发动机机油加注量约5.5L（高于一般日系4L），6万公里需更换双离合变速箱油。'
      },
      {
        id: 'vw-id4',
        name: 'ID.4 X / CROZZ',
        powertrain: 'bev',
        priceWan: 16.98,
        parts4sFactor: 1.15,
        partsShopFactor: 0.85,
        laborRate4s: 320,
        laborRateShop: 140,
        paintPanel4s: 780,
        paintPanelShop: 380,
        oilLiters: 0,
        cylinders: 0,
        tireSize: 19,
        defaultPaint: 'metallic',
        hasLidar: false,
        seats: 5,
        warrantyNote: '后轮采用鼓式刹车，日常维护周期极长；前后轮胎尺寸不同（前窄后宽），换胎时注意规格。'
      }
    ]
  },
  {
    id: 'geely',
    name: '吉利',
    en: 'Geely',
    tier: 'economy',
    models: [
      {
        id: 'geely-xingyuel',
        name: '星越L',
        powertrain: 'ice',
        priceWan: 14.77,
        parts4sFactor: 1.0,
        partsShopFactor: 0.72,
        laborRate4s: 260,
        laborRateShop: 130,
        paintPanel4s: 620,
        paintPanelShop: 340,
        oilLiters: 5.6,
        cylinders: 4,
        tireSize: 19,
        defaultPaint: 'metallic',
        hasLidar: false,
        seats: 5,
        warrantyNote: '2.0T沃尔沃同源架构，需加注0W-20全合成机油约5.6L，1万公里保养一次。'
      },
      {
        id: 'geely-galaxy-e5',
        name: '银河 E5',
        powertrain: 'bev',
        priceWan: 12.58,
        parts4sFactor: 0.9,
        partsShopFactor: 0.68,
        laborRate4s: 250,
        laborRateShop: 120,
        paintPanel4s: 560,
        paintPanelShop: 320,
        oilLiters: 0,
        cylinders: 0,
        tireSize: 18,
        defaultPaint: 'metallic',
        hasLidar: false,
        seats: 5,
        warrantyNote: '家用纯电SUV，常规保养成本低，注意三电质保政策要求的年里程与4S定保条件。'
      }
    ]
  },
  {
    id: 'nissan',
    name: '日产',
    en: 'Nissan',
    tier: 'mainstream',
    models: [
      {
        id: 'nissan-sylphy',
        name: '轩逸',
        powertrain: 'ice',
        priceWan: 10.86,
        parts4sFactor: 0.85,
        partsShopFactor: 0.6,
        laborRate4s: 260,
        laborRateShop: 115,
        paintPanel4s: 560,
        paintPanelShop: 280,
        oilLiters: 3.8,
        cylinders: 4,
        tireSize: 16,
        defaultPaint: 'pearl',
        hasLidar: false,
        seats: 5,
        warrantyNote: '配件极其普及、保养便宜，CVT变速箱油建议按4~6万公里定期更换以延长寿命。'
      }
    ]
  },
  {
    id: 'mercedes',
    name: '奔驰',
    en: 'Mercedes-Benz',
    tier: 'luxury',
    models: [
      {
        id: 'benz-c-class',
        name: '奔驰 C级',
        powertrain: 'ice',
        priceWan: 33.48,
        parts4sFactor: 2.35,
        partsShopFactor: 1.25,
        laborRate4s: 680,
        laborRateShop: 240,
        paintPanel4s: 2200,
        paintPanelShop: 750,
        oilLiters: 5.5,
        cylinders: 4,
        tireSize: 18,
        defaultPaint: 'metallic',
        hasLidar: false,
        seats: 5,
        warrantyNote: '奔驰零整比处于行业高位，4S店A保/B保工时费高；出保后选择BBA专修店可节省45%~60%费用。'
      },
      {
        id: 'benz-e-class',
        name: '奔驰 E级',
        powertrain: 'ice',
        priceWan: 44.9,
        parts4sFactor: 2.75,
        partsShopFactor: 1.45,
        laborRate4s: 740,
        laborRateShop: 260,
        paintPanel4s: 2500,
        paintPanelShop: 850,
        oilLiters: 6.0,
        cylinders: 4,
        tireSize: 19,
        defaultPaint: 'metallic',
        hasLidar: false,
        seats: 5,
        warrantyNote: '几何多光束大灯与防爆胎单价较高，铝制覆盖件变形建议找具备铝车身资质的门店维修。'
      },
      {
        id: 'benz-glc',
        name: '奔驰 GLC',
        powertrain: 'ice',
        priceWan: 42.78,
        parts4sFactor: 2.68,
        partsShopFactor: 1.42,
        laborRate4s: 720,
        laborRateShop: 260,
        paintPanel4s: 2450,
        paintPanelShop: 820,
        oilLiters: 6.0,
        cylinders: 4,
        tireSize: 19,
        defaultPaint: 'metallic',
        hasLidar: false,
        seats: 5,
        warrantyNote: '豪华中型SUV，刹车片/刹车盘及19寸原厂轮胎磨损更换成本显著高于普通合资SUV。'
      }
    ]
  },
  {
    id: 'bmw',
    name: '宝马',
    en: 'BMW',
    tier: 'luxury',
    models: [
      {
        id: 'bmw-3-series',
        name: '宝马 3系',
        powertrain: 'ice',
        priceWan: 31.99,
        parts4sFactor: 2.15,
        partsShopFactor: 1.18,
        laborRate4s: 620,
        laborRateShop: 230,
        paintPanel4s: 2000,
        paintPanelShop: 700,
        oilLiters: 5.25,
        cylinders: 4,
        tireSize: 18,
        defaultPaint: 'metallic',
        hasLidar: false,
        seats: 5,
        warrantyNote: '宝马4S保养推行透明套餐价格，常规小保养约1,000~1,200元；原厂防爆胎单条价格较高。'
      },
      {
        id: 'bmw-5-series',
        name: '宝马 5系',
        powertrain: 'ice',
        priceWan: 43.99,
        parts4sFactor: 2.55,
        partsShopFactor: 1.38,
        laborRate4s: 680,
        laborRateShop: 250,
        paintPanel4s: 2350,
        paintPanelShop: 800,
        oilLiters: 5.5,
        cylinders: 4,
        tireSize: 19,
        defaultPaint: 'metallic',
        hasLidar: false,
        seats: 5,
        warrantyNote: '铝制机盖/车门发生凹陷时4S常建议直接换件，专业BBA钣金专修店可评估修复以大幅省钱。'
      },
      {
        id: 'bmw-i3',
        name: '宝马 i3',
        powertrain: 'bev',
        priceWan: 24.5,
        parts4sFactor: 2.05,
        partsShopFactor: 1.15,
        laborRate4s: 600,
        laborRateShop: 220,
        paintPanel4s: 1950,
        paintPanelShop: 680,
        oilLiters: 0,
        cylinders: 0,
        tireSize: 18,
        defaultPaint: 'metallic',
        hasLidar: false,
        seats: 5,
        warrantyNote: '虽终端售价亲民，但零配件和4S工时仍按豪华品牌标准计价，外伤碰撞维修与保费需按豪华车预期评估。'
      }
    ]
  },
  {
    id: 'audi',
    name: '奥迪',
    en: 'Audi',
    tier: 'luxury',
    models: [
      {
        id: 'audi-a4l',
        name: '奥迪 A4L',
        powertrain: 'ice',
        priceWan: 28.98,
        parts4sFactor: 2.05,
        partsShopFactor: 1.12,
        laborRate4s: 580,
        laborRateShop: 220,
        paintPanel4s: 1900,
        paintPanelShop: 680,
        oilLiters: 5.2,
        cylinders: 4,
        tireSize: 18,
        defaultPaint: 'metallic',
        hasLidar: false,
        seats: 5,
        warrantyNote: '与大众集团共享部分EA888平台配件，出保后在德系专修厂保养性价比极高；矩阵LED大灯价格昂贵。'
      },
      {
        id: 'audi-a6l',
        name: '奥迪 A6L',
        powertrain: 'ice',
        priceWan: 42.79,
        parts4sFactor: 2.48,
        partsShopFactor: 1.32,
        laborRate4s: 650,
        laborRateShop: 240,
        paintPanel4s: 2250,
        paintPanelShop: 780,
        oilLiters: 5.5,
        cylinders: 4,
        tireSize: 19,
        defaultPaint: 'metallic',
        hasLidar: false,
        seats: 5,
        warrantyNote: '高清矩阵式大灯及前杠雷达配件费用较高，小剐蹭切忌伤及灯组与雷达支架。'
      },
      {
        id: 'audi-q5l',
        name: '奥迪 Q5L',
        powertrain: 'ice',
        priceWan: 39.88,
        parts4sFactor: 2.42,
        partsShopFactor: 1.3,
        laborRate4s: 640,
        laborRateShop: 240,
        paintPanel4s: 2200,
        paintPanelShop: 760,
        oilLiters: 5.5,
        cylinders: 4,
        tireSize: 19,
        defaultPaint: 'metallic',
        hasLidar: false,
        seats: 5,
        warrantyNote: '6万公里大保养含双离合变速箱油与火花塞，4S与德系专修厂差价可达2,000元以上。'
      }
    ]
  },
  {
    id: 'lexus',
    name: '雷克萨斯',
    en: 'Lexus',
    tier: 'luxury',
    models: [
      {
        id: 'lexus-es',
        name: '雷克萨斯 ES 200 / 300h',
        powertrain: 'ice',
        priceWan: 29.99,
        parts4sFactor: 2.3,
        partsShopFactor: 1.22,
        laborRate4s: 600,
        laborRateShop: 220,
        paintPanel4s: 2000,
        paintPanelShop: 720,
        oilLiters: 4.5,
        cylinders: 4,
        tireSize: 17,
        defaultPaint: 'pearl',
        hasLidar: false,
        seats: 5,
        warrantyNote: '纯燃油享4年/10万公里、混动享6年/15万公里免费基础保养（期内常规保养为0元），但进口外观碰撞件零整比较高。'
      }
    ]
  },
  {
    id: 'volvo',
    name: '沃尔沃',
    en: 'Volvo',
    tier: 'luxury',
    models: [
      {
        id: 'volvo-xc60',
        name: '沃尔沃 XC60',
        powertrain: 'ice',
        priceWan: 35.99,
        parts4sFactor: 2.28,
        partsShopFactor: 1.25,
        laborRate4s: 600,
        laborRateShop: 220,
        paintPanel4s: 1950,
        paintPanelShop: 700,
        oilLiters: 5.6,
        cylinders: 4,
        tireSize: 19,
        defaultPaint: 'metallic',
        hasLidar: false,
        seats: 5,
        warrantyNote: '2.0T+48V轻混架构，1万公里保养一次；雷神之锤LED大灯与安全系统传感件原厂件价格较高。'
      }
    ]
  },
  {
    id: 'porsche',
    name: '保时捷',
    en: 'Porsche',
    tier: 'super_luxury',
    models: [
      {
        id: 'porsche-macan',
        name: '保时捷 Macan',
        powertrain: 'ice',
        priceWan: 57.8,
        parts4sFactor: 3.6,
        partsShopFactor: 1.95,
        laborRate4s: 1080,
        laborRateShop: 360,
        paintPanel4s: 4000,
        paintPanelShop: 1350,
        oilLiters: 5.5,
        cylinders: 4,
        tireSize: 20,
        defaultPaint: 'metallic',
        hasLidar: false,
        seats: 5,
        warrantyNote: '超豪华品牌4S工时费超1,000元/时，4S小保养约2,800~3,500元；出保后选择专业保时捷/德系专修厂可省一半以上。'
      },
      {
        id: 'porsche-taycan',
        name: '保时捷 Taycan',
        powertrain: 'bev',
        priceWan: 91.8,
        parts4sFactor: 4.1,
        partsShopFactor: 2.25,
        laborRate4s: 1150,
        laborRateShop: 380,
        paintPanel4s: 4500,
        paintPanelShop: 1500,
        oilLiters: 0,
        cylinders: 0,
        tireSize: 20,
        defaultPaint: 'pearl',
        hasLidar: false,
        seats: 4,
        warrantyNote: '800V高压性能纯电平台，常规保养每2年/3万公里一次；外观件、碳陶/高性能制动件与20/21寸性能胎极贵。'
      }
    ]
  }
];

export function getAllVehicles() {
  const list = [];
  for (const brand of VEHICLE_BRANDS) {
    const brandShort = brand.name.replace(/汽车$/, '');
    for (const model of brand.models) {
      const fullName =
        model.name.startsWith(brand.name) || model.name.startsWith(brandShort)
          ? model.name
          : `${brand.name} ${model.name}`;
      list.push({
        ...model,
        brandId: brand.id,
        brandName: brand.name,
        brandEn: brand.en,
        brandTier: brand.tier,
        fullName
      });
    }
  }
  return list;
}

export function getVehicleById(id) {
  return getAllVehicles().find((v) => v.id === id) || getAllVehicles()[0];
}
