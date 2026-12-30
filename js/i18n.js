/**
 * 国际化 (i18n: zh-CN / en) 与币种格式化工具 (CNY ¥ / USD $)
 * 支持：URL ?lang=zh|en、localStorage 持久化、浏览器语言自动识别与动态 SEO 元信息更新
 */

export const SUPPORTED_LANGS = ['zh', 'en'];
export const USD_EXCHANGE_RATE = 7.2; // 1 USD ≈ 7.2 CNY（用于英文/美元估算切换）

export const CURRENCIES = {
  CNY: { code: 'CNY', symbol: '¥', rate: 1, labelZh: '人民币 ¥', labelEn: 'CNY ¥' },
  USD: { code: 'USD', symbol: '$', rate: 1 / USD_EXCHANGE_RATE, labelZh: '美元 $', labelEn: 'USD $' }
};

export function detectInitialLang() {
  if (typeof window === 'undefined') return 'zh';
  try {
    const params = new URLSearchParams(window.location.search);
    const qLang = (params.get('lang') || '').toLowerCase();
    if (qLang.startsWith('en')) return 'en';
    if (qLang.startsWith('zh')) return 'zh';

    const saved = localStorage.getItem('vpc_lang');
    if (saved === 'en' || saved === 'zh') return saved;

    const nav = (navigator.language || '').toLowerCase();
    if (nav.startsWith('zh')) return 'zh';
    if (nav.startsWith('en')) return 'en';
  } catch {
    // ignore storage errors
  }
  return 'zh';
}

export function detectInitialCurrency(lang) {
  if (typeof window === 'undefined') return lang === 'en' ? 'USD' : 'CNY';
  try {
    const saved = localStorage.getItem('vpc_currency');
    if (saved === 'CNY' || saved === 'USD') return saved;
  } catch {
    // ignore
  }
  return lang === 'en' ? 'USD' : 'CNY';
}

export function convertFromCny(cnyAmount, currencyCode = 'CNY') {
  const cur = CURRENCIES[currencyCode] || CURRENCIES.CNY;
  return Math.round((Number(cnyAmount) || 0) * cur.rate);
}

export function convertToCny(displayAmount, currencyCode = 'CNY') {
  const cur = CURRENCIES[currencyCode] || CURRENCIES.CNY;
  return Math.round((Number(displayAmount) || 0) / cur.rate);
}

export function formatMoney(cnyAmount, currencyCode = 'CNY') {
  const cur = CURRENCIES[currencyCode] || CURRENCIES.CNY;
  const val = convertFromCny(cnyAmount, currencyCode);
  const locale = currencyCode === 'USD' ? 'en-US' : 'zh-CN';
  return `${cur.symbol}${val.toLocaleString(locale)}`;
}

export function formatPriceTag(priceWan, lang = 'zh', currencyCode = 'CNY') {
  if (currencyCode === 'USD' || lang === 'en') {
    const usdK = Math.round((priceWan * 10000) / USD_EXCHANGE_RATE / 1000);
    return lang === 'en' ? `~$${usdK}k` : `约 $${usdK}k`;
  }
  return `约 ${priceWan}万`;
}

export function pickText(obj, lang = 'zh') {
  if (obj == null) return '';
  if (typeof obj === 'string') return obj;
  return obj[lang] ?? obj.zh ?? obj.en ?? '';
}

