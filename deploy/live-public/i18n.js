// 多语种界面：第一版覆盖框架文案（顶栏 / 欢迎区 / 板块标题 / 按钮 / 提示）。
// 知识库条目与模型回答仍以中文语料为主，英文版界面标签先行，内容翻译作为下一批。
const LANG_KEY = 'quequ_lang';
const LANGS = ['zh', 'en', 'ja', 'ko'];
let lang = LANGS.includes(localStorage.getItem(LANG_KEY)) ? localStorage.getItem(LANG_KEY) : 'zh';

const I18N = {
  zh: {
    brandTitle: '鹊渠 · 紫鹊界梯田智能体',
    brandSub: '鹊衔山渠，导你一程 ｜ L3 自主行程助手',
    welcomeKicker: '鹊衔山渠，导你一程',
    welcomeTitle: '鹊渠，帮你安排这一程',
    welcomeSub: '说出出行天数、出发地和想看的风景，鹊渠结合本地知识库为你串成顺路行程；也能直接问紫鹊界的概况与来历。',
    cap1Main: '综合问答', cap1Sub: '位置 · 历史 · 水系 · 民俗',
    cap2Main: '行程规划', cap2Sub: '路线 · 住宿 · 美食 · 交通',
    cap3Main: '有据可依', cap3Sub: '点位取自知识库 · 不编造',
    wc1Main: '追一场梯田日出云海', wc1Sub: '2 天 1 晚 · 近日出机位',
    wc2Main: '傍晚拍梯田曲线日落', wc2Sub: '顺光机位 · 八卦冲 / 九龙坡',
    wc3Main: '古村慢游 · 住梯田民宿', wc3Sub: '节奏舒缓 · 适合长辈同行',
    wc4Main: '长沙自驾一日打卡', wc4Sub: '精简观景台环线',
    cta: '开始规划行程',
    inputPh: '例如：周末从新化出发，2 天，想看日落和梯田曲线',
    chip1: '2 天 1 晚，想看日出云海', chip2: '长沙自驾，1 天精简打卡观景台',
    chip3: '3 天慢游，带老人，住梯田民宿', chip4: '紫鹊界梯田是什么时候开垦的',
    chip5: '灌水期和秋收期分别是什么时候', chip6: '紫鹊界周边还有什么可玩',
    // 板块标题
    poster: '行程海报', nearby: '周边联动', audience: '按人群选方案', budget: '预算参考（分档）',
    notes: '出行须知', faq: '常见问题', map: '行程线路地图', poiList: '途经点位 · 实景详情',
    timeline: '行程时间轴', food: '美食推荐', transport: '交通安排', lodging: '住宿推荐',
    metaPoi: '点位', metaFood: '美食', metaStay: '住宿',
    book: '预订入口', cost: '费用构成（估算口径）', tips: '出行贴士',
    routePlan: '推荐游览顺序', listenTrip: '🔊 朗读整条行程', season: '最佳观赏时段',
    routeTip: '按天串联途经点位；清晨安排日出云海机位，傍晚安排日落曲线机位。',
    // 按钮 / 状态
    listen: '🔊 朗读', stop: '⏹ 停止', copyText: '📋 复制行程文案', saveImg: '⬇️ 保存长图',
    share: '🔗 分享口令', calendar: '📅 加入日历', pano: '🏞️ 360° 全景 ↗',
    vrMain: 'VR 360° 全景导览', vrSub: '谷地 / 落日双视角 · 机位切换 · 可全屏',
    panoTitle: '选择全景视角',
    panoValleyMain: '梯田谷地版', panoValleySub: '谷地层叠 · 廊桥远眺',
    panoSunsetMain: '落日观景台版', panoSunsetSub: '夕阳梯田曲线 · 观景台',
    pano3dMain: '高德 3D 实景', pano3dSub: '卫星底图 · 立体楼块 · 可旋转俯仰',
    fav: '♡ 收藏点位', faved: '♥ 已收藏', route: '📍 查看专属线路', routeClose: '▲ 收起线路',
    planForMe: '📋 按此人群生成行程',
    fullPlan: '全景版', easyPlan: '轻松版',
    prefTitle: '我的出行偏好（本地记住）', prefCompanion: '同行人', prefMonth: '出行月份', prefBudget: '预算档位',
    audFit: '适合', audPace: '节奏', audNote: '注意事项',
    audFood: '必吃美食', audExpand: '展开线路', audCollapse: '收起线路', audMap: '地图看线路', audOptional: '可选',
    filterPh: '输入关键词筛选…',
    tlMorning: '上午抵达', tlNoon: '午餐', tlAfternoon: '下午', tlDusk: '傍晚 / 夜晚', tlStay: '当晚住宿', tlFood: '当日餐饮',
    detailArrow: '详情 ›', mapPopDetail: '查看实景详情 ›',
    cellType: '类型', cellTime: '最佳时段', cellCoord: '坐标', cellPer: '人均', cellPrice: '价格', cellArea: '位置', cellDist: '距离', cellTogether: '组合建议',
    previewTip: '长按图片可保存到相册；电脑端右键另存为。',
    badgeFallback: '规则兜底模式', badgeLlm: 'DeepSeek 在线', badgeQa: '知识问答', badgeChat: '闲聊应答',
    photoBtn: '拍照识景', photoAnalyzing: '正在识别照片中的景点…', photoMatch: '识别到以下点位', photoFail: '未能自动识别，可在输入框描述画面或点开景点查看讲解。',
    stampEntryMain: '足迹地图', stampEntrySub: '点亮 12 处点位 · 连成你的梯田足迹', stampTitle: '我的足迹', stampTip: '走到、拍到，才算真正到过。点亮点位，在地图上连成你的足迹。', stampShare: '复制我的足迹', stampAllDone: '全部点亮 🎉', stampShareDone: '足迹已复制', stampOff: '未点亮',
    stampHeroLabel: '/ 12 处足迹', stampHeroMeta1: '12 处点位', stampHeroMeta2: '本地足迹 · 定位或拍照点亮',
    shotEntryMain: '此刻出片卡', shotEntrySub: '时段天气 · 机位色卡穿搭一卡配齐', shotTitle: '此刻出片卡', shotGolden: '此刻推荐机位', shotOutfit: '穿搭建议', shotLight: '此刻光线',
    audEntryMain: '按人群选方案', audEntrySub: '适合谁 · 节奏 · 专属线路', scEntryMain: '场景方案', scEntrySub: '日出云海 · 日落曲线 · 古村慢游 · 自驾一日', scTitle: '场景方案',
    slotMorning: '清晨日出', slotForenoon: '上午顺光', slotAfternoon: '午后侧光', slotSunset: '傍晚日落', slotNight: '夜间',
    seasonSpring: '春绿 · 灌水镜面', seasonSummer: '夏翠 · 山林浓绿', seasonAutumn: '秋金 · 稻浪金黄', seasonWinter: '冬素 · 山雾清寂',
    outfitTip: '浅色、亮色衣物（白、明黄、天蓝）在田埂与稻田中更出片；山间早晚凉，备一件薄外套，穿防滑鞋。',
    lightMorning: '日出前 30 分钟到位，追晨雾与金边云海；光线变化快，提前调好参数。',
    lightForenoon: '顺光通透，适合拍田垄肌理与古村人文，色彩还原干净。',
    lightAfternoon: '侧光斜照，田垄线条与阴影层次最清楚，适合曲线特写与田园人像。',
    lightSunset: '斜阳把田面染成暖红金黄，村落炊烟同框；日落前后光线变化快，提前占位。',
    lightNight: '山间入夜后无户外机位，建议回民宿休息，次日清晨再追日出。',
    slotAuto: '自动', wOvercast: '阴天柔光均匀、反差偏弱，适合古村人文与田垄微距，不追强反差日出。', wFog: '山谷起雾，云海概率高，清晨优先占位等云散开。', wRain: '有雨，户外机位受限，建议檐下古村慢拍，备雨具、穿防滑鞋。', wUnknown: '天气暂不可用，按当前时段常规判断。',
    themeMagazine: '杂志', themeCool: '墨绿', themeSketch: '手绘',
    diffTitle: '和普通攻略有什么不一样',
    diff1Main: '此刻天气出片', diff1Sub: '读实时天气与当前时段，晴、阴、雾、雨分别换机位、光线和穿搭建议',
    diff2Main: '本地知识库有据可依', diff2Sub: '12 处点位向量检索，讲解取自本地资料，不编造未收录的历史年代',
    diff3Main: '拍照识景', diff3Sub: '上传现场照片，AI 识别点位并给出对应讲解',
    diff4Main: '行前到行后闭环', diff4Sub: '人群场景规划 → 足迹点亮 → 票券海报，中英日韩四语',
    postcard: '暗号明信片', postcardCopy: '复制口令', postcardSave: '保存明信片',
    postcardMsg: '山有渠，云有信，此行见字如面。',
    welcomeHint: '界面已切换为中文；景点与回答以本地中文知识库为准。'
  },
  en: {
    brandTitle: 'Quequ · Ziquejie Terrace Guide',
    brandSub: 'A smart L3 travel assistant for the terraced fields',
    welcomeKicker: 'Birds guide, channels connect',
    welcomeTitle: 'Let Quequ plan your trip',
    welcomeSub: 'Tell me your dates, departure city and what you want to see. Quequ builds a smooth route from the local knowledge base, or answers questions about the terraces.',
    cap1Main: 'General Q&A', cap1Sub: 'Location · History · Water · Culture',
    cap2Main: 'Itinerary', cap2Sub: 'Route · Stay · Food · Transport',
    cap3Main: 'Sourced', cap3Sub: 'Knowledge-based, no fabrication',
    wc1Main: 'Sunrise above the terraces', wc1Sub: '2 days 1 night · near sunrise spots',
    wc2Main: 'Sunset & terrace curves', wc2Sub: 'Side-light spots · Baguachong / Jiulongpo',
    wc3Main: 'Slow village stay', wc3Sub: 'Relaxed pace · good for elders',
    wc4Main: 'Day trip from Changsha', wc4Sub: 'Simplified viewpoint loop',
    cta: 'Start planning',
    inputPh: 'e.g. 2 days from Xinhua, sunset and terrace curves',
    chip1: '2 days 1 night, sunrise and sea of clouds', chip2: 'Self-drive day trip from Changsha',
    chip3: '3-day slow trip with elders', chip4: 'When were the terraces first built',
    chip5: 'When are the irrigation and harvest seasons', chip6: 'What else is nearby',
    poster: 'Trip Poster', nearby: 'Nearby Attractions', audience: 'Traveler Plans', budget: 'Budget Guide',
    notes: 'Travel Notes', faq: 'FAQ', map: 'Route Map', poiList: 'Stops & Details',
    timeline: 'Timeline', food: 'Local Food', transport: 'Transport', lodging: 'Accommodation',
    metaPoi: 'Spots', metaFood: 'Food', metaStay: 'Stay',
    book: 'Booking Links', cost: 'Cost Estimate', tips: 'Travel Tips',
    routePlan: 'Recommended Route', listenTrip: '🔊 Listen to full plan', season: 'Best Seasons',
    routeTip: 'Spots are chained by day; sunrise spots in the morning, sunset spots at dusk.',
    listen: '🔊 Listen', stop: '⏹ Stop', copyText: '📋 Copy itinerary', saveImg: '⬇️ Save image',
    share: '🔗 Share', calendar: '📅 Add to Calendar', pano: '🏞️ 360° panorama ↗',
    vrMain: 'VR 360° Panorama', vrSub: 'Valley / Sunset views · switch spots · fullscreen',
    panoTitle: 'Choose a panorama',
    panoValleyMain: 'Valley Terraces', panoValleySub: 'Layered fields · bridge overlook',
    panoSunsetMain: 'Sunset Viewpoint', panoSunsetSub: 'Golden terrace curves',
    pano3dMain: 'AMap 3D Scene', pano3dSub: 'Satellite base · 3D buildings · rotate & tilt',
    fav: '♡ Save spot', faved: '♥ Saved', route: '📍 View route', routeClose: '▲ Collapse',
    planForMe: '📋 Plan for me',
    fullPlan: 'Full', easyPlan: 'Easy',
    prefTitle: 'My travel preferences (saved locally)', prefCompanion: 'Travelers', prefMonth: 'Month', prefBudget: 'Budget',
    audFit: 'Fit', audPace: 'Pace', audNote: 'Notes',
    audFood: 'Must-try food', audExpand: 'Show route', audCollapse: 'Hide route', audMap: 'Map route', audOptional: 'optional',
    filterPh: 'Filter by keyword…',
    tlMorning: 'Morning / Arrival', tlNoon: 'Lunch', tlAfternoon: 'Afternoon', tlDusk: 'Dusk / Evening', tlStay: 'Stay overnight', tlFood: "Today's meals",
    detailArrow: 'Details ›', mapPopDetail: 'View details ›',
    cellType: 'Type', cellTime: 'Best time', cellCoord: 'Coords', cellPer: 'Per person', cellPrice: 'Price', cellArea: 'Location', cellDist: 'Distance', cellTogether: 'Combined plan',
    previewTip: 'Long-press the image to save it; on desktop, right-click to save as.',
    badgeFallback: 'Rule-based fallback', badgeLlm: 'DeepSeek online', badgeQa: 'Knowledge Q&A', badgeChat: 'Chat',
    photoBtn: 'Photo ID', photoAnalyzing: 'Identifying the spot in your photo…', photoMatch: 'Likely matches', photoFail: 'Could not identify automatically. Describe the scene or open a spot manually.',
    stampEntryMain: 'Footprint Map', stampEntrySub: 'Light up 12 spots · trace your terrace footprints', stampTitle: 'My Footprints', stampTip: "You've only really been there once you walk it and shoot it. Light up spots to trace your path.", stampShare: 'Copy my footprints', stampAllDone: 'All lit up 🎉', stampShareDone: 'Footprints copied', stampOff: 'Not yet',
    stampHeroLabel: '/ 12 Spots', stampHeroMeta1: '12 spots', stampHeroMeta2: 'Local footprints · GPS or photo to light up',
    shotEntryMain: 'Photo Card', shotEntrySub: 'Spot, palette and outfit by time and weather', shotTitle: 'Photo Card for Now', shotGolden: 'Best spots right now', shotOutfit: 'Outfit', shotLight: 'Light',
    audEntryMain: 'Plans by Traveler', audEntrySub: 'Fit · pace · dedicated route', scEntryMain: 'Scenarios', scEntrySub: 'Sunrise · sunset · village · self-drive', scTitle: 'Scenarios',
    slotMorning: 'Sunrise', slotForenoon: 'Morning light', slotAfternoon: 'Afternoon side light', slotSunset: 'Sunset', slotNight: 'Night',
    seasonSpring: 'Spring green · mirrored paddies', seasonSummer: 'Summer green · lush hills', seasonAutumn: 'Autumn gold · rice waves', seasonWinter: 'Winter pale · misty quiet',
    outfitTip: 'Light or bright clothes (white, yellow, sky blue) stand out against ridges and fields; bring a layer for cool mornings/evenings and wear grip shoes.',
    lightMorning: 'Arrive 30 min before sunrise for mist and golden clouds; light changes fast, set your camera early.',
    lightForenoon: 'Even front light shows ridge texture and village life with clean color.',
    lightAfternoon: 'Side light reveals ridge lines and shadow depth; great for curve close-ups and portraits.',
    lightSunset: 'Warm red-gold light on paddies with village smoke; light moves fast, get a spot early.',
    lightNight: 'No outdoor spots after dark; rest at the guesthouse and chase sunrise tomorrow morning.',
    slotAuto: 'Auto', wOvercast: 'Even overcast light, low contrast; better for village life and ridge close-ups than high-contrast sunrise.', wFog: 'Mountain mist raises sea-of-clouds odds; arrive early for a gap in the clouds.', wRain: 'Outdoor spots limited in rain; shoot under village eaves, bring rain gear and grip shoes.', wUnknown: 'Weather unavailable; judging by the current time slot.',
    themeMagazine: 'Magazine', themeCool: 'Forest', themeSketch: 'Sketch',
    diffTitle: 'What sets it apart from ordinary guides',
    diff1Main: 'Shoot by live weather', diff1Sub: 'Reads weather and time of day; sunny, overcast, fog, rain each swap spots, light and outfit tips',
    diff2Main: 'Grounded in a local knowledge base', diff2Sub: 'Vector search across 12 spots; explanations come from local records, no invented history',
    diff3Main: 'Photo spot recognition', diff3Sub: 'Upload a field photo and AI identifies the spot with its guide',
    diff4Main: 'Plan to share loop', diff4Sub: 'Traveler/scenario plan → footprint lighting → ticket-style poster, in zh/en/ja/ko',
    postcard: 'Code Postcard', postcardCopy: 'Copy code', postcardSave: 'Save postcard',
    postcardMsg: 'The mountain has its channel, the clouds carry a letter — until we meet again.',
    welcomeHint: 'Interface is in English; spots and answers remain in the Chinese knowledge base.'
  },
  ja: {
    brandTitle: '鹊渠 · 紫鹊界棚田 AI ガイド',
    brandSub: '鳥が道を導き、渠が脉络をつなぐ ｜ L3 旅行プランナー',
    welcomeKicker: '鳥が道を導き、渠がつなぐ',
    welcomeTitle: '鹊渠が旅程をプランニング',
    welcomeSub: '日程・出発地・見たい景色を伝えて。鹊渠がローカル知识库から順路を組み立てます。棚田の概要や歴史の質問にも答えます。',
    cap1Main: 'Q&A', cap1Sub: '位置 · 歴史 · 水系 · 民俗',
    cap2Main: '旅程プラン', cap2Sub: 'ルート · 宿 · 食事 · 交通',
    cap3Main: '出典あり', cap3Sub: '知识库由来 · 創作なし',
    wc1Main: '棚田の日の出と雲海を追う', wc1Sub: '2 日 1 泊 · 日の出スポット近く',
    wc2Main: '夕暮れの棚田カーブと夕日', wc2Sub: '順光スポット · 八卦冲 / 九龙坡',
    wc3Main: '古村スロー滞在 · 棚田民宿', wc3Sub: 'ゆったり · 年配の同行にも',
    wc4Main: '長沙から日帰りドライブ', wc4Sub: '絞った展望台ループ',
    cta: 'プランを始める',
    inputPh: '例：新化発 2 日、夕日と棚田のカーブが見たい',
    chip1: '2 日 1 泊、日の出と雲海', chip2: '長沙ドライブ日帰り',
    chip3: '3 日スロー、年配連れ', chip4: '棚田はいつ開墾された',
    chip5: 'かんがい期と収穫期はいつ', chip6: '周辺のおすすめは？',
    poster: '旅程ポスター', nearby: '周辺スポット', audience: '人別プラン', budget: '予算の目安',
    notes: '旅行メモ', faq: 'よくある質問', map: 'ルートマップ', poiList: '立ち寄りスポット',
    timeline: '旅程タイムライン', food: '郷土料理', transport: '交通', lodging: '宿泊',
    metaPoi: 'スポット', metaFood: 'グルメ', metaStay: '宿泊',
    book: '予約リンク', cost: '費用構成', tips: '旅行のコツ',
    routePlan: 'おすすめ順路', listenTrip: '🔊 旅程を読み上げる', season: 'ベストシーズン',
    routeTip: '日ごとにスポットを連結。朝は日の出雲海、夕暮れは夕日カーブ。',
    listen: '🔊 読み上げ', stop: '⏹ 停止', copyText: '📋 旅程をコピー', saveImg: '⬇️ 画像保存',
    share: '🔗 共有', calendar: '📅 カレンダー追加', pano: '🏞️ 360° パノラマ ↗',
    vrMain: 'VR 360° パノラマ', vrSub: '谷 / 夕日の2視点 · 切替 · 全画面可',
    panoTitle: 'パノラマを選ぶ',
    panoValleyMain: '棚田谷あい版', panoValleySub: '段々畑 · 橋から眺望',
    panoSunsetMain: '夕日展望台版', panoSunsetSub: '黄金の棚田カーブ',
    pano3dMain: '高徳 3D 実景', pano3dSub: '衛星地図 · 立体ビル · 回転・チルト可',
    fav: '♡ スポット保存', faved: '♥ 保存済み', route: '📍 専用ルート', routeClose: '▲ 折りたたむ',
    planForMe: '📋 この層別でプラン',
    fullPlan: '全景版', easyPlan: '楽ちん版',
    prefTitle: '旅行の好み（ローカル保存）', prefCompanion: '同行者', prefMonth: '出発月', prefBudget: '予算区分',
    audFit: '向いている人', audPace: 'ペース', audNote: '注意点',
    audFood: '必食グルメ', audExpand: 'コースを表示', audCollapse: 'コースを隠す', audMap: 'マップで見る', audOptional: '任意',
    filterPh: 'キーワードで絞り込む…',
    tlMorning: '午前 / 到着', tlNoon: '昼食', tlAfternoon: '午後', tlDusk: '夕暮れ / 夜', tlStay: '宿泊', tlFood: '当日の食事',
    detailArrow: '詳細 ›', mapPopDetail: '詳細を見る ›',
    cellType: '種別', cellTime: 'ベスト時間', cellCoord: '座標', cellPer: '一人あたり', cellPrice: '価格', cellArea: '位置', cellDist: '距離', cellTogether: '組合せ案',
    previewTip: '画像を長押しで保存。PC は右クリックで名前を付けて保存。',
    badgeFallback: 'ルール兜底モード', badgeLlm: 'DeepSeek オンライン', badgeQa: '知識Q&A', badgeChat: 'チャット',
    photoBtn: '写真で識景', photoAnalyzing: '写真のスポットを識別中…', photoMatch: '候補スポット', photoFail: '自動識別できませんでした。画面を説明するか、スポットを手順で選んでください。',
    stampEntryMain: '足跡マップ', stampEntrySub: '12か所を点灯 · 棚田にあなたの足跡を', stampTitle: 'マイ足跡', stampTip: '歩いて、撮って、はじめて「来た」ことになる。スポットを点灯して足跡をつなごう。', stampShare: 'マイ足跡をコピー', stampAllDone: '全点灯 🎉', stampShareDone: '足跡をコピーしました', stampOff: '未点灯',
    stampHeroLabel: '/ 12 スポット', stampHeroMeta1: '12か所のスポット', stampHeroMeta2: 'ローカル足跡 · GPSまたは写真で点灯',
    shotEntryMain: '撮影カード', shotEntrySub: '時間と天気に合わせたスポット・色・服装', shotTitle: 'いま撮影カード', shotGolden: 'いちおしスポット', shotOutfit: '服装', shotLight: '光の状態',
    audEntryMain: '人別プラン', audEntrySub: '向き · ペース · 専用ルート', scEntryMain: 'シーン別プラン', scEntrySub: '日の出 · 夕日 · 古村 · ドライブ', scTitle: 'シーン別プラン',
    slotMorning: '朝焼け', slotForenoon: '午前の順光', slotAfternoon: '午後の斜光', slotSunset: '夕暮れ', slotNight: '夜',
    seasonSpring: '春緑 · 水張りの鏡田', seasonSummer: '夏翠 · 濃い緑の山', seasonAutumn: '秋金 · 黄金の稲波', seasonWinter: '冬白 · 霧の静けさ',
    outfitTip: '白・明るい黄・水色など明るい服が田んぼで映える。朝夕は冷えるので薄手の上着を、滑りにくい靴を。',
    lightMorning: '日の出30分前に到着、朝霧と黄金の雲海を狙う。光の変化が速いので早めに設定を。',
    lightForenoon: '順光で田埂の質感と古村がきれいに写る。',
    lightAfternoon: '斜光で田埂の線と影の層がはっきり、曲線特写や人像向き。',
    lightSunset: '斜光が田面を暖紅と黄金に染め、村落の煙と同框。場所取りを早めに。',
    lightNight: '夜の屋外スポットはなし。宿で休み、翌朝の日の出へ。',
    slotAuto: '自動', wOvercast: '曇りは柔らかな均一光でコントラスト弱め。古村の人文や田埂マクロ向き。', wFog: '谷に霧が出て雲海の確率高い。朝早く場所取りして雲の切れ間を待つ。', wRain: '雨は屋外スポット制限。軒下で古村スロー撮影、雨具と滑りにくい靴を。', wUnknown: '天気不明、現在の時間帯で通常判断。',
    themeMagazine: '雑誌', themeCool: '深緑', themeSketch: '手描き',
    diffTitle: '普通のガイドとの違い',
    diff1Main: 'いまの天気で撮影', diff1Sub: '天気と時間帯を読み、晴・曇・霧・雨でスポット・光・服装を切り替え',
    diff2Main: '地域ナレッジに基づく', diff2Sub: '12 スポットをベクトル検索。解説は現地資料に基づき、未収録の歴史は創作しない',
    diff3Main: '写真でスポット認識', diff3Sub: '現地の写真をアップロードすると、AI が場所を特定して解説',
    diff4Main: '計画から共有まで完結', diff4Sub: '人群・シーン計画 → 足跡点灯 → チケット風ポスター、中英日韓対応',
    postcard: '暗号ポストカード', postcardCopy: '暗号をコピー', postcardSave: 'ポストカード保存',
    postcardMsg: '山に渠あり、雲に便りあり。また会う日まで。',
    welcomeHint: '界面は日本語です。スポットと回答は中国語知识库を基準とします。'
  },
  ko: {
    brandTitle: '鹊渠 · 쯔쯔지에 계단밭 AI 가이드',
    brandSub: '까치가 길을 안내하고, 도랑이 맥을 잇습니다 ｜ L3 여행 플래너',
    welcomeKicker: '까치가 길을 안내하고, 도랑이 잇는다',
    welcomeTitle: '鹊渠가 일정을 짜드려요',
    welcomeSub: '날짜, 출발지, 보고 싶은 풍경을 알려주세요. 로컬 지식베이스에서 알맞은 동선을 엮어 드리고, 계단밭 개요와 역사 질문에도 답합니다.',
    cap1Main: '종합 Q&A', cap1Sub: '위치 · 역사 · 수계 · 민속',
    cap2Main: '일정 기획', cap2Sub: '동선 · 숙소 · 음식 · 교통',
    cap3Main: '출처 명시', cap3Sub: '지식베이스 기반 · 지어내지 않음',
    wc1Main: '계단밭 일출과 운해 보기', wc1Sub: '2일 1박 · 일출 명소 인근',
    wc2Main: '저녁 노을과 계단밭 곡선', wc2Sub: '순광 명소 · 바과충 / 구룡포',
    wc3Main: '고촌 느린 여행 · 계단밭 민박', wc3Sub: '여유로운 속도 · 어르신 동행 적합',
    wc4Main: '창사 당일 드라이브', wc4Sub: '간소화된 전망대 루프',
    cta: '일정 짜기 시작',
    inputPh: '예: 신화 출발 2일, 노을과 계단밭 곡선 보고 싶어요',
    chip1: '2일 1박, 일출과 운해', chip2: '창사 드라이브 당일치기',
    chip3: '3일 느린 여행, 어르신 동행', chip4: '계단밭은 언제 개간되었나요',
    chip5: '관개기와 수확기는 언제인가요', chip6: '주변에 뭐가 있나요',
    poster: '일정 포스터', nearby: '주변 명소', audience: '유형별 플랜', budget: '예산 참고',
    notes: '여행 유의사항', faq: '자주 묻는 질문', map: '동선 지도', poiList: '경유 명소',
    timeline: '일정 타임라인', food: '향토 음식', transport: '교통', lodging: '숙박',
    metaPoi: '명소', metaFood: '맛집', metaStay: '숙박',
    book: '예약 링크', cost: '비용 구성', tips: '여행 팁',
    routePlan: '추천 관람 순서', listenTrip: '🔊 전 일정 듣기', season: '최적 관람 시기',
    routeTip: '날짜별로 명소를 연결. 아침엔 일출 운해, 저녁엔 노을 곡선.',
    listen: '🔊 듣기', stop: '⏹ 정지', copyText: '📋 일정 복사', saveImg: '⬇️ 이미지 저장',
    share: '🔗 공유', calendar: '📅 캘린더 추가', pano: '🏞️ 360° 파노라마 ↗',
    vrMain: 'VR 360° 파노라마', vrSub: '계곡 / 노을 2시점 · 전환 · 전체 화면',
    panoTitle: '파노라마 선택',
    panoValleyMain: '계단밭 계곡판', panoValleySub: '층층 밭 · 다리 전망',
    panoSunsetMain: '노을 전망대판', panoSunsetSub: '황금 계단밭 곡선',
    pano3dMain: '아맵 3D 실경', pano3dSub: '위성 지도 · 입체 빌딩 · 회전/틸트 가능',
    fav: '♡ 명소 저장', faved: '♥ 저장됨', route: '📍 전용 노선', routeClose: '▲ 접기',
    planForMe: '📋 이 유형으로 플랜',
    fullPlan: '전경판', easyPlan: '쉬움판',
    prefTitle: '나의 여행 취향(로컬 저장)', prefCompanion: '동행자', prefMonth: '출발 월', prefBudget: '예산 등급',
    audFit: '적합한 사람', audPace: '속도', audNote: '유의사항',
    audFood: '꼭 먹어볼 음식', audExpand: '동선 펼치기', audCollapse: '동선 접기', audMap: '지도로 보기', audOptional: '선택',
    filterPh: '키워드로 필터…',
    tlMorning: '오전 / 도착', tlNoon: '점심', tlAfternoon: '오후', tlDusk: '저녁 / 밤', tlStay: '숙박', tlFood: '당일 식사',
    detailArrow: '상세 ›', mapPopDetail: '상세 보기 ›',
    cellType: '유형', cellTime: '최적 시간', cellCoord: '좌표', cellPer: '인당', cellPrice: '가격', cellArea: '위치', cellDist: '거리', cellTogether: '연계 제안',
    previewTip: '이미지를 길게 눌러 저장하세요. PC에서는 우클릭하여 다른 이름으로 저장.',
    badgeFallback: '규칙 기반 폴백', badgeLlm: 'DeepSeek 온라인', badgeQa: '지식 Q&A', badgeChat: '채팅',
    photoBtn: '사진 식별', photoAnalyzing: '사진 속 명소 식별 중…', photoMatch: '후보 명소', photoFail: '자동 식별에 실패했습니다. 장면을 설명하거나 명소를 직접 선택하세요.',
    stampEntryMain: '발자국 지도', stampEntrySub: '12곳을 밝혀 · 당신의 테라스 발자취를', stampTitle: '나의 발자취', stampTip: '걸으며 찍어야 진짜 온 것이다. 명소를 밝혀 발자취를 이어보세요.', stampShare: '나의 발자취 복사', stampAllDone: '전부 밝힘 🎉', stampShareDone: '발자취가 복사되었습니다', stampOff: '미밝힘',
    stampHeroLabel: '/ 12곳', stampHeroMeta1: '12곳의 명소', stampHeroMeta2: '로컬 발자취 · GPS 또는 사진으로 밝히기',
    shotEntryMain: '촬영 카드', shotEntrySub: '시간·날씨별 명소, 색감, 옷차림 추천', shotTitle: '지금 촬영 카드', shotGolden: '지금 추천 명소', shotOutfit: '옷차림', shotLight: '빛',
    audEntryMain: '유형별 플랜', audEntrySub: '적합 · 속도 · 전용 노선', scEntryMain: '시나리오', scEntrySub: '일출 · 노을 · 고촌 · 드라이브', scTitle: '시나리오',
    slotMorning: '일출', slotForenoon: '오전 순광', slotAfternoon: '오후 사광', slotSunset: '일몰', slotNight: '밤',
    seasonSpring: '봄녹 · 물든 거울 논', seasonSummer: '여름청 · 울창한 산', seasonAutumn: '가을금 · 황금 벼이삭', seasonWinter: '겨울담 · 안개 고요함',
    outfitTip: '흰색·밝은 노랑·하늘색 등 밝은 옷이 논두렁과 논밭에서 잘 살아난다. 아침저녁은 춥으니 겉옷을, 미끄럼 방지화를 신을 것.',
    lightMorning: '일출 30분 전에 도착해 안개와 금빛 운해를 노릴 것. 빛이 빠르게 변하니 카메라를 미리 세팅하자.',
    lightForenoon: '순광이 투과되어 논두렁 질감과 고을 풍경이 깔끔하게 담긴다.',
    lightAfternoon: '사광이 논두렁 선과 그림자 층을 뚜렷하게 해 곡선 클로즈업과 인물 사진에 적합.',
    lightSunset: '석양이 논둑을 따뜻한 붉금빛으로 물들이고 마을 연기와 어우러진다. 일몰 전 자리 잡을 것.',
    lightNight: '해 진 뒤 야외 촬영지는 없다. 숙소에서 쉬고 다음 새벽 일출을 노리자.',
    slotAuto: '자동', wOvercast: '흐린 날은 부드러운 평광, 대비 약함. 고을 풍경과 논두렁 클로즈업 적합.', wFog: '계곡 안개로 운해 가능성 높음. 새벽에 자리 잡고 구름 갈림을 기다리자.', wRain: '비엔 야외 촬영지 제한. 처마 아래 고을에서 천천히, 우산과 미끄럼 방지화 착용.', wUnknown: '날씨 불가, 현재 시간대 기준으로 판단.',
    themeMagazine: '매거진', themeCool: '녹색', themeSketch: '스케치',
    diffTitle: '일반 가이드와의 차이',
    diff1Main: '실시간 날씨에 맞춘 촬영', diff1Sub: '날씨와 시간대를 읽어 맑음·흐림·안개·비에 따라 명소·빛·옷차림을 전환',
    diff2Main: '현지 지식 기반', diff2Sub: '12개 명소 벡터 검색, 설명은 현지 자료 기반이며 기록되지 않은 역사를 만들지 않음',
    diff3Main: '사진 명소 인식', diff3Sub: '현장 사진을 올리면 AI가 명소를 식별하고 설명 제공',
    diff4Main: '계획부터 공유까지 연결', diff4Sub: '유형·시나리오 계획 → 발자취 밝히기 → 티켓 스타일 포스터, 중영일한 지원',
    postcard: '암호 엽서', postcardCopy: '암호 복사', postcardSave: '엽서 저장',
    postcardMsg: '산에는 물길이, 구름에는 편지가 담겨 있어요.',
    welcomeHint: '화면은 한국어입니다. 명소와 답변은 중국어 지식베이스를 기준으로 합니다.'
  }
};

