// 紫鹊界梯田行业知识库（景点坐标、图片、美食、住宿、交通、票务、季节贴士）
// 图片为景区通用实景/菜品示意，打包在 public/assets 内；点位专属实拍图待补拍后回填。
export const DB = {
  attractions: [
    { id:'yajizhai', name:'丫髻寨观景台', category:'观景台', bestTime:'清晨 5:30—7:00', tags:['日出','云海','晨雾','全景'], lng:110.9742, lat:27.6981, panoUrl:'', img:'./assets/scenic/sunrise.jpg', desc:'景区海拔较高的日出机位之一（约 1200 米），清晨云雾缠绕田垄、远山如黛，是拍“日出云海”的黄金点位；需早起，注意保暖与防滑。', tip:'日出前 30 分钟到位占位，穿浅色衣物更出片。' },
    { id:'laomadang', name:'老马凼观景台', category:'观景台', bestTime:'清晨 6:00 前后', tags:['日出','全景','航拍'], lng:110.9755, lat:27.6946, panoUrl:'', img:'./assets/scenic/aerial.jpg?v=2', desc:'俯瞰整片梯田壮阔风光的绝佳机位，这里田垄走势最险、落差大，太阳跃出山脊时云海被染成橙红金黄，无人机视角更震撼。', tip:'与丫髻寨同为日出线，按住宿位置二选一，避免清晨两头跑。' },
    { id:'yaorenchong', name:'瑶人冲观景台', category:'观景台', bestTime:'上午 / 午后侧光', tags:['大场景','瑶寨遗迹','梯田肌理'], lng:110.9523, lat:27.7059, panoUrl:'', img:'./assets/scenic/morning.jpg', desc:'视野开阔，可拍梯田与远山层叠的大场景；附近保留瑶族古寨遗迹与原始灌溉渠小道，能听当地老人讲梯田故事。', tip:'适合午后侧光拍摄田垄肌理，兼顾民俗体验。' },
    { id:'baguachong', name:'八卦冲观景台', category:'观景台', bestTime:'下午至日落', tags:['八卦阵型','局部特写','日落'], lng:110.9509, lat:27.6976, panoUrl:'', img:'./assets/scenic/terrace.jpg', desc:'梯田呈八卦（太极）状层层延展，是景区最精致、最受欢迎的机位之一；造型独特、层次分明，步行栈道可近距离触摸田垄；傍晚光影流转，氛围感强。', tip:'适合拍局部特写与田园人像，可安排在日落前。' },
    { id:'yueyashan', name:'月牙山观景台', category:'观景台', bestTime:'下午顺光', tags:['曲线','线条感','顺光'], lng:110.9648, lat:27.6872, panoUrl:'', img:'./assets/scenic/green.jpg?v=2', desc:'梯田弧度如月牙般舒展，田垄排序如等高线、线条感强，适合下午顺光拍摄梯田曲线。', tip:'附近有民宿（如永兴客栈距此约 300 米），方便傍晚与次日清晨往返。' },
    { id:'jiulongpo', name:'九龙坡观景台', category:'观景台', bestTime:'傍晚', tags:['龙鳞曲线','村落同框','日落'], lng:110.9538, lat:27.6841, panoUrl:'', img:'./assets/scenic/autumn.jpg', desc:'层叠梯田曲线如龙鳞，可拍摄村落与梯田同框画面；傍晚可在此观赏日落，夕阳染红梯田。', tip:'与八卦冲二选一作为日落点，视当日光线与住宿位置决定。' },
    { id:'zhenglong', name:'正龙古村', category:'古村', bestTime:'上午 / 傍晚', tags:['古民居','民俗','慢生活'], lng:110.9036, lat:27.6769, panoUrl:'', img:'./assets/scenic/village2.jpg?v=2', desc:'保存较为完整的梅山古民居村落，石板巷、老屋与梯田相映，可感受山里田园烟火气；村内民宿集中，便于早起上山。', tip:'傍晚可沿村道散步，听虫鸣蛙叫，适合作为入住落脚点。' },
    { id:'qinren', name:'秦人古道', category:'古道', bestTime:'傍晚', tags:['徒步','石板路','历史'], lng:110.9102, lat:27.6786, panoUrl:'', img:'./assets/scenic/trail.jpg?v=2', desc:'沿山势蜿蜒的石板古道，串联村寨与观景台，傍晚漫步可看炊烟与暮色梯田，是体验农耕步道的线性景点。', tip:'步道有坡度，穿防滑鞋；与观景台行程穿插安排。' },
    { id:'changshi', name:'长石梯田观景台', category:'观景台', bestTime:'上午', tags:['V 型田垄','自流灌溉'], lng:110.9688, lat:27.6910, panoUrl:'', img:'./assets/scenic/village.jpg?v=2', desc:'俯瞰 V 型田垄连绵起伏，可观察山泉水沿石渠自流灌溉的千年农耕智慧。', tip:'适合作为入园后的第一站，先建立对整片梯田格局的认知。' }
  ],
  foods: [
    { id:'sanhetang', name:'新化三合汤', tags:['招牌','酸辣'], img:'./assets/food/sanhetang.jpg?v=2', desc:'牛肉、牛肚、牛血同煮，山胡椒油提香，酸辣暖胃；吃不惯木姜子（山胡椒）油味可提前备注。', price:'人均 40—60 元（农家餐）' },
    { id:'lairou', name:'柴火腊肉 / 山笋炒腊肉', tags:['腊味','下饭'], img:'./assets/food/larou.jpg?v=2', desc:'梯田旁烟熏腊肉，肥而不腻，配山笋同炒是山里常见家常菜。', price:'人均 40—60 元（农家餐）' },
    { id:'yudong', name:'水车鱼冻', tags:['特色','上过央视'], img:'./assets/food/yudong.jpg?v=2', desc:'晶莹剔透的本地鱼冻，口感清爽，是紫鹊界一带代表性冷菜。', price:'人均 40—60 元（农家餐）' },
    { id:'fenzhenrou', name:'坛子粉蒸肉', tags:['土菜'], img:'./assets/food/fenzhenrou.jpg?v=2', desc:'本地坛子菜与米粉蒸肉，咸香软糯，山野土味浓厚。', price:'人均 40—60 元（农家餐）' },
    { id:'xuezhawa', name:'猪血丸子（猪血粑）', tags:['腊味','便携'], img:'./assets/food/xuezhawa.jpg?v=2', desc:'猪血、豆腐与猪肉熏制，可煎可炒，是常见的乡土腊味。', price:'人均 40—60 元（农家餐）' },
    { id:'gongmi', name:'紫鹊界贡米', tags:['主食'], img:'./assets/food/rice.jpg?v=2', desc:'本地梯田稻米，软糯香甜，多数农家民宿以米饭配腊味上桌。', price:'含在农家餐内' },
    { id:'leicha', name:'梅山擂茶 / 蒿子粑粑', tags:['小吃','点心'], img:'./assets/food/leicha.jpg?v=2', desc:'午后或歇脚时的乡土点心，擂茶清香，蒿子粑粑软糯。', price:'街边小食，单价较低' },
    { id:'niuroufen', name:'向东街红汤牛肉粉', tags:['早餐','新化城区'], img:'./assets/food/niuroufen.jpg?v=2', desc:'新化城区代表性早餐，红汤宽粉配牛肉，离开前后可在县城嗦粉。', price:'城区早餐 10—20 元' }
  ],
  lodgings: [
    { id:'minsongshan', name:'石丰村 / 龙普村山间民宿', area:'景区内半山腰', level:'民宿', price:'约 200—400 元/晚（含农家早餐）', tags:['推窗见梯田','近观景台'], img:'./assets/scenic/village.jpg?v=2', desc:'首选住宿带，步行可达观景台，方便清晨追云海日出；旺季建议提前预订。' },
    { id:'minzhailong', name:'丫髻寨附近民宿', area:'景区内近日出机位', level:'民宿', price:'约 180—300 元/晚', tags:['近日出','云海'], img:'./assets/scenic/sunrise.jpg', desc:'距离日出观景台最近，适合不想赶夜路、要早起占位的游客。' },
    { id:'zhenglongmin', name:'正龙古村民宿', area:'正龙古村', level:'民宿', price:'淡季 100—180 元，旺季 180—300 元/晚', tags:['古村','步行到观景台'], img:'./assets/scenic/village2.jpg?v=2', desc:'清晨出门直达观景台，村落氛围浓；傍晚散步便利。' },
    { id:'baishuidong', name:'白水洞山庄', area:'景区内', level:'山庄', price:'以平台当日报价为准', tags:['出门看日出','停车方便'], img:'./assets/scenic/terrace.jpg', desc:'位于梯田景区内，出门即可看日出，农家山庄氛围，停车方便。' },
    { id:'chengchain', name:'新化县城连锁酒店', area:'新化县城', level:'酒店', price:'约 140—260 元/晚', tags:['配套完善','适合一日游'], img:'./assets/scenic/autumn.jpg', desc:'配套与餐饮更完善，自驾约 1 小时到景区；适合一日往返或对住宿条件要求较高者。' }
  ],
  transport: [
    { mode:'自驾', fit:'3—4 人同行、随走随停（推荐）', detail:'长沙出发：长韶娄高速转娄怀高速（S70），在炉观（紫鹊界）出口下，经连接线约 40 分钟到景区，全程约 2.5—3 小时；新化县城出发约 48 公里、车程约 1 小时，经 S225 途经炉观镇、文田镇、水车镇至奉家村景区大门。', note:'各观景台分散、盘山公路弯多，减速慢行；景区内无统一观光车，自驾体验最佳。' },
    { mode:'高铁 + 拼车', fit:'无车游客', detail:'高铁至新化南站，出站拼车 / 包车直达景区，人均约 30 元；也可到县城汽车西站转乘往奉家、上团、双林、白源方向的城乡班车，均经过紫鹊界梯田。', note:'城乡班车班次有限，需提前核对时刻；景区内点位分散，公共交通衔接不如自驾灵活。' },
    { mode:'普速 / 长途大巴', fit:'预算优先', detail:'普速至新化站；长沙汽车西站 / 南站有发新化班车（约 30—60 分钟一班），娄底汽车站至新化约 30 分钟一班，再转城乡车上山。', note:'换乘环节多，适合时间充裕、预算敏感的行程。' }
  ],
  ticket: {
    policy:'景区门票及观光政策以当日官方公示为准；下列为常见优惠类别。',
    discounts:['身高 130cm 以下儿童、70 岁以上老人、现役军人、残疾人、记者等凭证免票','学生、60—69 岁老人、新化县居民等凭证半票','进山前请备好身份证 / 学生证等优惠凭证'],
    estimateNote:'报价表中的门票为占位估算，实际金额请以景区售票窗口或官方平台为准。'
  },
  seasonTips: [
    { month:'4—6 月', label:'灌水镜面期', desc:'梯田蓄满水，田面如镜面倒映天光，是春季出片窗口。' },
    { month:'9—10 月', label:'金黄秋收期', desc:'稻谷成熟，金色稻浪层层叠叠，丰收画卷感最强。' },
    { month:'雨后次日清晨', label:'云海高发', desc:'山谷水汽蒸腾，雨后初晴最易形成壮观云海。' }
  ],
  generalTips: [
    '山间早晚温差大，备一件薄外套 / 冲锋衣；山路有坡度，穿防滑徒步鞋。',
    '拍照建议穿浅色、亮色衣物（白、明黄、天蓝），在深色田埂与绿 / 金色稻田中更出片。',
    '黄金拍摄时段：早上 6:30—8:00 拍日出晨雾；下午 16:30 至日落拍柔和侧光。',
    '本地菜偏辣，不吃辣提前跟老板说明；山胡椒油味因人而异。',
    '观景台分散，一天内不必贪多；按“日出点 + 午后线 + 日落点”串成一条顺路环线。'
  ]
};
