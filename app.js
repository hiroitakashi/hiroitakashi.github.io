/* 小説の一覧（WORKS）とページの動き */
(function(){
const TPL=document.getElementById("tpl");document.getElementById("root").append(TPL.content.cloneNode(true));
const WORKS=[
 {t:"暗闇の影",cover:"files/covers-kurayami.jpg",pdf:"files/pdf-kurayami.pdf",who:"木立凌庵",era:"幕末・慶応2年",d:"将軍家茂と孝明帝、2つの死をつなぐ護符と香。町医者の倅が、書かれなかった歴史の影を追う。"},
 {t:"アーネスト・サトウ",v:"20270102a",cover:"files/covers-satow.jpg?v=20270102a",pdf:"files/pdf-satow.pdf?v=20270102a",who:"アーネスト・サトウ",era:"幕末〜明治・長編",d:"船上から見えた島影に始まる、英国人通訳官の目に映った幕末日本。植木職人の娘・兼と子どもたちへの、生涯消えなかった想い。"},
 {t:"三浦按針",cover:"files/covers-anjin.jpg",pdf:"files/pdf-anjin.pdf",who:"ウィリアム・アダムス",era:"江戸初期・全7巻",d:"帰れない男が、江戸の河岸の舟大工の娘・鶴と巣をつくる。海の向こうの妻メアリーとの20年。"},
 {t:"波頭ジョン万次郎",v:"20270102a",cover:"files/covers-manjiro.jpg?v=20270102a",pdf:"files/pdf-manjiro.pdf?v=20270102a",who:"ジョン万次郎",era:"幕末〜明治",d:"字も読めぬ土佐の漁師の少年が、鳥島から捕鯨船へ。日本とアメリカのあいだに架けたただ一人の橋。"},
 {t:"鑑真　天平の灯",v:"20270102a",cover:"files/covers-ganjin.jpg?v=20270102a",pdf:"files/pdf-ganjin.pdf?v=20270102a",who:"鑑真",era:"奈良時代・唐から日本へ",d:"6度目の渡海で、盲いた老僧は薩摩の浜の砂をすくった。栄叡と普照、2人の日本僧との12年。"},
 {t:"道元　花は愛惜に散る",v:"20270102a",cover:"files/covers-dogen.jpg?v=20270102a",pdf:"files/pdf-dogen.pdf?v=20270102a",who:"道元",era:"鎌倉時代",d:"8歳で母を見送った日、香の煙の行方を追った少年は、人はなぜ消え、消えるものをなぜ愛しく思うのかと問いつづけた。"},
 {t:"蓮如の白骨",v:"20270102a",cover:"files/covers-rennyo.jpg?v=20270102a",pdf:"files/pdf-rennyo.pdf?v=20270102a",who:"蓮如",era:"室町時代",d:"5たび妻を娶り27人の子をなし、80を過ぎてなお赤子を抱いた男を、十男・実悟が書き残す。"},
 {t:"法然　月かげ",v:"20270102a",cover:"files/covers-honen.jpg?v=20270102a",pdf:"files/pdf-honen.pdf?v=20270102a",who:"法然",era:"平安末〜鎌倉",d:"「仇を討つな」と遺した父の言葉から、恨みの連鎖を断つ道としての念仏にたどり着くまで。"},
 {t:"白道の親鸞",v:"20270102a",cover:"files/covers-shinran.jpg?v=20270102a",pdf:"files/pdf-shinran.pdf?v=20270102a",who:"親鸞",era:"鎌倉時代",d:"煩悩を一つも捨てられぬまま、90年かけて歩みきった一本の白い道。妻・恵信尼の手紙を背骨に。"},
 {t:"志ん生となめくじ",v:"20270102a",cover:"files/covers-shinsho.jpg?v=20270102a",pdf:"files/pdf-shinsho.pdf?v=20270102a",who:"五代目古今亭志ん生",era:"明治〜昭和",d:"沼の上の長屋で、壁を這う銀の筋を女房は「きれい」と言った。のろくたって、止まらなかった噺家の生涯。"},
 {t:"民の火種",cover:"files/covers-tami.jpg",pdf:"files/pdf-tami.pdf",who:"廣居図書忠起",era:"江戸中期・米沢藩",d:"破産寸前の米沢藩。鷹山の改革、七家騒動、天明の大飢饉――大手門前に屋敷を構える藩士が、帳面の数字の下にある民の顔を見つめ続けた、全3部18章の長編。"},
 {t:"可楽",v:"20270102a",cover:"files/covers-karaku.jpg?v=20270102a",pdf:"files/pdf-karaku.pdf?v=20270102a",who:"初代三笑亭可楽",era:"江戸後期・寄席ばなし",d:"線香1本が灰になるまでに、客のお題で一席こしらえる。馬喰町の櫛挽き職人から、江戸に寄席の灯をともした男へ。"},
 {t:"最後の志士　田中光顕",v:"20270102a",cover:"files/covers-tanaka.jpg?v=20270102a",pdf:"files/pdf-tanaka.pdf?v=20270102a",who:"田中光顕",era:"幕末〜昭和・長編",d:"土佐佐川の少年は、志士の仲間を次々に見送り、ひとり昭和まで生き残った。「最後の志士」が語り継いだ、散った者たちの青山。"},
 {t:"紀文の白帆",v:"20270102a",cover:"files/covers-bunzaemon.jpg?v=20270102a",pdf:"files/pdf-bunzaemon.pdf?v=20270102a",who:"紀伊國屋文左衛門",era:"江戸前期・元禄",d:"嵐の海へ白帆を張り、江戸じゅうの度肝を抜いた男。深川の庵で老いた意荃が、訪ねてきた娘に語る栄華と没落。"},
 {t:"平田靱負　見試川",v:"20270102a",cover:"files/covers-hirata.jpg?v=20270102a",pdf:"files/pdf-hirata.pdf?v=20270102a",who:"平田靱負",era:"江戸中期・宝暦治水",d:"遠い薩摩から美濃の輪中へ。3つの大河に挑み、工事を終えて逝った総奉行と、名も残らなかった侍たちの1年と3カ月。"},
 {t:"大原幽学　灯ともす人",v:"20270102a",cover:"files/covers-yugaku.jpg?v=20270102a",pdf:"files/pdf-yugaku.pdf?v=20270102a",who:"大原幽学",era:"江戸後期・下総",d:"雪の夜、一人の博打打ちが泣いた。そこから村は生まれ変わった。干潟の村に先祖株を説き、百姓とともに生きた男の生涯。"},
 {t:"穀田屋十三郎",v:"20270102a",cover:"files/covers-kokudaya.jpg?v=20270102a",pdf:"files/pdf-kokudaya.pdf?v=20270102a",who:"穀田屋十三郎",era:"江戸中期・仙台藩吉岡宿",d:"百姓が殿様に金を貸す。泣く伝馬の馬、化かす狐、口をきく一文銭。8年かけて1000両を貯めた9人の、あべこべで奇想天外な物語。"},
 {t:"鉄舟まかり通る",v:"20270102a",cover:"files/covers-tesshu.jpg?v=20270102a",kindle:"",who:"山岡鉄舟",era:"幕末〜明治",d:"「朝敵徳川慶喜家来、山岡鉄太郎まかり通る」。官軍の陣中を名乗って歩き、駿府で西郷と向き合った大男の、剣と禅と書の生涯。"},
 {t:"鈴の屋宣長",v:"20270102a",cover:"files/covers-norinaga.jpg?v=20270102a",pdf:"files/pdf-norinaga.pdf?v=20270102a",who:"本居宣長",era:"江戸中期",d:"昼は子供の熱を診る町医者、夜は2階の書斎で鈴を鳴らし古事記に向かう。新上屋の一夜から35年、師に託された頂に立った人の生涯。"},
 {t:"クインシー",cover:"files/covers-quincy-chicago.jpg",pdf:"files/pdf-quincy.pdf",who:"クインシー・ジョーンズ",era:"昭和〜令和・アメリカ",d:"シカゴの路地で銃声に怯えた少年は、雨の街で盲目の兄に音の書き方を教わった。シナトラ、マイケル、そして見送った友たち。一杯のコーヒーと酒に刻まれた、91年の長い一曲。"},
 {t:"六角の海",cover:"files/covers-tenshin.jpg",pdf:"files/pdf-tenshin.pdf",who:"岡倉天心",era:"明治",d:"横浜の生糸の蔵で生まれ、英語で夢を見て漢籍で叱られて育った男。夢殿の扉を開き、美術学校を追われ、ボストンで「何ニーズ？」と問われて言い返した岡倉覚三の、美と恋と孤独の50年。"},
{t:"久坂玄瑞　有明の時鳥",v:"20270102a",cover:"files/covers-tokitori.jpg?v=20270102a",pdf:"files/pdf-tokitori.pdf?v=20270102a",who:"久坂玄瑞",era:"幕末・長州",d:"15歳で家族を失い頭を剃った医者の倅は、松陰に叩きのめされ、志に体を与えると誓った。馬関の砲声、八月十八日の雨、男山の軍議。25歳、炎の鷹司邸で尽きた声を知るのは、有明の月だけだったのか。"},
 {t:"富　子",v:"20261216",cover:"files/covers-tomiko.jpg?v=20261216",pdf:"files/pdf-tomiko.pdf?v=20261216",who:"日野富子",era:"室町時代・応仁の乱",d:"刀を持たぬ将軍の御台所は、銭を握った。東西両軍に貸し付け、焼け野原の京で天下を計らい、悪女と呼ばれながら最後まで御台であり続けた女の生涯。"},
 {t:"雲井龍雄　芽吹く志",v:"20270102a",cover:"files/covers-kumoi.jpg?v=20270102a",pdf:"files/pdf-kumoi.pdf?v=20270102a",who:"雲井龍雄",era:"幕末〜明治・米沢藩",d:"辰の年に生まれ、自ら龍雄と名乗った米沢藩の下士。討薩の檄を書き、敗れた者に生きる道を求めて27歳で刑場に散った志士と、その妻ヨシの物語。"},
 {t:"最澄　一隅を照らす",v:"20270102a",cover:"files/covers-saicho.jpg?v=20270102a",pdf:"files/pdf-saicho.pdf?v=20270102a",who:"最澄（伝教大師）",era:"平安初期・比叡山",d:"比叡の暗い山に、19歳の若者がたった一人で灯をともした。唐への渡海、空海との交わりと別れ、徳一との論争、そして死の7日後に下りた勅許。信長の焼き討ちで消え、出羽の山寺から帰ってきた「不滅の法灯」に託した生涯。"},
 {t:"吉村虎太郎",v:"20270102a",cover:"files/covers-yoshimura.jpg?v=20270102a",pdf:"files/pdf-yoshimura.pdf?v=20270102a",who:"吉村虎太郎",era:"幕末・天誅組",d:"呼び捨てにされて郡奉行に噛みついた土佐の山の庄屋は、番所を押し通って藩を捨て、京を出て44日目の朝、吉野の炭小屋で撃たれた。民の側に立とうとして民を巻きこんだ27年と、辞世のもみじ葉。"},
 {t:"聖徳太子　天寿国の帳",v:"20270102a",cover:"files/covers-shotoku.jpg?v=20270102a",pdf:"files/pdf-shotoku.pdf?v=20270102a",who:"厩戸皇子（聖徳太子）",era:"飛鳥時代",d:"夫を亡くした妃は、天寿国のありさまを一針ずつ繡わせた。14歳で河内の野に人の死を見た少年が「和を以て貴しと為す」「共に是れ凡夫」の言葉にたどり着くまで――国宝・天寿国繡帳の銘文から紡ぐ聖徳太子の生涯。"},
 {t:"根本博　釣り竿担いで",v:"20270102a",cover:"files/covers-nemoto.jpg?v=20270102a",pdf:"files/pdf-nemoto.pdf?v=20270102a",who:"根本博",era:"昭和・台湾海峡",d:"家族に「釣りに行ってくる」とだけ告げ、竿を担いで小舟で台湾へ。張家口で4万の同胞を逃がし、恩人・蔣介石のために金門島の砂を掘った陸軍中将は、褒賞を断り、釣り竿を担いで帰ってきた。"},
 {t:"樋口季一郎　霧の祈り",v:"20270102a",cover:"files/covers-higuchi.jpg?v=20270102a",pdf:"files/pdf-higuchi.pdf?v=20270102a",who:"樋口季一郎",era:"大正〜昭和・北の海",d:"国境の雪の駅で凍える難民に道を開き、霧の島の守備隊には玉砕を求める電報を打った将軍。救った命と救えなかった命を一つの秤に載せたまま、戦後は毎朝、小さなアッツ島の絵に頭を下げ続けた。"},
 {t:"陸奥宗光　奔馬の空",v:"20270102a",cover:"files/covers-mutsu.jpg?v=20270102a",pdf:"files/pdf-mutsu.pdf?v=20270102a",who:"陸奥宗光",era:"幕末〜明治・回想",d:"三国干渉の夜、舞子の浜の病床で外務大臣は羅針盤を握る。嘘つきの小次郎と呼ばれた日々、龍馬と海援隊、天満屋の闇。「おまんの北はどこじゃ」"},
 {t:"鶴見川物語",v:"20261221a",cover:"files/covers-tsurumi.jpg?v=20261221a",pdf:"files/pdf-tsurumi.pdf?v=20261221a",who:"女将おせん",era:"江戸後期・東海道 鶴見・連載",d:"川崎宿と神奈川宿のあいだ、泊まることを許されない間の宿・鶴見。橋の袂の茶屋「さだ屋」は、雨の夜だけ裏の木戸を開ける。「うちは茶屋でございます」――毎回読み切りの人情ばなし、連載中。"},
 {t:"長い坂道",v:"20261226a",cover:"files/covers-kaishu.jpg?v=20261226a",pdf:"files/pdf-kaishu.pdf?v=20261226a",who:"勝海舟",era:"幕末〜明治・回想・連載",d:"明治30年の冬、赤坂氷川の屋敷の庭。若い記者の問いに、老いた海舟が答えるたび、話は王子の森へ、飢饉の本所へ、薩摩屋敷の談判の座敷へとさかのぼる。『氷川清話』をもとにした短編連載。"},
 {t:"令和版 廣居家譜考",v:"20261223a",cover:"files/covers-hiroikafu.jpg?v=20261222a",pdf:"files/pdf-hiroikafu.pdf?v=20261223a",who:"廣居家",era:"伊豆・越後・米沢・家譜",d:"伊豆の宇佐美氏から越後上田の廣居氏へ、そして米沢藩の家老の家へ。昭和16年、廣居精一郎氏が書き残した『廣居家譜考』を、現代の言葉に書き改めた令和版。原著 廣居精一郎、編纂 廣居隆史。"},
 {t:"廣居家のルーツ",v:"20261226b",ltr:true,cover:"files/covers-hiroiroots.jpg?v=20261222b",pdf:"files/pdf-hiroiroots.pdf?v=20261226b",who:"廣居家",era:"伊豆・越後・会津・米沢・明治以降",d:"伊豆の宇佐美氏から、越後上田衆、上杉景勝の近臣・忠家、謙信公の御尊骸を守った御城代、鷹山の改革期の江戸家老・奉行、そして明治以降まで。感状・書状・藩の記録・系図・城下絵図・現地の写真をもとに、廣居家500年の歩みを横書きの教科書風にまとめた。年表は縦書き。編著 廣居隆史。",links:[{t:"米沢城下絵図「廣居又五郎」屋敷（高解像度）",href:"files/map-yonezawa-matagoro.jpg"},{t:"米沢城下の全図",href:"files/map-yonezawa-all.jpg"},{t:"「廣居図書 下屋敷」と関興庵",href:"files/map-yonezawa-shimoyashiki.jpg"}]}
];
window.WORKS=WORKS; /* seo.js が作品一覧の構造化データを作るのに使う（2026-11-28） */
let state;
try{state=window.SITE_STATE}catch(e){state={photos:[],youtube:{name:"",url:"",videos:[]}}}
state.photos=state.photos||[];state.albums=(state.albums||[]).filter(a=>a&&((a.photos&&a.photos.length)||a.video));state.songs=state.songs||[];state.comments=state.comments||[];state.youtube=Object.assign({name:"",url:"",videos:[]},state.youtube||{});

const $=s=>document.querySelector(s);
const el=(tag,props={},kids=[])=>{const n=document.createElement(tag);for(const[k,v]of Object.entries(props)){if(k==="text")n.textContent=v;else if(k.startsWith("on"))n.addEventListener(k.slice(2),v);else n.setAttribute(k,v)}for(const c of[].concat(kids))if(c)n.append(c);return n};
const safeUrl=u=>{try{const x=new URL(u);return(x.protocol==="https:"||x.protocol==="http:")?x.href:""}catch(e){return""}};

/* 作品 */
const wl=$("#works-list");
const wid=w=>"w-"+((w.cover||w.pdf||"").replace(/^.*?(covers|pdf)-/,"").replace(/[.-].*$/,"")||WORKS.indexOf(w));
/* 目次：作品の表紙と題名を並べ、押すとその作品へ飛ぶ */
const toc=el("nav",{class:"works-toc",id:"works-toc","aria-label":"作品の目次"},[el("h3",{class:"toc-h",text:"作品一覧"}),el("ol",{},WORKS.map(w=>el("li",{},el("a",{href:"#"+wid(w)},[w.cover?el("img",{src:w.cover,alt:"",loading:"lazy",width:"424",height:"600"}):null,el("span",{class:"tt",text:w.t}),el("span",{class:"te",text:w.era})]))))]);
wl.before(toc);
wl.before(el("div",{class:"backrow to-list"},el("a",{class:"back",href:"#"},[el("span",{"aria-hidden":"true",text:"‹"})," 作品一覧へ"])));
function workNav(w){const i=WORKS.indexOf(w),pv=WORKS[i-1],nx=WORKS[i+1];return el("nav",{class:"work-nav","aria-label":"作品の移動"},[el("a",{class:"to-toc",href:"#",text:"‹ 作品一覧へ"}),el("span",{class:"pn"},[pv?el("a",{href:"#"+wid(pv),text:"← "+pv.t}):null,nx?el("a",{href:"#"+wid(nx),text:nx.t+" →"}):null])])}
/* 一覧と作品を別々のページとして見せる：#w-○○ のときはその作品だけ、それ以外は一覧だけ */
/* 小説は本のようにめくって読む読書画面（book.js）で開く。画面いっぱいに広げ、上に「作品一覧へ」「作品の紹介へ」の帯。
   Ctrl/⌘+クリックなどではこれまでどおり PDF を別のタブで開く */
const reader=el("div",{class:"reader",id:"reader"});wl.after(reader);
document.addEventListener("click",e=>{const a=e.target.closest("#works .work .cover:not(.kd), #works .work .read a.rd");if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;const li=a.closest(".work");if(!li)return;e.preventDefault();if(coarse)goFull();location.hash="r-"+li.id.slice(2)});
let book=null,bookW=null,bookJs=null;
const loadBookJs=()=>bookJs||(bookJs=new Promise((res,rej)=>{if(window.BookReader)return res();const s=document.createElement("script");s.src="book.js?v=20261222b";s.onload=res;s.onerror=()=>{bookJs=null;rej()};document.head.append(s)}));
/* 全画面（ブラウザのアドレス欄なども隠す）。Android などでは「本　文」（2026-12-03 本人の指示で「本のように読む」から改名）を押したときに自動で（iPhone の Safari は非対応） */
const coarse=matchMedia("(pointer:coarse)").matches;
const fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement;
const canFull=!!(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen)&&(document.fullscreenEnabled||document.webkitFullscreenEnabled);
function goFull(){if(!canFull||fsEl())return;const d=document.documentElement;try{const r=d.requestFullscreen?d.requestFullscreen({navigationUI:"hide"}):d.webkitRequestFullscreen();if(r&&r.catch)r.catch(()=>{})}catch(e){}}
function exitFull(){if(!fsEl())return;try{const r=document.exitFullscreen?document.exitFullscreen():document.webkitExitFullscreen();if(r&&r.catch)r.catch(()=>{})}catch(e){}}
/* トップページの写真6割・カテゴリー4割：アイコン起動の拡大打ち消し（html の zoom）中は svh が縮むので、画面の高さを入れ直す */
function setAppH(){const k=window.__zoomFix;if(k)document.documentElement.style.setProperty("--app-h",(innerHeight*k)+"px");else document.documentElement.style.removeProperty("--app-h")}
setAppH();addEventListener("resize",setAppH);
/* アイコンから開いたときの拡大の打ち消し（各HTMLの head）は、読書画面のあいだだけ外す（指の位置がずれないように。文字の大きさは book.js で補正） */
function zoomHold(on){window.__zoomHold=on;if(on)document.documentElement.style.zoom="";else if(window.__zoomFixApply)window.__zoomFixApply()}
function closeBook(){if(book){book.close();book=null;exitFull();zoomHold(false)}bookW=null}
function openReader(w){if(bookW===w)return;closeBook();bookW=w;zoomHold(true);const id=wid(w);const box=el("div",{class:"book-box"});reader.onclick=e=>{if(e.target.closest(".reader-bar .fs")){fsEl()?exitFull():goFull()}};reader.replaceChildren(el("div",{class:"reader-bar"},[el("a",{class:"back",href:"#"},[el("span",{"aria-hidden":"true",text:"‹"})," 作品一覧へ"]),el("a",{class:"back",href:"#"+id},[el("span",{"aria-hidden":"true",text:"‹"})," 作品の紹介へ"]),el("span",{class:"reader-t",text:"『"+w.t+"』"}),el("span",{class:"reader-r"},[canFull?el("button",{type:"button",class:"fs",text:"全画面"}):null,el("a",{href:w.pdf,target:"_blank",rel:"noopener",text:"PDFで開く"}),el("a",{href:w.pdf,download:w.t+".pdf",class:"dl",text:"ダウンロード"})])]),box);loadBookJs().then(()=>{if(bookW===w)book=window.BookReader.open(box,{src:w.pdf,ltr:!!w.ltr,text:w.ltr?null:"files/text-"+id.slice(2)+".json?v="+(w.v||2),cover:"files/cover-hd-"+id.slice(2)+".jpg"+(w.v?"?v="+w.v:""),key:id.slice(2),title:w.t})}).catch(()=>{box.textContent="読書画面を読み込めませんでした。";})}
function worksView(){const h=decodeURIComponent((location.hash||"").slice(1));if(h.startsWith("r-")){const w=WORKS.find(x=>wid(x)==="w-"+h.slice(2));if(w&&w.pdf){openReader(w);document.querySelectorAll(".work").forEach(li=>li.classList.remove("cur"));document.documentElement.dataset.view="read";document.title=w.t+"（読む） | 廣居文庫 | Yellowman's Room";return true}}closeBook();reader.replaceChildren();const cur=h.startsWith("w-")&&document.getElementById(h);document.querySelectorAll(".work").forEach(li=>li.classList.toggle("cur",li===cur));document.documentElement.dataset.view=cur?"work":"toc";if(cur){const w=WORKS.find(x=>wid(x)===h);if(w)document.title=w.t+" | 廣居文庫 | Yellowman's Room"}return !!cur}
WORKS.forEach(w=>wl.append(el("li",{class:"work",id:wid(w)},[(w.cover&&!w.pdf?el(w.kindle?"a":"span",w.kindle?{class:"cover kd",href:w.kindle,target:"_blank",rel:"noopener","aria-label":w.t+"をAmazonで見る"}:{class:"cover kd"},el("img",{src:w.cover,alt:"『"+w.t+"』表紙",loading:"lazy",width:"424",height:"600"})):w.cover?el("a",{class:"cover",href:w.pdf||w.cover,target:"_blank",rel:"noopener","aria-label":w.t+"を読む"},el("img",{src:w.cover,alt:"『"+w.t+"』表紙",loading:"lazy",width:"424",height:"600"})):null),el("h3",{class:"wt",text:w.t}),el("div",{class:"who",text:w.who}),el("div",{class:"era",text:w.era}),el("p",{text:w.d}),w.pdf?el("div",{class:"read"},[el("a",{href:w.pdf,target:"_blank",rel:"noopener",class:"rd",text:"本　文"}),el("a",{href:w.pdf,download:w.t+".pdf",class:"dl",text:"ダウンロード"})]):w.kindle!==undefined?el("div",{class:"read"},w.kindle?el("a",{href:w.kindle,target:"_blank",rel:"noopener",text:"Kindle版をAmazonで見る"}):el("p",{class:"kd-soon",text:"Kindle版を準備中です。"})):null,w.links?el("ul",{class:"work-links"},w.links.map(k=>el("li",{},el("a",{href:k.href,target:"_blank",rel:"noopener",text:k.t})))):null,workNav(w)])));

wl.addEventListener("click",async e=>{const a=e.target.closest("a.dl");if(!a||!downloads)return;e.preventDefault();const t=a.textContent;a.textContent="準備中…";try{const r=await fetch(a.getAttribute("href"));if(!r.ok)throw 0;await downloads.save({filename:a.getAttribute("download"),data:await r.blob()})}catch(err){if(!(err&&err.code==="declined"))window.open(a.getAttribute("href"),"_blank","noopener")}a.textContent=t});

/* トップへ戻るボタン */
const totop=$("#totop");
const syncTop=()=>{totop.hidden=scrollY<360};addEventListener("scroll",syncTop,{passive:true});syncTop();
totop.addEventListener("click",()=>scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"}));

/* ページの切り替え（トップ／各カテゴリー） */
const PAGES={works:"廣居文庫",songs:"YM MUSIC",photos:"写真",youtube:"YouTubeチャンネル",comments:"コメント"};
function route(){
  const h=(location.hash||"").slice(1);
  const page=window.FILE_PAGE||(PAGES[h]?h:"top");
  document.documentElement.dataset.page=page;
  if(!window.FILE_PAGE)document.title=(PAGES[page]?PAGES[page]+" | ":"")+"Yellowman's Room"; /* ページごとのHTMLは <title> の検索向けの題名をそのまま使う（2026-11-28） */
  document.querySelectorAll(".subnav a").forEach(a=>a.toggleAttribute("aria-current",a.dataset.p===page));
  worksView();
  scrollTo(0,0);
  syncTop();
}
addEventListener("hashchange",route);route();

/* 訪問者カウンター（トップだけ表示。2026-11-09 に hits.sh から Abacus へ付け替え）
   持ち主の端末（stats.js の ?me 登録）は数えずに今の数だけ見る。同じ人が開き直しても1回の訪問中は数えない */
if(window.FILE_PAGE==="top"){
  const c=$("#counter");
  const base="https://abacus.jasoncameron.dev/",key="hiroitakashi.github.io/top";
  let seen=false;try{seen=sessionStorage.getItem("yr-hit")==="1"}catch(e){}
  const count=!window.YR_OWNER&&!seen;
  fetch(base+(count?"hit/":"get/")+key).then(r=>r.status===404?{value:0}:r.json()).then(d=>{
    if(typeof d.value!=="number")return;
    if(count){try{sessionStorage.setItem("yr-hit","1")}catch(e){}}
    c.replaceChildren(el("span",{class:"cnt",title:"トップページへのご訪問の数"},[el("span",{class:"cnt-l",text:"ご訪問"}),el("span",{class:"cnt-v",text:d.value.toLocaleString("ja-JP")})]));
    c.hidden=false;
  }).catch(()=>{c.hidden=true});
}

/* トップのカテゴリー：右から左へ流れ続ける電光掲示板（本人の希望、2026-11-14）。
   指やマウスを乗せると止まり、押すとそのページへ。動きを減らす設定の端末では、これまでの並びのまま */
if(window.FILE_PAGE==="top"){
  const nav=$("nav.rooms");
  if(nav&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
    const EN={"novels.html":"NOVELS","songs.html":"SONGS","photos.html":"PHOTOS","comments.html":"COMMENTS","blog.html":"BLOG","studio.html":"STUDIO","order.html":"ORDER"};
    const src=[...nav.querySelectorAll("a")].map(a=>({href:a.getAttribute("href"),ja:a.textContent.trim()}));
    const group=hidden=>{const g=el("div",{class:"mq-group"});if(hidden)g.setAttribute("aria-hidden","true");
      for(const s of src){const a=el("a",{href:s.href},[el("span",{class:"mq-ja",text:s.ja}),el("span",{class:"mq-en",text:EN[s.href]||""})]);if(hidden)a.tabIndex=-1;g.append(a)}return g};
    const track=el("div",{class:"mq-track"});
    nav.replaceChildren(track);nav.classList.add("marquee");
    const build=()=>{
      track.replaceChildren(group(false));
      const w=track.firstChild.getBoundingClientRect().width;if(!w)return;
      const n=Math.ceil(nav.clientWidth/w)+1;for(let i=0;i<n;i++)track.append(group(true));
      track.style.setProperty("--mq-w",w+"px");track.style.setProperty("--mq-t",(w/60).toFixed(1)+"s");
    };
    let lastW=0;const rebuild=()=>{if(nav.clientWidth!==lastW){lastW=nav.clientWidth;build()}};
    rebuild();addEventListener("resize",rebuild);
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{lastW=0;rebuild()});
  }
}

/* トップの写真スライドショー */
(function(){
  const slides=[...document.querySelectorAll("#hero .slide")];const dots=$("#dots");if(slides.length<2)return;
  let cur=0,timer=null;
  const btns=slides.map((_,i)=>{const b=el("button",{type:"button","aria-label":(i+1)+"枚目の写真"});b.addEventListener("click",()=>{show(i);restart()});dots.append(b);return b});
  /* 出ていく写真は、その時の位置・ぼかしのまま止めてフェードさせる（逆戻りして見えないように）。見えなくなってから元の位置へ */
  function freeze(s){const im=s.querySelector("img");if(!im)return;const cs=getComputedStyle(im),tf=cs.transform,fl=cs.filter;
    im.style.transition="none";im.style.transform=tf;im.style.filter=fl;
    clearTimeout(im._t);im._t=setTimeout(()=>{im.style.transform="";im.style.filter="";void im.offsetWidth;im.style.transition=""},3000)}
  function show(i){freeze(slides[cur]);slides[cur].classList.remove("on");btns[cur].setAttribute("aria-current","false");cur=(i+slides.length)%slides.length;
    const im=slides[cur].querySelector("img");if(im&&im._t){clearTimeout(im._t);im._t=0;im.style.transform="";im.style.filter="";void im.offsetWidth;im.style.transition="";void im.offsetWidth}
    slides[cur].classList.add("on");btns[cur].setAttribute("aria-current","true")}
  function restart(){clearInterval(timer);timer=setInterval(()=>{if(!document.hidden&&document.documentElement.dataset.page!=="works"&&getComputedStyle($("#top")).display!=="none")show(cur+1)},6000)}
  btns[0].setAttribute("aria-current","true");
  /* 最初の1枚も、開いたときから動き出すように */
  {const s=slides[0],im=s.querySelector("img");s.style.transition="none";if(im)im.style.transition="none";s.classList.remove("on");void s.offsetWidth;
   if(im)im.style.transition="";s.classList.add("on");void s.offsetWidth;s.style.transition=""}
  restart();
})();

/* スマホでのダウンロード：押したあとに何をすればよいかを画面に出す。LINEなどのアプリ内ブラウザは保存できないことが多いので、ふつうのブラウザで開き直す */
if(!window.claude){
  const ua=navigator.userAgent||"";
  const isIOS=/iPhone|iPad|iPod/.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
  const isAndroid=/Android/.test(ua);
  const inLine=/ Line\//i.test(ua);
  const inApp=inLine||/FBAN|FBAV|Instagram|Twitter|MicroMessenger/i.test(ua);
  const toast=msg=>{let t=document.getElementById("dl-toast");if(!t){t=el("div",{id:"dl-toast",role:"status"});document.body.append(t);t.addEventListener("click",()=>t.classList.remove("on"))}t.innerHTML=msg;t.classList.add("on");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("on"),12000)};
  if(isIOS||isAndroid)document.addEventListener("click",e=>{
    const a=e.target.closest("a[download]");if(!a)return;
    if(inApp){
      e.preventDefault();
      if(inLine){toast("<b>LINEの中の画面では保存できません。</b><br>SafariやChromeで開き直します…");const u=new URL(location.href);u.searchParams.set("openExternalBrowser","1");setTimeout(()=>{location.href=u.toString()},900);return}
      toast("<b>このアプリの中の画面では保存できません。</b><br>右上（または右下）のメニューから「ブラウザで開く」を選び、SafariやChromeでもう一度「ダウンロード」を押してください。");return}
    if(isIOS)toast("<b>iPhoneの場合</b><br>①「ダウンロードしますか？」と出たら<b>「ダウンロード」</b>を押します。<br>②保存先は<b>「ファイル」アプリ →「ダウンロード」</b>です。そこから押すと聴けます（小説のPDFは読めます）。");
    else toast("<b>Androidの場合</b><br>自動で保存が始まります。<br>保存先は<b>「ファイル」アプリ（またはChromeのメニュー）→「ダウンロード」</b>です。");
  },true);
}

/* 公開版：ダウンロードの保存場所を選べるように（Chrome・Edge など対応ブラウザ） */
if(!window.claude){
  document.addEventListener("click",async e=>{
    const a=e.target.closest("a[download]");if(!a)return;
    if(!("showSaveFilePicker" in window))return; // 未対応のブラウザはふつうにダウンロード
    e.preventDefault();
    const name=a.getAttribute("download")||"download";const ext=(name.split(".").pop()||"").toLowerCase();
    const types={pdf:{"application/pdf":[".pdf"]},mp3:{"audio/mpeg":[".mp3"]},mp4:{"video/mp4":[".mp4"]},zip:{"application/zip":[".zip"]}};
    let handle;
    try{handle=await window.showSaveFilePicker({suggestedName:name,types:types[ext]?[{description:ext.toUpperCase(),accept:types[ext]}]:undefined})}
    catch(err){if(err&&err.name==="AbortError")return;location.href=a.href;return}
    const label=a.textContent;a.textContent="保存中…";
    try{const r=await fetch(a.href);if(!r.ok)throw 0;const w=await handle.createWritable();await r.body.pipeTo(w);a.textContent="保存しました";setTimeout(()=>{a.textContent=label},2000)}
    catch(err){a.textContent="保存できませんでした";setTimeout(()=>{a.textContent=label},2500)}
  });
}

/* 拡大表示・スライドショー
   写真集のフォルダを押すと、全画面で写真をゆっくり動かしながら、重ね合わせて切り替える。
   BGM はインストゥルメンタルからランダムに1曲（アルバムに bgm＝曲名 があればその曲に固定）。1曲を約1分半（SHOW_TOTAL）とし、その間に写真がちょうど一周する。
   最後は曲の音量をゆっくり下げて静かに終わり、画面を暗くして目次へ戻る（繰り返さない）。 */
const lb=$("#lightbox");
const SHOW_MS=5000;          // 1枚ずつの拡大表示（フォルダ以外）の間隔
const SHOW_TOTAL=90000;      // フォルダのスライドショー全体の長さ（約1分半）
const FADE_IN=2500,FADE_OUT=10000; // 曲の出だしと終わりの音量の変化（ミリ秒）
const lbStage=el("div",{class:"lb-stage","aria-hidden":"true"});
const lbVeil=el("div",{class:"lb-veil","aria-hidden":"true"});
let lbList=state.photos,lbIdx=0,lbTimer=null,lbPlay=false,lbAlbum=null,curLayer=null;
let clock=0,lastTick=0,tickId=null;
const lbImg=$("#lb-img");
const lbBar=lb.querySelector(".lb-bar");
const bgmBtn=el("button",{type:"button",class:"lb-bgm",hidden:""});
const playBtn=el("button",{type:"button",class:"lb-play",hidden:""});
lbBar.prepend(playBtn,bgmBtn);
const perMs=()=>SHOW_TOTAL/Math.max(lbList.length,1);
const fadeMs=()=>Math.min(4000,perMs()*0.45);
const KB=["kb1","kb2","kb3","kb4"];

/* BGM：音量は Web Audio の GainNode で動かす（iPhone では audio.volume が効かないため） */
const bgm=new Audio();bgm.preload="auto";
let bgmOn=true,bgmCur=null,actx=null,gain=null;
const inst=()=>state.songs.filter(s=>s.url&&s.cat==="インストゥルメンタル");
function audioInit(){if(actx)return;try{const AC=window.AudioContext||window.webkitAudioContext;actx=new AC();gain=actx.createGain();actx.createMediaElementSource(bgm).connect(gain);gain.connect(actx.destination)}catch(e){actx=null;gain=null}}
function setVol(v){v=Math.max(0,Math.min(1,v));if(gain)gain.gain.setTargetAtTime(v,actx.currentTime,0.08);else bgm.volume=v}
function volAt(t){return Math.min(1,t/FADE_IN,(SHOW_TOTAL-t)/FADE_OUT)}
function bgmLabel(){bgmBtn.textContent=bgmCur?(bgmOn?"♪ ":"♪ 消音中　")+bgmCur.title:"♪ BGMなし";bgmBtn.setAttribute("aria-label",bgmOn?"BGMを消す":"BGMを流す");bgmBtn.classList.toggle("off",!bgmOn)}
function bgmPick(){const L=inst();if(!L.length){bgmCur=null;bgmBtn.hidden=true;return}const fix=lbAlbum&&lbAlbum.bgm?L.find(s=>s.title===lbAlbum.bgm):null;bgmCur=fix||L[Math.floor(Math.random()*L.length)];bgm.src=bgmCur.url;bgmBtn.hidden=false;bgmLabel()}
function bgmSync(){if(!bgmCur)return;if(bgmOn&&lbPlay&&!lb.hidden){if(actx&&actx.state==="suspended")actx.resume().catch(()=>{});bgm.play().catch(()=>{})}else bgm.pause()}
bgmBtn.addEventListener("click",e=>{e.stopPropagation();bgmOn=!bgmOn;bgmLabel();setVol(bgmOn?volAt(clock):0);bgmSync()});

/* 写真の層：新しい写真を上に重ね、ゆっくり浮かび上がらせる。下の写真は重なり終わってから外す */
function stageShow(p){
  const im=new Image();im.alt=p.caption||"写真";im.className="layer "+(p.kb||KB[Math.floor(Math.random()*KB.length)]);if(p.pos)im.style.objectPosition=p.pos;
  const f=fadeMs();im.style.transitionDuration=f+"ms";im.style.animationDuration=(perMs()+f)+"ms";
  const old=curLayer;curLayer=im;
  lbStage.querySelectorAll(".layer").forEach(x=>{if(x!==old)x.remove()});
  const go=()=>{if(curLayer!==im)return;requestAnimationFrame(()=>requestAnimationFrame(()=>{im.classList.add("in");if(old)setTimeout(()=>{if(old!==curLayer)old.remove()},f+200)}))};
  im.onload=go;im.onerror=go;im.src=p.url;lbStage.append(im);
}

/* フォルダのスライドショーの時計：一時停止すると時計も曲も止まる */
function tick(){
  const now=performance.now();if(lbPlay)clock+=now-lastTick;lastTick=now;
  if(!lbAlbum||lb.hidden)return;
  if(bgmOn)setVol(volAt(clock));
  const i=Math.min(lbList.length-1,Math.floor(clock/perMs()));
  if(i>lbIdx)showLb(i);
  if(clock>=SHOW_TOTAL)finishAlbum();
}
function finishAlbum(){clearInterval(tickId);tickId=null;lbPlay=false;lb.classList.add("ending");setTimeout(()=>{if(lb.classList.contains("ending"))closeLb()},2600)}
function playLabel(){playBtn.textContent=lbPlay?"一時停止":"再生";playBtn.setAttribute("aria-label",lbPlay?"スライドショーを止める":"スライドショーを続ける");lb.classList.toggle("paused",!lbPlay)}
playBtn.addEventListener("click",e=>{e.stopPropagation();if(lb.classList.contains("ending"))return;lbPlay=!lbPlay;lastTick=performance.now();playLabel();bgmSync()});

/* 1枚ずつの拡大表示（フォルダ以外）の送り */
function lbArm(){clearTimeout(lbTimer);if(!lbAlbum&&lbPlay&&!lb.hidden&&lbList.length>1)lbTimer=setTimeout(()=>showLb(lbIdx+1),SHOW_MS)}

function showLb(i){const L=lbList;if(!L.length)return;
  if(lbAlbum){i=Math.max(0,Math.min(L.length-1,i));lbIdx=i;stageShow(L[i])}
  else{lbIdx=(i+L.length)%L.length;lbImg.src=L[lbIdx].url;lbImg.alt=L[lbIdx].caption||"写真"}
  const p=L[lbIdx];
  $("#lb-cap").textContent=(lbAlbum?lbAlbum.title+(p.caption?"　―　":""):"")+(p.caption||"")+(p.camera?"　／　"+p.camera:"");
  $("#lb-count").textContent=(lbIdx+1)+" / "+L.length;
  const one=L.length<2;$("#lb-prev").hidden=one||(lbAlbum&&lbIdx===0);$("#lb-next").hidden=one||(lbAlbum&&lbIdx===L.length-1);
  const nx=L[lbAlbum?lbIdx+1:(lbIdx+1)%L.length];if(nx){const im=new Image();im.src=nx.url}
  lbArm()}
/* 手で前後に送ったときは、時計をその写真の始まりに合わせる */
function lbStep(d){if(lbAlbum){const j=Math.max(0,Math.min(lbList.length-1,lbIdx+d));if(j===lbIdx)return;clock=j*perMs();showLb(j)}else showLb(lbIdx+d)}
function lbShow(){lb.hidden=false;lb.classList.remove("chrome-off","ending");document.body.style.overflow="hidden";try{if(lb.requestFullscreen&&!document.fullscreenElement)lb.requestFullscreen().catch(()=>{})}catch(e){}$("#lb-next").focus()}
function openLb(p){lbAlbum=null;lb.classList.remove("album","paused");lbList=state.photos;lbPlay=false;playBtn.hidden=true;bgmBtn.hidden=true;lbImg.removeAttribute("src");const i=lbList.indexOf(p);showLb(i<0?0:i);lbShow()}
function openAlbum(a){
  audioInit();if(actx&&actx.state==="suspended")actx.resume().catch(()=>{});
  lbAlbum=a;lbList=a.photos;lb.classList.add("album");lbStage.replaceChildren();curLayer=null;
  clock=0;lastTick=performance.now();lbPlay=true;playBtn.hidden=false;playLabel();lbIdx=-1;
  lbShow();showLb(0);
  bgmPick();setVol(0);bgm.currentTime=0;bgmSync();
  clearInterval(tickId);tickId=setInterval(tick,100)}
function closeLb(){if(lb.hidden)return;lb.hidden=true;lb.classList.remove("ending","paused");clearInterval(tickId);tickId=null;clearTimeout(lbTimer);lbPlay=false;lbAlbum=null;
  lbStage.replaceChildren();curLayer=null;bgm.pause();bgm.removeAttribute("src");bgm.load();bgmCur=null;lbImg.removeAttribute("src");document.body.style.overflow="";
  try{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}catch(e){}}
lbImg.before(lbStage);lb.append(lbVeil);
lbImg.addEventListener("click",()=>lb.classList.toggle("chrome-off"));
lbStage.addEventListener("click",()=>lb.classList.toggle("chrome-off"));
$("#lb-close").addEventListener("click",closeLb);
lb.addEventListener("click",e=>{if(e.target===lb)closeLb()});
document.addEventListener("fullscreenchange",()=>{if(!document.fullscreenElement&&!lb.hidden)closeLb()});
document.addEventListener("keydown",e=>{if(lb.hidden)return;if(e.key==="Escape")closeLb();else if(e.key==="ArrowRight")lbStep(1);else if(e.key==="ArrowLeft")lbStep(-1);else if(e.key===" "&&lbAlbum){e.preventDefault();playBtn.click()}});
$("#lb-prev").addEventListener("click",e=>{e.stopPropagation();lbStep(-1)});
$("#lb-next").addEventListener("click",e=>{e.stopPropagation();lbStep(1)});
{let sx=null;lb.addEventListener("touchstart",e=>{sx=e.touches[0].clientX},{passive:true});lb.addEventListener("touchend",e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)>40)lbStep(dx<0?1:-1)})}

