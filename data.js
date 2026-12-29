/* 愛車庫資料庫：來源、標準項目、引擎、變速箱、車款
   改資料看這裡：
   PARTS  標準項目 id|系統|名稱|別名（空白分隔，搜尋用）
   PRICE  台幣行情 id:[日韓國產低,高,歐系低,高,[來源]]；沒有來源代表粗估
   ENG    引擎族：基本週期類型 base、覆寫 sch、通病 iss=[項目,嚴重度1-3,大約里程,說明,[來源]]
   TR     變速箱族：同上
   CATALOG 每行：車系|世代|年份起-迄|車型:引擎:變速箱[@年份起-迄];… */
window.DATA=(()=>{
const SRC={
tyt:['TOYOTA 車主指南','https://www.toyota.com.tw/Guidebook/'],tyt2:['TOYOTA 愛車養護與保證','https://www.toyota.com.tw/owner_maintenance.aspx'],hdt:['Honda Taiwan 常見問題','https://www.honda-taiwan.com.tw/Auto/faq'],
mzt:['Mazda Taiwan 車輛保養服務','https://www.mazda.com.tw/buying-and-owning/overview/'],nst:['NISSAN 定期保養','https://new.nissan.com.tw/nissan/owners/services/maintenance'],
vwo:['福斯台灣 機油與油品','https://www.volkswagen.com.tw/zh/owner-service/accessories-and-spare-parts/engine-oil-and-fluids.html'],vwp:['PTT 福斯保養改兩年或三萬公里','https://www.ptt.cc/bbs/car/M.1777899631.A.D6B.html'],skp:['PTT Skoda 車主保養工單','https://www.pttweb.cc/bbs/car/M.1587811402.A.DBC'],
ucl:['U-CAR 豪華中型 SUV 養車成本','https://roadtest.u-car.com.tw/roadtest/article/41231'],bzp:['PTT 賓士保養手冊分享','https://www.ptt.cc/bbs/car/M.1483245671.A.211.html'],bzl:['聯承汽車 賓士 A 保 B 保','https://lc-car.tw/news2_detail.php?id=11'],
ksp:['KS POWER 5,000 與 10,000 公里差別','https://www.kspower.com.tw/oil-classroom-oil-change.html'],kuo:['國明汽車 保養里程建議表','https://www.kuoming0009.com/h/datadetail?key=15nrv&cont=499100'],
byd1:['新浪汽車 海豹 08 DM-i 保養週期','https://auto.sina.cn/2026-07-08/detail-inifzfsq8382383.d.html'],byd2:['汽車之家 漢 DM-i 保養項目','https://www.autohome.com.cn/ask/24130925.html'],bydq:['新浪汽車 秦 PLUS DM-i 投訴整理','https://auto.sina.cn/2026-07-17/detail-iniickay1482540.d.html?vt=4'],bydr:['車家號 比亞迪車身鏽蝕','https://chejiahao.autohome.com.cn/info/26427973'],bydt:['新浪汽車 秦 PLUS 四年實測','https://auto.sina.cn/2026-07-25/detail-iniixwvs9198150.d.html'],
erv:['新浪汽車 增程車保養週期','https://auto.sina.cn/2026-07-14/detail-inihtvtz7302479.d.html'],erv2:['新浪汽車 增程器換油與冷卻液','https://auto.sina.cn/2026-07-26/detail-inikcync0914767.d.html'],lia:['車家號 理想下擺臂異響','https://chejiahao.m.autohome.com.cn/info/21254947'],lis:['新浪汽車 理想投訴數據','https://auto.sina.cn/2026-07-22/detail-iniiqzkr2319890.d.html'],
hv6:['汽車之家 哈弗 H6 2.0T 車主回報','https://www.autohome.com.cn/ask/22388200.html'],hvl:['易車 哈弗 H6 與 CS75 十萬公里長測','https://news.mydrivers.com/1/811/811432.htm'],cas:['汽車之家 CS75 PLUS 保養週期','https://www.autohome.com.cn/ask/24341656.html'],caf:['新浪汽車 CS75 PLUS 故障率','https://auto.sina.cn/2026-07-14/detail-inihuhka8496131.d.html'],
chy:['汽車之家 瑞虎 8 保養要點','https://www.autohome.com.cn/ask/10468727.html'],chy2:['搜狐 2026 瑞虎 8 養護','https://www.sohu.com/a/1106022286_121296186'],lsy:['別克 GL8 論壇 LSY 通病','https://auto.sina.cn/2026-07-29/detail-inikmytp5903951.d.html'],vrn:['新浪汽車 威朗 1.5T 雙離合','https://auto.sina.cn/2026-07-09/detail-inihefvc1397880.d.html'],
crvc:['汽車之家 CR-V 保養手冊','https://www.autohome.com.cn/314/0/42/Section.html'],wlm:['汽車之家 宏光 MINI 保養','https://www.autohome.com.cn/ask/25694567.html'],
hay:['Haynes 保養表（5 系列 2009–2017）','https://uk.haynes.com/de/pages/maintenance-plans-car-bmw-5-series-2009-2017'],
abc:['auto-abc 520d 維修資料','https://www.auto-abc.eu/bmw-5-serija/v3269-2010/service'],
cc:['CompleteCar F10 購車指南','https://completecar.ie/used-car-reviews/review/10098/BMW-5-Series-F10-2010-2017-used-car-buying-guide/servicing-timing-belt-interval.html'],
m01:['Mobile01 520d 車主貼文','https://www.mobile01.com/userinfo.php?id=2557637'],
zf:['ZF 8HP 換油文件','https://www.audiworld.com/forums/attachments/a6-s6-c6-platform-discussion-58/95075d1539734130-how-often-does-tranny-needs-service-zf_si_oelwechselkit_8hp_50130_en.pdf'],
man:['BMW 335d 保養手冊','https://www.manualslib.com/manual/619098/Bmw-335d-2010.html?page=13'],
diff:['Bimmerpost 差速器油討論','https://g42.bimmerpost.com/forums/showthread.php?p=19234728'],
ecs:['ECS Tuning 換油做法','https://blog.ecstuning.com/?p=13711'],
wiki:['BMW N47 條目','https://www.wikiwand.com/en/articles/BMW_N47'],
egr:['BMW 北美 EGR 通報','https://static.nhtsa.gov/odi/tsbs/2025/MC-11022861-0001.pdf'],
tv:['TVBS 柴油車積碳討論','https://cars.tvbs.com.tw/life/22124'],
n47tw:['Mobile01 N47 保修討論','https://www.mobile01.com/topicdetail.php?f=275&t=1442669&p=7'],
pttf11:['PTT F11 520d 車主經驗','https://www.ptt.cc/bbs/car/M.1632632192.A.CE8.html'],
xin:['欣冠汽車 F11 520d 施工紀錄','https://optimusprim9.pixnet.net/blog/posts/16143445508'],
n20tw:['Mobile01 BMW 鏈條與漏油費用','https://www.mobile01.com/topicdetail.php?f=275&t=7126816&p=2'],
ptt528:['PTT 528i 養車花費','https://www.ptt.cc/bbs/car/M.1647874223.A.F98.html'],
n20:['BMWTuning N20 常見問題','https://bmwtuning.co/bmw-n20-common-problems/'],
b48:['SlashGear B48 車主回報','https://www.slashgear.com/1848297/bmw-b48-engine-common-problems/'],
m274:['Euro Premium Parts M274 指南','https://europremiumparts.com/blogs/mercedes-buying-guides/mercedes-benz-m274-engine-guide-reliability-common-problems-tuning-potential'],
w205:['Euro Premium Parts W205 指南','https://europremiumparts.com/de-de/blogs/mercedes-buying-guides/mercedes-benz-c-class-w205-reliability-guide-everything-you-need-to-know-before-buying'],
m264:['Euro Premium Parts M264 指南','https://europremiumparts.com/de/blogs/mercedes-buying-guides/mercedes-benz-m264-engine-guide-reliability-common-problems-tuning-potential'],
dq:['GEARS 雜誌 DQ200','https://gearsmagazine.com/magazine/dq200-they-just-keep-coming/'],
dsg:['Honest John DSG 指南','https://www.honestjohn.co.uk/dsg-gearbox/'],
troc:['Autodoc VW DSG 說明','https://www.autodoc.co.uk/info/problems-with-the-vw-t-roc'],
r4c:['Toyota 北美高壓線腐蝕專案','https://static.nhtsa.gov/odi/tsbs/2023/MC-10238139-9999.pdf'],
r4b:['TorqueNews 高里程 RAV4','https://www.torquenews.com/1084/high-mileage-toyota-rav4-survival-guide-top-5-mechanical-weak-points-after-100000-miles'],
r4f:['Toyota 電池濾網通報','https://m.carcomplaints.com/Toyota/RAV4/2018/tsbs/tsb-t-sb-0062-20-rev.shtml'],
h15:['SlashGear Honda 1.5T','https://www.slashgear.com/2338405/common-problems-with-1-5l-honda-vtec-engines/'],
hcr:['Consumer Reports 1.5T 延保','https://www.consumerreports.org/car-recalls-defects/honda-extends-warranty-on-troubled-turbo-engines'],
hhg:['TorqueNews CR-V 缸頭墊片','https://www.torquenews.com/1084/honda-cr-v-15l-turbo-head-gasket-failure-reliability-issues-garbage-engine-claims-and'],
hcvt:['BITOG CR-V CVT 討論','https://www.bobistheoilguy.com/forums/threads/any-known-problems-with-honda-crv-w-1-5-and-cvt-awd.385120/post-6949780'],
mzm:['Mazda CX-5 2019 手冊','https://www.mazdausa.com/static/manuals/2019/cx5/contents/07020202.html'],
mzd:['FORScan CX-5 柴油討論','https://forum.forscan.org/viewtopic.php?p=55901'],
eb15:['Ford 1.5 EcoBoost 技術通報','https://static.nhtsa.gov/odi/tsbs/2019/MC-10168739-0001.pdf'],
wet:['Carscoops EcoBoost 油浸皮帶','https://www.carscoops.com/2318808/ford-ecoboost-engines-with-wet-timing-belts/'],
eb20:['TTAC EcoBoost 水道滲漏','https://www.thetruthaboutcars.com/cars/news-blog/ford-s-ecoboost-coolant-problem-reaches-nhtsa-s-desk-45136324'],
iccu:['Consumer Reports ICCU','https://consumerreports.org/cars/car-recalls-defects/hyundai-ioniq-kia-iccu-failure-tesla-a3038878758/'],
vol:['Volvo 吃機油延保通報','https://static.nhtsa.gov/odi/tsbs/2023/MC-10241662-9999.pdf'],
sub:['Consumer Reports 吃機油報導','https://www.consumerreports.org/cars/car-maintenance/some-newer-cars-can-burn-lots-of-oil-a1065338868'],
bin:['賓尚汽車 保養費用級距','https://www.binsun.com.tw/content-36.html'],
ptb:['PTT 賓士變速箱油與引擎腳','https://www.ptt.cc/bbs/car/M.1615295925.A.203.html'],
alt:['Mobile01 Altis 10 萬大保養','https://www.mobile01.com/topicdetail.php?f=264&t=6885824'],
alt2:['Mobile01 Altis 原廠帳單','https://www.mobile01.com/topicdetail.php?f=264&t=7198724'],
r410:['Mobile01 RAV4 10 萬保養','https://www.mobile01.com/topicdetail.php?f=264&t=6285753'],
ubf:['UpToGo 煞車油行情','https://uptogo.com.tw/汽機車/車輛維修保養/換剎車油多少錢？/'],
ubt:['UpToGo 電瓶行情','https://uptogo.com.tw/%e6%b1%bd%e6%a9%9f%e8%bb%8a/%e8%bb%8a%e8%bc%9b%e7%b6%ad%e4%bf%ae%e4%bf%9d%e9%a4%8a/%e6%b1%bd%e8%bb%8a%e4%b8%80%e9%a1%86%e9%9b%bb%e7%93%b6%e5%a4%9a%e5%b0%91%e9%8c%a2%ef%bc%9f/'],
upd:['UpToGo 煞車皮行情','https://uptogo.com.tw/?p=667411'],
udi:['UpToGo 柴油車維修成本','https://uptogo.com.tw/?p=376791'],
ccr:['自由時報 Corolla Cross 車頂滲水','https://auto.ltn.com.tw/news/17912/44'],
r4r:['TVBS RAV4 車頂滲水特別保證','https://news.tvbs.com.tw/cars/1528422'],
ccw:['Mobile01 Corolla Cross 漏水','https://www.mobile01.com/topicdetail.php?f=264&t=6737949&p=6'],
alc:['Altis Club 底盤異音','https://corolla-altis-club.tw/forum.php?mod=viewthread&tid=27091'],
psh:['ETtoday PowerShift 爭議','https://speed.ettoday.net/news/936015'],
psp:['PTT PowerShift 延保與維修','https://www.ptt.cc/bbs/car/M.1553244592.A.818.html'],
ter:['國王車訊 Territory 保養費','https://www.kingautos.net/366618'],
cvg:['變速箱維修 CVT 費用','https://blog.gearbox2023.com/article_568.html'],
cvn:['變速箱維修 Nissan CVT 週期','https://blog.gearbox2023.com/article_588.html'],
sen:['Sentra 變速箱 8 年免費維修','https://disp.cc/b/Car/fwwB'],
xtr:['X-Trail 車主維修經過','https://web.bc3ts.net/post/6113423'],
d25:['U-CAR DQ250 維修行情','https://feature.u-car.com.tw/feature/article/44400'],
tgv:['PTT Tiguan 變速箱','https://www.ptt.cc/bbs/car/M.1689392023.A.688.html'],
tgw:['OiCar Tiguan 水泵漏水','https://www.oicar.cc/Automotive_Technology_28023.php/portal_d686_page.php?owner_num=d686_41610&button_num=d686&cnt_id=3791'],
rcg:['車主充電站 C300／GLC 通病','https://racingcharger.tw/mercedes-benz-w205-c300%E3%80%81glc-300%E3%80%81w213-e300%E9%80%9A%E7%97%85%E4%BF%9D%E9%A4%8A%E5%95%8F%E9%A1%8C%E6%87%B6%E4%BA%BA%E5%8C%85%EF%BC%8C%E5%A4%96%E5%8C%AF%E8%BB%8A%E8%A9%B2%E6%80%8E/'],
l74:['聯承汽車 M274 三大通病','https://lc-car.tw/news2_detail.php?id=45'],
x74:['欣冠汽車 M274 凸輪軸','https://optimusprim9.pixnet.net/blog/posts/16006391781'],
m54:['傑德瑞汽車 M254 換向閥','https://ya1101.pixnet.net/blog/posts/8234871557'],
c30:['TVBS C300 車主經驗','https://cars.tvbs.com.tw/car-news/13191'],
mzc:['Mobile01 馬自達清積碳','https://www.mobile01.com/topicdetail.php?f=276&t=5910515'],
mzp:['PTT CX-5 柴油積碳','https://www.ptt.cc/bbs/car/M.1680789767.A.C41.html'],
crc:['U-CAR CR-V 養車成本','https://collection.u-car.com.tw/collection/article/2415'],
crw:['Car Watcher CR-V 中古指南','https://car-watcher.com/guide/honda-crv-taiwan-price-2026.html'],
tsa:['DDCAR Model 3 上控制臂','https://www.ddcar.com.tw/article/20097'],
tsl:['Yahoo Model 3 低壓電池','https://tw.news.yahoo.com/news/tesla-model-3-%E4%BD%8E%E5%A3%93%E9%9B%BB%E6%B1%A0-%E4%BF%97%E7%A8%B1%E9%9B%BB%E7%93%B6-112942605.html'],
tsb:['東森 Model 3 過保電池','https://news.ebc.net.tw/news/car/574097'],
tsy:['TVBS Model Y 電池故障','https://news.tvbs.com.tw/life/3262713'],
zig:['Mobile01 Zinger 變速箱','https://www.mobile01.com/topicdetail.php?f=262&t=6101856'],
zio:['OiCar 三菱商用車維修案例','https://www.oicar.cc/portal_d686_page.php?owner_num=d686_41610&button_num=d686&cnt_id=5738'],
del:['OiCar Delica 離合器','https://www.oicar.cc/portal_d686_page.php?owner_num=d686_41610&button_num=d686&cnt_id=2191'],
v12:['Mobile01 V60 D4 12 萬公里帳單','https://www.mobile01.com/topicdetail.php?f=339&t=5059877'],
vdg:['Mobile01 Volvo 過保維修費','https://www.mobile01.com/topicdetail.php?f=339&t=5760640&p=7'],
vbt:['Mobile01 XC60 皮帶事故','https://www.mobile01.com/topicdetail.php?f=339&t=4212059'],
tud:['Mobile01 Tucson 雙離合器','https://www.mobile01.com/topicdetail.php?f=585&t=5491215&p=2'],
car:['Mobile01 Carens 離合器經驗','https://www.mobile01.com/topicdetail.php?f=585&t=6613417&p=2'],
nxb:['U-CAR NX 零件價格','https://collection.u-car.com.tw/collection/article/2408'],
lxb:['Mobile01 Lexus 大電池','https://www.mobile01.com/topicdetail.php?f=346&t=5862428&p=2'],
f3w:['Mobile01 F30 320i 換水路','https://www.mobile01.com/topicdetail.php?f=275&t=6891980']};
const SYS={eng:'引擎',air:'進排氣',fuel:'供油點火',cool:'冷卻',drv:'傳動',brk:'煞車',chs:'底盤輪胎',ele:'電系',ev:'油電與電動',ac:'空調',bdy:'車身內裝'};
const PARTS=Object.fromEntries(`oil|eng|機油與機油芯|換機油 機油濾心 機油濾清器 小保養
chain|eng|正時鏈條|時規鏈條 鍊條 正時鍊條 鏈條異音 張力器 滑軌
tbelt|eng|正時皮帶|時規皮帶 油浸皮帶 濕式皮帶
belt|eng|外部皮帶與惰輪|發電機皮帶 綜合皮帶 曲軸皮帶盤 張力輪 惰輪
vvt|eng|凸輪軸調整器與電磁閥|VVT VANOS 可變汽門
cam|eng|凸輪軸與汽門機構|凸輪軸磨損 搖臂 頂桿 汽門異音
opump|eng|機油泵浦|機油幫浦 油壓不足 機油燈
vcg|eng|汽門室蓋墊片|搖臂蓋 汽門蓋漏油 漏機油
ofh|eng|機油芯座墊片|機油濾清器座 機油冷卻器 漏機油
pan|eng|油底殼與墊片|引擎油底殼漏油 漏機油
ring|eng|活塞環與機油消耗|吃機油 燒機油 汽門油封
seal|eng|曲軸前後油封|曲軸油封 前油封 後油封 漏機油
headg|eng|缸頭墊片與缸體|汽缸床 缸床墊片 爆床
mount|eng|引擎腳與變速箱腳|引擎腳墊 腳墊 怠速抖動 機腳 引擎機腳 變速箱機腳
air|air|空氣芯|空氣濾清器 空氣濾網 引擎濾網
egr|air|EGR 閥與冷卻器|EGR清洗 EGR積碳 廢氣再循環 AGR 冷卻器
carbon|air|進氣道與歧管積碳|進氣歧管清洗 核桃砂 核桃沙 除碳 積炭 進氣門積碳 渦流閥
throttle|air|節氣門|節氣閥 清節氣門
turbo|air|渦輪增壓器|渦輪 增壓器 洩壓閥 VNT 渦輪執行器 渦輪電磁閥
pipe|air|進氣與增壓管路|增壓管 中冷器 漏氣 軟管 渦輪管 進氣軟管
pcv|air|曲軸箱通風閥|PCV 油氣分離器
dpf|air|DPF 微粒濾清器|DPF清洗 碳微粒 再生 黑煙
cat|air|觸媒與含氧感知器|三元催化 O2 含氧
exh|air|排氣管與消音器|排氣管 中段 尾段 消音器 排氣漏氣
vac|air|真空泵與真空管|真空管 真空泵 煞車倍力器
adblue|air|尿素系統|AdBlue SCR NOx
plug|fuel|火星塞|火花塞
coil|fuel|點火線圈|考耳 考爾 高壓線圈
glow|fuel|預熱塞|電熱塞 預熱控制器
fuel|fuel|燃油濾清器|柴油芯 汽油芯 汽油濾清器 柴油濾芯
inj|fuel|噴油嘴|噴嘴 噴油嘴清洗 銅墊片
hpfp|fuel|高壓油泵|高壓泵 汽油泵 柴油泵
cool|cool|冷卻水|水箱水 水箱精 防凍液
wp|cool|水泵|水幫浦 電子水泵 水龜
tstat|cool|節溫器|水龜頭 調溫器
rad|cool|水箱與水管|水箱漏水 副水箱 膨脹水箱 冷卻水閥
atf|drv|變速箱油|ATF 自排油 CVT油 DSG油 雙離合器油 變速箱濾網
mech|drv|變速箱閥體與機電模組|機電單元 閥體 電磁閥 頓挫
clutch|drv|離合器|離合器片 雙離合器 飛輪
cvt|drv|變速箱本體|CVT 鋼帶 變速箱大修
diff|drv|差速器油|尾牙油 後差速器 齒輪油
tfer|drv|分動箱油|四驅油 加力箱
cv|drv|傳動軸與防塵套|傳動軸 防塵套破 十字接頭 橡膠聯軸器 中間軸承
bf|brk|煞車油|剎車油
brake|brk|煞車皮|來令片 剎車皮 煞車片 感知線 磨損感應線
disc|brk|煞車碟盤|碟盤 光碟 車碟
caliper|brk|煞車卡鉗|分泵 卡鉗 電子手煞車 總泵 煞車油管
abs|brk|ABS 與輪速感知器|DSC 輪速
tire|chs|輪胎|換胎 對調 胎紋 補胎 輪圈 胎壓
align|chs|四輪定位|定位 平衡
shock|chs|避震器與上座|避震 避震器漏油 氣壓懸吊 彈簧
arm|chs|懸吊臂與襯套|三角架 李子串 和尚頭 拉桿 鐵套 控制臂 上支臂 下支臂 支臂 連桿 平衡桿 防傾桿 橡皮 膠套 球頭
bear|chs|輪軸承|培林 軸承異音
steer|chs|轉向系統|方向機 方向機油 橫拉桿
batt|ele|電瓶|電池 12V 蓄電池
alt|ele|發電機與啟動馬達|發電機 馬達 啟動
s48|ele|48V 系統|輕油電 48V電池
hvbat|ev|高壓電池|大電池 油電電池
hvf|ev|高壓電池散熱濾網|大電池濾網 電池風扇
hvc|ev|高壓線束|高壓線 腐蝕
inv|ev|變頻器與馬達|逆變器 電控 驅動馬達
invc|ev|電池與變頻器冷卻液|逆變器冷卻水 電池冷卻液
iccu|ev|車載充電模組|ICCU OBC 充電
gear|ev|減速機油|電動車齒輪油
cabin|ac|冷氣濾網|冷氣濾芯 空調濾網 粉塵濾網
gas|ac|冷媒與管路|冷媒 灌冷媒 冷排 冷凝器 冷氣不冷
comp|ac|冷氣壓縮機|壓縮機 冷氣不冷
blow|ac|鼓風機與蒸發器|鼓風機 風箱 洗冷氣 蒸發器
wiper|bdy|雨刷|雨刷片 雨刷水
light|bdy|燈具|頭燈 尾燈 燈泡 大燈 霧燈
leak|bdy|車身滲水|漏水 車頂架 天窗漏水 地毯潮濕
glass|bdy|玻璃與天窗|車窗 升降機 天窗排水 前擋
door|bdy|門鎖與尾門|門鎖 尾門 電動尾門 後視鏡
sens|bdy|感知器與影音|倒車雷達 鏡頭 主機 螢幕 空氣流量計 空流計 進氣溫度 曲軸感知器 差壓感知器 排溫感知器 胎壓偵測 iDrive
paint|bdy|鈑金烤漆|板金 烤漆 刮傷 除鏽`.split('\n').map(l=>{const[id,s,n,a]=l.split('|');return[id,{id,s,n,a:a.split(' ')}]}));
const PRICE={oil:[1000,3500,4500,10000,['bin','alt','crc']],chain:[15000,40000,35000,130000,['n20tw','pttf11']],tbelt:[8000,25000,15000,45000,['v12']],belt:[900,4000,4000,12000,['alt']],vvt:[4000,15000,10000,35000],vcg:[1200,5000,6000,18000,['alt']],ofh:[2000,6000,5000,18000,['f3w']],pan:[2000,8000,5000,20000,['n20tw','ptt528']],ring:[30000,90000,60000,200000],headg:[20000,90000,50000,200000],mount:[5000,20000,10000,20000,['r410','ptb']],
air:[300,900,800,2500],egr:[4000,15000,8000,35000],carbon:[2500,10000,10000,20000,['alt','pttf11']],throttle:[600,2000,1500,4000,['alt']],turbo:[15000,50000,30000,100000],pipe:[2000,8000,3000,15000],pcv:[1000,4000,3000,12000],dpf:[5000,15000,8000,20000,['udi']],cat:[3000,30000,6000,60000],adblue:[5000,40000,10000,60000],
plug:[1000,4500,3500,9000,['alt','r410']],coil:[2000,8000,5000,16000],glow:[4000,12000,6000,18000],fuel:[800,2500,1800,5000],inj:[6000,40000,12000,80000],hpfp:[10000,40000,20000,70000],
cool:[800,2500,2000,5000,['alt']],wp:[2500,9000,8000,28000],tstat:[1500,5000,5000,15000],rad:[3000,12000,6000,48000,['f3w']],
atf:[2000,6000,8000,20000,['ptb','bin']],mech:[15000,60000,30000,90000,['d25']],clutch:[15000,45000,30000,80000,['tud']],cvt:[40000,180000,80000,280000,['cvg']],diff:[600,2000,1500,4000],tfer:[600,2000,2000,5000],cv:[2500,8000,5000,20000,['alt2']],
bf:[500,1800,1200,3500,['ubf','alt']],brake:[1200,4000,3500,10000,['upd']],disc:[3000,8000,8000,20000],caliper:[2000,10000,6000,25000],abs:[1500,30000,3000,60000],
tire:[8000,20000,16000,40000,['ptt528']],align:[600,1500,1000,3000],shock:[8000,25000,20000,60000,['bin']],arm:[3000,15000,10000,35000,['alt2']],bear:[2500,8000,5000,15000],steer:[3000,40000,8000,90000],
batt:[2000,4500,6000,14000,['ubt']],alt:[4000,15000,10000,35000],s48:[10000,40000,20000,80000],hvbat:[50000,120000,80000,680000,['nxb','lxb','tsb']],hvf:[0,1000,0,2000],hvc:[20000,80000,30000,120000],invc:[1500,5000,3000,10000],iccu:[40000,120000,50000,150000],gear:[1000,3000,2500,6000],
cabin:[300,900,800,2500,['alt']],gas:[1000,4000,1500,6000],comp:[10000,50000,20000,60000,['xtr']],blow:[3000,12000,6000,25000],wiper:[400,1500,1200,3500],glass:[2000,15000,5000,30000,['c30']],cam:[12000,35000,30000,90000],opump:[6000,20000,15000,45000],inv:[40000,150000,60000,250000],leak:[1000,12000,3000,25000]};
const V='各車不同，請看車主手冊';
const s=(km,mo,why='',by='經驗值',fac=V,src=[])=>({km,mo,why,by,fac,src});
const com={air:s(20000,24),cabin:s(15000,12,'台灣潮濕、冷氣全年開，多數人一年一換。'),bf:s(40000,24,'煞車油會吸水，時間比里程重要。'),brake:s(20000,12,'量剩餘厚度，順便看碟盤溝痕。'),tire:s(10000,12,'看胎紋深度與製造週數，超過 6 年建議評估更換。'),batt:s(null,36,'用儀器測健康度，視結果更換。'),arm:s(40000,24,'過坑異音、方向盤抖動時提早檢查。')};
const ice={...com,cool:s(80000,60,'長效型冷卻水首次更換可能更久，以手冊為準。'),belt:s(60000,48,'看龜裂與張力輪異音，視況更換。'),mount:s(60000,36,'怠速震動變大多半是引擎腳。')};
const BASE={
na:{...ice,oil:s(10000,12,'短程、塞車多可縮到 5,000–7,500 km。'),plug:s(80000,72,'銥合金或白金適用；一般火星塞要更早。')},
tb:{...ice,oil:s(8000,12,'渦輪溫度高，不建議拉到車載電腦的長週期。'),plug:s(50000,60),carbon:s(60000,null,'缸內直噴較容易積碳，有症狀再清。')},
di:{...ice,oil:s(10000,12),fuel:s(40000,36,'堵塞會連累高壓泵與噴油嘴。'),egr:s(40000,24,'檢查滲漏與積碳。'),carbon:s(60000,null,'積碳量看用車方式，先檢查再決定要不要洗。','車主討論',V,['tv']),dpf:s(40000,24,'常跑短程容易堵，用電腦讀差壓判斷。')},
hv:{...ice,oil:s(10000,12),plug:s(80000,72),hvf:s(20000,12,'濾網堵塞會讓電池過熱。'),invc:s(null,60,'第二套冷卻迴路，常被忽略。')},
ev:(({air,...x})=>({...x,invc:s(null,60,'多數廠牌標示長效，請以手冊為準。'),gear:s(80000,60,'檢查為主。')}))(com)};
const eu5=s(60000,48,'水管與接頭是塑膠件，換水時一併檢查滲漏。');
const N47S={oil:s(10000,12,'車上電腦的長週期對 N47 鏈條不利。維修資料與購車指南落在 10,000–15,000 km 或一年。','維修資料','最長 30,000 km／24 個月',['hay','abc','cc','m01']),
air:s(20000,24,'原廠也註明多塵環境要提早。','維修資料','最長 60,000 km／48 個月',['hay','abc']),cabin:s(15000,12,'台灣潮濕、冷氣全年開，多數人一年一換。','經驗值','最長 30,000 km／24 個月',['hay']),
fuel:s(60000,48,'堵塞會連累高壓泵與噴油嘴。','維修資料','保養表未列；同廠 335d 為每 2 次機油保養',['abc','man']),bf:s(null,24,'這項照原廠即可。','原廠','首次 36 個月，之後每 24 個月',['hay']),
diff:s(100000,96,'論壇意見從約 5 萬到 16 萬公里都有，取中間值。','車主討論','終身免換',['diff','ecs']),cool:s(60000,48,'更換時一併檢查水泵、節溫器與水管。','維修資料','只檢查，無更換週期',['hay','abc']),
belt:s(60000,48,'曲軸皮帶盤橡膠龜裂要一起看。','維修資料','120,000 km',['abc']),chain:s(20000,12,'10 萬公里後定期聽音檢查。台灣有修理廠在 15 萬公里做預防性更換。引擎後側有金屬敲擊聲就別繼續開。','維修廠經驗','無週期',['abc','xin','n47tw']),
egr:s(40000,24,'內漏的積碳會燒穿進氣歧管，極少數有起火風險。有車主說台灣總代理 2018 年底召回換過，可用車身號碼查你的車做了沒。','車主經驗','無週期',['egr','pttf11']),
carbon:s(60000,null,'有人主張 6 萬公里清一次，也有車主 11 萬公里拆開仍乾淨。先檢查再決定。','車主討論','無週期',['tv','pttf11'])};
const zfA='ZF 建議 8–12 萬公里或最多 8 年，這裡取保守的下限。換油要用電腦看油溫。高里程又沒換過的車，先請熟 8HP 的店家看油況。';
const TR={
zf8:{n:'ZF 8 速自排',sch:{atf:s(80000,96,zfA,'變速箱廠','車廠多標示終身免換',['zf'])},iss:[]},
zf6:{n:'ZF 6 速自排',sch:{atf:s(80000,96,'油底殼與濾網是一體的，換油通常整個更換。','經驗值','車廠多標示終身免換')},iss:[['mech',2,'10 萬公里後','油底殼與電子插座套筒滲油、入檔頓挫較常見。',[]]]},
at:{n:'傳統自排',sch:{atf:s(60000,48,'用指定油品。')},iss:[]},
mb:{n:'賓士 7G／9G 自排',sch:{atf:s(60000,60,'連油底殼濾網一起換。')},iss:[]},
dq200:{n:'7 速乾式雙離合（DQ200）',sch:{atf:s(100000,96,'乾式離合器不靠變速箱油散熱，週期較長。重點是觀察入檔頓挫。')},iss:[['mech',3,'8–15 萬公里','機電模組儲壓處外殼會裂開洩壓，出現入檔異常或失去動力。',['dq','dsg']],['clutch',2,'8–15 萬公里','走走停停會加速離合器磨耗，起步抖動是前兆。',['dsg']]]},
dq250:{n:'6 速濕式雙離合（DQ250）',sch:{atf:s(60000,48,'離合器泡在油裡，連濾網一起換，這項不要省。','維修資料',V,['troc','d25'])},iss:[['mech',2,'10–15 萬公里','頓挫、入檔異常時先拆洗檢查。台灣民間廠清洗約 3 萬、換電磁閥約 3.5 萬、整組閥體可到 7 萬元。',['d25'],[30000,70000]]]},
mdct:{n:'賓士 7G／8G 雙離合',sch:{atf:s(60000,48,'連濾網一起換。')},iss:[['mech',2,'10 萬公里後','低速頓挫、無法入檔時檢查控制模組。',[]]]},
hdct:{n:'現代起亞 7 速乾式雙離合',sch:{atf:s(80000,60,'齒輪油週期較長，重點是離合器片磨耗。')},iss:[['clutch',2,'10–15 萬公里','走走停停最傷離合器。有車主在 10.1 萬公里換過，原廠連工帶料約 3 萬元。',['tud','car'],[25000,40000]]]},
dps6:{n:'福特 PowerShift 乾式雙離合',sch:{atf:s(60000,48,'重點是離合器抖動與電腦學習。')},iss:[['clutch',3,'3–8 萬公里','起步抖動、頓挫、過熱。台灣官方曾把相關車型的變速箱保固延長到 10 年，買中古車要查更換紀錄。',['psh','psp']]]},
amt:{n:'單離合自手排',sch:{atf:s(60000,60)},iss:[['clutch',2,'8 萬公里後','離合器與作動器磨耗，換檔頓挫。',[]]]},
zf9:{n:'ZF 9 速自排',sch:{atf:s(80000,96,'換油要看油溫。')},iss:[['mech',2,'不定','換檔猶豫、頓挫先查控制軟體版本。',[]]]},
dsgw:{n:'濕式雙離合',sch:{atf:s(60000,48,'也有資料建議 40,000 km。離合器泡在油裡，這項不要省。','維修資料',V,['troc'])},iss:[]},
dct:{n:'雙離合自排',sch:{atf:s(60000,48,'先確認是乾式還是濕式。')},iss:[['clutch',2,'不定','低速頓挫或抖動時檢查離合器與控制單元。',[]]]},
cvt:{n:'CVT 無段變速',sch:{atf:s(40000,36,'維修廠建議 3–5 萬公里換油與濾網，用指定油不要混用。','維修廠經驗',V,['cvg'])},iss:[['cvt',2,'10 萬公里後','鋼帶與軸承磨耗會有嗚嗚聲或打滑。總成更換原廠約 10–18 萬元，外廠翻修約 4–7 萬元。',['cvg'],[40000,180000]]]},
hcvt:{n:'Honda CVT',sch:{atf:s(40000,36,'有車主建議約 5.6 萬公里換一次，這裡取較短值。','車主討論',V,['hcvt'])},iss:[]},
jat:{n:'Jatco CVT',sch:{atf:s(40000,36,'維修廠建議小型房車 4–5 萬、休旅 3–4 萬公里換一次，連油底殼濾網一起清。','維修廠經驗','多標示長效油，免更換',['cvn'])},iss:[['cvt',3,'7–12 萬公里','打滑、抖動、轉速亂跳。總成更換原廠約 10–18 萬元，外廠翻修約 4–7 萬元。',['cvg','cvn'],[40000,180000]]]},
ecvt:{n:'油電 E-CVT',sch:{atf:s(80000,72,'行星齒輪構造，油量少、成本低。')},iss:[]},
mt:{n:'手排',sch:{atf:s(60000,60,'齒輪油。')},iss:[['clutch',2,'視駕駛習慣','離合器打滑、踏板變高時更換。',[]]]},
evg:{n:'單速減速機',sch:{},iss:[]},dht:{n:'混動專用變速箱（EHS／DHT）',sch:{atf:s(60000,48,'大陸車主整理的比亞迪週期為 60,000 km；也有「免更換」的說法，請以該車手冊為準。','車主討論','各車不同',['byd2'])},iss:[]},
gen:{n:'不確定',sch:{atf:s(60000,48,'油品與週期差很多，先查變速箱型號。')},iss:[]}};
const E=(n,base,iss=[],sch={})=>({n,base,iss,sch});
const ENG={
/* 大陸車與通用、其他動力。沒有列出通病的，代表還沒查到可靠來源 */
...(()=>{const T=(n,o=[],h={})=>E(n,'tb',o,h),N=(n,o=[],h={})=>E(n,'na',o,h),H=(n,o=[],h={})=>E(n,'hv',o,h),ERO={oil:s(10000,12,'只算增程器的里程。就算幾乎都用純電，滿一年也要換。','車主討論','10,000 km／12 個月；新款有到 30,000 km',['erv','erv2']),cool:s(50000,36,'增程器冷卻液，來源寫 4–6 萬公里或 2–4 年。','維修資料','各車不同',['erv2']),air:s(20000,24,'多塵地區每年換。','維修資料','各車不同',['erv2'])},R=(n,o=[])=>E(n,'hv',o,ERO),
BYO={oil:s(7500,12,'只算引擎有發動的 HEV 里程。以純電為主也要每年換。','維修資料','7,500–10,000 km（HEV）／12 個月，依車款',['byd1','byd2']),gear:s(40000,24,'減速器油。','維修資料','40,000 km／2 年',['byd1']),invc:s(40000,24,'驅動電機冷卻液。','維修資料','40,000 km／2 年',['byd1']),plug:s(40000,48,'','車主討論','40,000 km',['byd2']),air:s(20000,12,'','維修資料','20,000 km／12 個月',['byd1']),cabin:s(20000,12,'','維修資料','20,000 km／12 個月',['byd1'])},
CHO={oil:s(5000,6,'短程多的車再縮短。2026 款改寫 7,500 km 或 12 個月。','維修資料','5,000–7,500 km',['chy','chy2'])},CAO={oil:s(10000,12,'半合成機油是 7,500 km 或 6 個月。','維修資料','10,000 km／12 個月（全合成）',['cas'])};
return{
bdm:H('比亞迪 DM-i／DM-p 插混',[['hvbat',3,'2021–2023 年車','電池包一致性問題，秦 PLUS DM-i 約 8.9 萬輛召回；亮故障燈或純電受限，回廠免費檢測更換。',['bydq']],['paint',2,'3–5 年','車主反映翼子板、車門焊點與副車架鏽蝕，買中古車要頂高檢查。',['bydr']],['align',1,'2–5 萬公里','前輪內側偏磨，定期四輪定位與換位。',['bydt']]],BYO),
bdt:T('比亞迪 1.5T／2.0T 汽油'),bdn:N('比亞迪 自然進氣'),bde:E('比亞迪 刀片電池純電','ev',[['paint',2,'3–5 年','車身鏽蝕的回報較多，提車與過保前都要檢查。',['bydr']]],{gear:s(40000,24,'減速器油。','維修資料','40,000 km／2 年',['byd1']),invc:s(40000,24,'','維修資料','40,000 km／2 年',['byd1'])}),
glt:T('吉利 1.4T／1.5T／2.0T'),gln:N('吉利 自然進氣'),glh:H('吉利 雷神／EM-i 混動'),
cyt:T('奇瑞 1.5T／1.6T／2.0T',[],CHO),cyn:N('奇瑞 自然進氣',[],CHO),cyh:H('奇瑞 鯤鵬 C-DM 插混'),
cat:T('長安 藍鯨 1.4T／1.5T／2.0T',[['mech',1,'冷車','冷車 2 升 3 檔頓挫，更新程式後改善。',['caf']]],CAO),can:N('長安 自然進氣',[],CAO),cah:H('長安 藍鯨 iDD 插混'),car:R('長安 深藍／阿維塔 增程'),
gwt:T('長城 1.5T／2.0T',[['ring',2,'5 萬公里後','舊款 H6 2.0T 有車主反映吃機油，兩次保養間要看油位。',['hv6']],['mech',2,'不定','7 速雙離合 1–3 檔頓挫與低速異音。',['hv6']],['steer',1,'不定','轉向機異音的回報。',[]]]),gwn:N('長城 自然進氣'),gwh:H('長城 Hi4／DHT 混動'),
wln:N('五菱 1.0–1.8 自然進氣'),wlt:T('五菱 1.5T'),wlh:H('五菱 靈犀混動'),
gct:T('廣汽 1.3T／1.5T／2.0T'),gcn:N('廣汽 自然進氣'),gch:H('廣汽 混動／插混'),gcr:R('廣汽 增程'),sat:T('上汽 1.3T／1.5T／2.0T'),san:N('上汽 自然進氣'),sah:H('上汽 插混／DMH'),sar:R('上汽 智己 增程'),
hqt:T('紅旗 1.5T／1.8T／2.0T／3.0T'),hqh:H('紅旗 插混'),yqt:T('奔騰 渦輪'),yqn:N('奔騰 自然進氣'),dft:T('東風 渦輪'),dfn:N('東風 自然進氣'),dfh:H('東風 插混'),dfr:R('東風 增程'),bqt:T('北汽 渦輪'),bqn:N('北汽 自然進氣'),bqr:R('北汽 增程'),
jht:T('江淮 渦輪'),jhn:N('江淮 自然進氣'),hmt:T('海馬 渦輪'),hmn:N('海馬 自然進氣'),ere:R('增程（1.5T／1.5L 發電）'),cph:H('插電式油電'),
lix:R('理想 增程',[['arm',2,'1,500–2,000 km 起','2025 焕新款前下擺臂球頭異音，廠商說不影響安全，可回廠更換。',['lia']],['shock',2,'不定','空氣懸吊漏氣或報警，2023 年車較多。買中古車要查懸吊維修紀錄。',['lis']],['rad',1,'2023 年車','早期 L8、L9 有冷卻液滲漏的回報。',['lis']]]),xpr:R('小鵬 增程'),lpr:R('零跑 增程',[]),nio:E('蔚來 純電（可換電）','ev'),
gmt:T('通用 1.0T–2.0T',[['ring',3,'3–6 萬公里','2.0T（LSY）吃機油，多半是活塞環積碳卡滯，要常看油尺。',['lsy']],['hpfp',2,'不定','冷車或怠速答答聲，高壓油泵柱塞磨耗。',['lsy']],['mount',1,'2015–2020 年車','1.0T／1.3T 三缸怠速抖動明顯。',['vrn']],['wp',1,'不定','1.5T 冷卻液下降，查水泵油封與節溫器。',['vrn']]]),gmn:N('通用 自然進氣'),gmh:H('通用 插混／增程'),vwn:N('福斯 EA211／EA111 自然進氣')}})(),
n47:E('BMW N47 柴油','di',[['chain',3,'10 萬公里後','鏈條在引擎後方，斷裂會毀引擎。台灣論壇有 F10 520d 斷鏈大修的案例，單做鏈條的行情約 3.5–5 萬元以上。',['n47tw','pttf11','wiki'],[35000,80000]],['egr',3,'不定','冷卻器內漏，冷卻水莫名減少、有焦塑膠味要馬上查。',['egr','pttf11']],['dpf',2,'常跑短程','差壓升高會限制動力。原廠多半換總成，外廠可清洗。',['n47tw','udi']],['carbon',2,'6–12 萬公里','進氣阻塞、抖動、吃油。有車主前後清完約 1.5 萬元。',['pttf11','tv'],[10000,20000]],['mount',1,'10 萬公里後','柴油震動大，液壓引擎腳老化後怠速抖動。',[]]],N47S),
b47:E('BMW B47 柴油','di',[['egr',3,'不定','同屬 BMW 柴油 EGR 冷卻器要注意的世代，請用車身號碼查召回。',[]],['carbon',2,'6–12 萬公里','進氣歧管積碳，視用車狀況。',['tv']],['chain',1,'高里程','比 N47 改善，仍要聽冷車異音。',[]]],{cool:eu5,diff:N47S.diff}),
n57:E('BMW N57 六缸柴油','di',[['egr',3,'不定','北美 N57 同樣有 EGR 冷卻器延保與召回。',['egr']],['carbon',2,'8 萬公里後','進氣歧管與渦流閥積碳。',[]],['chain',2,'15 萬公里後','鏈條同在引擎後方，換一次工時高。',['n20tw']]],{diff:N47S.diff,cool:eu5}),
n20:E('BMW N20 汽油渦輪','tb',[['chain',3,'8 萬公里後','塑膠導軌碎裂，2015 年初改良。台灣外廠副廠件約 3.5–4.5 萬元，也有人被報 11–13 萬。',['n20','n20tw','ptt528'],[35000,130000]],['ofh',2,'8 萬公里後','機油芯座墊片漏油。',['n20']],['pan',2,'10 萬公里後','油底殼漏油，台灣車主花費約 5 千到 1.8 萬元。',['n20tw','ptt528'],[5000,18000]],['wp',2,'8–12 萬公里','電子水泵無預警故障會過熱。',[]]],{chain:s(20000,12,'每次保養聽冷車異音，看油底有無塑膠碎片。','車主經驗','無週期',['n20']),cool:eu5}),
b48:E('BMW B48 汽油渦輪','tb',[['rad',3,'5–10 萬公里','塑膠水路老化漏水是 B48 的重點。F30 320i 車主在 4.6 萬公里副水箱回水管斷裂，6.3 萬公里再漏，一次換水泵、機油芯座與水管約 4.8 萬元。',['f3w'],[8000,48000]],['ofh',2,'8–16 萬公里','機油芯座容易裂，漏水或漏油。台灣車主換總成約 1.2 萬元。',['b48','f3w'],[8000,18000]],['wp',2,'6–12 萬公里','水泵與回水管故障，建議和水路一起換。',['b48','f3w']],['vcg',1,'10 萬公里後','汽門室蓋墊片滲油。',[]]],{cool:eu5}),
b38:E('BMW／MINI B38 三缸渦輪','tb',[['ofh',2,'8 萬公里後','與 B48 同系列，機油芯座與冷卻水接頭要檢查。',[]],['mount',2,'8 萬公里後','三缸震動大，引擎腳較早老化。',[]]],{cool:eu5}),
n46:E('BMW N46／N43 四缸汽油','na',[['ring',2,'10 萬公里後','汽門油封老化，冷車冒藍煙、吃機油。',[]],['chain',2,'10 萬公里後','鏈條導軌老化，油底見塑膠碎片就要處理。',[]],['vcg',2,'8 萬公里後','汽門室蓋與真空泵漏油。',[]]],{cool:eu5}),
n52:E('BMW N52 六缸汽油','na',[['wp',3,'8–12 萬公里','電子水泵與節溫器建議一起預防更換。',[]],['ofh',2,'8 萬公里後','機油芯座漏油會滴到皮帶。',[]],['vcg',2,'10 萬公里後','汽門室蓋墊片漏油。',[]]],{cool:eu5}),
n55:E('BMW N54／N55 六缸渦輪','tb',[['wp',3,'8–12 萬公里','電子水泵故障會立即過熱。',[]],['ofh',2,'8 萬公里後','機油芯座漏油。',[]],['pipe',2,'不定','塑膠增壓管爆裂，突然失去動力。',[]],['hpfp',2,'不定','N54 高壓油泵與噴油嘴較常出問題。',[]]],{cool:eu5}),
b58:E('BMW B58 六缸渦輪','tb',[['rad',1,'不定','冷卻水緩慢減少時檢查接頭與機油芯座。',[]],['vcg',1,'10 萬公里後','汽門室蓋滲油。',[]]],{cool:eu5}),
n18:E('MINI N14／N18 渦輪','tb',[['chain',3,'6–10 萬公里','張力器與鏈條異音，冷車答答聲要儘快處理。',[]],['carbon',2,'6 萬公里後','進氣門積碳造成抖動。',[]],['wp',2,'8 萬公里後','水泵與節溫器座漏水。',[]],['ring',2,'8 萬公里後','吃機油，要定期看油尺。',[]]],{oil:s(7500,12,'鏈條與張力器靠機油，不要拉長。'),cool:eu5}),
m271:E('賓士 M271 渦輪／機增','tb',[['chain',3,'8–12 萬公里','鏈條拉長、凸輪軸齒輪磨耗，冷車異音是前兆。',[]],['pcv',2,'8 萬公里後','油氣分離器堵塞漏氣。',[]]],{cool:eu5}),
m274:E('賓士 M270／M274 渦輪','tb',[['cam',3,'6–14 萬公里','凸輪軸感應齒盤位移或磨損，難發動、抖動、加速無力。要連鏈輪一起處理，只換凸輪軸會復發。',['x74','l74']],['vvt',2,'7–11 萬公里','正時調整器與電磁閥漏油，油會沿線束滲進感知器與電腦。',['l74','w205']],['opump',2,'8–10 萬公里','油壓不足、機油燈亮要立刻停車。',['l74']],['ring',3,'不定','少數車輛活塞損壞、缸壓不足，要拆引擎。買外匯車先測缸壓。',['rcg']],['chain',2,'10–15 萬公里','冷車前幾秒異音，檢查張力器。',['w205']]],{oil:s(8000,12,'台灣外廠建議 C300 每 5,000 公里或一年，精緻小保養約 9,300 元、大保養約 3.8 萬元。','維修廠經驗',V,['rcg']),cool:eu5}),
m264:E('賓士 M264（48V）','tb',[['s48',2,'不定','皮帶式啟動發電機與 48V 電池故障會無法發動。',['m264']],['vvt',2,'不定','凸輪軸電磁閥漏油。',['m264']],['tstat',2,'不定','塑膠水管、接頭與電子節溫器滲漏。',['m264']]],{cool:eu5}),
m254:E('賓士 M254（48V）','tb',[['vvt',3,'3–5 萬公里','凸輪軸換向閥的濾網會脫落，磨傷凸輪軸與瓦蓋，1.5 升 C200 較常見。可預防性更換。',['m54']],['s48',2,'不定','48V 電池或啟動發電機故障會無法發動。',['m264']]],{cool:eu5}),
m272:E('賓士 M272／M273 V6／V8','na',[['chain',3,'10–18 萬公里','早期平衡軸齒輪磨耗，會亮引擎燈，工程大。',[]],['pcv',1,'10 萬公里後','油氣分離器漏油。',[]],['carbon',2,'10 萬公里後','進氣歧管擺閥斷裂。',[]]],{cool:eu5}),
mv6:E('賓士 六缸渦輪','tb',[['chain',2,'10 萬公里後','冷車異音先查張力器單向閥。',[]],['rad',2,'8 萬公里後','水泵與節溫器滲漏。',[]]],{cool:eu5}),
m282:E('賓士 M260／M282 橫置渦輪','tb',[['s48',1,'不定','有 48V 的車款注意啟動異常。',[]],['cool',1,'不定','檢查冷卻水有無緩慢減少。',[]]],{cool:eu5}),
om65:E('賓士 OM651／OM654 柴油','di',[['chain',2,'15 萬公里後','OM651 鏈條在後方，注意冷車異音。',[]],['adblue',2,'8 萬公里後','尿素泵與 NOx 感知器故障會限制發動次數。',[]],['inj',2,'不定','早期 OM651 噴油嘴要查更換紀錄。',[]]],{cool:eu5}),
e211:E('VAG EA211 1.0／1.4／1.5 TSI','tb',[['wp',2,'8–12 萬公里','水泵與節溫器總成漏水。',[]],['tbelt',2,'依手冊','正時皮帶要定期檢查。',[]]],{tbelt:s(120000,96,'檢查為主，更換里程請對照該年份手冊。'),cool:eu5}),
e111:E('VAG EA111 1.2／1.4 TSI','tb',[['chain',3,'6–12 萬公里','鏈條拉長與張力器洩壓，冷車異音要立即處理。',[]],['ring',2,'不定','雙增壓版本留意活塞與吃機油。',[]]],{cool:eu5}),
e888:E('VAG EA888 1.8／2.0 TSI','tb',[['wp',3,'8–12 萬公里','水泵與節溫器塑膠總成漏水，台灣有 Tiguan 因此高溫拖吊的案例。',['tgw']],['ring',2,'2008–2012 較明顯','第二代吃機油較嚴重，兩次保養間要看油位。',[]],['chain',2,'2008–2012 較明顯','早期張力器失效會跳齒，查是否已換改良件。',[]],['carbon',2,'8 萬公里後','進氣門積碳。',[]]],{cool:eu5}),
e3t:E('VAG 3.0T／V6／V8','tb',[['tstat',2,'8–12 萬公里','V 型夾角內的節溫器與水泵漏水，工時高。',[]],['pcv',2,'10 萬公里後','油氣分離器故障，吃機油、怠速不穩。',[]],['chain',2,'15 萬公里後','鏈條在變速箱側，異音要早處理。',[]]],{cool:eu5}),
tdi:E('VAG EA189／EA288 TDI','di',[['egr',2,'10 萬公里後','EGR 冷卻器與閥體積碳。',[]],['tbelt',2,'依手冊','正時皮帶與水泵一起換。',[]],['dpf',2,'常跑短程','DPF 堵塞。',['udi']]],{tbelt:s(120000,96,'連水泵、張力輪一起換，里程對照手冊。'),cool:eu5}),
vep:E('Volvo Drive-E 2.0','tb',[['ring',3,'2015–2016 較明顯','活塞環積碳導致吃機油，原廠在北美曾延長保固。',['vol']],['mount',1,'8 萬公里後','引擎腳老化震動。',[]]],{oil:s(8000,12,'有吃機油紀錄，兩次保養間要看油位。','原廠通報',V,['vol']),cool:eu5,tbelt:s(120000,96,'正時皮帶，更換里程對照手冊。')}),
vd:E('Volvo 柴油 D2–D5','di',[['tbelt',3,'12 萬公里','正時皮帶、水泵與附件皮帶要一起換。V60 D4 車主 12 萬公里原廠零件加工資約 2.2 萬元。',['v12'],[20000,50000]],['egr',2,'3–6 萬公里','EGR 要定期清，原廠報價約 3 萬元，外廠約 1,500–3,000 元。',['vdg'],[1500,30000]],['belt',2,'8–12 萬公里','附件皮帶碎裂會捲入正時皮帶。有 XC60 車主因此汽缸受損，報價 20–30 萬元。',['vbt']]],{tbelt:s(120000,96,'連附件皮帶、惰輪一起換。','車主經驗',V,['v12']),egr:s(30000,24,'外廠清洗便宜，不必等堵塞。','車主經驗',V,['vdg']),cool:eu5}),
v5:E('Volvo 五缸／六缸汽油','tb',[['tbelt',3,'12 萬公里','正時皮帶斷裂會毀引擎，附件皮帶碎裂也會捲入。',['vbt']],['pcv',2,'10 萬公里後','油氣分離器堵塞造成各處油封漏油。',[]]],{tbelt:s(120000,96,'連水泵、惰輪一起換。'),cool:eu5}),
psa:E('PSA 1.2／1.6 汽油渦輪','tb',[['tbelt',3,'5–10 萬公里','1.2 PureTech 油浸皮帶剝落會堵機油濾網，要照規格用油並定期檢查寬度。',['wet']],['chain',2,'8 萬公里後','1.6 THP 鏈條與張力器異音。',[]],['ring',2,'不定','吃機油要定期看油位。',[]]],{oil:s(8000,12,'油品規格錯誤會讓油浸皮帶更快劣化。'),tbelt:s(60000,48,'1.2 引擎檢查皮帶；1.6 不適用可隱藏。'),cool:eu5}),
psd:E('PSA BlueHDi 柴油','di',[['adblue',3,'8–12 萬公里','尿素箱與泵浦故障，常需整組更換。',[]],['tbelt',2,'依手冊','正時皮帶與水泵一起換。',[]]],{tbelt:s(120000,96,'里程對照手冊。'),cool:eu5}),
jlr:E('Ingenium 柴油／汽油','tb',[['chain',3,'8–12 萬公里','鏈條與導軌磨耗，機油週期不能拉長。',[]],['turbo',2,'不定','渦輪故障。',[]]],{oil:s(8000,12,'鏈條怕機油劣化。'),cool:eu5}),
tzr:E('Toyota 1.8／2.0 ZR 汽油','na',[['wp',2,'2–12 萬公里','水泵或節溫器座滲漏，會留粉紅色結晶。有 Corolla Cross 一年車修三次才找到水泵基座，保固內要堅持查到源頭。',['ccw']],['ring',1,'高里程','吃機油時先查 PCV 閥。',[]]]),
tar:E('Toyota 2.5 AR 汽油','na',[['wp',2,'8–12 萬公里','水泵滲漏或異音。',[]]]),
tnr:E('Toyota 1.5 汽油','na',[['throttle',1,'6 萬公里後','怠速不穩先清節氣門。',[]]]),
tdy:E('Toyota Dynamic Force 汽油','na',[['rad',2,'高里程','電子冷卻水旁通閥卡死，會過熱或暖氣異常。',['r4b']]]),
thv:E('Toyota／Lexus 油電','hv',[['hvf',2,'每年','電池進氣濾網與風扇積塵，會降低散熱。原廠有通報。',['r4f']],['hvc',2,'四驅車型','第五代 RAV4 四驅油電的後馬達高壓線會腐蝕，北美有延長保固；台灣少融雪鹽，海邊仍要看。',['r4c']],['rad',1,'高里程','Dynamic Force 引擎的冷卻水旁通閥。',['r4b']],['hvbat',2,'10–16 萬公里','電池衰退會亮燈、風扇變吵。台灣 Lexus 車主換原廠大電池約 6 萬元。',['lxb','nxb'],[50000,65000]]]),
l24:E('Toyota／Lexus 2.4 渦輪','tb',[]),
taz:E('Toyota 2.0／2.4 AZ 汽油','na',[['ring',2,'10–16 萬公里','2.4 升部分年份吃機油，要定期看油尺。',[]],['wp',2,'10 萬公里後','水泵滲漏或異音。',[]]]),
tv6:E('Toyota／Lexus 3.3／3.5 V6','na',[['wp',2,'10–15 萬公里','水泵滲漏，V6 工時較高。',[]],['ofh',1,'高里程','機油管路老化滲漏。',[]]]),
l25:E('Lexus IS／GS V6','na',[['carbon',2,'10 萬公里後','2.5 直噴進氣門積碳造成怠速抖動。',[]],['wp',2,'10 萬公里後','水泵滲漏。',[]]]),
tgd:E('Toyota 2.8 柴油','di',[['dpf',2,'常跑短程','DPF 再生不完全、冒白煙。',[]],['adblue',1,'不定','有尿素系統的車款注意噴嘴結晶。',[]]]),
l8t:E('Lexus 2.0 渦輪','tb',[['wp',1,'8 萬公里後','檢查水泵滲漏。',[]]]),
h15:E('Honda 1.5 渦輪','tb',[['oil',2,'短程用車','汽油混入機油，油尺變高、有汽油味。北美曾延長保固；台灣氣候暖，實際影響通常較小，看油尺即可。',['h15','hcr','crw']],['headg',3,'10 萬公里後','冷卻水減少或高壓過熱，懷疑缸頭墊片。',['hhg']],['comp',1,'不定','冷氣不冷先查冷排滲漏。',[]]],{oil:s(7500,6,'短程多的話更要縮短，稀釋問題與開車方式有關。','技師建議',V,['hhg','h15'])}),
hna:E('Honda 自然進氣','na',[['mount',1,'10 萬公里後','引擎腳老化，怠速入檔抖動。',[]]]),
heh:E('Honda e:HEV 油電','hv',[]),
nna:E('Nissan 自然進氣','na',[['coil',1,'8 萬公里後','點火線圈失火抖動。',[]]]),
nep:E('Nissan e-POWER','hv',[]),
skg:E('Mazda Skyactiv-G','na',[['carbon',1,'10 萬公里後','直噴引擎進氣門積碳。',[]],['mount',1,'10 萬公里後','引擎腳老化。',[]]],{cool:s(192000,120,'照原廠即可；之後每 96,000 km 或 5 年。','原廠','首次 192,000 km／10 年',['mzm'])}),
skd:E('Mazda Skyactiv-D 柴油','di',[['carbon',3,'5–10 萬公里','進氣歧管積碳嚴重時會影響汽門關閉。台灣行情外廠約 5–8 千，原廠約 1–1.2 萬元，有人每 5 萬公里清一次。',['mzc','mzp'],[5000,12000]],['dpf',2,'常跑短程','再生間隔變短是警訊。有車主從 EGR、歧管清到噴油嘴墊片才找到原因。',['mzd']],['inj',2,'10 萬公里後','噴油嘴銅墊片漏氣會讓積碳加速。',[]],['oil',1,'短程用車','再生失敗會讓柴油混入機油，油位上升要換油。',[]]],{oil:s(7500,6,'柴油稀釋與積碳都跟短程有關。'),cool:s(192000,120,'照原廠即可；之後每 96,000 km 或 5 年。','原廠','首次 192,000 km／10 年',['mzm']),air:s(20000,24,'台灣灰塵多，建議提早。','經驗值','每年清潔，56,000 km／3 年更換',['mzm'])}),
mna:E('Mitsubishi 汽油','na',[['mount',1,'10 萬公里後','引擎腳老化，怠速入檔抖動。',[]]]),
zin:E('中華三菱 2.0／2.4 商用','na',[['rad',2,'8–15 萬公里','水箱與節溫器滲漏造成高溫，是常見進廠原因。',['zio']],['mech',2,'10 萬公里後','自排入檔遲緩。有 Zinger 公務車更換二手變速箱，總費用 12 萬元。',['zig'],[40000,120000]],['clutch',2,'視使用狀況','手排商用車載重大，離合器磨耗快。',['del']],['steer',1,'10 萬公里後','動力方向盤泵異音、方向盤變重。',['zio']]],{oil:s(7500,6,'載重、長時間怠速要縮短。'),tbelt:s(100000,72,'有正時皮帶的車款適用。')}),
cm1:E('中華 1.2–1.5 商用','na',[['rad',3,'10 萬公里後','引擎在座椅下，水溫過高沒注意容易大修。',['zio']],['mech',2,'10 萬公里後','入檔後不走，要檢查變速箱與離合器。',['zio']]],{oil:s(5000,6,'小排氣量長時間載重，週期縮短。')}),
mzr:E('Mazda MZR 1.5–2.5','na',[['mount',2,'8 萬公里後','引擎腳（尤其右側油封式）破損，怠速震動。',[]],['vvt',1,'高里程','冷車異音檢查可變汽門齒輪。',[]]]),
eb10:E('Ford 1.0 EcoBoost','tb',[['tbelt',3,'10–15 萬公里','油浸正時皮帶，不少在設計壽命一半前就損壞，碎屑會堵機油泵。2019 年後陸續改鏈條。',['wet']],['headg',2,'不定','早期水管破裂造成過熱。',['wet']]],{oil:s(7500,12,'油浸皮帶怕機油劣化，規格要對。','經驗值',V,['wet']),tbelt:s(40000,36,'檢查皮帶與機油濾網碎屑。')}),
eb15:E('Ford 1.5／1.6 EcoBoost','tb',[['headg',3,'6–12 萬公里','四缸 1.5 冷卻水滲入汽缸，原廠解法是換缸體。冷車冒白煙、水位下降立即檢查。',['eb15']],['tbelt',2,'依手冊','四缸版為乾式正時皮帶；三缸 1.5 是鏈條，但機油泵仍用油浸皮帶。',['wet']]],{cool:s(60000,48,'每月看一次水位。','原廠通報',V,['eb15'])}),
fte:E('Ford 1.5T（Territory）','tb',[['oil',1,'定期保養','原廠定保費用 1 萬公里約 4,000 元、6 萬公里約 6,700 元。',['ter'],[3900,6700]]]),
ftb:E('Ford 1.5T 油電（Territory）','hv',[['tbelt',2,'8 萬公里','油浸正時皮帶，手冊要求 8 萬公里連張力器更換，該次定保原廠價 10,819 元。',['ter'],[10800,11000]]],{tbelt:s(80000,null,'這項照手冊，不要拖。','原廠','每 80,000 km 連張力器更換',['ter'])}),
fd2:E('Ford EcoBlue／TDCi 柴油','di',[['tbelt',3,'10–16 萬公里','2.0 EcoBlue 使用油浸正時皮帶，碎屑會堵機油泵濾網。',['wet']],['egr',2,'10 萬公里後','EGR 冷卻器與閥體積碳。',[]]],{oil:s(8000,12,'油浸皮帶怕機油劣化。'),tbelt:s(120000,96,'2.0 EcoBlue 適用，里程對照手冊。')}),
eb20:E('Ford 2.0 EcoBoost','tb',[['headg',3,'8 萬公里後','部分年份缸體水道設計導致冷卻水滲漏。',['eb20']]]),
fna:E('Ford 自然進氣','na',[['rad',2,'8 萬公里後','熱水管、節溫器座塑膠件滲漏。',[]],['tbelt',2,'依手冊','1.5／1.6 Ti-VCT 為正時皮帶，連張力器一起換。',[]]],{tbelt:s(120000,96,'1.5／1.6 適用；2.0 為鏈條，可隱藏此項。')}),
hkn:E('Hyundai／Kia 自然進氣','na',[['ring',2,'10 萬公里後','部分引擎吃機油，兩次保養間要看油位。',[]]]),
hkt:E('Hyundai／Kia 1.6 渦輪','tb',[['turbo',1,'不定','加速無力先查增壓管與洩壓閥。',[]]]),
hkd:E('Hyundai／Kia 柴油','di',[['egr',2,'10 萬公里後','EGR 與進氣歧管積碳。',[]],['dpf',2,'常跑短程','DPF 堵塞。',['udi']]]),
hk2:E('Hyundai／Kia 2.0／2.4 Theta','na',[['ring',2,'10 萬公里後','吃機油、連桿軸承異音，兩次保養間要看油位。',[]]]),
hkh:E('Hyundai／Kia 1.6T 油電','hv',[]),
egmp:E('Hyundai／Kia E-GMP 電動','ev',[['iccu',3,'不定','車載充電模組故障後 12V 沒電，車會失去動力。車主調查約 2–10% 遇過，多國有召回。',['iccu']],['batt',2,'不定','12V 反覆沒電先查 ICCU。',['iccu']]]),
sfb:E('Subaru FB 水平對臥','na',[['ring',2,'2011–2014 較明顯','早期 FB 引擎吃機油，北美曾延長保固。',['sub']],['vcg',2,'10 萬公里後','汽門室蓋與正時蓋滲油。',[]],['bear',1,'10 萬公里後','輪軸承異音。',[]]]),
sej:E('Subaru EJ 水平對臥','na',[['headg',3,'10–18 萬公里','2.5 升缸頭墊片外漏機油或冷卻水。',[]],['tbelt',3,'10 萬公里','正時皮帶、惰輪與水泵一起換。',[]],['vcg',2,'10 萬公里後','汽門室蓋漏油。',[]]],{tbelt:s(100000,60,'連水泵、惰輪一起換。')}),
sfa:E('Subaru FA 渦輪','tb',[['oil',2,'不定','油溫高，機油週期不要拉長。',[]]],{oil:s(5000,6,'渦輪水平對臥怕油溫。')}),
tsl:E('Tesla','ev',[['hvbat',3,'16–20 萬公里','有車主剛過 19.2 萬公里電池保固就故障，原廠換新約 65 萬元。過保前務必檢查電池健康度。',['tsb'],[600000,680000]],['arm',2,'5–10 萬公里','前上控制臂球接頭嘰拐異音，有車主 6 萬公里就更換。',['tsa'],[8000,20000]],['batt',1,'3–5 年','12V 低壓電池衰退會跳警示，過保更換約 3 千元內。',['tsl'],[2500,6000]],['tire',1,'2–4 萬公里','車重、扭力大，輪胎磨耗快。',[]],['cabin',1,'每年','空調異味多半是濾網與蒸發器。',[]]]),
lux:E('Luxgen 1.8T／2.0T／2.2T','tb',[['turbo',2,'8–12 萬公里','渦輪與增壓管路漏氣、無力。',[]],['mount',2,'8 萬公里後','引擎腳老化震動。',[]],['mech',2,'10 萬公里後','變速箱頓挫，先換油與檢查閥體。',[]]]),
n13:E('BMW N13 1.6T','tb',[['rad',2,'8 萬公里後','節溫器與水管接頭漏水。',[]],['vcg',2,'8 萬公里後','汽門室蓋漏油。',[]],['carbon',2,'8 萬公里後','進氣門積碳。',[]]],{cool:eu5}),
m54:E('BMW M54 六缸汽油','na',[['rad',3,'8–12 萬公里','水箱、副水箱、水泵建議整套預防更換。',[]],['pcv',2,'10 萬公里後','油氣分離器（CCV）老化吃機油。',[]],['vcg',2,'10 萬公里後','汽門室蓋與機油芯座漏油。',[]]],{cool:eu5}),
v8b:E('BMW V8','tb',[['ring',3,'8 萬公里後','汽門油封老化，N63 吃機油較明顯。',[]],['rad',3,'8–12 萬公里','V 谷內水管與水泵漏水，工時高。',[]],['chain',2,'10 萬公里後','N63 早期鏈條與噴油嘴要查更換紀錄。',[]],['batt',2,'每 2–3 年','熱 V 高溫加速電瓶衰退。',[]]],{oil:s(8000,12,'兩次保養間要看油位。'),cool:eu5}),
lrd:E('Land Rover／Jaguar 柴油 V6','di',[['wp',2,'10 萬公里後','水泵與塑膠水管漏水。',[]],['turbo',2,'12 萬公里後','渦輪與增壓管路。',[]],['tbelt',3,'依手冊','正時皮帶與高壓泵皮帶都要換。',[]],['shock',2,'8–12 萬公里','氣壓懸吊漏氣，車身會下沉。',[]]],{tbelt:s(120000,84,'連高壓泵皮帶。'),cool:eu5}),
pfl:E('Porsche 水平對臥六缸','na',[['ring',3,'8 萬公里後','早期 M96／M97 缸壁刮傷，買前要做內視鏡檢查。',[]],['rad',2,'8 萬公里後','塑膠水管、水泵漏水。',[]],['bear',2,'2008 以前','IMS 中間軸軸承，查是否已改良。',[]]],{cool:eu5}),
pv8:E('Porsche Cayenne V8','tb',[['rad',3,'8–12 萬公里','V 谷塑膠水管破裂，建議換金屬件。',[]],['coil',2,'8 萬公里後','點火線圈龜裂失火。',[]],['cv',2,'10 萬公里後','傳動軸中間軸承異音。',[]]],{cool:eu5}),
gev:E('其他純電','ev',[]),
gna:E('汽油 自然進氣','na',[]),gtb:E('汽油 渦輪','tb',[]),gdi:E('柴油','di',[['dpf',2,'常跑短程','DPF 堵塞清洗數千到上萬元，換新可能十萬以上。',['udi']]]),ghv:E('油電混合','hv',[])};
/* 相容第一版的範本代號 */
Object.assign(ENG,{na:ENG.gna,tb:ENG.gtb,di:ENG.gdi,hv:ENG.ghv,ev:ENG.gev});
/* 價格倍率：用歐系行情乘上去，屬粗估 */
const FX={Porsche:1.5,Maserati:1.6,'Land Rover':1.2,Jaguar:1.2,Alpina:1.5,Lotus:1.5,Maybach:3,Bugatti:12,Pagani:12,Koenigsegg:12,Ferrari:4,Lamborghini:4,Bentley:3,'Rolls-Royce':4,'Aston Martin':3.5,McLaren:4};
/* 車款專屬通病：品牌|車系|世代（可空）|引擎（可空）:[項目,嚴重度,里程,說明,[來源],[低,高],年份起,年份迄] */
const MI={
'Toyota|RAV4|XA50|':[['leak',2,'不定','2019/1–2020/10 生產的部分車輛車頂架會滲水，台灣原廠提供特別保證，10 年不限里程免費維修。',['r4r'],[0,0],2019,2020]],
'Toyota|Corolla Cross|XG10|thv':[['leak',2,'不定','2020/9–2021/1 生產的部分油電車車頂架滲水，台灣原廠提供 10 年不限里程免費維修。',['ccr'],[0,0],2020,2021]],
'Toyota|Corolla Altis||':[['arm',2,'8–12 萬公里','過彎或過坑扣扣聲，多半是李子串、避震器上座與三角架。先抓準再換，有車主花了 2,600 元還沒修好。',['alc']]],
'Nissan|Sentra|B17|':[['cvt',3,'7–12 萬公里','變速箱異常曾引發車主集體反映，裕隆日產提供 8 年變速箱本體免費維修。買中古車要查處理紀錄。',['sen','cvg'],[40000,180000]]],
'Nissan|X-Trail|T32|':[['comp',2,'5–9 萬公里','有車主 2016 年車冷氣時好時壞，換壓縮機約 5 萬元，8.5 萬公里又遇變速箱故障報價十多萬。',['xtr'],[30000,50000]]],
'Mercedes-Benz|C-Class|W205|':[['glass',2,'5–6 年','天窗塑膠支架老化斷裂，換鋁合金支架約 7,000 元。',['c30'],[7000,15000]],['disc',1,'5 萬公里後','高速煞車抖動，換碟盤約 1 萬元。',['c30'],[10000,20000]]],
'Volkswagen|Tiguan|Mk2|':[['mech',2,'不定','有新車交車一週就變速箱閥體故障的案例，保固內要留紀錄。',['tgv']]],
'Tesla|Model Y|前期型|':[['hvbat',3,'不定','2026 年台灣有上百位車主反映電池故障，多為快充後發生。保固內免費，過保約 60 萬元。',['tsy'],[600000,650000]]],
'BMW|5 系列|F10|':[['arm',2,'8–12 萬公里','前懸吊拉桿與襯套老化，方向盤抖動、過坑異音。',[]],['steer',1,'10 萬公里後','電子轉向機異音或警示，先查 12V 電壓。',[]]],
'BMW|5 系列|E60|':[['arm',2,'8–12 萬公里','前懸吊鋁合金拉桿襯套老化。',[]],['steer',2,'10 萬公里後','方向機漏油。',[]]]};
const EU=['BMW','MINI','Mercedes-Benz','smart','Audi','Volkswagen','Skoda','Volvo','Porsche','Peugeot','Citroën','DS','Opel','Renault','Land Rover','Jaguar','Alfa Romeo','Fiat','Maserati','Polestar','Tesla','Jeep','Ferrari','Lamborghini','Bentley','Rolls-Royce','Aston Martin','McLaren','Alpina','Maybach','Abarth','SEAT','Cupra','Saab','Rover','INEOS','Morgan','Alpine','Lotus','Chevrolet','GMC','Buick','Cadillac','Chrysler','Dodge','Ram','Hummer','Lincoln','Rivian','Lucid','IVECO','Caterham','Bugatti','Pagani','Koenigsegg','KTM','華晨寶馬','北京奔馳','沃爾沃亞太','奧迪國產','凱迪拉克','林肯','捷豹路虎國產','英菲尼迪國產'];
/* 品牌層級的原廠說法：[週期, 補充, [來源]] */
const OEM={Toyota:['每半年或 10,000 公里，先到為準','每 4 萬公里做一次大保養。Sienna 每 16,000、GR Supra 每 24,000 公里。',['tyt','tyt2']],Lexus:['每 10,000 公里','同屬和泰體系，零件價格比同級歐系低。',['ucl']],Honda:['每半年；半年超過 10,000 公里就每 10,000 公里','作業內容以車主手冊為準。',['hdt']],Nissan:['每半年或 10,000 公里','每 4 萬公里加換空氣濾芯與煞車油；變速箱油是建議更換項目。',['nst']],Mazda:['最長 10,000 公里或 6 個月','灰塵多、長時間怠速或低速行駛時要縮短。',['mzt']],
Volkswagen:['一年或 15,000 公里；符合規配的車可到兩年或 30,000 公里','由行車電腦判斷，常跑短程會提早。煞車油首次三年，之後每兩年。',['vwp','vwo']],Skoda:['一年或 15,000 公里','車主工單顯示以 60,000 公里為一輪。',['skp']],BMW:['由車上 CBS 系統判斷，沒有固定里程','CBS 的間隔常偏長，多數外廠建議提早換機油。',['ucl']],MINI:['由車上 CBS 系統判斷，沒有固定里程','',['ucl']],'Mercedes-Benz':['A 保約每年，B 保約每兩年','車主貼的手冊：國外 25,000 公里或一年，台灣建議 8,000 公里。',['bzp','bzl']],Volvo:['每 10,000 公里','',['ucl']],
...Object.fromEntries(['比亞迪','騰勢','仰望','方程豹'].map(b=>[b,['HEV 里程 7,500–10,000 公里或 12 個月','純電行駛的里程不算在內。首保約 HEV 3,500–5,000 公里或 6 個月。',['byd1','byd2']]])),...Object.fromEntries(['奇瑞','星途','捷途'].map(b=>[b,['首保 5,000 公里或 6 個月，之後每 5,000–7,500 公里','7 速濕式雙離合約 60,000 公里換油，火星塞約 30,000 公里。',['chy','chy2']]])),長安:['首保 5,000 公里或 6 個月，之後 10,000 公里或 12 個月','半合成機油則是 7,500 公里或 6 個月。',['cas']],
...Object.fromEntries(['理想','問界','深藍','嵐圖','零跑'].map(b=>[b,['增程器每 10,000 公里或 12 個月','滿一年就要換機油，跟里程無關。新款增程器有到 30,000 公里的。',['erv','erv2']]])),...Object.fromEntries(['廣汽本田','東風本田'].map(b=>[b,['每 5,000 公里或 6 個月','2012–2013 年式 CR-V 手冊：變速箱油首次 60,000 公里，之後每 40,000 公里。',['crvc']]])),五菱:['宏光 MINIEV 每 10,000 公里或 12 個月','燃油車款請看隨車手冊。',['wlm']]};
/* 長,高,軸距 車身。車身代碼對應圖示引擎的外形 */
const BL={s:'sedan',f:'fast',w:'wagon',h:'hatch',m:'micro',c:'coupe',v:'conv',p:'sport',u:'suv',x:'suvc',b:'box',M:'mpv',V:'van',P:'pickup',T:'truck'};
const RAW=window.RAWCAT+(window.RAWCN?'\n'+window.RAWCN:''),INFO={};
const CAT={};let b;for(const l of RAW.split('\n')){if(l[0]==='#'){const[n,r,a='']=l.slice(1).split('|');CAT[b=n]=[];INFO[n]={r,a,cn:/^(own|new|jv)$/.test(r)};continue}const[m,g,y,v,z='']=l.split('|'),d=/^(\d+),(\d+),(\d+)(.)$/.exec(z),[y1,y2]=y.split('-').map(Number);CAT[b].push({m,g,y1,y2,d:d&&{L:+d[1],H:+d[2],WB:+d[3],b:BL[d[4]]},v:v.split(';').map(x=>{const[a,r='']=x.split('@'),p=a.split(':'),tr=p.pop(),e=p.pop(),[f,t]=r.split('-');return{n:p.join(':'),e,tr,y1:+f||y1,y2:+t||y2}})})}
const BASIC=['oil','air','cabin','bf','cool','atf','plug','fuel','brake','tire','batt','wiper','hvf','invc'];
const ACT={chk:'檢查',cln:'清潔',rep:'更換',fix:'維修'};
/* 只有「更換」才重算週期的項目；其餘任何處理都重算 */
const REP=['oil','air','cabin','bf','cool','atf','plug','fuel','diff','tfer','invc','gear'];
const DEF={egr:'cln',carbon:'cln',dpf:'cln',throttle:'cln',hvf:'cln',leak:'fix',cam:'rep',chain:'chk',tire:'rep',arm:'chk',mount:'chk',belt:'chk',brake:'rep',batt:'rep',align:'fix'};
return{OEM,FX,MI,INFO,SRC,SYS,PARTS,PRICE,BASE,TR,ENG,EU,CAT,BASIC,ACT,REP,DEF}})();
/* 內建的官方召回，之後由 updates.json 補齊 */
window.DATA.RC=[{"id": 5380, "date": "2026-08-07", "brand": "BMW", "m": ["1 系列", "2 系列 Coupe", "2 系列 Gran Coupe", "2 系列 Active Tourer", "3 系列", "4 系列", "5 系列", "6 系列", "6 系列 GT", "X1", "X3", "X4", "X5", "X6"], "t": "駕駛側空氣囊", "p": "", "y1": 2004, "y2": 2017, "span": "2004/02 – 2017/11", "n": 35142, "why": "裝有 Sport 運動型方向盤的車，可能用到高田氣囊。長期高溫潮濕會讓充氣裝置異常，觸發時金屬碎片可能傷人。原廠會檢查方向盤與氣囊料號，需要就免費更換，約 1 小時。"},
 {"id": 5281, "date": "2026-03-05", "brand": "BMW", "m": ["3 系列", "4 系列", "5 系列", "6 系列", "6 系列 GT", "7 系列", "X3", "X4", "X5", "Z4"], "t": "起動馬達", "p": "alt", "y1": 2016, "y2": 2020, "span": "2016/11 – 2020/11", "n": 12499, "why": "起動馬達防水不足，涉水後繼電器可能腐蝕短路，嚴重時會起火，熄火停放時也可能發生。原廠免費更換改良品，約 3 小時。"},
 {"id": 4632, "date": "2023-10-26", "brand": "BMW", "m": ["1 系列", "2 系列 Coupe", "2 系列 Gran Coupe", "2 系列 Active Tourer", "3 系列", "4 系列", "5 系列", "6 系列", "6 系列 GT", "7 系列", "X1", "X3", "X4", "X5", "X6"], "t": "柴油引擎 EGR 冷卻器", "p": "egr", "y1": 2011, "y2": 2020, "span": "2011 – 2020", "n": 23277, "why": "EGR 冷卻器可能滲漏冷卻液，和碳煙、機油沉積物結合後，極端情況會起火。原廠會檢查水密性與進氣歧管，異常就更換，約 4 小時。"},
 {"id": 3350, "date": "2018-12-13", "brand": "BMW", "m": ["1 系列", "2 系列 Coupe", "2 系列 Gran Coupe", "2 系列 Active Tourer", "3 系列", "4 系列", "5 系列", "6 系列", "6 系列 GT", "7 系列", "X1", "X3", "X4", "X5", "X6"], "t": "柴油引擎 EGR 冷卻器（2018 年）", "p": "egr", "y1": 2011, "y2": 2017, "span": "2011/03 – 2017/05", "n": 18591, "why": "N47、N57、B47 柴油引擎的 EGR 冷卻器可能滲漏冷卻液而起火。原廠免費更換冷卻器，約 4 小時。"},
/* 大陸：市場監管總局公告。之後由每週更新補上 */
 {"id":"S2026M0153I","cn":1,"date":"2026-12-19","brand":"尊界","m":["S800"],"t":"安全性召回","p":"","y1":2025,"y2":2026,"span":"2025/04 – 2026/09","n":21161,"why":""},
 {"id":"S2026M0156V","cn":1,"date":"2026-12-18","brand":"廣汽豐田","m":["鉑智 3X"],"t":"安全性召回","p":"","y1":2026,"y2":2026,"span":"2026/04 – 2026/11","n":50191,"why":""},
 {"id":"S2026M0146V","cn":1,"date":"2026-11-06","brand":"奇瑞","m":["瑞虎 5x","歐萌達"],"t":"安全性召回","p":"","y1":2022,"y2":2023,"span":"2022/06 – 2023/12","n":53882,"why":""},
 {"id":"S2026M0116V","cn":1,"date":"2026-09-19","brand":"比亞迪","m":["唐"],"t":"限位墊","p":"","y1":2015,"y2":2022,"span":"2015/03 – 2022/01","n":135872,"why":"原廠免費更換改善後的限位墊；已經換過的不用再換。"},
 {"id":"S2026M0096V","cn":1,"date":"2026-08-21","brand":"小米","m":["SU7"],"t":"車內應急機械拉手","p":"door","y1":2023,"y2":2026,"span":"2023/12 – 2026/03","n":390435,"why":"拉手和內裝顏色接近，不好辨認。嚴重碰撞使低壓系統失效時，可能影響快速開門逃生。"},
 {"id":"S2026M0101V","cn":1,"date":"2026-08-21","brand":"小鵬","m":["G6","P7+","X9"],"t":"車內應急機械拉手","p":"door","y1":2023,"y2":2025,"span":"2023/04 – 2025/12","n":264842,"why":"拉手和內裝顏色接近，不好辨認，原廠免費加貼警示標識。"},
 {"id":"S2026M0102V","cn":1,"date":"2026-08-21","brand":"極氪","m":["007","X"],"t":"車內應急機械拉手","p":"door","y1":2023,"y2":2026,"span":"2023/03 – 2026/05","n":92658,"why":"拉手和內裝顏色接近，不好辨認。"},
 {"id":"S2026M0032V","cn":1,"date":"2026-03-25","brand":"華晨寶馬","m":["5 系長軸"],"t":"空調線束","p":"blow","y1":2023,"y2":2025,"span":"2023/12 – 2025/04","n":133849,"why":"前方空調線束走向不當，換冷氣濾網時可能弄傷，極端情況會短路起火。原廠免費檢查並重新固定。"},
 {"id":"CN2025-11QIN","cn":1,"date":"2025-11-28","brand":"比亞迪","m":["秦PLUS"],"t":"動力電池包","p":"hvbat","y1":2021,"y2":2023,"span":"2021/01 – 2023/09","n":88981,"why":"電池包一致性問題會限制輸出，極端情況無法用純電行駛。遠端升級檢測，異常就免費換電池包。"},
 {"id":"S2025M0149I","cn":1,"date":"2025-09-19","brand":"小米","m":["SU7"],"t":"L2 高速領航輔助","p":"sens","y1":2024,"y2":2025,"span":"2024/02 – 2025/08","n":116887,"why":"極端場景的辨識、預警或處置可能不足，遠端升級改善。"}];