export const UI_STRINGS = {
  zh: {
    siteTitle: '车算通 · 汽车保养维修与出险费用计算器',
    siteSubtitle: '覆盖国内外主流燃油 / 纯电 / 混动增程车型 · 4S店与修理厂透明公式对比',
    seoTitle: '车算通 · 国内外油车与新能源保养、换件、钣喷与出险费用计算器（4S店 vs 修理厂）',
    seoDesc: '透明对比国内外120款主流燃油车、纯电与混动车型在4S店与独立修理厂的定期小保养/大保养、换轮胎轮毂与故障换件、漆面剐蹭钣金修复及出险后3年保费增长决策费用。',
    toggleFormulasOn: '详细算式：开',
    toggleFormulasOff: '详细算式：关',
    togglePickerCollapse: '收起车型库',
    togglePickerExpand: '切换品牌 / 车型',
    searchVehiclePlaceholder: '搜索品牌或车型（如 比亚迪、Tesla、宝马、RAV4）...',
    allOrigins: '全部车系',
    allPowertrains: '全部动力',
    modelsCount: (n) => `共 ${n} 款`,
    noVehicleMatch: (q) => `未找到匹配「${q}」的车型，可尝试搜索品牌名如 丰田、Toyota、比亚迪、BYD、奔驰、Tesla。`,
    specPrice: '参考车价',
    specLabor4s: '4S工时',
    specLaborShop: '修理厂工时',
    specTire: '原厂胎',
    specOil: '机油量',
    specNoOil: '无发动机机油',
    perHour: '/时',
    inchUnit: '寸',
    paintBaseLabel: '4S单面漆',
    warrantyTipTitle: '养车提示：',

    tabs: {
      maintenance: { title: '定期保养', sub: '小保 / 大保 / 按里程' },
      parts: { title: '故障与换件', sub: '轮胎 / 轮毂 / 大灯 / 三电' },
      paint: { title: '漆面与钣金', sub: '车身点选 / 划痕分级' },
      insurance: { title: '出险保费计算', sub: 'NCD涨价 / 自费vs出险' },
      compare: { title: '油电养车对比', sub: '3年6万公里全周期' }
    },

    maint: {
      heading: (name, pt) => `定期保养费用明细（${name} · ${pt}）`,
      descBev: '纯电车型无需更换机油、机滤与火花塞，保养主要围绕三电检查、空调滤芯、刹车油与减速器油。',
      descPhev: '混动/增程车型需同时关注发动机定期换油保养与三电系统检查。',
      descIce: '可按小保养/大保养快捷勾选，或直接选择当前公里数智能匹配该里程必换项。',
      syncBtn: (n) => `同步已选 ${n} 项到右侧总单`,
      mileageLabel: '当前行驶里程：',
      kpiDealer: '4S店 / 官方售后合计',
      kpiDealerBadge: '原厂件+4S工时',
      kpiShop: '修理厂 / 连锁养车合计',
      kpiShopBadge: '大牌配套件',
      kpiSave: '选择修理厂预计节省',
      kpiPartsLabor: (p, l) => `配件 ${p} + 工时 ${l}`,
      kpiSaveSub: (pct, count) => `较 4S店 便宜约 <strong>${pct}%</strong> · 已勾选 ${count} 项`,
      colCheck: '选',
      colItem: '保养项目与计算公式',
      colInterval: '建议周期',
      colDealer: '4S店预估',
      colShop: '修理厂预估',
      colDiff: '差价',
      formula4sTag: '4S算式：',
      formulaShopTag: '修理厂：',
      partsShort: '件',
      laborShort: '工',
      saveBadge: (val) => `省 ${val}`
    },

    parts: {
      heading: '故障维修与事故零部件换件计算',
      desc: '涵盖换轮胎/轮毂、刹车片盘、电瓶、大灯保险杠、风挡雷达与三电部件；点击「加入总单」即可组合累加。',
      searchPlaceholder: '搜轮胎、大灯、电池、Tire...',
      tireSpecTitle: '轮胎核算规格：',
      tireSizeLabel: '轮毂寸数',
      tireSizeDefault: '（原厂默认）',
      tireGradeLabel: '修理厂/网购胎档次',
      colItem: '零部件与计算过程',
      colQty: '数量',
      colDealer: '4S店原厂预估',
      colShop: '修理厂预估',
      colAction: '操作',
      noMatch: '未找到匹配零部件，请切换分类或清空搜索关键词。',
      lidarBadge: '本车常见配置',
      saveHint: (pct) => `修理厂省 ${pct}%`,
      diffHint: (val) => `差价 ${val}`,
      addedBtn: '已加入 ✓',
      addBtn: '+ 加入总单'
    },

    paint: {
      heading: '漆面剐蹭、划痕与钣金修复费用计算',
      desc: '直接在左侧车身图点选剐蹭部位，按损伤程度和车漆类型自动按「面数」透明核算 4S店与修理厂报价。',
      syncBtn: (n) => `将已选 ${n} 个部位加入右侧总单`,
      mapHint: (n) => `点击车身部位选择 / 取消受损面（已选 <strong>${n}</strong> 处）`,
      stepSeverity: '1. 选择划痕与凹陷损伤程度',
      stepPaintType: '2. 确认车身车漆工艺类型',
      tipPrefix: '省钱建议：',
      kpiDealer: '4S店原厂钣喷',
      kpiDealerSub: (w) => `折合 ${w} 标准面`,
      kpiShop: '专业钣喷修理厂',
      kpiShopSub: '同工艺烤漆房',
      kpiSave: '修理厂可节省',
      kpiSaveSub: (pct) => `节省比例约 <strong>${pct}%</strong>`,
      emptyHint: '请在左侧车身图点击至少一个剐蹭部位开始计算。',
      colPanel: '受损部位与算式明细',
      colWeight: '面数',
      colDealer: '4S店',
      colShop: '修理厂',
      panelUnit: '面',
      tag4s: '4S：',
      tagShop: '修理厂：'
    },

    insurance: {
      heading: '出险后保费涨幅 & 「自费 vs 出险」3年总账决策器',
      desc: '基于无赔款优待系数（NCD）与交强险/第三方险浮动规则，算清未来 3 年累计多交保费与盈亏临界线。',
      resetBtn: '按当前车型重置参考保费',
      repairLabel: '本次预估维修 / 赔偿总金额',
      repairHint: '决定是否值得报保险',
      fill4sBtn: (v) => `填入总单4S价 (${v})`,
      fillShopBtn: (v) => `填入总单修理厂价 (${v})`,
      fillEmptyHint: '提示：在左侧添加换件或喷漆后可一键填入维修额',
      premLabel: '去年 / 本年实缴商业险保费',
      premHint: '不含交强险/强制险',
      premAutoHint: (name, pt) => `已按 ${name}（${pt}）自动预估，可按保单实际金额修改`,
      historyLabel: '本次事故前的历史未出险记录',
      priorClaimsLabel: '本保单年度此前已出险次数',
      priorOpt0: '0 次（本次将是本年第 1 次出险）',
      priorOpt1: '已出险 1 次（本次将是第 2 次，保费大涨）',
      priorOpt2: '已出险 2 次（本次将是第 3 次，高风险）',
      chk3rdParty: '涉及第三方车损/财损（动用交强险/三者险）',
      chkSevere: '涉及第三方人伤/严重事故责任（强制险次年 +30%）',
      autonomyLabel: '次年自主定价系数收紧：',
      autonomyIce: '（油车常见）',
      autonomyEv: '（新能源常见）',
      breakEvenBadge: (v) => `盈亏临界维修线：${v}`,
      kpiYear1: '明年（第1年）直接多交',
      kpi3Yr: '未来 3 年累计多交保费',
      kpi3YrSub: (c, j) => `商业险 +${c} · 交强险 +${j}`,
      kpiNetClaim: '走保险净减损',
      kpiNetSelf: '自费净节省',
      kpiNetSub: (r) => `对比维修费 ${r} 与 3年涨幅`,
      colYear: '保单年度',
      colNcd: '商业险 NCD 变化',
      colPlanA: '方案A：自费不出险',
      colPlanB: '方案B：本次出险',
      colDiff: '当年多交',
      barSelf: '自费',
      barClaim: '出险',
      commLabel: '商业险：',
      jqxLabel: '交强险：',
      commShort: '商',
      jqxShort: '交',
      stepsHeading: '透明计算推导过程（每一步都看得清）'
    },

    compare: {
      heading: '同价位 油车 vs 混动/增程 vs 纯电 · 3年 / 6万公里维保对比',
      desc: '直观对比 6 次定期大小保养（4S店 & 修理厂）、常规易损件（4条胎+刹车片）与 3 年车险综合支出。',
      b12: '10~15万级',
      b20: '20~25万级',
      b35: '30~40万级',
      mMaint4s: '6万公里保养（全4S店）',
      mMaintShop: '6万公里保养（修理厂）',
      mWearIce: '常规易损（4条胎+前刹车片）',
      mWearEv: '常规易损（4条胎·省刹车片）',
      mIns: '3年车险参考（无出险）',
      mGrand4s: '3年维保+保险合计(4S)',
      mGrandShop: '3年维保+保险合计(修理厂)',
      switchBtn: '切换到此车型详细测算 →',
      takeawayTitle: '油车与新能源维保核心规律总结',
      takeaways: [
        {
          t: '1. 常规保养：纯电最省，混动居中，豪华油车最贵',
          d: '纯电车免换机油、机滤、火花塞与变速箱油，6万公里常规保养费通常仅为同级燃油车的 25%~40%。'
        },
        {
          t: '2. 易损与保险：新能源轮胎与保费略高，刹车片极省',
          d: '新能源车因自重大、轮胎寸数大且零整比高，3年保费与换胎成本普遍高于同价位油车；但强动能回收使刹车片寿命往往翻倍。'
        },
        {
          t: '3. 4S店 vs 修理厂：豪华车差价最大，出保后去专修店可省一半',
          d: '常规易损件（轮胎、电瓶、滤芯、喷漆）在专业修理厂或连锁养车店性价比极高；涉及三电质保定保、智驾雷达标定建议优先官方售后。'
        }
      ]
    },

    summary: {
      heading: '当前费用汇总单',
      countLabel: (n) => `已加入 ${n} 项`,
      clearBtn: '清空',
      dealerLabel: '4S店 / 官方售后',
      shopLabel: '修理厂 / 连锁养车',
      savingsLabel: '修理厂预计最多可省',
      emptyHtml: '当前清单为空。<br />在左侧勾选保养项、添加故障换件或点选车身漆面，即可在此自动生成 4S店 vs 修理厂透明总报价单。',
      catMaint: '定期保养',
      catParts: '故障与换件',
      catPaint: '漆面与钣金',
      syncInsBtn: '带入「出险 vs 自费」决策计算',
      copyBtn: '复制文字报价单',
      printBtn: '打印 / 存PDF',
      mobViewBtn: '查看总清单',
      mobSummary: (n, sav) => `已选 ${n} 项 · 可省 ${sav}`,
      removeTitle: '移出清单',
      dealerPrefix: '4S：',
      shopPrefix: '修理厂：',
      printHeading: '车算通 · 车辆保养维修费用预估明细单',
      printMeta: (name, pt, city, date) => `车型：${name}（${pt}） | 地区档次：${city} | 生成日期：${date}`
    },

    faq: {
      heading: '常见问题与计算说明（FAQ）',
      items: [
        {
          q: '4S店和独立修理厂/连锁养车店的保养与维修差价有多大？',
          a: '主流家用合资与国产车在修理厂保养或喷漆通常可节省 35%～50%；奔驰、宝马、奥迪、保时捷等豪华品牌因 4S 工时费（¥580～1,150/时）与原厂零整比高，出保后在专修厂通常可省 45%～65%。'
        },
        {
          q: '纯电车（BEV）、混动/增程（PHEV）和燃油车（ICE）保养区别是什么？',
          a: '纯电车没有发动机与传统变速箱，免换机油、机滤、火花塞，6万公里常规保养仅需油车的 25%～40%；混动/增程车既需按发动机运行里程更换机油机滤，也需做三电系统检查。'
        },
        {
          q: '发生漆面剐蹭或小碰撞，多少钱以内自费比走保险更划算？',
          a: '出险不仅影响明年保费，还会打断连续未出险的 NCD 优惠阶梯，导致未来 3 年累计多交保费。一般家用车连续 2～3 年未出险时，维修额低于 3 年累计保费涨幅（常见约 ¥2,000～¥4,500）建议修理厂自费更省钱，可在上方「出险保费计算」模块精确测算。'
        },
        {
          q: '本网站的国内外车型定价与币种切换是如何核算的？',
          a: '每款车型均基于品牌档次、原厂零整比系数、标准工时单价、机油升数、轮毂寸数与车漆工艺透明核算；切换中英文或人民币（¥）/美元（$）时，所有明细与公式均实时联动重算。'
        }
      ]
    },

    footerLeft: '车算通 · 全球油车与新能源保养维修及出险费用透明估算工具（支持中英双语 & 4S店/修理厂对比）',
    footerRight: '注：实际报价可能因地区门店促销、原厂配件批次与实车拆检结果浮动，仅供参考对比。',

    toasts: {
      cleared: '已清空当前费用汇总单',
      needItemForIns: '请先在左侧添加至少一项维修或保养项目',
      syncedIns: (v) => `已将 4S店总计 ${v} 带入出险划算计算`,
      switchedVehicle: (name, pt) => `已切换车型：${name}（${pt}），所有价格已重新核算`,
      syncedMaint: (n) => `已将 ${n} 项定期保养同步到右侧总单`,
      removedPart: '已从总单中移除该零部件',
      addedPart: '已加入右侧费用总单',
      needPanel: '请先在车身图上点击至少一个受损部位',
      syncedPaint: (n) => `已将 ${n} 个部位钣喷方案同步到右侧总单`,
      resetIns: (name, v) => `已重置为 ${name} 参考保费 ${v}`,
      copyEmpty: '当前清单为空，暂无可复制的报价内容',
      copied: '已复制清晰文字报价单到剪贴板'
    }
  },

  en: {
    siteTitle: 'AutoCost Calc · Vehicle Maintenance, Repair & Insurance Calculator',
    siteSubtitle: '120 Global & Chinese ICE / EV / Hybrid Models · Transparent Dealership vs. Independent Shop Formulas',
    seoTitle: 'AutoCost Calc · Car Maintenance, Repair, Paint & Insurance Claim Cost Calculator (Dealer vs Shop)',
    seoDesc: 'Compare transparent dealership vs. independent repair shop costs across 120 global & Chinese gas, EV, and hybrid models: minor/major service, tires & rims, collision parts, scratch paint repair, and 3-year insurance claim impact.',
    toggleFormulasOn: 'Formulas: ON',
    toggleFormulasOff: 'Formulas: OFF',
    togglePickerCollapse: 'Hide Models',
    togglePickerExpand: 'Switch Make / Model',
    searchVehiclePlaceholder: 'Search make/model (Toyota, Tesla, BYD, BMW)...',
    allOrigins: 'All Regions',
    allPowertrains: 'All Powertrains',
    modelsCount: (n) => `${n} models`,
    noVehicleMatch: (q) => `No vehicles matched "${q}". Try searching Toyota, Tesla, BYD, BMW, Honda, or Porsche.`,
    specPrice: 'MSRP',
    specLabor4s: 'Dealer Labor',
    specLaborShop: 'Shop Labor',
    specTire: 'OEM Wheel',
    specOil: 'Oil Capacity',
    specNoOil: 'No Engine Oil',
    perHour: '/hr',
    inchUnit: '"',
    paintBaseLabel: 'Dealer/Panel',
    warrantyTipTitle: 'Ownership Note: ',

    tabs: {
      maintenance: { title: 'Maintenance', sub: 'Minor / Major / Mileage' },
      parts: { title: 'Repairs & Parts', sub: 'Tires / Rims / Lights / EV' },
      paint: { title: 'Paint & Body', sub: 'Click Car Map / Severity' },
      insurance: { title: 'Claim vs Cash', sub: '3-Yr Premium Impact' },
      compare: { title: 'ICE vs EV', sub: '3-Yr / 60k km Lifecycle' }
    },

    maint: {
      heading: (name, pt) => `Routine Maintenance Breakdown (${name} · ${pt})`,
      descBev: 'Battery EVs require no engine oil, oil filters, or spark plugs—service focuses on HV battery diagnostics, cabin filter, brake fluid, and gear oil.',
      descPhev: 'Hybrids / PHEVs / EREVs combine periodic engine oil service with high-voltage EV system inspection.',
      descIce: 'Pick a service package or select your current odometer mileage to auto-select recommended items.',
      syncBtn: (n) => `Sync ${n} Items to Sheet`,
      mileageLabel: 'Odometer Mileage:',
      kpiDealer: 'Authorized Dealer / 4S',
      kpiDealerBadge: 'OEM Parts + Labor',
      kpiShop: 'Independent Shop / Chain',
      kpiShopBadge: 'OES / Quality Parts',
      kpiSave: 'Est. Independent Savings',
      kpiPartsLabor: (p, l) => `Parts ${p} + Labor ${l}`,
      kpiSaveSub: (pct, count) => `Save approx. <strong>${pct}%</strong> vs dealer · ${count} selected`,
      colCheck: 'Pick',
      colItem: 'Service Item & Formula',
      colInterval: 'Interval',
      colDealer: 'Dealership',
      colShop: 'Indep. Shop',
      colDiff: 'Savings',
      formula4sTag: 'Dealer: ',
      formulaShopTag: 'Shop: ',
      partsShort: 'P:',
      laborShort: 'L:',
      saveBadge: (val) => `Save ${val}`
    },

    parts: {
      heading: 'Wear, Fault & Collision Parts Cost Estimator',
      desc: 'Covers tires, wheel rims, brakes, 12V batteries, bumpers, LED/matrix headlights, windshields, ADAS/LiDAR sensors, and EV components.',
      searchPlaceholder: 'Search tire, headlight, battery...',
      tireSpecTitle: 'Tire Pricing Config:',
      tireSizeLabel: 'Wheel Size',
      tireSizeDefault: ' (OEM)',
      tireGradeLabel: 'Shop Tire Tier',
      colItem: 'Component & Formula Breakdown',
      colQty: 'Qty',
      colDealer: 'Dealership (OEM)',
      colShop: 'Indep. Shop',
      colAction: 'Action',
      noMatch: 'No matching parts found. Try switching categories or clearing search.',
      lidarBadge: 'Common on Model',
      saveHint: (pct) => `Shop saves ${pct}%`,
      diffHint: (val) => `Diff ${val}`,
      addedBtn: 'Added ✓',
      addBtn: '+ Add'
    },

    paint: {
      heading: 'Paint Scratch, Scuff & Dent Bodywork Estimator',
      desc: 'Click damaged body panels directly on the interactive top-down car diagram to calculate transparent per-panel dealer vs. body shop costs.',
      syncBtn: (n) => `Add ${n} Panel(s) to Sheet`,
      mapHint: (n) => `Click body panels to select / deselect (<strong>${n}</strong> selected)`,
      stepSeverity: '1. Select Scratch / Dent Severity',
      stepPaintType: '2. Confirm Factory Paint Finish',
      tipPrefix: 'Pro Tip: ',
      kpiDealer: 'Dealer Body Shop',
      kpiDealerSub: (w) => `${w} std. panel units`,
      kpiShop: 'Independent Body Shop',
      kpiShopSub: 'Bake-booth refinish',
      kpiSave: 'Est. Shop Savings',
      kpiSaveSub: (pct) => `Approx. <strong>${pct}%</strong> cheaper`,
      emptyHint: 'Click at least one body panel on the car diagram to begin.',
      colPanel: 'Damaged Panel & Formula',
      colWeight: 'Units',
      colDealer: 'Dealer',
      colShop: 'Shop',
      panelUnit: '×',
      tag4s: 'Dealer: ',
      tagShop: 'Shop: '
    },

    insurance: {
      heading: 'Insurance Claim Impact & Cash vs. Claim 3-Year Calculator',
      desc: 'Models No-Claim Discount (NCD) step loss and mandatory liability surcharge over 3 renewal years to find your exact break-even repair threshold.',
      resetBtn: 'Reset to Vehicle Baseline',
      repairLabel: 'Estimated Repair / Claim Amount',
      repairHint: 'Used to compare against 3-yr surcharge',
      fill4sBtn: (v) => `Use Sheet Dealer (${v})`,
      fillShopBtn: (v) => `Use Sheet Shop (${v})`,
      fillEmptyHint: 'Tip: Add parts or paint panels to one-click fill total cost',
      premLabel: 'Current Annual Comprehensive Premium',
      premHint: 'Excludes mandatory liability',
      premAutoHint: (name, pt) => `Auto-estimated for ${name} (${pt}); edit to match your policy`,
      historyLabel: 'Claims-Free History Before This Incident',
      priorClaimsLabel: 'Prior Claims Already Filed This Policy Year',
      priorOpt0: '0 prior claims (1st claim this year)',
      priorOpt1: '1 prior claim (2nd claim — major hike)',
      priorOpt2: '2 prior claims (3rd claim — high risk)',
      chk3rdParty: 'Involves 3rd-party property damage (triggers liability)',
      chkSevere: 'Involves bodily injury / major liability (+30% next yr)',
      autonomyLabel: 'Next-Yr Underwriting Surcharge:',
      autonomyIce: ' (Typical ICE)',
      autonomyEv: ' (Typical EV)',
      breakEvenBadge: (v) => `Break-Even Line: ${v}`,
      kpiYear1: 'Year 1 Direct Increase',
      kpi3Yr: '3-Year Cumulative Extra Premium',
      kpi3YrSub: (c, j) => `Comp +${c} · Liability +${j}`,
      kpiNetClaim: 'Net Gain by Claiming',
      kpiNetSelf: 'Net Savings Paying Cash',
      kpiNetSub: (r) => `Repair ${r} vs 3-yr surcharge`,
      colYear: 'Renewal Year',
      colNcd: 'NCD / Rate Shift',
      colPlanA: 'Plan A: Pay Cash',
      colPlanB: 'Plan B: File Claim',
      colDiff: 'Extra Paid',
      barSelf: 'Cash',
      barClaim: 'Claim',
      commLabel: 'Comp: ',
      jqxLabel: 'Liab: ',
      commShort: 'C:',
      jqxShort: 'L:',
      stepsHeading: 'Step-by-Step Transparent Calculation'
    },

    compare: {
      heading: 'Same-Budget Gas (ICE) vs. Hybrid vs. EV · 3-Year / 60,000 km Comparison',
      desc: 'Side-by-side comparison of 6 scheduled services (dealer & shop), common wear parts (4 tires + brake pads), and 3-year baseline insurance.',
      b12: 'Economy (~$18k)',
      b20: 'Mid-Size (~$32k)',
      b35: 'Luxury (~$50k)',
      mMaint4s: '60k km Service (Dealership)',
      mMaintShop: '60k km Service (Indep. Shop)',
      mWearIce: 'Wear Items (4 Tires + Front Pads)',
      mWearEv: 'Wear Items (4 Tires · Regen Saves Pads)',
      mIns: '3-Yr Baseline Insurance (No Claims)',
      mGrand4s: '3-Yr Total (Dealership)',
      mGrandShop: '3-Yr Total (Indep. Shop)',
      switchBtn: 'Inspect This Vehicle →',
      takeawayTitle: 'Key Ownership Cost Takeaways (ICE vs. EV)',
      takeaways: [
        {
          t: '1. Routine Maintenance: EVs Cost 60–75% Less Than Gas Cars',
          d: 'Without engine oil, spark plugs, or multi-speed transmission fluid, BEV 60,000 km routine service is typically only 25%–40% of a comparable gas car.'
        },
        {
          t: '2. Tires & Insurance: EVs Run Higher, Brake Pads Last Twice as Long',
          d: 'Heavier EV curb weight, larger wheels, and higher collision part costs push tire and insurance costs above ICE peers, while regenerative braking drastically extends brake pad life.'
        },
        {
          t: '3. Dealer vs. Independent Shop: Luxury Brands Have the Biggest Gap',
          d: 'Out-of-warranty luxury models save 45%–65% at specialist shops on wear items and bodywork; keep official service for HV battery warranties and ADAS/LiDAR calibrations.'
        }
      ]
    },

    summary: {
      heading: 'Cost Estimate Sheet',
      countLabel: (n) => `${n} item(s) added`,
      clearBtn: 'Clear',
      dealerLabel: 'Dealership / 4S',
      shopLabel: 'Indep. Shop',
      savingsLabel: 'Est. Max Savings at Shop',
      emptyHtml: 'Your estimate sheet is empty.<br />Check maintenance items, add fault parts, or click car panels on the left to build a transparent side-by-side quote.',
      catMaint: 'Maintenance',
      catParts: 'Repairs & Parts',
      catPaint: 'Paint & Body',
      syncInsBtn: 'Analyze Claim vs. Cash Decision',
      copyBtn: 'Copy Text Quote',
      printBtn: 'Print / PDF',
      mobViewBtn: 'View Sheet',
      mobSummary: (n, sav) => `${n} items · Save ${sav}`,
      removeTitle: 'Remove item',
      dealerPrefix: 'Dealer: ',
      shopPrefix: 'Shop: ',
      printHeading: 'AutoCost Calc · Vehicle Maintenance & Repair Cost Estimate',
      printMeta: (name, pt, city, date) => `Vehicle: ${name} (${pt}) | Region Tier: ${city} | Date: ${date}`
    },

    faq: {
      heading: 'Frequently Asked Questions & Methodology',
      items: [
        {
          q: 'How much cheaper is an independent repair shop compared to an authorized 4S dealership?',
          a: 'For mainstream economy and mid-size cars, reputable independent shops typically save 35%–50% on routine maintenance, tires, and bodywork. For luxury brands (Mercedes-Benz, BMW, Audi, Porsche), specialist shops can save 45%–65% once out of warranty.'
        },
        {
          q: 'How does EV maintenance differ from gas (ICE) and hybrid/PHEV vehicles?',
          a: 'Battery EVs eliminate engine oil, oil filters, air filters, spark plugs, and multi-speed transmission fluid, cutting scheduled maintenance by 60%–75%. Plug-in hybrids (PHEV/EREV) require both periodic engine oil service and high-voltage EV inspections.'
        },
        {
          q: 'When should I pay cash for a scratch or minor fender-bender instead of filing an insurance claim?',
          a: 'Filing a claim resets your No-Claim Discount (NCD) ladder across multiple renewal years. If the repair cost is below your 3-year cumulative premium increase (shown in our Claim vs. Cash calculator), paying out-of-pocket at a body shop usually saves money overall.'
        },
        {
          q: 'How are prices calculated across global models and currencies?',
          a: 'Every model uses transparent brand OEM parts multipliers, hourly labor benchmarks, engine oil capacity, wheel diameter, and paint finish factors. Switching between Chinese/English or CNY (¥) / USD ($) recalculates every line item and formula live.'
        }
      ]
    },

    footerLeft: 'AutoCost Calc · Global ICE & EV Maintenance, Parts, Paint & Insurance Cost Estimator (EN / 中文)',
    footerRight: 'Note: Estimates reflect market averages for transparent comparison; actual shop quotes vary by region, parts batch, and physical inspection.',

    toasts: {
      cleared: 'Estimate sheet cleared',
      needItemForIns: 'Add at least one service or repair item first',
      syncedIns: (v) => `Loaded dealer total ${v} into Claim vs. Cash calculator`,
      switchedVehicle: (name, pt) => `Switched to ${name} (${pt}) — all prices updated`,
      syncedMaint: (n) => `Synced ${n} maintenance item(s) to estimate sheet`,
      removedPart: 'Removed part from estimate sheet',
      addedPart: 'Added part to estimate sheet',
      needPanel: 'Click at least one panel on the car diagram first',
      syncedPaint: (n) => `Synced ${n} bodywork panel(s) to estimate sheet`,
      resetIns: (name, v) => `Reset baseline premium for ${name} to ${v}`,
      copyEmpty: 'Estimate sheet is empty',
      copied: 'Copied formatted quote to clipboard'
    }
  }
};

export function updatePageSeo(lang) {
  if (typeof document === 'undefined') return;
  const s = UI_STRINGS[lang] || UI_STRINGS.zh;
  document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
  document.title = s.seoTitle;

  const setMeta = (selector, value) => {
    const el = document.querySelector(selector);
    if (el) el.setAttribute('content', value);
  };
  setMeta('meta[name="description"]', s.seoDesc);
  setMeta('meta[property="og:title"]', s.seoTitle);
  setMeta('meta[property="og:description"]', s.seoDesc);
  setMeta('meta[property="og:locale"]', lang === 'en' ? 'en_US' : 'zh_CN');
  setMeta('meta[name="twitter:title"]', s.seoTitle);
  setMeta('meta[name="twitter:description"]', s.seoDesc);

  // Sync URL query param without reloading
  try {
    const url = new URL(window.location.href);
    url.searchParams.set('lang', lang);
    window.history.replaceState({}, '', url.toString());
  } catch {
    // ignore in restricted contexts
  }
}
