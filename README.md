# 车算通 · AutoCost Calc (`VehiclePartsCost`)

一个支持 **中英双语国际化（i18n: `zh-CN` / `en`）**、**人民币（¥）/ 美元（$）双币种切换** 与完整 **SEO 优化** 的全球油车/新能源保养、零部件换件、漆面剐蹭钣金与出险保费增长费用计算网站，透明对比 **4S店 / 官方售后** 与 **独立修理厂 / 连锁养车店** 的每一项算式与差价。

- **Google Cloud Run 专属域名**：https://vehicle-parts-cost.cloud.run
- **GitHub Pages 静态托管**：https://sonicsunsky.github.io/VehiclePartsCost/

## 核心特性

1. **国内外 120 款主流油车 / 新能源车型全覆盖**（[data/vehicles.js](./data/vehicles.js)）
   - 涵盖 30+ 主流品牌集团、120 款全球与国内热销燃油（ICE）、纯电（BEV）、混动/增程（PHEV/HEV/EREV）车型。
   - 覆盖 6 大车系地区一键筛选：**中国品牌**（比亚迪、小米、理想、问界、蔚来/乐道、小鹏、吉利/极氪/领克、长安/深蓝/阿维塔、奇瑞/智界、长城/坦克/魏牌、零跑、五菱/名爵/智己、广汽埃安/传祺）、**日系**（丰田、本田、日产、马自达、斯巴鲁、雷克萨斯）、**德系**（大众、奔驰、宝马、奥迪、保时捷）、**美系**（特斯拉、福特、别克/雪佛兰/凯迪拉克、Jeep/Rivian/Lucid）、**韩系**（现代、起亚、捷尼赛思）以及 **欧系**（沃尔沃、路虎/MINI、标致/雪铁龙、阿尔法·罗密欧/玛莎拉蒂）。
2. **完整中英双语 i18n & 币种联动**（[js/i18n.js](./js/i18n.js)）
   - 支持头部一键切换 **中文 / EN** 及 **¥ CNY / $ USD**，自动同步 `?lang=zh|en` URL 参数与 `localStorage`。
   - 全部车型名、养车提示、保养与配件算式、交互式 SVG 车身图标注、3 年保费推导公式、FAQ、报价复制文本与打印 PDF 均全量中英双语。
3. **五大核心费用计算模块**
   - **定期保养**：小保/中保/大保套餐与 1万～10万公里智能匹配，自动区分油车换机油火花塞与纯电三电专检。
   - **故障与换件**：轮胎（16"～21" 分档核算）、蘑菇钉补胎、轮毂翻新/换新、刹车片盘、12V电瓶、保险杠、LED/矩阵大灯、风挡玻璃、毫米波/激光雷达、充电口与电池护板。
   - **漆面与钣金**：交互式俯视 SVG 车身选面图 + 4 级划痕凹陷程度 + 4 种车漆工艺。
   - **出险保费计算**：基于 NCD 无赔款优待系数与交强险浮动模型，算清未来 3 年累计多交保费与「自费 vs 出险」盈亏临界线。
   - **油电养车对比**：3 个价位档同级油车 vs 混动 vs 纯电 3年/6万公里全周期对比。
4. **完整 SEO 基础设施**
   - 双语 `<title>` / `<meta description>` / `<link rel="canonical">` / `hreflang="zh-CN" | "en" | "x-default"`
   - Open Graph + Twitter Card + [og-image.svg](./og-image.svg)
   - `WebApplication` + `FAQPage` JSON-LD 结构化数据与语义化 FAQ 区块
   - [robots.txt](./robots.txt)、双语 [sitemap.xml](./sitemap.xml) 与 [manifest.webmanifest](./manifest.webmanifest)

## 本地运行与测试

```bash
# 运行 120 款车型与双语计算引擎单元测试
node tests/calculator.test.mjs

# 启动零依赖 Node.js 22 静态服务（默认端口 8080）
npm start
```