/* 車身：同一代有好幾種車身的車。照這個順序給人選，* 是照片直接存在這一代底下的那一種 */
window.DATA.BOD={
"Lexus|IS|XE20":"s*,v:IS C 敞篷",
"Lexus|LC|Z100":"c*,v",
"Honda|Civic|EK":"s*,t",
"Honda|Civic|FC／FK":"s*,h",
"Honda|Civic|FE／FL":"s*,h",
"Nissan|Tiida|C11":"h*,s",
"Nissan|370Z|Z34":"c*,v",
"Nissan|350Z|Z33":"c*,v",
"Infiniti|G|V35":"s*,c",
"Infiniti|G／Q40|V36":"s*,c,v",
"Mazda|Mazda2|DE":"h*,s",
"Mazda|Mazda2|DJ":"h*,s",
"Mazda|Mazda3|BK":"h:五門溜背*,s",
"Mazda|Mazda3|BL":"h:五門溜背*,s",
"Mazda|Mazda3|BM／BN":"h:五門溜背*,s",
"Mazda|Mazda3|BP":"h:五門溜背*,s",
"Mazda|Mazda6|GG":"s*,h,w",
"Mazda|Mazda6|GH":"s*,h,w",
"Mazda|Mazda6|GJ／GL":"s*,w",
"Mazda|MX-5|ND":"v:軟頂敞篷*,g:RF 電動硬頂",
"Mazda|MX-5|NC":"v:軟頂敞篷*,g:電動硬頂",
"Mazda|323|BJ":"s*,h",
"Mazda|626|GE":"s*,h",
"Mitsubishi|Eclipse|3G":"c*,v",
"Mitsubishi|Eclipse|4G":"c*,v",
"Suzuki|Liana|ER":"s*,h",
"Suzuki|SX4|GY":"h*,s",
"Subaru|Impreza|GD":"s*,w",
"Subaru|Impreza|GE／GH":"h*,s",
"Subaru|Impreza|GJ／GP":"s*,h",
"Subaru|Impreza|GK／GT":"h*,s",
"Subaru|Legacy|BL":"s*,w",
"Subaru|Legacy|BM":"s*,w",
"Subaru|Legacy|BE":"s*,w",
"Hyundai|Verna／Accent|MC":"s*,t",
"Hyundai|Verna／Accent|RB":"s*,h",
"Hyundai|Accent|LC":"s*,t",
"Hyundai|Elantra|XD":"s*,h",
"Hyundai|i30|FD":"h*,w",
"Hyundai|i30|GD":"h*,w",
"Hyundai|i30|PD":"h*,w,f:Fastback 斜背",
"Kia|Cerato|TD":"s*,h,c:Koup 雙門",
"Kia|Cerato／K3|YD":"s*,h,c:Koup 雙門",
"Kia|Rio|JB":"h*,s",
"Kia|Rio|UB":"h*,s",
"Kia|Rio|YB":"h*,s",
"Ford|Focus|Mk2":"h*,s",
"Ford|Focus|Mk3":"h*,s",
"Ford|Focus|Mk4":"h*,s",
"Ford|Fiesta|Mk6":"h*,s",
"Ford|Fiesta|Mk6.5":"h*,s",
"Ford|Mondeo|Mk4":"s*,h,w",
"Ford|Mondeo|Mk5":"s*,w",
"Ford|Mustang|S550":"c*,v",
"Ford|Mustang|S650":"c*,v",
"Ford|Liata／Laser|BG":"s*,h",
"Ford|Liata／Laser|BH":"s*,h",
"BMW|1 系列|E87":"h*,t",
"BMW|1 系列|F20":"h*,t",
"BMW|2 系列 Coupe|F22":"c*,v",
"BMW|3 系列|E46":"s*,c,v,w:Touring 旅行車",
"BMW|3 系列|E90":"s*,c,v",
"BMW|3 系列|E36":"s*,c,v,w:Touring 旅行車,t:Compact 三門",
"BMW|4 系列|F32／F36":"c*,f:Gran Coupe 四門",
"BMW|4 系列|G22／G26":"c*,f:Gran Coupe 四門",
"BMW|5 系列|E39":"s*,w:Touring 旅行車",
"BMW|6 系列|E63":"c*,v",
"BMW|6 系列|F12／F13":"c*,f:Gran Coupe 四門,v",
"BMW|8 系列|G14／G16":"c*,f:Gran Coupe 四門,v",
"BMW|Z4|E85／E86":"v*,c",
"BMW|Z3|E36/7":"v*,c",
"BMW|M3|E90／E92":"c*,s,v",
"BMW|M3|G80":"s*,w:Touring 旅行車",
"BMW|M4|F82":"c*,v",
"BMW|M4|G82":"c*,v",
"BMW|M5|E60":"s*,w:Touring 旅行車",
"BMW|M5|G90":"s*,w:Touring 旅行車",
"BMW|M6|E63":"c*,v",
"BMW|M6|F12／F13":"c*,f:Gran Coupe 四門,v",
"BMW|i8|I12／I15":"p*,v:Roadster 敞篷",
"Mercedes-Benz|A-Class|W177":"h*,s",
"Mercedes-Benz|C-Class|W202":"s*,w",
"Mercedes-Benz|C-Class|W203":"s*,w,c:Sport Coupe 雙門",
"Mercedes-Benz|C-Class|W204":"s*,c:Coupe 雙門",
"Mercedes-Benz|C-Class Coupe／Cabriolet|C205／A205":"c*,v",
"Mercedes-Benz|CLE|C236":"c*,v",
"Mercedes-Benz|CLK|W209":"c*,v",
"Mercedes-Benz|E-Class|W210":"s*,w",
"Mercedes-Benz|E-Class Coupe／Cabriolet|C207":"c*,v",
"Mercedes-Benz|E-Class Coupe／Cabriolet|C238":"c*,v",
"Mercedes-Benz|S-Class Coupe|C217":"c*,v",
"Mercedes-Benz|AMG GT|C190":"c*,v:Roadster 敞篷",
"Mercedes-Benz|SLS|C197":"c:鷗翼門*,v:Roadster 敞篷",
"smart|Fortwo|C451":"m*,v",
"smart|Fortwo|C453":"m*,v",
"smart|Fortwo|W450":"m*,v",
"Audi|A1|8X":"h:Sportback 五門*,t",
"Audi|A3|8P":"h:Sportback 五門*,t,v",
"Audi|A3|8V":"h:Sportback 五門*,t",
"Audi|A3|8L":"h*,t",
"Audi|A4|B5":"s*,w:Avant 旅行車",
"Audi|A4|B6":"s*,w:Avant 旅行車,v",
"Audi|A4|B7":"s*,w:Avant 旅行車,v",
"Audi|A5 Coupe／Cabriolet|8T":"c*,v",
"Audi|A5 Coupe／Cabriolet|F5":"c*,v",
"Audi|A6|C5":"s*,w:Avant 旅行車",
"Audi|S3|8P":"h:Sportback 五門,t*",
"Audi|S3|8V":"h:Sportback 五門*,s",
"Audi|S3|8Y":"h:Sportback 五門*,s",
"Audi|RS3|8V":"h:Sportback 五門*,s",
"Audi|RS3|8Y":"h:Sportback 五門*,s",
"Audi|S4|B8":"s*,w:Avant 旅行車",
"Audi|S4|B9":"s*,w:Avant 旅行車",
"Audi|A6 e-tron|GH":"f:Sportback 五門*,w:Avant 旅行車",
"Audi|S5|8T":"c*,f:Sportback 五門,v",
"Audi|S5|F5":"f:Sportback 五門*,c,v",
"Audi|RS4|B7":"s*,w:Avant 旅行車",
"Audi|RS5|F5":"c*,f:Sportback 五門",
"Audi|TT|8N":"c*,v:Roadster 敞篷",
"Audi|TT|8J":"c*,v:Roadster 敞篷",
"Audi|TT|8S":"c*,v:Roadster 敞篷",
"Audi|R8|Type 42":"c*,v:Spyder 敞篷",
"Audi|R8|Type 4S":"c*,v:Spyder 敞篷",
"Volkswagen|Polo|Mk5":"h*,t",
"Volkswagen|Golf|Mk5":"h*,t",
"Volkswagen|Golf|Mk6":"h*,t",
"Volkswagen|Golf|Mk7":"h*,t",
"Volkswagen|New Beetle|A4":"t:硬頂*,v",
"Volkswagen|Beetle|A5":"t:硬頂*,v",
"Volkswagen|Passat|B5":"s*,w:Variant 旅行車",
"Skoda|Rapid|NH":"f:Rapid 五門斜背*,h:Spaceback 掀背",
"Skoda|Fabia|6Y":"h*,w",
"Volvo|850|L":"s*,w",
"Volvo|940|900 系列":"s*,w",
"Volvo|960／S90|900 系列":"s*,w",
"Volvo|C70|P80":"c*,v",
"Porsche|Panamera|971":"f:標準版*,w:Sport Turismo",
"Porsche|911|996":"c*,v",
"Porsche|911|997":"c*,v,g:Targa",
"Porsche|911|991":"c*,v,g:Targa",
"Porsche|911|992":"c*,v,g:Targa",
"Porsche|718|982":"c:Cayman 硬頂*,v:Boxster 敞篷",
"Peugeot|206|T1":"h*,t,v:CC 敞篷,w:SW 旅行車",
"Peugeot|207|A7":"h*,t,v:CC 敞篷,w:SW 旅行車",
"Peugeot|307|T5":"h*,v:CC 敞篷,w:SW 旅行車",
"Peugeot|308|T7":"h*,v:CC 敞篷,w:SW 旅行車",
"Peugeot|308|T9":"h*,w:SW 旅行車",
"Peugeot|308|P51":"h*,w:SW 旅行車",
"Peugeot|407|D2":"s*,w:SW 旅行車,c:Coupe 雙門",
"Peugeot|508|W2":"s*,w:SW 旅行車",
"Peugeot|508|R8":"f*,w:SW 旅行車",
"Peugeot|406|D9":"s*,w,c:Coupe 雙門",
"Peugeot|306|N5":"h*,v",
"Chery|Apola|A3":"s:四門*,h:五門",
"Citroën|C5|X3":"f*,w",
"Citroën|C5|X7":"s*,w:Tourer 旅行車",
"DS|DS3|A55":"t:硬頂*,v",
"Opel|Astra|G":"h*,s,w",
"Opel|Astra|H":"h*,t:GTC 三門,w",
"Opel|Vectra|C":"s*,w",
"Opel|Insignia|A":"s*,w",
"Renault|Megane|第二代":"h*,s,v:CC 敞篷",
"Renault|Megane|第三代":"h*,w",
"Renault|Megane|第四代":"h*,w",
"Renault|Clio|第四代":"h*,w",
"Renault|Laguna|第三代":"h*,w",
"Jaguar|X-Type|X400":"s*,w",
"Jaguar|XK|X100":"c*,v",
"Jaguar|XK|X150":"c*,v",
"Jaguar|F-Type|X152":"c*,v",
"Alfa Romeo|156|932":"s*,w:Sportwagon 旅行車",
"Alfa Romeo|159|939":"s*,w:Sportwagon 旅行車",
"Alfa Romeo|Brera|939":"c*,v:Spider 敞篷",
"Fiat|500|312":"m:硬頂*,v:500C 敞篷",
"Fiat|500e|332":"m:硬頂*,v:Cabrio 敞篷",
"Abarth|500／595／695|312":"m:硬頂*,v:595C 敞篷",
"Maserati|Coupe／Spyder／3200GT|M138":"c*,v:Spyder 敞篷",
"Maserati|GranTurismo／GranCabrio|M145":"c*,v:GranCabrio 敞篷",
"Bentley|Continental GT|第一代":"c*,v:GTC 敞篷",
"Bentley|Continental GT|第二代":"c*,v:GTC 敞篷",
"Bentley|Continental GT|第三代":"c*,v:GTC 敞篷",
"SEAT|Leon|5F":"h*,w:ST 旅行車",
"Cupra|Leon|KL":"h*,w:Sportstourer 旅行車",
"Saab|9-3|第二代":"s*,v,w:SportCombi 旅行車",
"Saab|9-3|第一代":"h*,v",
"Saab|9-5|第一代":"s*,w",
"Rover|75／MG ZT|R40":"s*,w:Tourer 旅行車",
"Chevrolet|Aveo|T200":"s*,h",
"Chevrolet|Optra|J200":"s*,h,w",
"Chevrolet|Cruze|J300":"s*,h",
"Chevrolet|Camaro|第五代":"c*,v",
"Chevrolet|Camaro|第六代":"c*,v",
"Chevrolet|Corvette|C5":"c*,v",
"Chevrolet|Corvette|C6":"c*,v",
"Chevrolet|Corvette|C7":"c*,v",
"Chevrolet|Corvette|C8":"c*,v",
"Cadillac|CTS|第二代":"s*,c",
"Cadillac|ATS|第一代":"s*,c",
"Chrysler|Sebring|JR":"s*,v",
"Chrysler|Sebring|JS":"s*,v",
"Chrysler|300C|LX":"s*,w:Touring 旅行車",
"Chrysler|PT Cruiser|PT":"h*,v",
"Daewoo|Lanos|T100":"s*,t",
"Daewoo|Nubira|J100":"s*,w",
"Alpina|B3|E46":"c*,s",
"Genesis|G70|IK":"s*,w:Shooting Brake",
"馬自達國產|馬自達 6|一代":"s*,h:五門轎跑,w",
"馬自達國產|睿翼|GH":"s*,h:五門轎跑",
"馬自達國產|馬自達 3 經典／星騁|2006 起":"s*,h:五門溜背",
"馬自達國產|昂克賽拉|AXELA":"s*,h:五門溜背",
"長安福特|福克斯|二代":"s*,h",
"長安福特|福克斯|三代":"s*,h",
"長安福特|福克斯|四代":"s*,h",
"長安福特|嘉年華|2003 起":"s*,h",
"東風本田|思域|十代":"s*,h",
"東風本田|思域|十一代":"s*,h",
"雪佛蘭|科魯茲|一代":"s*,h",
"雪佛蘭|科魯茲|二代":"s*,h",
"雪佛蘭|愛唯歐|2011 起":"s,h*",
"雪佛蘭|賽歐|2005 起":"s*,h",
"奧迪國產|A3|8V":"s*,h:Sportback 五門",
"奧迪國產|A3|8Y":"s*,h:Sportback 五門",
"東風標致|307|2004 起":"s*,h",
"東風標致|207|2008 起":"s*,h",
"東風雪鐵龍|世嘉|2008 起":"s*,h",
"斯柯達國產|明銳|二代":"f*,w",
"觀致|3|2013 起":"s*,h",
"起亞|K2|2011 起":"s*,h",
"起亞|K3|一代 YD":"s*,h",
"鈴木國產|天語 SX4|2006 起":"h*,s"
};