/* 写真集の動画：全画面で再生。×・Esc・画面外を押すと閉じる */
function openVideo(a){
  const v=el("video",{src:a.video,controls:"",autoplay:"",playsinline:"",preload:"auto",poster:a.cover||""});
  const box=el("div",{class:"vbox",role:"dialog","aria-label":a.title},[el("button",{type:"button",class:"vclose","aria-label":"閉じる",text:"×"}),el("div",{class:"vtitle",text:a.title}),v]);
  const close=()=>{try{v.pause()}catch(e){}if(document.fullscreenElement===box)document.exitFullscreen().catch(()=>{});box.remove();document.removeEventListener("keydown",key);document.body.style.overflow=""};
  const key=e=>{if(e.key==="Escape")close()};
  box.addEventListener("click",e=>{if(e.target===box||e.target.classList.contains("vclose"))close()});
  document.addEventListener("keydown",key);document.body.style.overflow="hidden";document.body.append(box);
  if(box.requestFullscreen&&matchMedia("(hover:hover)").matches)box.requestFullscreen().catch(()=>{});
  document.addEventListener("fullscreenchange",function fc(){if(!document.fullscreenElement&&box.isConnected){document.removeEventListener("fullscreenchange",fc);close()}});
  v.play().catch(()=>{});
}

