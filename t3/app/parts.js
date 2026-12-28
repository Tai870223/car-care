/* 零件庫：部位 → 總成 → 零件。名稱對照過台灣區車輛工業同業公會的零配件分類，再加上修車廠的常用叫法。
   @部位｜名稱｜圖示｜系統
   #總成代號｜名稱｜條件
   *標準項目｜條件｜位置
   代號｜名稱｜別名｜對應的標準項目（= 做了就算、~ 只是相關）｜條件｜位置｜預設動作
   條件：ice 有引擎 gas 汽油 die 柴油 tb 渦輪 nev 有高壓電池 pl 能插電 hev 油電 ev 純電 mh 48V ch 正時鏈條 tbt 正時皮帶 dinj 缸內直噴
         auto 自排類 tc 扭力轉換器 dct 雙離合 cvt mt 手排 prop 後輪有動力 alt 有發電機 hyd 油壓方向機 four 有後門 slide 滑門 hatch 掀背尾門 trunk 後車廂蓋；! 相反、? 看配備
   位置：d 車門 4 四個角 lr 左右 fr 前後 f2 左前右前 r2 左後右後 s 座位 */
window.RAWPARTS=`@eng|引擎|eng|eng
#oil|機油系統|ice
*oil
e_drain|放油螺絲與墊片|洩油螺絲 放油塞 洩油塞|~oil
e_ofcap|機油芯外蓋|機油濾清器蓋 機油濾芯蓋 機油芯蓋|~oil
e_ofh|機油芯座|機油濾清器座 機油濾芯座 機油濾網座 機油格座 機油濾清器座總成|~ofh
*ofh
e_oc|機油冷卻器|機油散熱器 油冷器|~ofh
e_ocg|機油冷卻器墊片|油冷器墊片|~ofh
e_pan|油底殼|引擎油底殼|~pan
e_pang|油底殼墊片|油底殼漏油|~pan
*opump
e_osol|機油泵電磁閥|可變機油泵電磁閥|~opump|?
e_ops|機油壓力感知器|機油壓力開關 機油壓力感應塞|
e_olv|機油油位感知器|機油液位感知器|
e_dip|機油尺與導管|油尺|
e_ofill|機油加油蓋|機油蓋|
#tim|正時系統|ice
*chain|ch
e_ctn|正時鏈條張力器|鏈條張力器 頂桿|~chain|ch
e_cgd|正時鏈條滑軌|鏈條導軌 滑板 壓板|~chain|ch
*tbelt|tbt
e_ttn|正時皮帶張力器與惰輪|時規惰輪 時規張力器|~tbelt|tbt
e_csp|正時齒輪|鏈輪 曲軸齒輪|~chain
e_tcov|正時蓋|正時室蓋 時規蓋|
e_tcovg|正時蓋墊片|正時蓋漏油|
e_vvt|可變汽門調整器|凸輪軸調整器 VANOS VVT 偏心輪|~vvt|gas
e_vvts|可變汽門電磁閥|VANOS電磁閥 VVT電磁閥 OCV|~vvt|gas
e_camsh|凸輪軸||~cam
#head|汽缸蓋與汽門|ice
e_vc|汽門室蓋|搖臂蓋 汽門蓋|~vcg
*vcg
e_lift|液壓頂筒|汽門挺桿 頂筒 油壓頂筒|~cam
e_rock|搖臂|汽門搖臂|~cam
e_valve|汽門|進氣門 排氣門|~cam
e_vseal|汽門油封|氣門油封|~ring
e_evm|電子汽門馬達|Valvetronic|~cam|gas,?
e_head|汽缸蓋|缸頭 汽缸頭|~headg
e_hg|汽缸床墊片|缸床 缸頭墊片 汽缸墊片|~headg
#blk|引擎本體|ice
e_pist|活塞||~ring
e_ring|活塞環|令仔 活塞令|~ring
e_rod|引擎連桿||
e_rbrg|連桿軸承片|波司 大波司|
e_mbrg|曲軸軸承片|主軸承片 曲軸波司|
e_crank|曲軸||
e_bal|平衡軸||
e_block|汽缸體|缸體 引擎本體|~headg
e_long|引擎總成|換引擎 中古引擎|
#seal|油封與曲軸箱通風|ice
e_fms|曲軸前油封|前油封|~seal
e_rms|曲軸後油封|後油封|~seal
e_cms|凸輪軸油封||~seal
*pcv
e_pcvh|曲軸箱通風管|廢氣管 油氣管|~pcv
#acc|皮帶與皮帶盤|ice
e_belt|外部皮帶|發電機皮帶 綜合皮帶 多溝皮帶 風扇皮帶|=belt
e_idl|惰輪||~belt
e_tens|皮帶張力器|張力輪 自動張力器|~belt
e_cpul|曲軸皮帶盤|避震皮帶盤 曲軸普利|~belt
#mnt|引擎腳與護板|
e_mnt|引擎腳|機腳 引擎機腳 引擎腳墊|=mount|ice|lr
e_tmnt|變速箱腳|變速箱機腳|=mount|!ev
e_tq|防扭腳|扭力桿 防扭拉桿 狗骨頭|~mount|!ev,?
e_cov|引擎上飾蓋|引擎蓋板||ice
#vac|真空系統|ice
e_vp|真空泵|真空幫浦|~vac|?
e_vh|真空管|真空軟管|~vac
@air|進氣與渦輪|turbo|air
#flt|空氣濾清|ice
*air
a_box|空氣濾清器外殼|空濾盒 空濾殼|
a_duct|進氣管|進氣導管 進氣軟管|~pipe
a_maf|空氣流量計|空流計 MAF 空氣流量感知器|~sens
#man|進氣歧管與節氣門|ice
*throttle
a_man|進氣歧管||~carbon
a_mang|進氣歧管墊片||
*carbon|dinj
a_swirl|歧管渦流閥|渦流翻板 歧管翻板|~carbon|die
a_map|進氣壓力感知器|MAP|~sens
a_iat|進氣溫度感知器||~sens
#tur|渦輪增壓|ice,tb
*turbo
a_act|渦輪執行器|VNT 渦輪作動器 增壓執行器|~turbo
a_tsol|渦輪電磁閥|增壓電磁閥 增壓控制閥|~turbo
a_dv|洩壓閥|進氣洩壓閥|~turbo|gas
a_toil|渦輪油管|渦輪進油管 渦輪回油管|~turbo
a_tg|渦輪墊片||~turbo
a_ic|中冷器|中間冷卻器|~pipe
a_cpipe|增壓管|中冷管 渦輪管 增壓軟管|~pipe
@exh|排氣與廢氣處理|exh|air
#pipe|排氣管路|ice
x_man|排氣歧管|頭段|~exh
x_mang|排氣歧管墊片|排氣墊片|~exh
x_front|前段排氣管|排氣管前段|~exh
x_mid|中段排氣管|排氣管中段|~exh
x_muf|消音器|尾段 排氣管尾段 滅音器|~exh
x_flex|排氣軟管|蛇管|~exh
x_hang|排氣管吊耳|排氣管橡皮|~exh
x_tip|排氣尾飾管|尾管|
x_heat|排氣隔熱片|隔熱板|
#cat|觸媒與含氧感知器|ice
x_cat|觸媒轉化器|三元催化 觸媒|~cat
x_o2f|前含氧感知器|O2感知器|~cat
x_o2r|後含氧感知器||~cat
x_gpf|汽油微粒濾清器|GPF OPF|~cat|gas,?
x_sap|二次空氣泵||~cat|gas,?
#dpf|DPF 微粒濾清器|die
*dpf|die
x_dps|DPF 差壓感知器|壓差感知器 差壓感知器|~dpf
x_dpt|DPF 差壓管||~dpf
x_egt|排氣溫度感知器|排溫感知器|~dpf
#egr|EGR 廢氣再循環|ice
x_egr|EGR 閥|廢氣回收閥 EGR閥門|=egr|die
x_egrc|EGR 冷卻器|廢氣冷卻器|=egr|die
x_egrg|EGR 閥（汽油車）|廢氣再循環閥|=egr|gas,?
x_egrp|EGR 管路||~egr|die
#scr|尿素 SCR 系統|die,?
x_ad|尿素泵|尿素模組|~adblue
x_adn|尿素噴嘴||~adblue
x_adt|尿素桶|尿素箱|~adblue
x_nox|氮氧感知器|NOx感知器|~adblue
x_scr|SCR 觸媒||~adblue
@fuel|燃油與點火|plug|fuel
#sup|燃油供應|ice
*fuel
f_pump|油箱燃油泵|汽油幫浦 汽油泵 柴油幫浦 燃油幫浦|
f_tank|油箱||
f_neck|加油管||
f_cap|油箱蓋|油箱內蓋|
f_level|油量浮筒|油量感知器 油浮筒|
f_line|燃油管|油管|
f_heat|燃油濾清器加熱器|柴油加熱器||die
f_canis|活性碳罐|碳罐||gas
f_canv|活性碳罐電磁閥|碳罐電磁閥||gas
#inj|噴油系統|ice
*inj
f_injg|噴油嘴墊片與油封|銅墊片 噴油嘴銅墊|~inj
*hpfp|dinj
f_rail|燃油共軌|共軌 油軌|~hpfp
f_reg|燃油壓力調節閥|油壓調節閥|~hpfp
f_rps|油軌壓力感知器|軌壓感知器|~hpfp
f_ret|噴油嘴回油管|回油管|~inj|die
#ign|點火系統|gas
*plug|gas
*coil|gas
f_wire|高壓線|矽導線 火星塞線|~coil|gas,?
f_knock|爆震感知器||~sens|gas
#glow|預熱系統|die
*glow|die
f_glowc|預熱控制器|預熱繼電器|~glow
@cool|冷卻系統|cool|cool
#rad|水箱與風扇|
*cool|ice
c_rad|水箱|散熱器 水箱漏水|~rad
c_exp|副水箱|膨脹水箱 水壺 副水桶|~rad
c_cap|水箱蓋|副水箱蓋|~rad
c_level|水位感知器||~rad
c_fan|水箱風扇|電子風扇 散熱風扇 風扇馬達|~rad
c_fanc|風扇控制器|風扇電阻|~rad
c_shut|主動式進氣葉片|水箱葉片|~rad|?
#wp|水泵與節溫器|ice
*wp
*tstat
c_twp|節溫器座|節溫器外殼|~tstat
c_ect|水溫感知器|冷卻水溫感知器|~sens
c_aux|輔助電子水泵|副水泵||?
#hose|水管|
c_up|上水管|水箱上水管|~rad
c_low|下水管|水箱下水管|~rad
c_heat|暖氣水管||~rad
c_joint|水管接頭|三通 法蘭 快速接頭|~rad
@hv|高壓電與馬達|ev|ev
#bat|高壓電池|nev
*hvbat
*hvf|hev
h_bfan|電池散熱風扇||~hvf|hev
h_bms|電池管理模組|BMS|~hvbat
h_cont|高壓接觸器|主繼電器 高壓繼電器|~hvbat
h_mod|電池模組|電芯 電池更換|~hvbat
h_disc|高壓維修開關|維修插頭 斷電開關|~hvbat
#chg|充電系統|pl
h_port|充電口|充電座 充電孔|~iccu
h_plock|充電口鎖馬達|充電槍卡住|~iccu
h_pcov|充電口蓋||
*iccu
h_cable|充電線|充電槍 隨車充|
#mot|馬達與電控|nev
h_motor|驅動馬達|電動馬達 馬達異音|~inv||fr
h_inv|變頻器|逆變器 電控 馬達控制器|~inv
h_dcdc|直流轉換器|DC-DC DCDC|~inv
*hvc
*gear|gr
h_red|減速機|減速齒輪箱|~gear|ev
h_mbrg|馬達軸承||~inv
h_mnt|馬達腳|馬達懸置||ev
#thm|電驅熱管理|nev
*invc
h_pump|電驅電子水泵|電動水泵 電池水泵|~invc
h_valve|冷卻水路閥|多通閥 八通閥 三通閥|~invc
h_chill|電池冷卻器|Chiller|~hvbat|pl
h_ptc|PTC 加熱器|暖氣加熱器||pl
h_hp|熱泵系統|熱泵||pl,?
#mh|48V 輕油電|mh
*s48|mh
h_48b|48V 電池||~s48
h_bsg|48V 起動發電機|BSG 皮帶啟動馬達|~s48
@drv|變速箱與傳動|gear|drv
#oil|變速箱油|!ev
*atf
d_filt|變速箱濾網|變速箱濾芯 變速箱濾清器|~atf|auto
d_pan|變速箱油底殼||~atf|auto
d_pang|變速箱油底殼墊片||~atf|auto
d_cool|變速箱油冷卻器|變速箱散熱器|~atf
d_line|變速箱油管||~atf
#box|變速箱本體|!ev
d_mech|變速箱閥體|機電模組 閥體 機電單元|~mech|auto
d_sol|變速箱電磁閥||~mech|auto
d_tcu|變速箱電腦|TCU EGS|~mech|auto
d_tc|扭力轉換器|扭轉器 液力變矩器|~cvt|tc
d_cvtb|CVT 鋼帶|鋼帶 鋼鏈|~cvt|cvt
d_flex|飛輪盤|飛輪 撓性板 自排飛輪|~cvt|tc
d_plug|變速箱插座油封|電子插座油封 橋接油封|~atf|tc,?
d_seal|變速箱油封|半軸油封|~cvt
d_assy|變速箱總成|變速箱大修 換變速箱|~cvt
#shift|排檔機構|
d_sel|排檔桿總成|電子排檔 排檔桿 檔位開關|
d_selc|排檔線|排檔拉線||?
#clu|離合器|!ev
d_clu|離合器片組|離合器片 離合器壓板 雙離合器片|~clutch|clu
d_fly|雙質量飛輪|飛輪|~clutch|clu
d_rel|離合器釋放軸承|釋放軸承|~clutch|mt
d_cms|離合器總泵與分泵|離合器分泵|~clutch|mt
#axl|傳動軸|
d_axle|傳動軸|半軸 驅動軸 前傳動軸|~cv||4
d_boot|傳動軸防塵套|防塵套|~cv||4
d_cvj|等速接頭|CV接頭 球籠|~cv||4
d_prop|中央傳動軸|長傳動軸 傳動軸長軸 後傳動軸|~cv|prop
d_guibo|傳動軸橡膠聯軸器|橡膠聯軸器 傳動軸橡皮|~cv|prop
d_cbrg|傳動軸中間軸承|中間吊架 中間軸承|~cv|prop
d_ujo|傳動軸十字接頭|十字接頭 萬向接頭|~cv|prop
#dif|差速器與四驅|!ev
*diff|prop
d_diff|差速器總成|尾牙|~diff|prop
d_diffs|差速器油封||~diff|prop
d_diffm|差速器襯套|差速器腳 差速器吊架|~diff|prop
*tfer|prop,?
d_tfer|分動箱||~tfer|prop,?
d_tfm|分動箱馬達|分動箱伺服馬達|~tfer|prop,?
d_hald|後軸耦合器|Haldex 四驅耦合器|~tfer|?
@brk|煞車|pad|brk
#pad|煞車皮與碟盤|
*brake||fr
b_sens|煞車磨損感知線|感知線 感應線 煞車感應線|~brake||fr
*disc||fr
b_shim|煞車消音片與彈片|消音片 煞車彈片|~brake||fr
b_shoe|鼓式煞車蹄片|後鼓煞車蹄 鼓煞來令|~brake|?|
b_drum|煞車鼓|鼓煞|~disc|?|
#cal|卡鉗與油路|
*bf
b_cal|煞車卡鉗|分泵 卡鉗 煞車分泵|~caliper||4
b_calr|卡鉗修理包|分泵修理包 卡鉗油封|~caliper||4
b_pin|卡鉗滑銷|卡鉗導銷 滑銷|~caliper||4
b_hose|煞車軟管|煞車油管 金屬油管|~caliper||4
b_line|煞車硬管||~caliper
b_mc|煞車總泵|總泵|~caliper
b_boost|煞車倍力器|真空輔助器 增壓器 iBooster|~vac
#epb|駐車煞車|
b_epb|電子手煞車馬達|EPB馬達|~caliper|?|r2
b_epbs|手煞車開關|EPB開關 P鍵|
b_cable|手煞車拉線|手煞車線||?
b_pshoe|手煞車蹄片|駐車蹄片||?
#abs|ABS 與踏板|
b_abs|ABS 泵|DSC泵 ABS電腦 ABS模組|~abs
b_wss|輪速感知器|ABS感知器 輪速|~abs||4
b_yaw|橫擺角感知器||~abs
b_ped|煞車踏板開關|煞車燈開關|
@sus|底盤懸吊|chs|chs
#shk|避震器|
s_shk|避震器|避震 避震筒|~shock||4
s_top|避震器上座|上座|~shock||4
s_spr|避震彈簧|彈簧|~shock||4
s_buf|避震器防塵套與緩衝墊|緩衝墊 避震防塵套|~shock||4
s_edc|電子避震控制|電子懸吊 EDC|~shock|?
s_air|氣壓避震器|氣囊避震 氣壓懸吊|~shock|?|4
s_airp|氣壓懸吊泵|打氣泵 空壓機|~shock|?
#arm|懸吊臂|
s_low|下支臂|三角架 三腳架 下臂 控制臂 下控制臂|=arm||4
s_up|上支臂|上臂 上三角架 上控制臂|=arm||4
s_ten|懸吊拉桿|推力桿 前束臂 後拉桿 連桿 多連桿|=arm||4
s_ball|懸吊球頭|下和尚頭 支臂球頭|=arm||4
s_bush|懸吊臂襯套|鐵套 膠套 橡皮 襯套|=arm||4
s_trail|後拖曳臂|後拖臂|=arm|?|r2
s_knuk|羊角|轉向節 轉向節臂|||4
#bar|防傾桿|
s_link|李子串|防傾桿連桿 平衡桿連桿 李仔串 小李子|=arm||4
s_bar|防傾桿|平衡桿|||fr
s_bbush|防傾桿橡皮|平衡桿橡皮 防傾桿襯套|=arm||fr
#sub|副車架與輪軸承|
*bear||4
s_hub|輪轂|軸頭|~bear||4
s_sub|副車架|元寶樑 副大樑|||fr
s_subb|副車架襯套|副車架橡皮|||fr
@whl|輪胎與輪圈|tpms|chs
#tire|輪胎|
*tire||4
w_rot|輪胎對調|調胎|~tire|||
w_bal|輪胎平衡|平衡|~tire|||
w_rep|補胎|破胎|~tire||4|
*align
#rim|輪圈與胎壓|
w_rim|輪圈|鋁圈 鋼圈|||4
w_nut|輪圈螺絲|輪胎螺絲 螺帽|
w_tpms|胎壓感知器|胎壓偵測 TPMS|~sens||4
w_valve|輪胎氣嘴|氣嘴 風嘴|||4
w_spare|備胎或補胎液||
@str|轉向|strw|chs
#rack|方向機|
t_rack|方向機總成|方向機 齒條|~steer
t_rod|方向機內拉桿|橫拉桿 內拉桿|~steer||lr
t_end|橫拉桿球頭|和尚頭 外拉桿 橫拉桿接頭|~steer||lr
t_boot|方向機防塵套||~steer||lr
t_eps|電子轉向馬達|EPS馬達 電動方向機|~steer|!hyd
t_pump|動力方向機泵|方向機泵 方向機幫浦|~steer|hyd
t_fluid|動力方向機油|方向機油 動力油|~steer|hyd
t_hose|動力方向機油管|方向機油管|~steer|hyd
#col|方向盤與機柱|
t_wheel|方向盤|方向盤皮套|
t_spring|方向盤游絲|氣囊游絲 線圈 滑環|
t_ang|方向盤角度感知器|轉角感知器|~sens
t_col|轉向機柱||~steer
t_joint|轉向十字接頭||~steer
t_sw|方向燈與雨刷撥桿|撥桿 組合開關|
@ele|電瓶與電系|ele|ele
#bat|電瓶|
*batt
l_term|電瓶線與電瓶頭|電瓶樁頭|~batt
l_ibs|電瓶感知器|IBS 電瓶偵測|~batt|?
l_aux|副電瓶|輔助電瓶|~batt|?
#gen|發電與啟動|ice
l_alt|發電機||~alt|alt
l_altr|發電機調整器|碳刷 整流子|~alt|alt
l_start|啟動馬達|起動馬達 馬達碳刷|~alt|alt
#wir|線路與保險絲|
l_fuse|保險絲||
l_fbox|保險絲盒||
l_relay|繼電器|電驛|
l_harn|線束|配線 線路維修|
l_gnd|搭鐵線|接地線|
#mod|電腦與鑰匙|
l_ecu|引擎電腦|ECU DME DDE||ice
l_bcm|車身電腦|BCM FRM 車身控制模組|
l_key|遙控鑰匙|鑰匙 配鑰匙 晶片鑰匙|
l_keyb|鑰匙電池|遙控器電池|
l_ign|啟動按鈕或點火開關|點火開關 一鍵啟動|
l_kl|免鑰匙天線|Keyless天線||?
l_horn|喇叭（按喇叭用的）|汽車喇叭 叭叭 鳴笛|
l_sock|點菸器與充電插座|點煙器 車充插座|
l_alarm|防盜器|防盜|
@sen|感知器與駕駛輔助|sens|ele
#eng|引擎感知器|ice
n_crk|曲軸感知器|曲軸位置感知器|~sens
n_cam|凸輪軸感知器|凸輪軸位置感知器|~sens
n_acc|油門踏板感知器|電子油門踏板|~sens
#adas|駕駛輔助|
n_pdc|倒車雷達|停車雷達 停車感知器 PDC|~sens||fr
n_rcam|倒車鏡頭|倒車顯影|~sens
n_360|環景鏡頭|360環景|~sens|?
n_fcam|前擋鏡頭|車道維持鏡頭|~sens|?
n_radar|前雷達|ACC雷達 跟車雷達|~sens|?
n_bsd|盲點雷達|盲點偵測 BSM|~sens|?|r2
n_rain|雨滴與光線感知器|雨滴感知器|~sens
n_dash|行車記錄器|行車紀錄器|
@ac|冷氣空調|ac|ac
#air|濾網與清洗|
*cabin
k_clean|冷氣風箱清洗|洗冷氣 冷氣清潔|~blow|||cln
k_drain|冷氣排水管|冷氣滴水|~blow
#gas|冷媒循環|
k_gas|冷媒|灌冷媒 R134a R1234yf|=gas
*comp
k_cond|冷凝器|冷排|~gas
k_exp|膨脹閥||~gas
k_dry|冷媒乾燥瓶|儲液瓶 乾燥瓶|~gas
k_pipe|冷媒管|冷氣管 高壓管 低壓管|~gas
k_ps|冷媒壓力感知器|冷媒壓力開關|~gas
#blow|風箱與控制|
k_blow|鼓風機|鼓風機馬達 風扇馬達|~blow
k_res|鼓風機電阻|風速控制器 風速電阻|~blow
k_evap|蒸發器|風箱仁|~blow
k_hc|暖氣水箱|暖氣芯 暖風水箱|~blow|ice
k_act|風門馬達|混合風門|~blow
k_vent|冷氣出風口|出風口|
k_pan|冷氣控制面板|空調面板 恆溫面板|
@door|車門與尾門|door|bdy
#lock|鎖與把手|
o_lock|門鎖總成|門鎖 門鎖馬達 門鎖機構 中控鎖 車門鎖|~door||d
o_out|車門外把手|外把手 門把|~door||d
o_in|車門內把手|內把手 內門把|~door||d
o_wire|車門把手拉線|把手拉線|~door||d
o_cyl|車門鎖芯|鎖頭|~door||f2
o_soft|電吸門馬達|電吸門|~door|?|d
#win|車窗|
o_reg|車窗升降機|升降機 電動窗|~glass||d
o_regm|車窗升降機馬達|升降機馬達 電動窗馬達|~glass||d
o_sw|車窗開關|電動窗開關|~glass||d
o_glass|車門玻璃|側窗玻璃|~glass||d
o_run|玻璃導槽|玻璃滑槽 泥槽|~glass||d
o_wbelt|車窗水切|水切 外水切 內水切|~glass||d
#spk|音響與線路|
o_spk|車門喇叭|門板喇叭 中低音喇叭 音響喇叭|~sens||d
o_tw|高音喇叭|高音單體|~sens||d
o_harn|車門線束|門板線束|||d
o_mod|車門控制模組|門控模組|||d
o_lamp|車門照地燈|迎賓燈 門邊燈|~light|?|d
#pan|門板與密封|
o_panel|車門內飾板|門板 門飾板|||d
o_clip|門板卡扣|卡扣 扣子|||d
o_vap|車門防水膜|防水布|~leak||d
o_seal|車門密封條|門邊條 防水膠條|~leak||d
o_chk|車門限位器|門擋 限位器 制位桿|~door||d
o_hinge|車門鉸鏈|門鉸鏈 絞鏈|~door||d
o_trim|車門外飾條|防撞條|||d
o_skin|車門總成|整片車門 車門鈑件|~paint||d
#tail|尾門與後車廂|
o_tlock|尾門鎖|後車廂鎖 行李箱鎖|~door
o_tstr|尾門撐桿|尾門頂桿 後車廂撐桿 油壓桿|~door||lr
o_tmot|電動尾門馬達|電動尾門|~door|?|lr
o_tsw|尾門開關|後車廂開關|~door
o_tseal|尾門密封條|後車廂膠條|~leak
o_tharn|尾門線束|後車廂線束|
o_tgate|尾門總成|後掀門|~paint|hatch
o_trunk|後車廂蓋|行李箱蓋 後廂蓋|~paint|trunk
o_kick|腳踢感應尾門||~door|?
#sld|滑門|slide
o_sl|滑門滑輪|滑門軌道輪|~door|slide|lr
o_slm|電動滑門馬達|電動滑門|~door|slide|lr
o_sltr|滑門軌道||~door|slide|lr
#hood|引擎蓋與油箱蓋|
o_hlock|前蓋鎖|引擎蓋鎖|
o_hcab|前蓋拉線|引擎蓋拉線|
o_hstr|前蓋撐桿|引擎蓋撐桿 引擎蓋頂桿|||lr
o_fdoor|油箱外蓋與鎖|加油蓋 油箱蓋鎖||ice
@ext|車身外觀|bdy|bdy
#bump|保桿|
r_fb|前保桿|前保險桿|~paint
r_rb|後保桿|後保險桿|~paint
r_grill|水箱護罩|水箱罩 腎孔|
r_fbs|保桿支架與卡扣|保桿支架|
r_lip|前下巴與擾流板|下巴 前下擾流|
r_beam|防撞鋼樑|內鐵|
r_under|底盤護板|引擎下護板 下護板|
r_liner|輪拱內襯|內規板 輪弧內襯 葉子板內襯|||4
r_mud|擋泥板||||
#pan|鈑金與烤漆|
*paint
r_hood|引擎蓋|前蓋|~paint
r_fen|葉子板|前葉子板 後葉子板|~paint||4
r_sill|側裙與門檻|側裙 門檻|~paint||lr
r_roof|車頂鈑件||~paint
r_dent|凹痕修復|無痕凹痕|~paint|||fix
r_film|車身包膜|犀牛皮 貼膜 改色膜||||
r_coat|車身鍍膜|鍍膜 打蠟||||
#gls|玻璃與天窗|
r_wind|前擋風玻璃|前擋玻璃|~glass
r_rearw|後擋風玻璃|後擋玻璃|~glass
r_quar|三角窗玻璃|三角窗|~glass||lr
r_tint|隔熱紙||||
r_sun|天窗總成|天窗 全景天窗|~glass|?
r_sunm|天窗馬達||~glass|?
r_suns|天窗密封條|天窗膠條|~leak|?
r_sund|天窗排水管|天窗漏水|~leak|?
r_leak|車身漏水處理|漏水 地毯潮濕|~leak|||fix
#mir|後視鏡|
r_mir|後視鏡總成|後視鏡 照後鏡|~door||lr
r_mirg|後視鏡鏡片|鏡片|~door||lr
r_mirm|後視鏡摺疊馬達|後照鏡馬達|~door||lr
r_mirc|後視鏡外殼|鏡殼|~door||lr
r_miri|車內後視鏡|電子後視鏡|
#wip|雨刷|
*wiper
r_rwip|後雨刷|後窗雨刷|~wiper|hatch
r_warm|雨刷臂||~wiper
r_wmot|雨刷馬達||~wiper
r_wlink|雨刷連桿||~wiper
r_wpump|雨刷噴水馬達|噴水馬達|~wiper
r_wtank|雨刷水桶|雨刷水箱|~wiper
r_wnoz|雨刷噴水嘴|噴水嘴|~wiper
r_wflu|雨刷水|雨刷精|~wiper
#bdg|標誌與飾條|
r_badge|車標與字樣|廠徽 尾標|
r_rail|車頂架|車頂行李架||?
r_trim|車身飾條||
@lgt|燈光|lamp|bdy
#front|前方燈具|
g_head|大燈總成|頭燈 大燈|~light||lr
g_hbulb|大燈燈泡|頭燈燈泡 HID燈管|~light||lr
g_hmod|大燈模組|安定器 LED模組 大燈驅動|~light||lr
g_hlens|大燈燈殼|大燈拋光 大燈霧化|~light||lr
g_hlev|大燈水平感知器|大燈高低馬達|~light|?
g_drl|日行燈|晝行燈|~light||lr
g_fog|霧燈||~light||lr
g_turn|方向燈|側燈|~light||4
#rear|後方燈具|
g_tail|尾燈總成|後燈 尾燈|~light||lr
g_brk|煞車燈||~light||lr
g_brk3|第三煞車燈||~light
g_rev|倒車燈||~light||lr
g_plate|牌照燈||~light
#in|車內與開關|
g_int|室內燈|閱讀燈|~light
g_sw|大燈開關|燈光開關|~light
g_amb|氣氛燈||~light|?
@int|車內與安全|seat|bdy
#seat|座椅|
i_seat|座椅總成|椅子|||s
i_smot|座椅馬達|電動椅馬達|||s
i_srail|座椅滑軌|座椅滑槽|||s
i_sheat|座椅加熱墊|加熱椅||?|s
i_svent|座椅通風風扇|通風椅||?|s
i_sskin|座椅皮套|椅套 皮椅|||s
i_sfoam|座椅泡棉|椅墊|||s
i_ssw|座椅開關||||s
#safe|安全帶與氣囊|
i_belt|安全帶|安全帶捲收器|||s
i_buck|安全帶扣|安全帶插扣|||s
i_bag|安全氣囊|氣囊|
i_srs|氣囊電腦|SRS模組|
i_crash|碰撞感知器||~sens
i_occ|乘客感知墊|座椅感知墊|~sens
#dash|儀表與內裝|
i_dash|儀表|儀表板 儀錶|~sens
i_dpad|儀表台|儀表台面板|
i_glove|手套箱||
i_cons|中央扶手|中央置物箱|
i_cup|杯架||
i_shade|遮陽板||
i_head|車頂內襯|頂篷 天花板|
i_carpet|地毯||
i_mat|腳踏墊||
i_trim|內飾板|內裝飾板|
i_cover|後車廂遮物簾|遮物簾||hatch,?
i_noise|車內異音處理|異音|||||fix
@av|音響與螢幕|spk|bdy
#head|主機與螢幕|
v_head|音響主機|主機 車機|~sens
v_scr|中控螢幕|觸控螢幕|~sens
v_ctrl|多媒體旋鈕|iDrive旋鈕 控制旋鈕|~sens
v_hud|抬頭顯示器|HUD|~sens|?
v_usb|USB 插座|USB|~sens
v_bt|藍牙與麥克風|藍牙 麥克風|~sens
#snd|音響|
v_amp|音響擴大機|擴大機|~sens|?
v_sub|重低音喇叭|重低音|~sens|?
v_rspk|後座與後擋喇叭|後喇叭|~sens
v_ant|天線|收音機天線 鯊魚鰭|~sens
@svc|檢測與服務|doc|ele
#chk|檢測|
z_diag|電腦檢測|診斷 讀故障碼 電腦診斷|||||n
z_match|電腦設定與匹配|編程 設碼 匹配|||||n
z_reset|保養歸零|歸零|||||n
z_insp|全車檢查|健檢 底盤檢查|||||n
#srv|其他服務|
z_add|燃油添加劑|汽油精 柴油精 添加劑||ice||n
z_engc|引擎室清洗|洗引擎|||||n
z_rust|底盤防鏽|防鏽處理|||||n
z_tow|拖吊|拖車 道路救援|||||n
z_wash|洗車美容|美容 內裝清潔|||||n
`;
