/**
 * @file 示例数据（先写死在 JS 里，后续可轻松迁移到 JSON）
 * @description
 * - 记录字段尽量通用：食谱/旅行/观鸟/植物复用同一套渲染
 * - 图片默认使用内置 SVG 渐变占位（无需外部图片即可看见效果）
 */

/* global window */

/**
 * @typedef {"recipes"|"travel"|"birds"|"plants"} Category
 */

/**
 * @typedef ItemMeta
 * @property {string=} date 日期（如 2026-01-01）
 * @property {string=} place 地点
 * @property {string[]=} tags 标签
 * @property {string=} mood 心情/天气
 * @property {string=} duration 用时/时长
 * @property {string=} difficulty 难度
 * @property {string=} habitat 栖息地
 */

/**
 * @typedef ItemSection
 * @property {string} title 小标题
 * @property {string[]} paragraphs 段落
 */

/**
 * @typedef Item
 * @property {string} id
 * @property {Category} category
 * @property {string} title
 * @property {string} summary
 * @property {string} cover
 * @property {string[]} images
 * @property {ItemMeta} meta
 * @property {ItemSection[]} content
 */

/**
 * 生成内置 SVG 渐变占位图（data URI）
 * @param {string} a HEX 色
 * @param {string} b HEX 色
 * @param {string} c HEX 色
 * @param {string} label 文字（会渲染在图中）
 * @returns {string}
 */
