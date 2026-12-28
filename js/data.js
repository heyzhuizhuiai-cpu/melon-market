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
    { id: 'P01', cat: 'box', name: '會唱歌的瓜盒', price: 360, img: 'assets/products/box.webp?v=20261227a', /* 模擬照；3D 正面圖是 assets/box_front.png */ tag: '主打',
      // 商店卡片上可以切換的樣貌；第一張是預設，和上面的主打照片不同角度
      // src 是卡片用的小圖，同名加 _l 是點開放大用的大圖；note 是放大時的說明
      views: [
        { label: '正面', src: 'assets/products/box_angle.webp?v=20261227a', note: '小瓜龍站在西瓜上，一盒兩罐後龍西瓜氣泡飲。' },
        { label: '背面', src: 'assets/products/box_back.webp?v=20261227a', note: '產地故事、三步驟和 QR Code，左邊半圓的西瓜就是打開側蓋的地方。' },
        { label: '盒底', src: 'assets/products/box_bottom.webp?v=20261227a', note: '盒子放倒看盒底：綠色底板，卡榫往上藏進盒內，不用膠水。' },
        { label: '打開處特寫', src: 'assets/products/box_hole.webp?v=20261227a', note: '背面的西瓜孔：手指伸進去往外勾，側蓋就打開了。' },
        { label: '打開', src: 'assets/products/box_open.webp?v=20261227a', note: '從側邊抽出內層，兩罐氣泡飲穩穩卡在罐座裡。' },
        { label: '變喇叭', src: 'assets/products/box_play.webp?v=20261227a', note: '喝完把嘴巴壓開、插上手機，盒子就是擴音器。' },
        { label: '罐身特寫', src: 'assets/products/box_can.webp?v=20261227a', note: '「切開的西瓜」罐身，330ml 矮罐，貼上一片西瓜貼紙。' },
        { label: '小瓜龍特寫', src: 'assets/products/box_dragon.webp?v=20261227a', note: '霧面紙印刷，西瓜邊緣的虛線就是喇叭嘴巴。' },
        { label: '手機插槽特寫', src: 'assets/products/box_slot.webp?v=20261227a', note: '頂部撕開插槽，手機直接插進去，聲音從西瓜嘴巴出來。' },
        { label: '西瓜杯墊特寫', src: 'assets/products/box_coaster.webp?v=20261227a', note: '上層的兩片西瓜沿線撕下，就是兩個杯墊。' }
      ],
      sub: '後龍西瓜氣泡飲 330ml × 2', ship: true, pickup: true,
      desc: '外盒是小瓜龍，喝完打開側蓋拉出內層，把綠色罐座倒過來放回盒裡、蓋好側蓋，撕開插槽插上手機，西瓜嘴巴就是擴音器；上層拆成兩片西瓜杯墊，下層變成雙孔收納座。' },
    { id: 'P03', cat: 'melon', name: '後龍大西瓜宅配', price: 680, img: 'assets/products/melon.webp', tag: '產地直送',
      sub: '華寶大西瓜一顆・約 8–10 kg・含運', ship: true, pickup: false, shipIncl: true,
      desc: '灣寶砂質土種出的大西瓜，產季當週採收、冷藏宅配。到貨日依採收狀況通知。' },
    { id: 'P04', cat: 'melon', name: '甜美人小玉西瓜 2 入', price: 480, img: 'assets/products/mini.webp', tag: '小家庭',
      sub: '小玉西瓜 2 顆・每顆約 2 kg・含運', ship: true, pickup: false, shipIncl: true,
      desc: '一個人、兩個人也吃得完的大小，冰箱放得下。' },
    { id: 'P05', cat: 'store', name: '後龍三寶禮盒', price: 450, img: 'assets/products/gift.webp', store: '後龍三寶小舖',
      sub: '西瓜乾・地瓜酥・花生糖', ship: true, pickup: true,
      desc: '西瓜、地瓜、花生，後龍的「農產三寶」一次帶走。' },
    { id: 'P06', cat: 'store', name: '小瓜龍西瓜菠蘿 6 入', price: 270, img: 'assets/products/bun.webp', store: '車站前麵包坊',
      sub: '市集限定・當天現烤', ship: false, pickup: true,
      desc: '小瓜龍造型的西瓜菠蘿麵包，限市集現場自取。' },
    { id: 'P07', cat: 'store', name: '西瓜綿綿冰兌換券 2 張', price: 160, img: 'assets/products/ice.webp', store: '夏日剉冰攤',
      sub: '市集當天憑券兌換', ship: false, pickup: true,
      desc: '先買好券，到攤位不用排結帳的隊。' },
    { id: 'P08', cat: 'goods', name: '西瓜海風帆布袋', price: 450, img: 'assets/tote.webp',
      sub: '厚磅帆布・A4 可放', ship: true, pickup: true,
      desc: '西瓜、海浪、聲波圖樣，逛市集裝戰利品剛好。' },
    { id: 'P09', cat: 'goods', name: '小瓜龍徽章盲包', price: 60, img: 'assets/badge.webp', tag: '隨機一款',
      sub: '一包 1 枚・直徑 58 mm', ship: true, pickup: true,
      desc: '紅、綠、藍三款，每款機率相同，拆開才知道抽到哪一隻小瓜龍。別針式，不能指定款式。',
      secret: ['還有一隻抽不到的小瓜龍', '市集集滿 6 個瓜章，就能免費帶走（和 30 元抵用券二選一）。數量有限，送完為止。'] }
  ],

  // 「一口後龍」口味切換：每一種夏天一個底色、背景大字、飄浮小物（seed 瓜籽／sun 小太陽／ice 冰塊／bubble 氣泡）
  tastes: [
    { pid: 'P03', word: '啵！', say: '啵！', note: '切開大西瓜', bg: '#E56A71', ink: '#1E2A1F', bits: 'seed', thumb: '大西瓜',
      title: '後龍大西瓜', line: '灣寶砂質土種出來的脆甜，一刀下去會「啵」一聲。' },
    { pid: 'P04', word: '咔嚓', say: '咔嚓！', note: '咬一口小玉', bg: '#EDC55A', ink: '#1E2A1F', bits: 'seed', thumb: '小玉',
      title: '甜美人小玉西瓜', line: '一個人也吃得完的小顆西瓜，冰箱放得下。' },
    { pid: 'P07', word: '沙沙', say: '沙沙沙…', note: '刨綿綿冰', bg: '#7DB9D1', ink: '#1E2A1F', bits: 'ice', thumb: '綿綿冰',
      title: '西瓜綿綿冰', line: '西瓜汁打成雪花冰，市集現場的消暑首選。' },
    { pid: 'P01', word: '滋滋', say: '啵滋——', note: '拉開氣泡飲', photo: 'assets/products/box_can.webp?v=20261227a', bg: '#2E7D46', ink: '#FFFDF7', bits: 'bubble', thumb: '氣泡飲',
      title: '後龍西瓜氣泡飲', line: '會唱歌的瓜盒裡裝的就是它；喝完盒子還能變成喇叭。' }
  ],

  // 12 家合作店家（示意，和數位瓜點手冊 melon-notes 的 js/data.js 同一份；換成真實店家時兩邊一起改）
  storeCats: ['冰品', '甜點', '農產', '餐酒', '小吃'],
  // br：店名太長時在第幾個字後面換行
  stores: [
    { name: '瓜瓜冰果室',     cat: '冰品', item: '咔嚓西瓜冰沙・焦糖脆片', sound: '切瓜咔嚓聲', hours: '11:00–20:00', glyph: '冰' },
    { name: '海風鹽花小酒館', br: 4, cat: '餐酒', item: '海風鹽花西瓜氣泡特調・無酒精版', alc: 1, sound: '外埔海風', hours: '17:00–23:00', glyph: '風' },
    { name: '灣寶瓜田直賣站', br: 4, cat: '農產', item: '當日採收西瓜・可宅配', sound: '瓜田蟬鳴', hours: '產季 08:00–17:00', glyph: '田' },
    { name: '好望角日落咖啡', br: 3, cat: '甜點', item: '西瓜氣泡美式・西瓜戚風', sound: '好望角海浪', hours: '10:00–19:00', glyph: '角' },
    { name: '車站前麵包坊', br: 3,   cat: '甜點', item: '小瓜龍西瓜菠蘿', sound: '海線火車', hours: '07:00–19:00', glyph: '麵' },
    { name: '後龍三寶小舖', br: 2,   cat: '農產', item: '西瓜・地瓜・花生 三寶禮盒', sound: '拍瓜聲', hours: '09:00–18:00', glyph: '寶' },
    { name: '夏日剉冰攤',     cat: '冰品', item: '西瓜綿綿冰', sound: '切瓜咔嚓聲', hours: '12:00–21:00', glyph: '剉' },
    { name: '巷口豆花',       cat: '甜點', item: '西瓜糖水豆花', sound: '拍瓜聲', hours: '10:00–20:00', glyph: '豆' },
    { name: '漁港海產小吃', br: 2,   cat: '小吃', item: '西瓜綿魚湯', sound: '外埔海風', hours: '10:30–20:00', glyph: '漁' },
    { name: '巷弄果汁吧',     cat: '冰品', item: '鮮榨西瓜薄荷汁', sound: '瓜田蟬鳴', hours: '10:00–21:00', glyph: '汁' },
    { name: '水尾青農瓜棚', br: 2,   cat: '農產', item: '西瓜試吃・產地直送', sound: '瓜田蟬鳴', hours: '產季週末 09:00–16:00', glyph: '農' },
    { name: '微醺西瓜吧', br: 2,     cat: '餐酒', item: '西瓜氣泡酒・西瓜啤酒・無酒精版', alc: 1, sound: '海風・海浪', hours: '市集日 15:00–20:00', glyph: '吧' }
  ],

  // 小瓜龍 LINE 貼圖：做好後把圖放進 assets/stickers/，在 items 加上 { src, alt }，剪影是同編號的 k01～k16；上架後填 lineUrl
  stickers: {
    lineUrl: 'https://line.me/S/sticker/39055871',   // LINE 貼圖商店網址（2026-12-27 上架），空白時按鈕顯示「即將上架」
    note: '猜猜剪影是什麼表情？點一下就揭開。整套 16 張，LINE 貼圖商店已上架。',
    items: [
      { src: 'assets/stickers/s01.webp', alt: '小瓜龍貼圖・來拍一張' },
      { src: 'assets/stickers/s02.webp', alt: '小瓜龍貼圖・跟我走' },
      { src: 'assets/stickers/s03.webp', alt: '小瓜龍貼圖・吃瓜中' },
      { src: 'assets/stickers/s04.webp', alt: '小瓜龍貼圖・唱歌去' },
      { src: 'assets/stickers/s05.webp', alt: '小瓜龍貼圖・說來聽聽' },
      { src: 'assets/stickers/s06.webp', alt: '小瓜龍貼圖・蓋章認證' },
      { src: 'assets/stickers/s07.webp', alt: '小瓜龍貼圖・打包帶走' },
      { src: 'assets/stickers/s08.webp', alt: '小瓜龍貼圖・好耶' },
      { src: 'assets/stickers/s09.webp', alt: '小瓜龍貼圖・收到' },
      { src: 'assets/stickers/s10.webp', alt: '小瓜龍貼圖・謝謝' },
      { src: 'assets/stickers/s11.webp', alt: '小瓜龍貼圖・筆記一下' },
      { src: 'assets/stickers/s12.webp', alt: '小瓜龍貼圖・哪天約' },
      { src: 'assets/stickers/s13.webp', alt: '小瓜龍貼圖・慢慢來' },
      { src: 'assets/stickers/s14.webp', alt: '小瓜龍貼圖・休息一下' },
      { src: 'assets/stickers/s15.webp', alt: '小瓜龍貼圖・晚安' },
      { src: 'assets/stickers/s16.webp', alt: '小瓜龍貼圖・下次見' }
    ]
  },

  shipping: { fee: 100, freeOver: 1000 },

  faq: [
    ['這是真的商店嗎？', '目前是設計課期末提案的展示網站。價格是暫定，店家與品項為示意，下單不會真的送出、也不會扣款。', '關於本站'],
    ['什麼時候出貨？', '瓜盒與周邊在市集開幕前兩週開始出貨；西瓜依產季採收，當週冷藏宅配。', '出貨'],
    ['可以到市集自取嗎？', '可以。結帳時選「市集自取」，到服務台報訂單編號就能領。標示「限自取」的商品只能現場領取。', '取貨'],
    ['瓜盒怎麼變成喇叭？', '喝完後打開右側蓋子、用拉片拉出內層，把綠色罐座倒過來放回盒裡、蓋好蓋子。撕開頂部插槽、壓出西瓜嘴巴，手機喇叭朝下插進去。掃盒子背面的 QR Code 播放後龍聲景。', '瓜盒'],
    ['運費怎麼算？', '宅配運費 NT$100，滿 NT$1,000 免運；西瓜類商品已含冷藏運費。', '運費'],
    ['徽章盲包可以指定款式嗎？', '不行，紅、綠、藍三款隨機出貨，每款機率相同，拆開才知道抽到哪一隻。隱藏版不在盲包裡，要到市集集章才拿得到。', '徽章'],
    ['隱藏版徽章怎麼拿？', '在市集集滿 6 個店家章，到服務台從「30 元抵用券」和「隱藏版徽章」選一個，免費帶走。徽章數量有限，送完為止。', '徽章'],
    ['下雨天市集還會開嗎？', '雨天安排還在規劃，是否照常舉行以官方公告為準。出發前先看一下公告，再決定要不要帶傘。', '市集'],
    ['市集有賣酒嗎？', '有。海風鹽花小酒館和微醺西瓜吧有含酒精的西瓜調飲，兩家也都有無酒精版。未滿 18 歲或開車來的人，請選無酒精版。酒只在現場賣，線上商店買不到。禁止酒駕，飲酒過量，有害健康。', '市集']
  ]
};