/* 写真集の目次：フォルダ（アルバム）ごとに表紙・題名・枚数を並べる */
function renderAlbums(area){
  const g=el("ul",{class:"albums"});
  state.albums.forEach(a=>{
    const cover=a.cover||a.photos[0].url;
    if(a.video){g.append(el("li",{class:"album is-video"},el("button",{type:"button",class:"open","aria-label":a.title+"（動画）を見る",onclick:()=>openVideo(a)},[
      el("span",{class:"stack"},[el("img",{src:cover,alt:"",loading:"lazy"}),el("span",{class:"vplay","aria-hidden":"true",text:"▶"})]),
      el("span",{class:"meta"},[el("span",{class:"tab","aria-hidden":"true"}),el("span",{class:"at",text:a.title}),el("span",{class:"an",text:"動画"+(a.length?"　"+a.length:"")+(a.note?"　"+a.note:"")})]),
      el("span",{class:"go","aria-hidden":"true",text:"▶ 動画を見る"})
    ])));return}
    g.append(el("li",{class:"album"},el("button",{type:"button",class:"open","aria-label":a.title+"（"+a.photos.length+"枚）をスライドショーで見る",onclick:()=>openAlbum(a)},[
      el("span",{class:"stack"},el("img",{src:cover,alt:"",loading:"lazy"})),
      el("span",{class:"meta"},[el("span",{class:"tab","aria-hidden":"true"}),el("span",{class:"at",text:a.title}),el("span",{class:"an",text:a.photos.length+"枚"+(a.note?"　"+a.note:"")})]),
      el("span",{class:"go","aria-hidden":"true",text:"▶ スライドショー"})
    ])));
  });
  area.append(g);
}

