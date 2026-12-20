/* 瓜點聲活｜市集官網・商品與活動資料
 * ⚠ 展示用：價格為暫定，店家與品項為示意（虛構），購物流程不會真的收單或扣款。
 */
window.MM = {
  event: {
    name: '瓜點聲活｜後龍夏日西瓜文創市集',
    date: '2027 年 6 月・後龍西瓜節當天開幕（日期依產期公告）',
    after: '開幕後，每個產季週末延續市集；平日可到合作店家集章',
    place: '後龍鎮公所前廣場（規劃）',
    traffic: '台鐵海線「後龍站」下車，步行約 10 分鐘',
    guide: 'https://heyzhuizhuiai-cpu.github.io/melon-notes/',
    openDate: '2027-06-05'   // 倒數用的開幕日（暫定，正式日期公告後改這裡）
  },

  cats: [
    { id: 'all',   name: '全部' },
    { id: 'box',   name: '瓜盒' },
    { id: 'melon', name: '後龍西瓜' },
    { id: 'store', name: '市集店家' },
    { id: 'goods', name: '周邊' }
  ],

  // ship: 可宅配；pickup: 市集自取；shipIncl: 價格已含運
  // opts: 同一個商品的規格（卡片上切換，購物車依規格分開算）；第一個是預設
  products: [
    { id: 'P01', cat: 'box', name: '會唱歌的瓜盒', price: 180, img: 'assets/box_front.png', tag: '主打',
      sub: '後龍西瓜氣泡飲 330ml × 2', ship: true, pickup: true,
      desc: '外盒是小瓜龍，喝完撕開插槽、手機插進去，小瓜龍的嘴巴就是擴音器；上層拆成兩片西瓜杯墊，下層變成雙孔收納座。',
      opts: [
        { id: '1', label: '單盒', price: 180, sub: '後龍西瓜氣泡飲 330ml × 2' },
        { id: '3', label: '三入分享組', price: 500, sub: '瓜盒 × 3（共 6 罐）・分給家人朋友一起聽後龍', save: '省 40' }
      ] },
    { id: 'P03', cat: 'melon', name: '後龍大西瓜宅配', price: 680, img: 'assets/products/melon.jpg', tag: '產地直送',
      sub: '華寶大西瓜一顆・約 8–10 kg・含運', ship: true, pickup: false, shipIncl: true,
      desc: '灣寶砂質土種出的大西瓜，產季當週採收、冷藏宅配。到貨日依採收狀況通知。' },
    { id: 'P04', cat: 'melon', name: '甜美人小玉西瓜 2 入', price: 520, img: 'assets/products/mini.jpg', tag: '小家庭',
      sub: '小玉西瓜 2 顆・每顆約 2 kg・含運', ship: true, pickup: false, shipIncl: true,
      desc: '一個人、兩個人也吃得完的大小，冰箱放得下。' },
    { id: 'P05', cat: 'store', name: '後龍三寶禮盒', price: 450, img: 'assets/products/gift.jpg', store: '後龍三寶小舖',
      sub: '西瓜乾・地瓜酥・花生糖', ship: true, pickup: true,
      desc: '西瓜、地瓜、花生，後龍的「農產三寶」一次帶走。' },
    { id: 'P06', cat: 'store', name: '小瓜龍西瓜菠蘿 6 入', price: 240, img: 'assets/products/bun.jpg', store: '車站前麵包坊',
      sub: '市集限定・當天現烤', ship: false, pickup: true,
      desc: '小瓜龍造型的西瓜菠蘿麵包，限市集現場自取。' },
    { id: 'P07', cat: 'store', name: '西瓜綿綿冰兌換券 2 張', price: 160, img: 'assets/products/ice.jpg', store: '夏日剉冰攤',
      sub: '市集當天憑券兌換', ship: false, pickup: true,
      desc: '先買好券，到攤位不用排結帳的隊。' },
    { id: 'P08', cat: 'goods', name: '西瓜海風帆布袋', price: 350, img: 'assets/tote.jpg',
      sub: '厚磅帆布・A4 可放', ship: true, pickup: true,
      desc: '西瓜、海浪、聲波圖樣，逛市集裝戰利品剛好。' },
    { id: 'P09', cat: 'goods', name: '小瓜龍徽章', price: 80, img: 'assets/badge.jpg',
      sub: '直徑 58 mm・別針式', ship: true, pickup: true,
      desc: '集滿六個章的人，市集服務台另有限定色。' }
  ],

  // 「一口後龍」口味切換：每一種夏天一個底色、背景大字、飄浮小物（seed 瓜籽／sun 小太陽／ice 冰塊／bubble 氣泡）
  tastes: [
    { pid: 'P03', word: 'WATERMELON', bg: '#E0636A', ink: '#FFFDF7', bits: 'seed', thumb: '大西瓜',
      title: '後龍大西瓜', line: '灣寶砂質土種出來的脆甜，一刀下去會「啵」一聲。' },
    { pid: 'P04', word: 'LITTLE ONE', bg: '#EDC55A', ink: '#1E2A1F', bits: 'sun', thumb: '小玉',
      title: '甜美人小玉西瓜', line: '一個人也吃得完的小顆西瓜，冰箱放得下。' },
    { pid: 'P07', word: 'SHAVED ICE', bg: '#5B9CB8', ink: '#FFFDF7', bits: 'ice', thumb: '綿綿冰',
      title: '西瓜綿綿冰', line: '西瓜汁打成雪花冰，市集現場的消暑首選。' },
    { pid: 'P01', word: 'MELON SODA', bg: '#2E7D46', ink: '#FFFDF7', bits: 'bubble', thumb: '氣泡飲',
      title: '後龍西瓜氣泡飲', line: '會唱歌的瓜盒裡裝的就是它；喝完盒子還能變成喇叭。' }
  ],

  // 小瓜龍 LINE 貼圖：做好後把圖放進 assets/stickers/，在 items 加上 { src, alt }；上架後填 lineUrl
  stickers: {
    total: 16,          // 一組幾張（LINE 可選 8／16／24／32／40）
    lineUrl: '',        // LINE 貼圖小舖網址，空白時按鈕顯示「即將上架」
    note: '小瓜龍的 LINE 貼圖正在畫，市集開幕同步上架。先偷看一張，其他的猜猜看是什麼表情？',
    items: [
      { src: 'assets/xiaogualong.png', alt: '小瓜龍・嚇一跳' }
    ]
  },

  shipping: { fee: 100, freeOver: 1000 },

  faq: [
    ['這是真的商店嗎？', '目前是設計課期末提案的展示網站。價格是暫定，店家與品項為示意，下單不會真的送出、也不會扣款。', '關於本站'],
    ['什麼時候出貨？', '瓜盒與周邊在市集開幕前兩週開始出貨；西瓜依產季採收，當週冷藏宅配。', '出貨'],
    ['可以到市集自取嗎？', '可以。結帳時選「市集自取」，到服務台報訂單編號就能領。標示「限自取」的商品只能現場領取。', '取貨'],
    ['瓜盒怎麼變成喇叭？', '喝完後撕開頂部插槽、壓出小瓜龍的嘴巴，手機喇叭朝下插進去，掃盒子背面的 QR Code 播放後龍聲景。', '瓜盒'],
    ['運費怎麼算？', '宅配運費 NT$100，滿 NT$1,000 免運；西瓜類商品已含冷藏運費。', '運費']
  ]
};