function makeSvgCover(a, b, c, label) {
  const safe = String(label).replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">` +
    `<defs>` +
    `<linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0%" stop-color="${a}" />` +
    `<stop offset="55%" stop-color="${b}" />` +
    `<stop offset="100%" stop-color="${c}" />` +
    `</linearGradient>` +
    `<radialGradient id="r" cx="30%" cy="25%" r="70%">` +
    `<stop offset="0%" stop-color="rgba(255,255,255,0.75)"/>` +
    `<stop offset="60%" stop-color="rgba(255,255,255,0.10)"/>` +
    `<stop offset="100%" stop-color="rgba(255,255,255,0)"/>` +
    `</radialGradient>` +
    `</defs>` +
    `<rect width="1200" height="800" fill="url(#g)" />` +
    `<rect width="1200" height="800" fill="url(#r)" opacity="0.9" />` +
    `<g opacity="0.18">` +
    `<circle cx="180" cy="620" r="220" fill="rgba(47,138,111,0.9)" />` +
    `<circle cx="1020" cy="260" r="260" fill="rgba(241,200,106,0.9)" />` +
    `</g>` +
    `<text x="80" y="100" font-family="ui-sans-serif, system-ui, -apple-system, PingFang SC" font-size="44" fill="rgba(20,40,35,0.72)">${safe}</text>` +
    `<text x="80" y="150" font-family="ui-sans-serif, system-ui, -apple-system, PingFang SC" font-size="22" fill="rgba(20,40,35,0.55)">natural notes</text>` +
    `</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** @type {Item[]} */
const ITEMS = [
  // 食谱
  {
    id: "recipes-forest-soup",
    category: "recipes",
    title: "醉蟹",
    summary: "陈年花雕酒浸过的大闸蟹，肉质紧实、酒香裹着蟹膏的甜。",
    cover: makeSvgCover("#d8f2ea", "#eaf6f2", "#e6f2fb", "醉蟹"),
    images: [
      makeSvgCover("#d8f2ea", "#bfe9dc", "#eaf6f2", "清洗与刷洗"),
      makeSvgCover("#eaf6f2", "#e6f2fb", "#ffffff", "泡制中的蟹壳"),
      makeSvgCover("#f1f8f5", "#d8f2ea", "#e6f2fb", "摆盘完成"),
    ],
    meta: {
      date: "2026-01-08",
      tags: ["江南味道", "花雕酒", "下饭菜"],
      duration: "1 天腌制 · 30 分钟前期处理",
      difficulty: "中等",
      mood: "等一整天，只为那一口鲜甜酒香",
    },
    content: [
      {
        title: "食材准备",
        paragraphs: [
          "全熟大闸蟹 4–6 只（提前蒸熟放凉），建议选择黄足肉满的公蟹或膏肥的母蟹。",
          "花雕酒 500–600 ml、生抽、少许老抽、冰糖、姜片、葱段、香叶、桂皮、八角、陈皮可选。",
          "点缀用：新鲜桂花/桂花蜜少许，让酒香里带一点花的甜。",
        ],
      },
      {
        title: "腌制步骤",
        paragraphs: [
          "把蒸熟放凉的蟹彻底刷洗干净，尤其是蟹壳缝隙，沥干水分备用。",
          "锅中倒入花雕酒与适量清水（大约 7:3），加入生抽、少许老抽调色，再放入香料、姜片、葱段与冰糖。",
          "小火煮开后焖 3–5 分钟关火，完全放凉再倒入密封容器，放入整只蟹浸没，放入冰箱冷藏 12–24 小时。",
        ],
      },
      {
        title: "小笔记",
        paragraphs: [
          "一定要等腌汁完全冷却再浸蟹，避免继续加热导致蟹肉老、酒香挥发太多。",
          "腌制时间越长，酒味越重；第一次可以先 12 小时，试到自己喜欢的程度。",
          "食用前可以在蟹壳上轻轻淋一点桂花蜜，蟹膏的咸鲜会被花香轻轻托起来。",
        ],
      },
    ],
  },
  {
    id: "recipes-citrus-salad",
    category: "recipes",
    title: "柑橘薄荷沙拉",
    summary: "酸甜清爽，像午后阳光透过叶子。",
    cover: makeSvgCover("#e6f2fb", "#eaf6f2", "#fff7ea", "柑橘沙拉"),
    images: [
      makeSvgCover("#fff7ea", "#e6f2fb", "#eaf6f2", "切片"),
      makeSvgCover("#eaf6f2", "#ffffff", "#e6f2fb", "拌匀"),
    ],
    meta: {
      date: "2026-01-04",
      tags: ["清爽", "快手", "维C"],
      duration: "10 分钟",
      difficulty: "非常简单",
      mood: "像一口薄荷风",
    },
    content: [
      {
        title: "搭配",
        paragraphs: ["橙子/葡萄柚/金桔任选；薄荷叶、蜂蜜、少许盐。", "可加坚果或酸奶做成更饱腹版本。"],
      },
      {
        title: "调味",
        paragraphs: ["蜂蜜 + 柠檬汁 + 少许盐，拌匀后静置 2 分钟再吃更融合。"],
      },
    ],
  },
  {
    id: "recipes-oat-latte",
    category: "recipes",
    title: "燕麦拿铁（暖雾版）",
    summary: "一杯柔软的早晨：燕麦奶的甜与咖啡的苦。",
    cover: makeSvgCover("#f1f8f5", "#eaf6f2", "#e6f2fb", "燕麦拿铁"),
    images: [
      makeSvgCover("#eaf6f2", "#ffffff", "#e6f2fb", "拉花"),
      makeSvgCover("#fff7ea", "#f1f8f5", "#eaf6f2", "杯沿"),
    ],
    meta: {
      date: "2025-12-28",
      tags: ["早餐", "咖啡", "慢生活"],
      duration: "8 分钟",
      difficulty: "简单",
      mood: "早晨的光很轻",
    },
    content: [
      {
        title: "比例",
        paragraphs: ["浓缩 1 份 + 加热燕麦奶 180ml。", "喜欢更“雾”的口感就把奶打更细。"],
      },
      {
        title: "小习惯",
        paragraphs: ["我会在杯底加一点肉桂粉，像给今天加一层松木香。"],
      },
    ],
  },

  // 旅行
  {
    id: "travel-coast-morning",
    category: "travel",
    title: "海边清晨：潮汐与雾",
    summary: "天亮前的海像一张慢慢醒来的纸。",
    cover: makeSvgCover("#e6f2fb", "#d8f2ea", "#ffffff", "海边清晨"),
    images: [
      makeSvgCover("#e6f2fb", "#cde9ff", "#ffffff", "天光"),
      makeSvgCover("#d8f2ea", "#eaf6f2", "#e6f2fb", "潮线"),
      makeSvgCover("#ffffff", "#e6f2fb", "#eaf6f2", "脚印"),
    ],
    meta: {
      date: "2026-01-01",
      place: "沿海栈道",
      tags: ["清晨", "海风", "雾"],
      duration: "2 小时",
      mood: "呼吸变得很长",
    },
    content: [
      {
        title: "路线",
        paragraphs: ["从栈道走到礁石区，尽量避开正午人潮。", "带一件薄外套，海风会把温度偷走。"],
      },
      {
        title: "记得听",
        paragraphs: ["浪声有层次：近处碎、远处沉。雾把声音也变软。"],
      },
    ],
  },
  {
    id: "travel-forest-trail",
    category: "travel",
    title: "林间小径：苔藓与光斑",
    summary: "走进树影里，时间像被叶子滤过。",
    cover: makeSvgCover("#d8f2ea", "#eaf6f2", "#f1f8f5", "林间小径"),
    images: [
      makeSvgCover("#d8f2ea", "#bfe9dc", "#eaf6f2", "苔藓"),
      makeSvgCover("#eaf6f2", "#ffffff", "#e6f2fb", "光斑"),
    ],
    meta: {
      date: "2025-12-21",
      place: "近郊森林公园",
      tags: ["徒步", "苔藓", "光"],
      duration: "3 小时",
      mood: "脚步变轻",
    },
    content: [
      {
        title: "装备",
        paragraphs: ["舒适的鞋、防风外套、一小瓶水。", "如果想记录：手机就够，别把自己背得太重。"],
      },
      {
        title: "观察",
        paragraphs: ["苔藓的颜色不是一种绿，而是一片绿。", "抬头看，光从叶缝里落下来像水。"],
      },
    ],
  },
  {
    id: "travel-dalinor-rain",
    category: "travel",
    title: "达里诺尔：五湖之后的一场暴雨",
    summary: "穿越五个湖泊，在终点被一场突如其来的暴雨与金色阳光一起拥抱。",
    cover: makeSvgCover("#e6f2fb", "#f1f8f5", "#d8f2ea", "达里诺尔"),
    images: [
      makeSvgCover("#e6f2fb", "#cde9ff", "#f1f8f5", "连绵的湖面"),
      makeSvgCover("#f1f8f5", "#eaf6f2", "#e6f2fb", "雨后的金色阳光"),
      makeSvgCover("#e6f2fb", "#d8f2ea", "#ffffff", "粉色云彩与湖边骏马"),
    ],
    meta: {
      date: "2019-06-15",
      place: "内蒙古 · 达里诺尔湖",
      tags: ["草原湖泊", "暴雨", "夕阳", "骏马"],
      duration: "1 天 · 穿越 5 个湖",
      mood: "像在梦里醒来，又像从梦里走过",
    },
    content: [
      {
        title: "路线与节奏",
        paragraphs: [
          "这是一条围绕达里诺尔的穿湖路线，一路跨过或绕过五个大小不一的湖泊，湖面时而开阔、时而被山包遮住。",
          "路上会不断遇见远处的牛羊、近处的水鸟，还有被风吹得低伏的草，脚下的尘土在阳光下有微微的金色。",
        ],
      },
      {
        title: "暴雨与光",
        paragraphs: [
          "到达终点前，天色突然暗下来，风先比雨先到，大片的云像被人从天边一把拉过来。",
          "雨是那种真正的暴雨，视线一下子变很短，只剩下雨线、湖面和喘息声，衣服和鞋很快就湿透了。",
          "雨停得也很突然，云像被推开了一条缝，金色的阳光从缝里泄下来，打在刚刚被雨洗过的草地和湖面上。",
        ],
      },
      {
        title: "骏马与粉色云",
        paragraphs: [
          "湖边的骏马在雨后继续奔跑，水花在马蹄下飞起来，逆光里看起来像一串短暂的火。",
          "天空另一侧慢慢泛起粉色的云，金色阳光和粉色云彩在湖面上混在一起，像是一场有人精心布置过的梦境。",
          "那一刻会有一种很强烈的错觉：好像不在现实里，而自己只是恰好路过了某个故事的结尾。",
        ],
      },
    ],
  },

  // 观鸟
  {
    id: "birds-lakeside-egret",
    category: "birds",
    title: "湖畔白鹭：慢慢站着",
    summary: "它不急，世界也就不急了。",
    cover: makeSvgCover("#e6f2fb", "#eaf6f2", "#ffffff", "白鹭"),
    images: [
      makeSvgCover("#e6f2fb", "#cde9ff", "#ffffff", "湖面"),
      makeSvgCover("#eaf6f2", "#ffffff", "#e6f2fb", "羽毛"),
    ],
    meta: {
      date: "2026-01-06",
      place: "城市湿地",
      tags: ["白鹭", "湿地", "清晨"],
      habitat: "浅水滩",
      mood: "安静地看很久",
    },
    content: [
      {
        title: "观察点",
        paragraphs: ["靠近芦苇边缘但不进草丛，保持距离。", "用眼睛先找，再用镜头。"],
      },
      {
        title: "行为",
        paragraphs: ["它会停很久，突然一个小步伐像在试探水的温度。"],
      },
    ],
  },
  {
    id: "birds-sparrow-chatter",
    category: "birds",
    title: "麻雀小合唱",
    summary: "屋檐下的吵闹，其实很可爱。",
    cover: makeSvgCover("#fff7ea", "#eaf6f2", "#e6f2fb", "麻雀"),
    images: [
      makeSvgCover("#fff7ea", "#ffffff", "#eaf6f2", "屋檐"),
      makeSvgCover("#eaf6f2", "#e6f2fb", "#ffffff", "飞起"),
    ],
    meta: {
      date: "2025-12-15",
      place: "小区花园",
      tags: ["麻雀", "日常", "屋檐"],
      habitat: "灌木与屋檐",
      mood: "像被生活轻轻挠了一下",
    },
    content: [
      {
        title: "听声",
        paragraphs: ["它们的叫声很碎，像小石子落进水里。"],
      },
      {
        title: "拍摄建议",
        paragraphs: ["快门稍快些，或者干脆放下相机，认真看它们怎么跳。"],
      },
    ],
  },
  {
    id: "birds-night-heron",
    category: "birds",
    title: "夜鹭：黄昏里的一点深沉",
    summary: "第一眼有点奇怪，再多看几眼，会发现那种安静得有点沉的好看。",
    cover: makeSvgCover("#cde9ff", "#e6f2fb", "#d8f2ea", "夜鹭"),
    images: [
      makeSvgCover("#cde9ff", "#ffffff", "#e6f2fb", "黄昏的水边"),
      makeSvgCover("#d8f2ea", "#eaf6f2", "#cde9ff", "安静站立的夜鹭"),
    ],
    meta: {
      date: "2024-08-10",
      place: "马来西亚 · 城市水域",
      tags: ["夜鹭", "黄昏", "水鸟"],
      habitat: "水边树枝与护岸石",
      mood: "看着有点奇怪、有点深沉，像在想很多事",
    },
    content: [
      {
        title: "第一眼的“奇怪”",
        paragraphs: [
          "夜鹭的比例和日间常见的水鸟很不一样：粗粗的颈、短短的腿、稳稳的站姿，让它看起来有点“憨憨”的。",
          "羽色也不是那种立刻抓眼球的鲜艳，而是灰、白、黑叠在一起的克制，好像天色刚刚要暗下来的时候那种颜色。",
        ],
      },
      {
        title: "多看几眼之后",
        paragraphs: [
          "它站在水边的石头或树枝上，很少急躁地四处张望，更多时候只是慢慢地盯着水面，像在专心等一件事发生。",
          "眼睛是红色的，和整体偏灰白的身体颜色对比很强，越看越觉得那种“有点深沉”的感觉，是一种属于夜里的清醒。",
        ],
      },
      {
        title: "与夜色的关系",
        paragraphs: [
          "真正让夜鹭变好看的，往往是天色的变化：黄昏到夜晚过渡的时候，背景变暗，它的轮廓却变得很清晰。",
          "那一刻，会突然意识到：有些鸟不是为了在阳光下闪耀，而是专门替夜色长出了一双眼睛。",
        ],
      },
    ],
  },

  // 植物
  {
    id: "plants-pothos-window",
    category: "plants",
    title: "窗边绿萝：顺着光长",
    summary: "把它放在光旁边，它会自己找到方向。",
    cover: makeSvgCover("#d8f2ea", "#eaf6f2", "#ffffff", "绿萝"),
    images: [
      makeSvgCover("#d8f2ea", "#bfe9dc", "#eaf6f2", "新叶"),
      makeSvgCover("#eaf6f2", "#ffffff", "#e6f2fb", "窗光"),
    ],
    meta: {
      date: "2026-01-03",
      place: "家里窗边",
      tags: ["室内", "好养", "绿萝"],
      mood: "每天都更绿一点",
    },
    content: [
      {
        title: "浇水",
        paragraphs: ["土表干了再浇，别让盆底积水。", "冬天更克制，叶子会感谢你。"],
      },
      {
        title: "修剪",
        paragraphs: ["剪下的枝条可以水培，新的根像小小的白线。"],
      },
    ],
  },
  {
    id: "plants-silk-floss",
    category: "plants",
    title: "异木棉：冬日街口的一团粉色火焰",
    summary: "在别的树都光秃秃的时候，它突然开成一整片粉色，像在城市里点了一把不烫人的火。",
    cover: makeSvgCover("#ffe6f1", "#f1f8f5", "#e6f2fb", "异木棉"),
    images: [
      makeSvgCover("#ffe6f1", "#ffffff", "#f1f8f5", "远远看到的一整片粉色树冠"),
      makeSvgCover("#f1f8f5", "#ffe6f1", "#e6f2fb", "近看的花与粗糙树干"),
    ],
    meta: {
      date: "2024-01-10",
      place: "香港 · 街道与公园交界处",
      tags: ["异木棉", "冬季花", "粉色"],
      mood: "像在冬天的空气里突然点起几簇温柔的火焰",
    },
    content: [
      {
        title: "第一次遇见",
        paragraphs: [
          "是在一条很普通的街口转弯处，路边大部分树都只是光秃秃的枝条，只有这一棵突然整棵开满粉花。",
          "远远看过去，有种难以忽略的“耀眼”，像是在冬天的画面里被人用力刷了一下高饱和度。",
        ],
      },
      {
        title: "靠近之后",
        paragraphs: [
          "靠近看，会发现花本身并不娇弱，花瓣有一点卷曲和力量感，颜色从中心向外慢慢变浅，像火焰从内到外的层次。",
          "树干有些粗糙，有的还有刺，和柔软的花形成很强的对比，好像把“坚硬”和“绽放”放在了一起。",
        ],
      },
      {
        title: "城市里的季节提醒",
        paragraphs: [
          "异木棉在冬季开花，在很多树都沉默的时候，它却很吵闹地开在街边，提醒路人：季节还在流动，不是所有颜色都要等到春天。",
          "走过那条路的时候，会忍不住多抬头几次，觉得这个城市突然变得没那么冷硬，多了一点“不合时宜”的浪漫。",
        ],
      },
    ],
  },
  {
    id: "plants-herb-pot",
    category: "plants",
    title: "香草小盆栽：把味道种起来",
    summary: "迷迭香、薄荷、罗勒，都是厨房的绿。",
    cover: makeSvgCover("#fff7ea", "#eaf6f2", "#d8f2ea", "香草"),
    images: [
      makeSvgCover("#fff7ea", "#ffffff", "#eaf6f2", "薄荷"),
      makeSvgCover("#eaf6f2", "#d8f2ea", "#ffffff", "迷迭香"),
    ],
    meta: {
      date: "2025-11-23",
      place: "阳台",
      tags: ["香草", "阳台", "厨房"],
      mood: "做饭前先闻一闻",
    },
    content: [
      {
        title: "日常",
        paragraphs: ["想摘就摘，越摘越旺。", "浇水遵循“见干见湿”，别过度溺爱。"],
      },
      {
        title: "与食物",
        paragraphs: ["薄荷适合沙拉与茶，迷迭香适合烤蔬菜与汤。"],
      },
    ],
  },
];

/**
 * 类目中文名
 * @type {Record<Category, string>}
 */
const CATEGORY_LABELS = {
  recipes: "食谱",
  travel: "旅行",
  birds: "观鸟",
  plants: "植物",
};

/**
 * 类目一句话
 * @type {Record<Category, string>}
 */
const CATEGORY_TAGLINES = {
  recipes: "把季节做成味道",
  travel: "走到风里去",
  birds: "听见翅膀的方向",
  plants: "把绿意养在身边",
};

window.AppData = {
  ITEMS,
  CATEGORY_LABELS,
  CATEGORY_TAGLINES,
};