let owner=null; // {assets, artifact}
let dirty=false;

function renderGallery(){
  const area=$("#gallery-area");area.replaceChildren();
  if(!owner&&state.albums.length){renderAlbums(area);if(!state.photos.length)return}
  if(!state.photos.length){
    area.append(el("div",{class:"empty",text:owner?"まだ写真がありません。下の「写真を追加」から載せてください。":"写真は準備中です。"}));
    return;
  }
  const g=el("div",{class:"gallery"});
  state.photos.forEach((p,i)=>{
    const fig=el("figure",{class:"ph"});
    const img=el("img",{src:p.url,alt:p.caption||"写真",loading:"lazy"});
    fig.append(el("button",{class:"open",type:"button","aria-label":"大きく見る",onclick:()=>openLb(p)},img));
    if(owner){
      const inp=el("input",{type:"text",id:"cap-"+p.id,value:p.caption||"",placeholder:"説明（場所・季節など）","aria-label":"写真の説明"});
      inp.addEventListener("input",()=>{p.caption=inp.value;markDirty()});
      fig.append(el("div",{class:"edit"},[inp,el("button",{class:"btn warn",type:"button",text:"外す",onclick:()=>{state.photos.splice(i,1);markDirty();renderGallery()}})]));
    }else{
      fig.append(el("figcaption",{},[document.createTextNode(p.caption||""),p.camera?el("span",{class:"cam",text:p.camera}):null]));
    }
    g.append(fig);
  });
  area.append(g);
}