function t(key) {
  return (I18N[lang] && I18N[lang][key]) || I18N.zh[key] || key;
}
const LANG_LABEL = { zh:'中', en:'EN', ja:'JA', ko:'KO' };
const LANG_HTML = { zh:'zh-CN', en:'en', ja:'ja', ko:'ko' };
function applyLang() {
  document.documentElement.lang = LANG_HTML[lang] || 'zh-CN';
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
  const btn = document.getElementById('langBtn');
  if (btn) btn.textContent = LANG_LABEL[lang] || '中';
}
function setLang(next) {
  lang = LANGS.includes(next) ? next : 'zh';
  localStorage.setItem(LANG_KEY, lang);
  applyLang();
}
window.t = t;
window.applyLang = applyLang;
window.setLang = setLang;
function markLangActive(){
  document.querySelectorAll('#langMenu [data-lang]').forEach(b=>{
    b.classList.toggle('active', b.dataset.lang === lang);
  });
}
document.addEventListener('DOMContentLoaded', () => {
  applyLang();
  markLangActive();
  const btn = document.getElementById('langBtn');
  const menu = document.getElementById('langMenu');
  const panel = document.getElementById('settingPanel');
  if (btn && menu) {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (panel) panel.hidden = true;
      menu.hidden = !menu.hidden;
    });
    menu.addEventListener('click', (e) => {
      const item = e.target.closest('[data-lang]');
      if (!item) return;
      setLang(item.dataset.lang);
      location.reload();
    });
    document.addEventListener('click', (e) => {
      if (!menu.hidden && !menu.contains(e.target) && e.target !== btn) menu.hidden = true;
    });
  }
});