function renderYt(){
  const area=$("#yt-area");area.replaceChildren();
  const y=state.youtube;const url=safeUrl(y.url);
  const chs=(y.channels||[]).filter(c=>safeUrl(c.url));
  if(chs.length){
    const wrap=el("div",{class:"yt-card yt-channels"},[el("div",{class:"ch",text:"チャンネルを選んでください"})]);
    const row=el("div",{class:"yt-btns"});
    chs.forEach(c=>row.append(el("a",{class:"go",href:safeUrl(c.url),target:"_blank",rel:"noopener"},[el("span",{class:"yt-mark","aria-hidden":"true",text:"▶"}),document.createTextNode(c.name||"YouTube")])));
    wrap.append(row);area.append(wrap);
  }else{
  const card=el("div",{class:"yt-card"});
  if(url){
    card.append(el("div",{class:"ch",text:y.name||"廣居隆史のチャンネル"}));
    card.append(el("a",{class:"go",href:url,target:"_blank",rel:"noopener",text:"YouTubeで見る"}));
  }else{
    card.append(el("div",{class:"ch",text:"チャンネルは近日公開"}));
    card.append(el("p",{class:"status",text:owner?"下の欄にチャンネルのURLを入れてください。":"準備ができしだい、ここにリンクを載せます。"}));
  }
  area.append(card);
  }
  const vids=(y.videos||[]).filter(v=>safeUrl(v.url));
  if(vids.length){
    const c2=el("div",{class:"yt-card"},[el("div",{class:"ch",text:"おすすめの動画"})]);
    const ul=el("ul",{class:"vids"});
    vids.forEach(v=>ul.append(el("li",{},el("a",{href:safeUrl(v.url),target:"_blank",rel:"noopener",text:v.title||v.url}))));
    c2.append(ul);area.append(c2);
  }
}


/* 作曲 */
let downloads=null;
let playing=null;
function extOf(name,type){const m=(name||"").match(/\.([a-z0-9]+)$/i);if(m)return m[1].toLowerCase();if(/mp4/.test(type))return "mp4";if(/mpeg|mp3/.test(type))return "mp3";if(/wav/.test(type))return "wav";if(/m4a|aac/.test(type))return "m4a";return "mp3"}
function fileBase(t){return (t||"song").replace(/[\\/:*?"<>|]/g,"").trim().slice(0,80)||"song"}
async function downloadSong(sg,btn,st){
  if(!downloads){st.textContent="この画面ではダウンロードできません。";return}
  btn.disabled=true;st.textContent="準備しています…";
  try{
    const res=await fetch(sg.url);if(!res.ok)throw {code:"fetch"};
    const blob=await res.blob();
    let filename,data;
    if(sg.ext==="mp4"){filename=fileBase(sg.title)+".mp4";data=blob}
    else{
      if(!window.JSZip)throw {code:"zip"};
      const zip=new JSZip();zip.file(fileBase(sg.title)+"."+sg.ext,blob);
      data=await zip.generateAsync({type:"blob"});filename=fileBase(sg.title)+".zip";
    }
    await downloads.save({filename,data});st.textContent="";
  }catch(e){
    const c=e&&e.code;
    st.textContent=c==="declined"?"":c==="rate_limited"?"少し待ってからもう一度押してください。":"ダウンロードできませんでした（"+(c||"エラー")+"）。";
  }finally{btn.disabled=false}
}
const CATS=["邦楽","洋楽","インストゥルメンタル"];
let player=null,pAudio=null,pTitle=null,curLi=null,curSong=null;
function ensurePlayer(){
  if(player)return;
  pAudio=el("audio",{controls:"",preload:"none"});
  pTitle=el("span",{class:"ptt"});
  const close=el("button",{class:"pclose",type:"button","aria-label":"再生を止めて閉じる",text:"×"});
  close.addEventListener("click",()=>{pAudio.pause();player.hidden=true;document.body.classList.remove("playing");if(curLi)curLi.classList.remove("on");curLi=null;curSong=null});
  player=el("div",{class:"player",role:"region","aria-label":"再生中の曲"},[el("span",{class:"plabel",text:"NOW PLAYING"}),pTitle,pAudio,close]);
  player.hidden=true;document.body.append(player);
  pAudio.addEventListener("ended",()=>{ // 同じ分類の次の曲へ
    if(!curSong)return;const list=state.songs.filter(x=>x.url&&(x.cat||CATS[0])===(curSong.cat||CATS[0]));const j=list.indexOf(curSong);
    if(j>=0&&j<list.length-1){const nx=list[j+1];const li=document.querySelector('.song[data-id="'+CSS.escape(nx.id||nx.url)+'"]');playSong(nx,li)}
  });
}
function playSong(sg,li){
  ensurePlayer();
  if(curSong===sg&&!pAudio.paused){pAudio.pause();return}
  if(curSong!==sg){pAudio.src=sg.url;curSong=sg}
  if(curLi)curLi.classList.remove("on");curLi=li;if(li)li.classList.add("on");
  pTitle.textContent=sg.title||"無題";player.hidden=false;document.body.classList.add("playing");
  pAudio.play().catch(()=>{});
}
function songRow(sg,i,num){
    const li=el("li",{class:"song","data-id":sg.id||sg.url||""});
    if(curSong===sg)li.classList.add("on");
    const play=el(sg.url?"button":"a",sg.url?{class:"play",type:"button","aria-label":(sg.title||"無題")+"を再生"}:{class:"play",href:safeUrl(sg.suno)||"#",target:"_blank",rel:"noopener"},[el("span",{class:"pi","aria-hidden":"true"}),el("span",{class:"tt",text:sg.title||"無題",title:sg.title||""})]);
    if(sg.url)play.addEventListener("click",()=>playSong(sg,li));
    const st=el("span",{class:"status"});
    const acts=el("div",{class:"acts"});
    if(sg.url&&downloads){const b=el("button",{class:"dlbtn",type:"button",text:"ダウンロード"});b.addEventListener("click",()=>downloadSong(sg,b,st));acts.append(b)}
    else if(sg.url&&!window.claude){acts.append(el("a",{class:"dlbtn",href:sg.url,download:fileBase(sg.title)+"."+(sg.url.split(".").pop()),text:"ダウンロード"}))}
    if(safeUrl(sg.suno))acts.append(el("a",{class:"dlbtn ghost",href:safeUrl(sg.suno),target:"_blank",rel:"noopener",text:"SUNO"}));
    li.append(el("span",{class:"no",text:String(num).padStart(2,"0")}),play,acts,st);
    if(owner){
      const ti=el("input",{type:"text",id:"st-"+i,value:sg.title||"",placeholder:"曲名","aria-label":"曲名"});
      const no=el("input",{type:"text",id:"sn-"+i,value:sg.note||"",placeholder:"ひとこと（作った日など）","aria-label":"ひとこと"});
      const su=el("input",{type:"url",id:"su-"+i,value:sg.suno||"",placeholder:"SUNOの曲のURL（あれば）","aria-label":"SUNOのURL"});
      const ca=el("select",{id:"sc-"+i,"aria-label":"分類"});CATS.forEach(c=>{const o=el("option",{value:c,text:c});if((sg.cat||CATS[0])===c)o.selected=true;ca.append(o)});
      ti.addEventListener("change",()=>{sg.title=ti.value;markDirty();renderSongs()});
      no.addEventListener("change",()=>{sg.note=no.value;markDirty();renderSongs()});
      su.addEventListener("change",()=>{sg.suno=su.value.trim();markDirty();renderSongs()});
      ca.addEventListener("change",()=>{sg.cat=ca.value;markDirty();renderSongs()});
      const up=el("button",{class:"btn ghost",type:"button",text:"↑",title:"上へ","aria-label":"上へ",onclick:()=>{let j=i-1;while(j>=0&&(state.songs[j].cat||CATS[0])!==(sg.cat||CATS[0]))j--;if(j>=0){[state.songs[j],state.songs[i]]=[state.songs[i],state.songs[j]];markDirty();renderSongs()}}});
      const rm=el("button",{class:"btn warn",type:"button",text:"外す",onclick:()=>{state.songs.splice(i,1);markDirty();renderSongs()}});
      li.append(el("div",{class:"edit"},[ti,no,su,ca,up,rm]));
    }
    return li;
}
function renderSongs(){
  const area=$("#songs-area");area.replaceChildren();
  if(!state.songs.length){area.append(el("div",{class:"empty",text:owner?"まだ曲がありません。下の「曲を追加」から載せてください。":"曲は準備中です。"}));return}
  const cats=[...CATS];state.songs.forEach(sg=>{if(sg.cat&&!cats.includes(sg.cat))cats.push(sg.cat)});
  cats.forEach((c,ci)=>{
    const list=state.songs.map((sg,i)=>[sg,i]).filter(([sg])=>(sg.cat||CATS[0])===c);
    if(!list.length)return;
    const det=el("details",{class:"folder"});det.open=true;
    det.append(el("summary",{},[el("span",{class:"fname",text:c}),el("span",{class:"fcount",text:list.length+"曲"})]));
    const ol=el("ol",{class:"songs"});
    list.forEach(([sg,i],k)=>ol.append(songRow(sg,i,k+1)));
    det.append(ol);area.append(det);
  });
}
function renderSongOwner(){
  const so=$("#song-owner");so.hidden=false;so.replaceChildren();
  const file=el("input",{type:"file",id:"song-file",accept:"audio/*,video/mp4,.mp3,.m4a,.wav,.mp4",multiple:""});
  const st=el("span",{class:"status"});
  const upCat=el("select",{id:"song-cat","aria-label":"入れる分類"});CATS.forEach(c=>upCat.append(el("option",{value:c,text:c})));
  file.addEventListener("change",async()=>{
    const fs=[...file.files];if(!fs.length)return;file.disabled=true;
    for(let i=0;i<fs.length;i++){
      const f=fs[i];st.textContent=`アップロード中… ${i+1} / ${fs.length}`;
      try{const r=await owner.assets.upload(f);state.songs.push({id:r.id,url:r.url,ext:extOf(f.name,r.contentType||f.type),title:f.name.replace(/\.[^.]+$/,""),cat:upCat.value,note:"",suno:""})}
      catch(e){const c=e&&e.code;st.textContent=c==="unsupported_type"?`「${f.name}」はこの形式では載せられません。SUNOの「動画（MP4）」でダウンロードした曲なら載せられます。`:`「${f.name}」を載せられませんでした（${c||"エラー"}）。`}
    }
    file.value="";file.disabled=false;markDirty();renderSongs();
    if(!st.textContent.includes("載せられ"))st.textContent="追加しました。曲名を直したら「変更を保存して公開」を押してください。";
  });
  const lt=el("input",{type:"text",id:"link-title",placeholder:"曲名","aria-label":"曲名"});
  const lu=el("input",{type:"url",id:"link-url",placeholder:"SUNOの曲のURL","aria-label":"SUNOのURL"});
  const add=el("button",{class:"btn ghost",type:"button",text:"リンクで加える",onclick:()=>{if(!safeUrl(lu.value.trim())){lu.focus();return}state.songs.push({title:lt.value.trim()||"無題",cat:upCat.value,note:"",suno:lu.value.trim()});lt.value="";lu.value="";markDirty();renderSongs()}});
  so.append(el("div",{class:"owner"},[el("h3",{text:"曲を追加（あなただけに表示）"}),el("p",{class:"status",text:"SUNOからダウンロードした曲のファイル（MP3またはMP4）を選んでください。複数まとめて選べます。"}),el("div",{class:"row"},[el("span",{class:"status",text:"入れる分類："}),upCat,file]),st,el("h3",{text:"ファイルがなければ、SUNOのリンクだけでも載せられます"}),el("div",{class:"row"},[lt,lu,add])]));
}


/* コメント */
const ADDR="hiroitakashi@gmail.com";
function renderComments(){
  const area=$("#cm-list");area.replaceChildren();
  if(!state.comments.length){area.append(el("div",{class:"empty",text:"まだコメントはありません。最初のひとことをお待ちしています。"}));return}
  const ul=el("ul",{class:"cms"});
  state.comments.forEach((c,i)=>{
    const li=el("li",{class:"cm"},[el("div",{class:"hd"},[el("span",{class:"nm",text:c.name||"匿名"}),c.about?el("span",{class:"ab",text:c.about}):null,c.date?el("span",{class:"dt",text:c.date}):null]),el("p",{text:c.text||""})]);
    if(c.reply)li.append(el("div",{class:"reply"},[el("b",{text:"廣居より"}),document.createTextNode(c.reply)]));
    if(owner){
      const rp=el("button",{class:"btn ghost",type:"button",text:c.reply?"返事を直す":"返事を書く",onclick:()=>{const box=li.querySelector(".rbox");box.hidden=!box.hidden}});
      const rm=el("button",{class:"btn warn",type:"button",text:"外す",onclick:()=>{state.comments.splice(i,1);markDirty();renderComments()}});
      const ta=el("textarea",{id:"rp-"+i,rows:"3","aria-label":"返事"});ta.value=c.reply||"";
      const ok=el("button",{class:"btn",type:"button",text:"返事を入れる",onclick:()=>{c.reply=ta.value.trim();markDirty();renderComments()}});
      const box=el("div",{class:"rbox"},[ta,el("div",{class:"tools"},[ok])]);box.hidden=true;box.style.cssText="display:grid;gap:6px;margin-top:8px";
      li.append(el("div",{class:"tools"},[rp,rm]),box);
    }
    ul.append(li);
  });
  area.append(ul);
}
function draft(){const n=$("#cm-name").value.trim(),a=$("#cm-about").value.trim(),t=$("#cm-text").value.trim();return{n,a,t,subject:"ホームページへのコメント"+(a?"（"+a+"）":""),body:"お名前："+(n||"匿名")+"\nどれについて："+(a||"")+"\n\n"+t+"\n"}}
async function copyText(txt,st,okMsg){try{await navigator.clipboard.writeText(txt);st.textContent=okMsg}catch(e){st.textContent="コピーできませんでした。文字を選んでコピーしてください。"}}
$("#cm-form").addEventListener("submit",e=>{
  e.preventDefault();const d=draft(),st=$("#cm-status");
  if(!d.t){st.textContent="コメントを書いてから送ってください。";$("#cm-text").focus();return}
  const a=el("a",{href:"mailto:"+ADDR+"?subject="+encodeURIComponent(d.subject)+"&body="+encodeURIComponent(d.body)});document.body.append(a);a.click();a.remove();
  st.textContent="メールソフトで送信してください。開かない場合は「文面をコピー」で "+ADDR+" へお送りください。";
});
$("#cm-copy").addEventListener("click",()=>{const d=draft(),st=$("#cm-status");if(!d.t){st.textContent="コメントを書いてからコピーしてください。";return}copyText("件名："+d.subject+"\n"+d.body,st,"文面をコピーしました。"+ADDR+" 宛てのメールに貼り付けて送ってください。")});
$("#cm-addr-copy").addEventListener("click",()=>copyText(ADDR,$("#cm-status"),"アドレスをコピーしました。"));
function renderCommentOwner(){
  const co=$("#cm-owner");co.hidden=false;co.replaceChildren();
  const nm=el("input",{type:"text",id:"oc-name",placeholder:"お名前","aria-label":"お名前"});
  const ab=el("input",{type:"text",id:"oc-about",placeholder:"どれについて","aria-label":"どれについて"});
  const dt=el("input",{type:"text",id:"oc-date",placeholder:"日付","aria-label":"日付"});
  const d=new Date();dt.value=d.getFullYear()+"年"+(d.getMonth()+1)+"月"+d.getDate()+"日";
  const tx=el("textarea",{id:"oc-text",rows:"4",placeholder:"届いたコメントを貼り付け","aria-label":"コメント"});
  const st=el("span",{class:"status"});
  const add=el("button",{class:"btn",type:"button",text:"コメントを公開欄に加える",onclick:()=>{if(!tx.value.trim()){tx.focus();return}state.comments.unshift({name:nm.value.trim()||"匿名",about:ab.value.trim(),date:dt.value.trim(),text:tx.value.trim(),reply:""});nm.value="";ab.value="";tx.value="";markDirty();renderComments();st.textContent="加えました。「変更を保存して公開」で公開されます。"}});
  co.append(el("div",{class:"owner"},[el("h3",{text:"届いたコメントを載せる（あなただけに表示）"}),el("div",{class:"row"},[nm,ab,dt]),tx,el("div",{class:"row"},[add]),st]));
}

/* 持ち主だけの編集欄 */
const saveBtn=el("button",{class:"btn",type:"button",text:"変更を保存して公開",disabled:"",onclick:save});
const saveStatus=el("span",{class:"status",text:""});
function markDirty(){dirty=true;saveBtn.removeAttribute("disabled");saveStatus.textContent="保存していない変更があります。"}

function renderOwner(){
  const po=$("#photo-owner");po.hidden=false;po.replaceChildren();
  const file=el("input",{type:"file",id:"photo-file",accept:"image/*",multiple:""});
  const st=el("span",{class:"status"});
  file.addEventListener("change",async()=>{
    const fs=[...file.files];if(!fs.length)return;
    file.disabled=true;
    for(let i=0;i<fs.length;i++){
      st.textContent=`アップロード中… ${i+1} / ${fs.length}`;
      try{const r=await owner.assets.upload(fs[i]);state.photos.push({id:r.id,url:r.url,caption:""})}
      catch(e){st.textContent=`「${fs[i].name}」を載せられませんでした（${e&&e.code||"エラー"}）。20MBまでの画像を選んでください。`}
    }
    file.value="";file.disabled=false;markDirty();renderGallery();
    st.textContent="追加しました。説明を書いたら「変更を保存して公開」を押してください。";
  });
  po.append(el("div",{class:"owner"},[el("h3",{text:"写真を追加（あなただけに表示）"}),el("div",{class:"row"},[file]),st]));

  const yo=$("#yt-owner");yo.hidden=false;yo.replaceChildren();
  const nm=el("input",{type:"text",id:"yt-name",value:state.youtube.name,placeholder:"チャンネル名","aria-label":"チャンネル名"});
  const ur=el("input",{type:"url",id:"yt-url",value:state.youtube.url,placeholder:"https://www.youtube.com/@…","aria-label":"チャンネルのURL"});
  nm.addEventListener("input",()=>{state.youtube.name=nm.value;markDirty()});
  ur.addEventListener("input",()=>{state.youtube.url=ur.value.trim();markDirty()});
  const vt=el("input",{type:"text",id:"vid-title",placeholder:"動画の題名","aria-label":"動画の題名"});
  const vu=el("input",{type:"url",id:"vid-url",placeholder:"動画のURL","aria-label":"動画のURL"});
  const list=el("ul",{class:"vids"});
  const drawList=()=>{list.replaceChildren();state.youtube.videos.forEach((v,i)=>list.append(el("li",{},[el("span",{text:v.title||v.url}),el("button",{class:"btn warn",type:"button",text:"外す",onclick:()=>{state.youtube.videos.splice(i,1);drawList();markDirty();renderYt()}})])))};
  drawList();
  const add=el("button",{class:"btn ghost",type:"button",text:"動画を加える",onclick:()=>{if(!safeUrl(vu.value.trim())){vu.focus();return}state.youtube.videos.push({title:vt.value.trim(),url:vu.value.trim()});vt.value="";vu.value="";drawList();markDirty();renderYt()}});
  yo.append(el("div",{class:"owner"},[el("h3",{text:"チャンネルの設定（あなただけに表示）"}),el("div",{class:"row"},[nm,ur]),el("h3",{text:"おすすめの動画"}),el("div",{class:"row"},[vt,vu,add]),list]));
  const bar=$("#owner-bar");bar.hidden=false;document.body.classList.add("owner-on");bar.replaceChildren(el("div",{class:"wrap row"},[el("span",{class:"status",text:"編集モード（あなただけに表示）"}),saveBtn,saveStatus]));
}

/* 自分自身を書き直して公開 */
function buildDoc(){
  const reset=(document.head.querySelector("style")||{textContent:""}).textContent;
  const json=JSON.stringify(state).replace(/</g,"\\u003c");
  const style=document.getElementById("page-style").textContent;
  const app=document.getElementById("app").textContent;
  return '<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>'+reset+'</style></head><body>'
   +'<title>Yellowman&#39;s Room</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n'
   +'<link rel="preconnect" href="https://fonts.googleapis.com">\n'
   +'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@500;700;800&family=Zen+Kaku+Gothic+New:wght@400;500;700&family=Poiret+One&display=swap">\n'
   +'<style id="page-style">'+style+'</style>\n'
   +'<template id="tpl">'+TPL.innerHTML+'</template>\n<div id="root"></div>\n'
   +'<script type="application/json" id="site-state">'+json+'</scr'+'ipt>\n'
   +'<script src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"></scr'+'ipt>\n'
   +'<script id="app">'+app+'</scr'+'ipt>'
   +'</body></html>';
}
async function save(){
  if(!owner||!owner.artifact)return;
  saveBtn.setAttribute("disabled","");saveStatus.textContent="公開しています…";
  try{await owner.artifact.publish(buildDoc());dirty=false;saveStatus.textContent="公開しました。"}
  catch(e){
    const c=e&&e.code;
    saveStatus.textContent=c==="conflict"?"別の画面で先に更新されました。読み込み直してからもう一度お試しください。":c==="rate_limited"?"続けて保存しすぎました。少し待ってからもう一度押してください。":"公開できませんでした（"+(c||"エラー")+"）。";
    saveBtn.removeAttribute("disabled");
  }
}
window.addEventListener("beforeunload",e=>{if(dirty){e.preventDefault();e.returnValue=""}});

renderSongs();renderGallery();renderYt();renderComments();

(async()=>{
  if(!window.claude||!claude.use)return;
  const [assets,artifact,dl]=await Promise.all([claude.use("assets").catch(()=>null),claude.use("artifact").catch(()=>null),claude.use("downloads").catch(()=>null)]);
  downloads=dl;
  if(assets&&artifact){owner={assets,artifact};renderGallery();renderYt();renderOwner();renderSongOwner();renderComments();renderCommentOwner()}
  renderSongs();
})();
})();
