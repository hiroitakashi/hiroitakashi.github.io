/* 小説の読書画面（本のようにページをめくる）
   - 本文モード（ふだん）：tools/pdf_to_text.py が作った本文データ（files/text-xxx.json）を、tate.js で
     画面の大きさ・文字の大きさに合わせて縦書きに組み直す（Kindle のように画面いっぱいがページ）。
     ＋−・2本指・Ctrl＋ホイール・＋−キーは「文字の大きさ」を変える（組み直して、読んでいた所はそのまま）
   - PDFモード（本文データが読めないとき）：PDF を PDF.js（lib/pdfjs/）で1ページずつ描く。＋−は拡大
   - 紙がめくれる動きをキャンバスに描く
   - 縦書き・右綴じの本なので、左から右へスワイプ（または左側をタップ・← キー）で次のページへ
   - 紙は真っ白ではなくアイボリー（PAPER）。PDF の白い地をこの色に置きかえる
   - 読みかけのページはブラウザに覚えておき、次に開いたときそこから
   - 老眼の方のために拡大縮小できる（右下の＋−、2本指で広げる・つまむ、真ん中をダブルタップ、Ctrl＋ホイール、＋/−キー）。
     拡大中は指（マウス）でずらして読み、ページは左右の端のタップ・ボタン・キーでめくる。めくると次のページの書き出し（右上）へ。
     倍率はブラウザが覚える
   使い方：BookReader.open(入れ物の要素, {src:"files/pdf-xxx.pdf", text:"files/text-xxx.json", cover:"表紙画像", key:"xxx", title:"題名"}) → {close()} */
(function(){
"use strict";
const PAPER=[244,237,219];               /* 紙の色（生成りの和紙。2026-12-03 暗くしたが読みにくいとのことで明るめに戻した） */
const PAPER_CSS="rgb("+PAPER.join(",")+")";
const LIB="lib/pdfjs/";
let libP=null;
function loadLib(){
  if(window.pdfjsLib)return Promise.resolve(window.pdfjsLib);
  if(libP)return libP;
  libP=new Promise((res,rej)=>{const s=document.createElement("script");s.src=LIB+"pdf.min.js";s.onload=()=>{window.pdfjsLib.GlobalWorkerOptions.workerSrc=LIB+"pdf.worker.min.js";res(window.pdfjsLib)};s.onerror=()=>{libP=null;rej(new Error("pdf.js"))};document.head.append(s)});
  return libP;
}
const mk=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};

/* 多角形を半平面 f(q)>=0 で切り取る */
function clipPoly(poly,f){
  const out=[];
  for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length],fa=f(a),fb=f(b);
    if(fa>=0)out.push(a);
    if((fa>=0)!==(fb>=0)){const t=fa/(fa-fb);out.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t})}
  }
  return out;
}
function pathPoly(ctx,p){ctx.beginPath();p.forEach((q,i)=>i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y));ctx.closePath()}
const easeOut=t=>1-Math.pow(1-t,3);
const easeInOut=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;

/* 白い地をアイボリーに。写真や絵のページ（四隅が白くない）はそのまま */
function tint(c){
  const x=c.getContext("2d",{willReadFrequently:true}),w=c.width,h=c.height;
  const im=x.getImageData(0,0,w,h),d=im.data;
  /* 紙の地の色：四辺の上の点のうち明るいほう半分の平均（余白を詰めた端に文字がかかっていても大丈夫なように） */
  const sm=[];
  for(let k=0;k<40;k++){const t=(k+.5)/40;for(const [px,py] of [[t*(w-1),1],[t*(w-1),h-2],[1,t*(h-1)],[w-2,t*(h-1)]]){const j=(Math.round(py)*w+Math.round(px))*4;sm.push([d[j],d[j+1],d[j+2]])}}
  sm.sort((a,b)=>(b[0]+b[1]+b[2])-(a[0]+a[1]+a[2]));
  const bg=[0,0,0],hn=sm.length>>1;for(let k=0;k<hn;k++){bg[0]+=sm[k][0]/hn;bg[1]+=sm[k][1]/hn;bg[2]+=sm[k][2]/hn}
  if(Math.min(bg[0],bg[1],bg[2])<225)return;
  const k0=PAPER[0]/bg[0],k1=PAPER[1]/bg[1],k2=PAPER[2]/bg[2];
  for(let j=0;j<d.length;j+=4){
    const n=(Math.random()-.5)*5;           /* 紙のかすかなざらつき */
    d[j]=d[j]*k0+n;d[j+1]=d[j+1]*k1+n;d[j+2]=d[j+2]*k2+n;
  }
  x.putImageData(im,0,0);
}

function open(box,opt){
  box.classList.add("book");
  const stage=mk("div","book-stage"),cv=mk("canvas"),msg=mk("div","book-msg","読み込み中…");
  cv.setAttribute("role","img");cv.setAttribute("aria-label","『"+(opt.title||"")+"』");
  stage.append(cv,msg);
  /* 横書き・左綴じの本（opt.ltr）：画面を左右反転して描き、紙の絵だけもう一度反転して正しく見せる。
     指やマウスの x も反転して渡すので、めくり・タップ・ずらしは縦書きと同じ処理のまま左綴じになる */
  const LTR=!!opt.ltr;
  if(LTR){
    cv.style.transform="scaleX(-1)";
    const _ael=cv.addEventListener.bind(cv);
    cv.addEventListener=(t,f,o)=>_ael(t,/pointer/.test(t)?e=>{const r=cv.getBoundingClientRect();
      f(new Proxy(e,{get:(ob,k)=>k==="clientX"?r.left+r.right-ob.clientX:(typeof ob[k]==="function"?ob[k].bind(ob):ob[k])}))}:f,o);
  }
  const foot=mk("div","book-foot");
  const bNext=mk("button","book-btn next","‹ 次へ"),bPrev=mk("button","book-btn prev","前へ ›");
  bNext.type=bPrev.type="button";
  const range=mk("input","book-range");range.type="range";range.min="1";range.value="1";range.dir="rtl";range.setAttribute("aria-label","ページ");
  const pg=mk("span","book-pg","");
  const tocSel=mk("select","book-toc");tocSel.setAttribute("aria-label","目次");tocSel.hidden=true;
  const mid=mk("div","book-mid");mid.append(range,pg,tocSel);
  if(LTR){bNext.textContent="次へ ›";bPrev.textContent="‹ 前へ";range.dir="ltr";foot.append(bPrev,mid,bNext)}
  else foot.append(bNext,mid,bPrev);
  const hint=mk("div","book-hint",LTR?"右から左へスワイプで次のページ":"左から右へスワイプで次のページ");
  /* 拡大・縮小のボタン（大きめ） */
  const zoomBox=mk("div","book-zoom"),zIn=mk("button","zin","＋"),zVal=mk("button","zval","100%"),zOut=mk("button","zout","－");
  zIn.type=zVal.type=zOut.type="button";
  zIn.setAttribute("aria-label","拡大");zOut.setAttribute("aria-label","縮小");zVal.setAttribute("aria-label","元の大きさに戻す");
  zIn.title="拡大";zOut.title="縮小";zVal.title="元の大きさに戻す";
  zoomBox.append(zIn,zVal,zOut);stage.append(zoomBox);
  /* 朗読のボタン（左下）。本文モードのときだけ出す */
  const ttsBox=mk("div","book-tts"),tPlay=mk("button","tplay","朗読"),tStop=mk("button","tstop","■"),tRate=mk("button","trate",""),tVoice=mk("button","tvoice","声");
  tPlay.type=tStop.type=tRate.type=tVoice.type="button";
  tStop.setAttribute("aria-label","朗読をやめる");tStop.title="朗読をやめる";tRate.title="読む速さ";tVoice.title="声を変える";
  ttsBox.append(tPlay,tStop,tRate,tVoice);ttsBox.hidden=true;stage.append(ttsBox);
  box.append(stage,foot,hint);
  let hintT=0;
  const say=(t,ms)=>{hint.textContent=t;hint.classList.remove("off");clearTimeout(hintT);hintT=setTimeout(()=>hint.classList.add("off"),ms||3800)};
  say(LTR?"右から左へスワイプで次のページ。真ん中をタップでメニュー":"左から右へスワイプで次のページ。真ん中をタップでメニュー",4200);
  if(opt.note)setTimeout(()=>{if(!closed)say(opt.note,8000)},4600);

  const ctx=cv.getContext("2d");
  const KEY="book:"+(opt.key||opt.src);
  let doc=null,N=0,ratio=594.96/420,closed=false;
  let spread=false,W=0,H=0,ox=0,oy=0,SW=0,SH=0,dpr=1,gen=0;
  let cur=parseInt(store.get(KEY)||"0",10)||0;
  const cache=new Map(),annots=new Map();
  let flip=null,anim=null,drag=null;
  const ZMIN=1,ZMAX=3,ZSTEPS=[1,1.25,1.5,1.75,2,2.5,3];
  /* 余白を詰める範囲（ページに対する割合）。読み込み時に数ページの文字の位置から決める */
  let crop={x:0,y:0,w:1,h:1};
  /* 読書中は上下の帯を隠して画面いっぱいに。真ん中のタップで出し入れ */
  const host=box.closest(".reader")||box;let uiT=0;
  const ui=on=>{host.classList.toggle("ui-off",!on)};
  let Z=Math.min(ZMAX,Math.max(ZMIN,parseFloat(store.get("book:zoom"))||1)),TX=0,TY=0,shownCur=-1,toldZoom=false;
  /* 本文モード */
  let TEXT=null,PG=null,FS=0,fontsReady=Promise.resolve(),coverImg=null,lastLay="";
  /* 朗読の状態。k,c＝いま読んでいるブロックと、その中の文の番号。mark＝読んでいる範囲（ページに印を付ける） */
  const tts={on:false,paused:false,k:0,c:0,seq:0,timer:0,restartT:0,auto:false,relay:false,mark:null,lock:null,cur:-1,u:null,
    rate:parseFloat(store.get("book:ttsRate2"))||.9};
  const POSKEY="bookpos:"+(opt.key||opt.src);
  let savedPos=null;try{savedPos=JSON.parse(store.get(POSKEY)||"null")}catch(e){}
  const FSTEPS=[13,14,15,16,17,18,19,20,22,24,26,28,31,34,38,42];
  const fsDefault=()=>SW<600?16:19;
  /* 画面下の安全領域（iPhone のホームバー） */
  const insetB=()=>{const d=document.createElement("div");d.style.cssText="position:fixed;bottom:0;height:0;padding-bottom:env(safe-area-inset-bottom,0px);visibility:hidden";document.body.append(d);const v=parseFloat(getComputedStyle(d).paddingBottom)||0;d.remove();return v};
  const step=()=>spread?2:1;
  const norm=i=>{i=Math.max(0,Math.min(i,N-1));return spread?i-(i%2):i};

  /* ---- 大きさ ---- */
  function layout(){
    const r=stage.getBoundingClientRect();SW=Math.max(1,r.width);SH=Math.max(1,r.height);
    dpr=Math.min(2,window.devicePixelRatio||1);
    spread=SW>=760&&SW/SH>1.05;
    if(TEXT){layoutText();return}
    const pad=SW<600?0:14,cols=spread?2:1;
    const nW=Math.floor(Math.min((SW-pad*2)/cols,(SH-pad*2)/ratio));
    if(nW!==W){W=nW;gen++;cache.clear()}
    H=Math.round(W*ratio);
    ox=Math.round((SW-W*cols)/2);oy=Math.round((SH-H)/2);
    cv.width=Math.round(SW*dpr);cv.height=Math.round(SH*dpr);cv.style.width=SW+"px";cv.style.height=SH+"px";
    if(N)cur=norm(cur);
    if(Z>1)clampPan();else TX=TY=0;
    draw();prefetch();
  }

  /* 本文モードの大きさ：ページ＝画面（見開きなら半分ずつ）。大きさか文字が変わったら組み直す */
  function layoutText(){
    const cols=spread?2:1;
    W=Math.floor(SW/cols);H=Math.floor(SH);ox=Math.round((SW-W*cols)/2);oy=0;
    cv.width=Math.round(SW*dpr);cv.height=Math.round(SH*dpr);cv.style.width=SW+"px";cv.style.height=SH+"px";
    if(!FS){const v=parseInt(store.get("book:fs2")||"",10);FS=FSTEPS.includes(v)?v:fsDefault()}
    const key=[W,H,FS,dpr,window.__zoomFix||1].join("x");
    if(key!==lastLay){
      const pos=PG&&PG.pages[cur]?PG.pages[cur].start:savedPos;
      const ib=insetB();
      const zk=window.__zoomFix||1,F=FS/zk;   /* iPhone の「ページの拡大」で大きく出る分を打ち消す */
      PG=window.Tate.paginate(TEXT,{title:opt.title||"",W,H,F,mt:Math.max(26/zk,F*2.1),mb:F*2.5+ib,ms:Math.max(16/zk,F*1.15)});
      N=PG.pages.length;range.max=String(N);
      cur=norm(PG.find(pos));lastLay=key;gen++;
      for(const e of cache.values())if(e.c)e.c.width=0;
      cache.clear();
      fillToc();
    }else cur=norm(cur);
    TX=TY=0;Z=1;
    tts.relay=true;draw();prefetch();changed();tts.relay=false;
  }
  function fillToc(){
    tocSel.replaceChildren();
    const o0=mk("option",null,"目次");o0.value="";tocSel.append(o0);
    PG.heads.forEach((h,i)=>{const op=mk("option",null,h.t);op.value=String(i);tocSel.append(op)});
    tocSel.hidden=!PG.heads.length;
  }
  function changeFont(dir,to){
    if(!TEXT)return;
    let i=FSTEPS.indexOf(FS);if(i<0)i=FSTEPS.indexOf(fsDefault());
    const n=to!=null?to:FSTEPS[Math.max(0,Math.min(FSTEPS.length-1,i+dir))];
    if(n===FS)return;
    FS=n;store.set("book:fs2",String(FS));
    zVal.textContent=Math.round(FS/fsDefault()*100)+"%";
    zOut.disabled=FS<=FSTEPS[0];zIn.disabled=FS>=FSTEPS[FSTEPS.length-1];
    finishAnim();flip=null;layoutText();
  }

  /* ---- ページの絵 ---- */
  /* 描く細かさ：拡大したら細かく描き直す（ただし1ページの画素数に上限。スマホのメモリのため） */
  const wantQ=()=>TEXT?1:Math.max(1,Math.min(Z,Math.sqrt(4.5e6/Math.max(1,W*H*dpr*dpr))));
  function img(i){
    if(!doc||i<0||i>=N)return null;
    let e=cache.get(i);
    if(!e){e={c:null,q:0,busy:false};cache.set(i,e)}
    const q=wantQ();
    if(!e.busy&&e.q<q-.01)render(i,e,q);
    return e.c;
  }
  async function render(i,e,q){
    const g=gen;e.busy=true;
    if(TEXT){
      try{
        await fontsReady;
        if(g!==gen||cache.get(i)!==e||closed)return;
        const pgo=PG.pages[i],c=document.createElement("canvas");
        c.width=Math.round(W*dpr*q);c.height=Math.round(H*dpr*q);
        const x=c.getContext("2d");
        if(pgo.cover){
          /* 表紙：暗い地に、表紙の絵を画面に収まる大きさで */
          x.fillStyle="#2a2018";x.fillRect(0,0,c.width,c.height);
          const im=await coverImg;
          if(im&&im.naturalWidth){
            /* 地：表紙の絵を画面いっぱいに広げてぼかし、少し暗く（小さく縮めてから引き伸ばすとぼける） */
            const t=document.createElement("canvas");t.width=12;t.height=Math.max(1,Math.round(12*im.naturalHeight/im.naturalWidth));
            t.getContext("2d").drawImage(im,0,0,t.width,t.height);
            const bs=Math.max(c.width/t.width,c.height/t.height);
            x.imageSmoothingEnabled=true;x.imageSmoothingQuality="high";
            x.drawImage(t,(c.width-t.width*bs)/2,(c.height-t.height*bs)/2,t.width*bs,t.height*bs);
            x.fillStyle="rgba(0,0,0,.28)";x.fillRect(0,0,c.width,c.height);
            x.save();x.shadowColor="rgba(0,0,0,.5)";x.shadowBlur=30*dpr;
            const sc=Math.min(c.width/im.naturalWidth,c.height/im.naturalHeight),w=im.naturalWidth*sc,h=im.naturalHeight*sc;
            x.drawImage(im,(c.width-w)/2,(c.height-h)/2,w,h);x.restore();
          }
        }else window.Tate.drawPage(x,pgo,PG.P,dpr*q,i);
        if(g!==gen||cache.get(i)!==e||closed){c.width=0;return}
        e.c=c;e.q=q;e.busy=false;if(!anim)draw();
      }catch(err){e.busy=false;e.q=q}
      return;
    }
    try{
      const p=await doc.getPage(i+1);
      const v0=p.getViewport({scale:1}),full=i===0;   /* 表紙は余白を詰めず全体を */
      const vp=p.getViewport({scale:full?Math.min(W/v0.width,H/v0.height)*dpr*q:W*dpr*q/(v0.width*crop.w)});
      const c=document.createElement("canvas");
      c.width=Math.round(full?vp.width:W*dpr*q);c.height=Math.round(full?vp.height:H*dpr*q);c._full=full;
      const x=c.getContext("2d",{willReadFrequently:true});x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);
      await p.render({canvasContext:x,viewport:vp,transform:full?null:[1,0,0,1,-crop.x*vp.width,-crop.y*vp.height]}).promise;
      tint(c);
      if(g!==gen||cache.get(i)!==e||closed){c.width=0;return}
      if(e.c)e.c.width=0;
      e.c=c;e.q=q;e.busy=false;if(!anim)draw();
    }catch(err){e.busy=false;e.q=q}
  }
  function prefetch(){
    if(!doc)return;
    const s=step();
    const big=Z>1.4;
    (big?[cur,cur+1,cur+2,cur+3,cur-1,cur-2]:[cur,cur+1,cur+2,cur+3,cur-1,cur-2,cur+4,cur+5]).forEach(i=>{if(i>=0&&i<N)img(i)});
    const lo=big?cur-2*s:cur-4*s,hi=big?cur+2*s+1:cur+6*s;
    for(const [k,e] of [...cache])if(k<lo||k>hi){if(e.c)e.c.width=0;cache.delete(k)}
  }

  function pic(c,x,y){
    if(LTR){ctx.save();ctx.translate(2*x+W,0);ctx.scale(-1,1)}
    if(!c._full)ctx.drawImage(c,x,y,W,H);
    else{const s=Math.min(W/c.width,H/c.height),w=c.width*s,h=c.height*s;
      ctx.drawImage(c,x+(W-w)/2,y+(H-h)/2,w,h)}
    if(LTR)ctx.restore();
  }
  /* 余白を詰める範囲を決める：ページをいくつか小さく描いて、文字（濃い点）のある範囲を合わせ、少し余裕を足す */
  async function findCrop(){
    const idx=[];const n=Math.min(12,N-1);
    for(let k=0;k<n;k++)idx.push(1+Math.floor(k*(N-1)/n));
    let x0=1,y0=1,x1=0,y1=0;
    for(const i of [...new Set(idx)]){
      try{
        const p=await doc.getPage(i+1),v=p.getViewport({scale:1}),vp=p.getViewport({scale:260/v.width});
        const c=document.createElement("canvas");c.width=Math.round(vp.width);c.height=Math.round(vp.height);
        const x=c.getContext("2d",{willReadFrequently:true});x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);
        await p.render({canvasContext:x,viewport:vp}).promise;
        const d=x.getImageData(0,0,c.width,c.height).data,w=c.width,h=c.height;
        let a=w,b=h,e=-1,f=-1,cnt=0;
        for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){const j=(yy*w+xx)*4;if(d[j]+d[j+1]+d[j+2]<480){cnt++;if(xx<a)a=xx;if(xx>e)e=xx;if(yy<b)b=yy;if(yy>f)f=yy}}
        c.width=0;
        if(e<0||cnt>w*h*.3)continue;              /* 白紙や絵のページは使わない */
        x0=Math.min(x0,a/w);y0=Math.min(y0,b/h);x1=Math.max(x1,(e+1)/w);y1=Math.max(y1,(f+1)/h);
      }catch(err){}
      if(closed)return;
    }
    if(x1<=x0||y1<=y0)return;
    const px=.035,py=.03;
    x0=Math.max(0,x0-px);y0=Math.max(0,y0-py);x1=Math.min(1,x1+px);y1=Math.min(1,y1+py);
    if((x1-x0)*(y1-y0)>.92)return;               /* ほとんど詰められないならそのまま */
    crop={x:x0,y:y0,w:x1-x0,h:y1-y0};
  }
  /* 画面の座標 = 本の座標 × Z ＋ (TX,TY)（拡大とずらし） */
  function base(){ctx.setTransform(dpr*Z,0,0,dpr*Z,dpr*TX,dpr*TY)}
  /* 紙1枚を描く（x,y は左上）。side: "L"=左ページ "R"=右ページ "S"=1ページ表示 */
  function paper(i,x,y,side,shadow){
    if(i<0||i>=N)return false;
    ctx.save();
    if(shadow){ctx.shadowColor="rgba(0,0,0,.45)";ctx.shadowBlur=22*dpr*Z;ctx.shadowOffsetY=6*dpr*Z}
    ctx.fillStyle=PAPER_CSS;ctx.fillRect(x,y,W,H);
    ctx.restore();
    const c=img(i);if(c)pic(c,x,y);
    /* 綴じ目（のど）の陰 */
    const g=side==="L"?ctx.createLinearGradient(x+W,0,x+W-W*.12,0):side==="R"?ctx.createLinearGradient(x,0,x+W*.12,0):ctx.createLinearGradient(x+W,0,x+W-W*.05,0);
    g.addColorStop(0,side==="S"?"rgba(60,40,10,.12)":"rgba(60,40,10,.22)");g.addColorStop(1,"rgba(60,40,10,0)");
    ctx.fillStyle=g;ctx.fillRect(x,y,W,H);
    return true;
  }

  function draw(){
    if(closed)return;
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,SW,SH);base();
    if(!doc||!W)return;
    if(!spread){ctx.save();ctx.beginPath();ctx.rect(ox-30,oy-30,W+60,H+60);ctx.clip()}
    if(!flip){
      if(spread){paper(cur,ox+W,oy,"R",true);paper(cur+1,ox,oy,"L",true)}
      else paper(cur,ox,oy,"S",true);
      if(tts.on&&tts.mark&&TEXT)markLines();
    }else drawFlip();
    if(!spread)ctx.restore();
  }

  /* めくっている途中：b を起点に、左の紙（綴じ目は右側 x=W）をつまんで右へ返す。
     d は紙の角が今ある位置（紙の左上を原点とした座標） */
  function drawFlip(){
    const b=flip.b,cy=flip.cy,lx=ox,ty=oy;
    const front=spread?b+1:b,back=spread?b+2:-1,under=spread?b+3:b+1;
    if(spread){paper(b,lx+W,ty,"R",true);paper(under,lx,ty,"L",true)}
    else paper(under,lx,ty,"S",true);
    const d=clampD(flip.d,cy);
    const c0={x:0,y:cy};
    let nx=d.x-c0.x,ny=d.y-c0.y;const len=Math.hypot(nx,ny);
    ctx.save();ctx.translate(lx,ty);
    if(!spread){ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip()}
    if(len<.5){ctx.restore();if(spread)paper(front,lx,ty,"L",false);else paper(front,lx,ty,"S",false);return}
    nx/=len;ny/=len;
    const mx=(c0.x+d.x)/2,my=(c0.y+d.y)/2,k=mx*nx+my*ny;
    const f=q=>(q.x-mx)*nx+(q.y-my)*ny;
    const rect=[{x:0,y:0},{x:W,y:0},{x:W,y:H},{x:0,y:H}];
    const keep=clipPoly(rect,f),free=clipPoly(rect,q=>-f(q));
    const refl=q=>{const s=2*(f(q));return{x:q.x-s*nx,y:q.y-s*ny}};
    const flap=free.map(refl);
    const prog=Math.min(1,len/(2*W));
    /* 1) 下から見えてきたページに落ちる影 */
    if(free.length>2){
      ctx.save();pathPoly(ctx,free);ctx.clip();
      const sw=Math.min(len*.5,W*.35)+8;
      const g=ctx.createLinearGradient(mx,my,mx-nx*sw,my-ny*sw);
      const a=.42*Math.sin(Math.PI*Math.min(1,prog*1.15))+.08;
      g.addColorStop(0,"rgba(30,20,5,"+a.toFixed(3)+")");g.addColorStop(.35,"rgba(30,20,5,"+(a*.35).toFixed(3)+")");g.addColorStop(1,"rgba(30,20,5,0)");
      ctx.fillStyle=g;ctx.fillRect(-W,-H,W*4,H*3);ctx.restore();
    }
    /* 2) めくっている紙の、まだ寝ている部分 */
    if(keep.length>2){
      ctx.save();pathPoly(ctx,keep);ctx.clip();
      ctx.fillStyle=PAPER_CSS;ctx.fillRect(0,0,W,H);
      const c=img(front);if(c)pic(c,0,0);
      const g=spread?ctx.createLinearGradient(W,0,W*.88,0):ctx.createLinearGradient(W,0,W*.95,0);
      g.addColorStop(0,spread?"rgba(60,40,10,.22)":"rgba(60,40,10,.12)");g.addColorStop(1,"rgba(60,40,10,0)");
      ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
      /* 持ち上がりかけた紙の丸み（折れ目の手前が少し暗い） */
      const sw2=Math.min(len*.3,W*.18)+4;
      const g2=ctx.createLinearGradient(mx,my,mx+nx*sw2,my+ny*sw2);
      g2.addColorStop(0,"rgba(30,20,5,.16)");g2.addColorStop(1,"rgba(30,20,5,0)");
      ctx.fillStyle=g2;ctx.fillRect(-W,-H,W*4,H*3);
      ctx.restore();
    }
    /* 3) 返っている紙（裏側）。まず紙の形の落ち影 */
    if(flap.length>2){
      ctx.save();
      ctx.shadowColor="rgba(20,12,0,.38)";ctx.shadowBlur=(10+20*Math.sin(Math.PI*prog))*dpr*Z;
      ctx.shadowOffsetX=-nx*4*dpr*Z;ctx.shadowOffsetY=3*dpr*Z;
      pathPoly(ctx,flap);ctx.fillStyle=PAPER_CSS;ctx.fill();ctx.restore();
      ctx.save();pathPoly(ctx,flap);ctx.clip();
      /* 折れ線で鏡に映した座標系 */
      const a=1-2*nx*nx,bb=-2*nx*ny,dd=1-2*ny*ny;
      ctx.transform(a,bb,bb,dd,2*k*nx,2*k*ny);
      if(spread){
        const c=img(back);
        ctx.translate(W,0);ctx.scale(-1,1);           /* 裏面は左右が戻って正しく読める向き */
        if(c)pic(c,0,0);
        const g=ctx.createLinearGradient(0,0,W*.12,0);g.addColorStop(0,"rgba(60,40,10,.22)");g.addColorStop(1,"rgba(60,40,10,0)");
        ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
      }else{
        /* 1ページ表示：裏は白紙に表の文字がうっすら透ける */
        const c=img(front);if(c){ctx.globalAlpha=.08;pic(c,0,0);ctx.globalAlpha=1}
      }
      base();ctx.translate(lx,ty);
      /* 紙の丸みの陰影：折れ目のきわは暗く、少し先が明るく、端に向かってまた陰る */
      const L=Math.max(len/2,1);
      const g=ctx.createLinearGradient(mx,my,mx+nx*L,my+ny*L);
      g.addColorStop(0,"rgba(30,20,5,.30)");
      g.addColorStop(.06,"rgba(30,20,5,.10)");
      g.addColorStop(.16,"rgba(255,252,240,.30)");
      g.addColorStop(.4,"rgba(255,252,240,.08)");
      g.addColorStop(.85,"rgba(30,20,5,.06)");
      g.addColorStop(1,"rgba(30,20,5,.16)");
      ctx.fillStyle=g;ctx.fillRect(-W,-H,W*4,H*3);
      ctx.restore();
      ctx.save();pathPoly(ctx,flap);ctx.strokeStyle="rgba(80,60,30,.18)";ctx.lineWidth=.6;ctx.stroke();ctx.restore();
    }
    ctx.restore();
  }

  /* 紙は綴じ目から離れられない（ちぎれない）ので、角の動ける範囲を制限 */
  function clampD(d,cy){
    let x=d.x,y=d.y;
    const s1={x:W,y:cy},s2={x:W,y:H-cy},R2=Math.hypot(W,H);
    let dx=x-s1.x,dy=y-s1.y,l=Math.hypot(dx,dy);
    if(l>W){x=s1.x+dx*W/l;y=s1.y+dy*W/l}
    dx=x-s2.x;dy=y-s2.y;l=Math.hypot(dx,dy);
    if(l>R2){x=s2.x+dx*R2/l;y=s2.y+dy*R2/l}
    return{x,y};
  }

  /* ---- めくる ---- */
  const canFwd=()=>doc&&cur+step()<N;
  const canBack=()=>doc&&cur-step()>=0;
  function begin(dir,cy){
    const s=step();
    flip={dir,cy,b:dir>0?cur:cur-s,d:dir>0?{x:0,y:cy}:{x:2*W,y:cy}};
  }
  function finishAnim(){if(anim){cancelAnimationFrame(anim.raf);const a=anim;anim=null;a.done()}}
  function animate(path,dur,ease,done){
    const t0=performance.now();
    anim={done,raf:0};
    /* 描くところでエラーが出ても、めくりは必ず終わらせる（途中で止まると、めくれないままになるため） */
    const tick=now=>{
      if(!anim)return;
      const t=Math.min(1,(now-t0)/dur);
      let ok=true;
      try{if(flip){flip.d=path(ease(t));draw()}}catch(err){ok=false}
      if(t<1&&ok)anim.raf=requestAnimationFrame(tick);else{const a=anim;anim=null;a.done()}
    };
    anim.raf=requestAnimationFrame(tick);
  }
  function settle(commit){
    const f=flip,s=step();
    const end=(f.dir>0)===commit?{x:2*W,y:f.cy}:{x:0,y:f.cy};
    const st=clampD(f.d,f.cy);
    const dist=Math.abs(end.x-st.x)/(2*W);
    animate(t=>({x:st.x+(end.x-st.x)*t,y:st.y+(end.y-st.y)*t}),180+380*dist,easeOut,()=>{
      if(commit)cur=f.dir>0?f.b+s:f.b;
      else cur=f.dir>0?f.b:f.b+s;
      flip=null;changed();
    });
  }
  function turn(dir){
    finishAnim();
    if(dir>0?!canFwd():!canBack()){bump(dir);return}
    begin(dir,H);
    const from=dir>0?0:2*W,to=dir>0?2*W:0,s=step(),b=flip.b;
    animate(t=>({x:from+(to-from)*t,y:H-Math.sin(Math.PI*t)*H*.16}),spread?820:700,easeInOut,()=>{cur=dir>0?b+s:b;flip=null;changed()});
  }
  function bump(dir){
    stage.classList.remove("bump-l","bump-r");void stage.offsetWidth;stage.classList.add(dir>0?"bump-l":"bump-r");
  }
  function jump(i){finishAnim();flip=null;cur=norm(i);changed()}
  function changed(){
    if(cur!==shownCur){if(shownCur>=0&&Z>1)toStart();shownCur=cur}
    /* 朗読中に自分でページを動かしたら、そのページの頭から読みなおす */
    if(tts.on&&!tts.auto&&!tts.relay&&tts.cur>=0&&cur!==tts.cur)ttsMoved();
    tts.auto=false;tts.cur=cur;
    draw();prefetch();
    if(!N)return;
    if(TEXT){if(PG&&PG.pages[cur])store.set(POSKEY,JSON.stringify(PG.pages[cur].start))}else store.set(KEY,String(cur));
    const a=cur+1,b=spread&&cur+2<=N?cur+2:0;
    pg.textContent=(b?a+"–"+b:a)+" / "+N;
    range.value=String(cur+1);
    cv.setAttribute("aria-label","『"+(opt.title||"")+"』 "+a+"ページ");
    bNext.disabled=!canFwd();bPrev.disabled=!canBack();
  }

  /* ---- 拡大・縮小 ---- */
  /* 本（見開きなら2ページ分）の範囲が画面を外れすぎないように、ずらしを制限する */
  function clampPan(){
    const cols=spread?2:1,x0=ox,x1=ox+W*cols,y0=oy,y1=oy+H,m=10;
    const cw=(x1-x0)*Z,ch=(y1-y0)*Z;
    TX=cw+2*m<=SW?(SW-(x0+x1)*Z)/2:Math.min(m-x0*Z,Math.max(SW-m-x1*Z,TX));
    TY=ch+2*m<=SH?(SH-(y0+y1)*Z)/2:Math.min(m-y0*Z,Math.max(SH-m-y1*Z,TY));
  }
  /* ページの書き出し（縦書きなので右上）を見せる */
  function toStart(){const cols=spread?2:1;TX=SW-10-(ox+W*cols)*Z;TY=10-oy*Z;clampPan()}
  function setZoom(nz,fx,fy,keep){
    nz=Math.min(ZMAX,Math.max(ZMIN,nz));
    if(fx==null){fx=SW/2;fy=SH/2}
    const sx=(fx-TX)/Z,sy=(fy-TY)/Z,first=Z<=1.001&&nz>1.001;
    Z=nz;
    if(Z<=1.001){Z=1;TX=TY=0}else if(first&&!keep){toStart()}else{TX=fx-sx*Z;TY=fy-sy*Z;clampPan()}
    zVal.textContent=Math.round(Z*100)+"%";
    zOut.disabled=Z<=ZMIN;zIn.disabled=Z>=ZMAX;
    stage.classList.toggle("zoomed",Z>1);
    store.set("book:zoom",String(Z));
    if(Z>1&&!toldZoom){toldZoom=true;say("拡大中は指でずらして読めます。左右の端をタップでページをめくります",4500)}
    draw();clearTimeout(zT);zT=setTimeout(prefetch,250);
  }
  let zT=0,wheelT=0;
  /* 画面の高さにページの高さをぴったり合わせる倍率（スマホの縦長画面で上下の隙間をなくす） */
  const fitH=()=>{const f=SH/Math.max(1,H);return f>1.04&&f<ZMAX?Math.floor(f*100)/100:0};
  const stepZoom=dir=>{
    const st=[...ZSTEPS];const f=fitH();if(f&&!st.some(v=>Math.abs(v-f)<.06))st.push(f);st.sort((a,b)=>a-b);
    const k=dir>0?st.find(v=>v>Z+.01):[...st].reverse().find(v=>v<Z-.01);
    setZoom(k==null?(dir>0?ZMAX:ZMIN):k);
  };
  zIn.addEventListener("click",()=>TEXT?changeFont(1):stepZoom(1));
  zOut.addEventListener("click",()=>TEXT?changeFont(-1):stepZoom(-1));
  zVal.addEventListener("click",()=>TEXT?changeFont(0,fsDefault()):setZoom(1));
  stage.addEventListener("wheel",e=>{
    if(!doc)return;
    const r=cv.getBoundingClientRect(),fx=LTR?r.right-e.clientX:e.clientX-r.left,fy=e.clientY-r.top;
    if(e.ctrlKey){e.preventDefault();if(TEXT){const t=performance.now();if(t-wheelT>250){wheelT=t;changeFont(e.deltaY<0?1:-1)}return}setZoom(Z*Math.exp(-e.deltaY*.01),fx,fy,true);return}
    if(Z>1){e.preventDefault();TX-=e.deltaX;TY-=e.deltaY;clampPan();draw()}
  },{passive:false});

  /* ---- 指・マウス ---- */
  const ptrs=new Map();let pinch=null,lastTap=null;
  const local=e=>{const r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
  /* 画面の点 → 本の座標 */
  const toBook=(x,y)=>({x:(x-TX)/Z,y:(y-TY)/Z});
  /* 指の記録を捨てる。指を離した知らせ（pointerup）が届かないことがあり（iPhone の端からのスワイプ、画面が消えた、
     アプリを切り替えたなど）、残った記録のせいで次のタップが「2本指」と見なされ、メニューもページめくりも
     効かなくなっていた（2026-12-16 本人の報告「本文中から目次や拡大などすべてが動かなくなる」） */
  function resetPtrs(){
    ptrs.clear();pinch=null;clearTimeout(uiT);lastTap=null;
    if(drag&&drag.on&&flip&&!anim)settle(false);
    drag=null;
  }
  cv.addEventListener("pointerdown",e=>{
    if(!doc||(e.button&&e.button!==0))return;
    /* 新しいタッチの最初の指（マウスは毎回）なら、前の記録は残り物なので捨てる */
    if(e.isPrimary&&ptrs.size)resetPtrs();
    ptrs.set(e.pointerId,local(e));
    try{cv.setPointerCapture(e.pointerId)}catch(err){}
    if(ptrs.size===2){
      /* 2本指：めくりかけていたら戻して、拡大・縮小へ */
      if(drag&&drag.on&&flip&&!anim)settle(false);
      drag=null;
      const [a,b]=[...ptrs.values()];
      pinch={d0:Math.max(20,Math.hypot(a.x-b.x,a.y-b.y)),z0:Z,s:toBook((a.x+b.x)/2,(a.y+b.y)/2)};
      return;
    }
    if(ptrs.size>2)return;
    finishAnim();
    const p=local(e),bp=toBook(p.x,p.y);
    drag={id:e.pointerId,x0:e.clientX,y0:e.clientY,sx:p.x,sy:p.y,bx:bp.x,by:bp.y,tx0:TX,ty0:TY,pan:Z>1.001,on:false,pts:[{x:e.clientX,t:performance.now()}]};
  });
  cv.addEventListener("pointermove",e=>{
    if(!ptrs.has(e.pointerId))return;
    ptrs.set(e.pointerId,local(e));
    if(pinch&&ptrs.size>=2){
      const [a,b]=[...ptrs.values()],d=Math.hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
      if(TEXT){pinch.r=d/pinch.d0;return}
      Z=Math.min(ZMAX,Math.max(ZMIN,pinch.z0*d/pinch.d0));
      TX=mx-pinch.s.x*Z;TY=my-pinch.s.y*Z;
      if(Z<=1.001){Z=1;TX=TY=0}else clampPan();
      zVal.textContent=Math.round(Z*100)+"%";stage.classList.toggle("zoomed",Z>1);
      draw();return;
    }
    if(!drag||e.pointerId!==drag.id)return;
    const dx=e.clientX-drag.x0,dy=e.clientY-drag.y0;
    drag.pts.push({x:e.clientX,t:performance.now()});if(drag.pts.length>8)drag.pts.shift();
    if(drag.pan){
      /* 拡大中はずらして読む */
      if(!drag.moved&&Math.hypot(dx,dy)<6)return;
      drag.moved=true;TX=drag.tx0+dx;TY=drag.ty0+dy;clampPan();draw();return;
    }
    if(!drag.on){
      if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(dy))return;
      const dir=dx>0?1:-1;
      if(dir>0?!canFwd():!canBack()){drag.blocked=true;return}
      drag.on=true;ui(false);
      const cy=drag.by-oy<H*.45?0:H;
      begin(dir,cy);drag.k=spread?1:2;
    }
    if(drag.blocked)return;
    const base0=flip.dir>0?0:2*W;
    flip.d={x:base0+dx*drag.k,y:flip.cy+dy};
    draw();
  });
  const up=e=>{
    if(!ptrs.has(e.pointerId))return;
    ptrs.delete(e.pointerId);
    if(pinch){
      if(ptrs.size<2){
        const r=pinch.r||1;pinch=null;drag=null;
        if(TEXT){if(r>1.12||r<.89){let i=FSTEPS.indexOf(FS);const st=Math.max(1,Math.round(Math.abs(Math.log(r))/.12));i=Math.max(0,Math.min(FSTEPS.length-1,i+(r>1?st:-st)));changeFont(0,FSTEPS[i])}}
        else setZoom(Z,null,null,true);
      }
      return;
    }
    if(!drag||e.pointerId!==drag.id)return;
    const g=drag;drag=null;
    if(g.on&&flip){
      const p=g.pts,a=p[0],z=p[p.length-1],vx=(z.x-a.x)/Math.max(16,z.t-a.t);
      const pr=clampD(flip.d,flip.cy).x/(2*W);
      const commit=flip.dir>0?(vx>.3||(pr>.22&&vx>-.2)):(vx<-.3||(pr<.78&&vx<.2));
      settle(commit);return;
    }
    if(g.blocked){bump(e.clientX>g.x0?1:-1);return}
    if(e.type==="pointercancel"||g.moved)return;
    if(Math.hypot(e.clientX-g.x0,e.clientY-g.y0)<10)tap(g.sx,g.sy,g.bx,g.by);
  };
  cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);
  /* 指をつかまえていたのが外れた（離した知らせなしに）ときは、取り消しと同じに扱う */
  cv.addEventListener("lostpointercapture",e=>{if(ptrs.has(e.pointerId))up({pointerId:e.pointerId,clientX:e.clientX,clientY:e.clientY,type:"pointercancel"})});
  /* 画面が隠れた・ほかへ移ったときも、指の記録を捨てる */
  const onHide=()=>{if(document.visibilityState==="hidden")resetPtrs()};
  document.addEventListener("visibilitychange",onHide);
  window.addEventListener("blur",resetPtrs);

  /* x,y は画面の点、bx,by は本の座標 */
  async function tap(x,y,bx,by){
    if(TEXT){
      const i=spread?(bx>=ox+W?cur:cur+1):cur,px=spread?(bx>=ox+W?bx-ox-W:bx-ox):bx-ox;
      const pgo=PG.pages[i];
      if(pgo){const l=pgo.links.find(l=>px>=l.x0&&px<=l.x1&&by>=l.y0&&by<=l.y1);if(l&&l.page!=null){jump(l.page);return}}
      if(x<SW*.34){ui(false);turn(1);return}
      if(x>SW*.66){ui(false);turn(-1);return}
      ui(host.classList.contains("ui-off"));return;
    }
    /* 目次などのページ内リンク */
    const hit=spread?(bx>=ox+W?{i:cur,px:bx-ox-W}:{i:cur+1,px:bx-ox}):{i:cur,px:bx-ox};
    if(LTR)hit.px=W-hit.px;
    const py=by-oy;
    if(hit.i<N&&hit.px>=0&&hit.px<=W&&py>=0&&py<=H){
      const to=await linkAt(hit.i,crop.x+hit.px/W*crop.w,crop.y+py/H*crop.h);
      if(to!=null){jump(to);return}
    }
    /* 左右の端はページめくり（拡大中は端を狭く）。真ん中のダブルタップで拡大／元に戻す */
    const edge=Z>1?.28:.34;
    if(x<SW*edge){lastTap=null;ui(false);turn(1);return}
    if(x>SW*(1-edge)){lastTap=null;ui(false);turn(-1);return}
    const now=performance.now();
    clearTimeout(uiT);
    if(lastTap&&now-lastTap.t<350&&Math.hypot(x-lastTap.x,y-lastTap.y)<40){lastTap=null;setZoom(Z>1?1:(fitH()||2),x,y,true);return}
    lastTap={t:now,x,y};
    /* 1回だけのタップならメニュー（上下の帯）を出し入れ */
    uiT=setTimeout(()=>{lastTap=null;ui(host.classList.contains("ui-off"))},330);
  }
  async function linkAt(i,u,v){
    try{
      let a=annots.get(i);
      if(!a){const p=await doc.getPage(i+1);const vp=p.getViewport({scale:1});a={vp,list:(await p.getAnnotations()).filter(o=>o.subtype==="Link"&&o.dest)};annots.set(i,a)}
      const X=a.vp.viewBox[0]+u*a.vp.width,Y=a.vp.viewBox[3]-v*a.vp.height;
      const o=a.list.find(o=>{const r=o.rect;return X>=Math.min(r[0],r[2])-2&&X<=Math.max(r[0],r[2])+2&&Y>=Math.min(r[1],r[3])-2&&Y<=Math.max(r[1],r[3])+2});
      if(!o)return null;
      return await destIndex(o.dest);
    }catch(err){return null}
  }
  async function destIndex(dest){
    if(typeof dest==="string")dest=await doc.getDestination(dest);
    if(!Array.isArray(dest))return null;
    const ref=dest[0];
    return typeof ref==="number"?ref:await doc.getPageIndex(ref);
  }

  bNext.addEventListener("click",()=>turn(1));
  bPrev.addEventListener("click",()=>turn(-1));
  range.addEventListener("input",()=>{const i=norm(+range.value-1);const a=i+1,b=spread&&i+2<=N?i+2:0;pg.textContent=(b?a+"–"+b:a)+" / "+N});
  range.addEventListener("change",()=>jump(+range.value-1));
  tocSel.addEventListener("change",async()=>{if(TEXT){const h=PG.heads[+tocSel.value];tocSel.value="";if(h)jump(h.page);return}const o=outline[+tocSel.value];tocSel.value="";if(!o)return;const i=await destIndex(o.dest).catch(()=>null);if(i!=null)jump(i)});
  const onKey=e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||/^(INPUT|SELECT|TEXTAREA)$/.test((e.target&&e.target.tagName)||""))return;
    if(e.key==="+"||e.key===";"||e.key==="="){e.preventDefault();TEXT?changeFont(1):stepZoom(1);return}
    if(e.key==="-"||e.key==="_"){e.preventDefault();TEXT?changeFont(-1):stepZoom(-1);return}
    if(e.key==="0"){e.preventDefault();TEXT?changeFont(0,fsDefault()):setZoom(1);return}
    const NK=LTR?"ArrowRight":"ArrowLeft",PK=LTR?"ArrowLeft":"ArrowRight";
    if(e.key===NK||e.key==="PageDown"||(e.key===" "&&!e.shiftKey)){e.preventDefault();turn(1)}
    else if(e.key===PK||e.key==="PageUp"||(e.key===" "&&e.shiftKey)){e.preventDefault();turn(-1)}
    else if(e.key==="Home"){e.preventDefault();jump(0)}
    else if(e.key==="End"){e.preventDefault();jump(N-1)}
  };
  document.addEventListener("keydown",onKey);
  let rt=0;const onResize=()=>{clearTimeout(rt);rt=setTimeout(()=>{finishAnim();layout()},120)};
  window.addEventListener("resize",onResize);
  const ro=window.ResizeObserver?new ResizeObserver(onResize):null;if(ro)ro.observe(stage);

  /* ---- 朗読（ブラウザに入っている日本語の読み上げの声で読む） ----
     本文データ（files/text-xxx.json）を文ごとに区切って読み、読んでいる所に合わせてページをめくり、
     読んでいる行の右に細い印を付ける。ルビのある所はルビで読む。読みまちがえやすい語は YOMI で読みを直す。
     一時停止は止めて、つづきはその文の頭から（Android の一時停止がうまく働かないため）。
     読んでいるあいだは画面が消えないようにする（Wake Lock） */
  const SS=window.speechSynthesis,canSpeak=!!(SS&&window.SpeechSynthesisUtterance);
  const RATES=[.8,.9,1,1.15,1.3,1.5];
  const YOMI_ALL=[["女将","おかみ"]];
  const YOMI={hiroikafu:[["道正","みちまさ"],["宇佐美","うさみ"],["精一郎","せいいちろう"],["家譜考","かふこう"],["忠家","ただいえ"],["忠宣","ただのぶ"],["清應","きよまさ"],["忠起","ただおき"],["定行","さだゆき"],["景勝","かげかつ"],["鷹山","ようざん"],["関興庵","かんこうあん"],["幸徳院","こうとくいん"],["琵琶島","びわじま"],["大小姓","おおごしょう"],["侍組","さむらいぐみ"],["空覚","くうかく"]],kaishu:[["海舟","かいしゅう"],["安芳","やすよし"],["麟太郎","りんたろう"],["小吉","こきち"],["修一","しゅういち"],["王子権現","おうじごんげん"],["直心影流","じきしんかげりゅう"],["島田虎之助","しまだとらのすけ"],["広徳寺","こうとくじ"],["牛島","うしじま"],["本所","ほんじょ"],["瓦解","がかい"],["恭順","きょうじゅん"],["永井青崖","ながいせいがい"],["損料","そんりょう"],["田町","たまち"],["小普請","こぶしん"],["徳利","とっくり"],["吉井幸輔","よしいこうすけ"],["吉之助","きちのすけ"],["操練所","そうれんじょ"],["龍馬","りょうま"],["おいどん","おいどん"],["小楠","しょうなん"],["引っ切り下駄","ひっきりげた"],["新門辰五郎","しんもんたつごろう"],["辰五郎","たつごろう"],["鉄太郎","てつたろう"],["熊次郎","くまじろう"],["村田新八","むらたしんぱち"],["桐野利秋","きりのとしあき"],["札の辻","ふだのつじ"],["田町","たまち"],["付け木","つけぎ"],["寛永寺","かんえいじ"],["鳶","とび"],["金扇","きんせん"],["大慈院","だいじいん"],["お芳","およし"],["彰義隊","しょうぎたい"],["山王台","さんのうだい"],["丁汝昌","ていじょしょう"],["威海衛","いかいえい"],["定遠","ていえん"],["鎮遠","ちんえん"],["伊東祐亨","いとうゆうこう"],["健吉","けんきち"],["行蔵","こうぞう"],["毀誉","きよ"],["咸臨丸","かんりんまる"],["諭吉","ゆきち"],["摂津守","せっつのかみ"],["順動丸","じゅんどうまる"],["家茂","いえもち"],["昭徳院","しょうとくいん"],["仙台平","せんだいひら"],["天保山","てんぽうざん"],["小栗上野介","おぐりこうずけのすけ"],["忠順","ただまさ"],["権田村","ごんだむら"],["烏川","からすがわ"],["船渠","せんきょ"],["ポーハタン","ぽーはたん"],["上様日和","うえさまびより"],["沼津","ぬまづ"],["本多佐渡守","ほんださどのかみ"],["秣","まぐさ"],["猟官","りょうかん"],["牧之原","まきのはら"],["巣鴨","すがも"],["駿府","すんぷ"],["従道","つぐみち"],["糸子","いとこ"],["兵児帯","へこおび"],["筒袖","つつそで"],["木下川","きねがわ"],["浄光寺","じょうこうじ"],["南洲","なんしゅう"],["毀誉","きよ"],["皮相","ひそう"],["千載","せんざい"],["知己","ちき"],["宿んし","やどんし"],["横井小楠","よこいしょうなん"],["春嶽","しゅんがく"],["常盤橋","ときわばし"],["堯舜","ぎょうしゅん"],["四海","しかい"],["士道忘却","しどうぼうきゃく"],["沼山津","ぬやまづ"],["鵯","ひよどり"],["元氷川","もとひかわ"],["千葉","ちば"],["容堂","ようどう"],["鯨海酔侯","げいかいすいこう"],["瓢箪","ひょうたん"],["亀山社中","かめやましゃちゅう"],["近江屋","おうみや"],["地球儀","ちきゅうぎ"],["オロシャ","おろしゃ"],["佐久間象山","さくましょうざん"],["象山","しょうざん"],["海舟書屋","かいしゅうしょおく"],["木挽町","こびきちょう"],["松代","まつしろ"],["蟄居","ちっきょ"],["河上彦斎","かわかみげんさい"],["木屋町","きやまち"],["百日紅","さるすべり"],["陸奥宗光","むつむねみつ"],["陸奥","むつ"],["羅針盤","らしんばん"],["夾竹桃","きょうちくとう"],["西ケ原","にしがはら"],["藤田東湖","ふじたとうこ"],["東湖","とうこ"],["斉昭","なりあき"],["正気の歌","せいきのうた"],["夷狄","いてき"],["梁","はり"],["岡田以蔵","おかだいぞう"],["以蔵","いぞう"],["武市半平太","たけちはんぺいた"],["天誅","てんちゅう"],["寺町","てらまち"],["紀尾井坂","きおいざか"],["紀尾井町","きおいちょう"],["清水谷","しみずだに"],["大久保","おおくぼ"],["月照","げっしょう"],["城山","しろやま"],["霞が関","かすみがせき"],["抵当","ていとう"],["大村益次郎","おおむらますじろう"],["村田蔵六","むらたぞうろく"],["蕃書調所","ばんしょしらべしょ"],["緒方洪庵","おがたこうあん"],["石州口","せきしゅうぐち"],["彰義隊","しょうぎたい"],["木屋町","きやまち"],["木戸孝允","きどたかよし"],["桂小五郎","かつらこごろう"],["幾松","いくまつ"],["蛤御門","はまぐりごもん"],["出石","いずし"],["菰","こも"],["松平春嶽","まつだいらしゅんがく"],["春嶽","しゅんがく"],["羽二重","はぶたえ"],["大久保一翁","おおくぼいちおう"],["常盤橋","ときわばし"],["勝小吉","かつこきち"],["小吉","こきち"],["夢酔","むすい"],["夢酔独言","むすいどくげん"],["男谷","おだに"],["麻幹","おがら"],["鉄舟","てっしゅう"],["山岡鉄太郎","やまおかてつたろう"],["益満休之助","ますみつきゅうのすけ"],["全生庵","ぜんしょうあん"],["和宮","かずのみや"],["唐織","からおり"],["空蝉","うつせみ"],["土御門藤子","つちみかどふじこ"],["天璋院","てんしょういん"],["塔ノ沢","とうのさわ"],["田中正造","たなかしょうぞう"],["渡良瀬川","わたらせがわ"],["雲龍寺","うんりゅうじ"],["保木間","ほきま"],["押出し","おしだし"],["中浜万次郎","なかはままんじろう"],["万次郎","まんじろう"],["鳥島","とりしま"],["弓町","ゆみちょう"],["江川太郎左衛門","えがわたろうざえもん"],["江川英龍","えがわひでたつ"],["韮山","にらやま"],["台場","だいば"],["御殿山","ごてんやま"],["反射炉","はんしゃろ"],["兵糧","ひょうろう"],["渡辺崋山","わたなべかざん"],["崋山","かざん"],["高野長英","たかのちょうえい"],["長英","ちょうえい"],["蛮社の獄","ばんしゃのごく"],["鳥居","とりい"],["沢三伯","さわさんぱく"],["青山百人町","あおやまひゃくにんちょう"],["田町","たまち"]],tsurumi:[["米饅頭","よねまんじゅう"],["間の宿","あいのしゅく"],["問屋場","といやば"],["御鷹匠","おたかじょう"],["御鷹場","おたかば"],["御鷹","おたか"],["鷹匠","たかじょう"],["御鳥見","おとりみ"],["吾平","ごへい"],["漱斉","そうさい"],["仙岳","せんがく"],["成願寺","じょうがんじ"],["菅沢","すがさわ"],["潮田","うしおだ"],["矢向","やこう"],["新羽","にっぱ"],["渡田","わたりだ"],["生麦","なまむぎ"],["六郷","ろくごう"],["さだ屋","さだや"],["二見台","ふたみだい"],["建功寺","けんこうじ"],["勘解由","かげゆ"],["象限儀","しょうげんぎ"],["推歩","すいほ"],["至時","よしとき"],["忠敬","ただたか"],["黒江町","くろえちょう"],["十返舎一九","じっぺんしゃいっく"],["十返舎","じっぺんしゃ"],["御猪狩風","おいかりかぜ"],["市九","いちく"],["回向院","えこういん"],["耕書堂","こうしょどう"],["富之助","とみのすけ"],["塵劫記","じんこうき"],["北方","きたかた"],["欠け珠","かけだま"],["束脩","そくしゅう"],["俵杉算","たわらすぎざん"],["神保小路","じんぼうこうじ"],["仁平","にへい"],["台町","だいまち"],["三度飛脚","さんどびきゃく"],["鈴三つ","すずみっつ"],["女衒","ぜげん"],["雷電","らいでん"],["岡場所","おかばしょ"],["隠し売女","かくしばいじょ"],["相模","さがみ"],["芝蘭堂","しらんどう"],["大槻玄沢","おおつきげんたく"],["玄沢","げんたく"],["吉雄耕牛","よしおこうぎゅう"],["解体新書","かいたいしんしょ"],["良沢","りょうたく"],["淳庵","じゅんあん"],["髪置き","かみおき"],["紅毛","こうもう"],["長松","ちょうまつ"],["新宿村","しんじゅくむら"],["新宿","しんじゅく"],["為造","ためぞう"],["極印船","ごくいんせん"],["極印","ごくいん"],["干なまこ","ほしなまこ"],["御菜八ヶ浦","おさいはっかうら"],["御菜","おさい"],["運上","うんじょう"],["善太","ぜんた"],["子安","こやす"],["お民","おたみ"],["権六","ごんろく"],["惣兵衛","そうべえ"],["升屋","ますや"],["兜塚","かぶとづか"],["水帳","みずちょう"],["除地","じょち"],["渡守","わたしもり"],["上末吉","かみすえよし"],["末吉","すえよし"],["小倉","おぐら"],["作場","さくば"],["白鷺","しらさぎ"],["藪入り","やぶいり"],["目板","めいた"],["網子","あみこ"],["熊吉","くまきち"],["獅子ケ谷","ししがや"],["駒岡","こまおか"],["溜井","ためい"],["宝永","ほうえい"],["谷戸","やと"],["竜の背","りゅうのせ"],["池守","いけもり"],["乙松","おとまつ"],["久米島","くめじま"],["琉球","りゅうきゅう"],["芭蕉","ばしょう"],["大和","やまと"],["宝暦","ほうれき"],["遠州","えんしゅう"],["楽人","がくにん"],["旗守","はたもり"],["左内","さない"],["左門","さもん"],["直次","なおじ"],["白幡","しらはた"],["馬之丞","うまのじょう"],["梶の葉","かじのは"],["柏木","かしわぎ"],["香取屋","かとりや"],["旗指物","はたさしもの"],["矢立","やたて"],["西寺尾","にしてらお"],["痢病","りびょう"],["阿久和","あくわ"],["上総屋","かずさや"],["佐賀町","さがちょう"],["鉄五郎","てつごろう"],["彦八","ひこはち"],["以蔵","いぞう"],["矢部町","やべちょう"],["羽田","はねだ"],["苫","とま"],["永代橋","えいたいばし"],["佐吉","さきち"],["正法寺","しょうほうじ"],["山谷","さんや"],["拍子木","ひょうしぎ"],["見料","けんりょう"],["元締め","もとじめ"],["屠蘇","とそ"],["角樽","つのだる"],["藁沓","わらぐつ"],["浅蜊","あさり"],["半纏","はんてん"],["紙縒り","こより"],["草双紙","くさぞうし"],["貸本屋","かしほんや"],["三笑亭可楽","さんしょうていからく"],["可楽","からく"],["又五郎","またごろう"],["留吉","とめきち"],["伊之助","いのすけ"],["虎渓三笑","こけいさんしょう"],["虎渓","こけい"],["慧遠","えおん"],["廬山","ろざん"],["声色","こわいろ"],["團十郎","だんじゅうろう"],["成田屋","なりたや"],["越ヶ谷","こしがや"],["馬喰町","ばくろちょう"],["黄楊","つげ"],["東両国","ひがしりょうごく"],["安太","やすた"],["安坊","やすぼう"],["喜三郎","きさぶろう"],["おすぎ","おすぎ"],["三本目","さんぼんめ"],["托鉢","たくはつ"],["鏡餅","かがみもち"],["肩車","かたぐるま"],["木っ端","こっぱ"],["棟梁","とうりょう"],["徳次","とくじ"],["熊蔵","くまぞう"],["賭場","とば"],["胴元","どうもと"],["丁半","ちょうはん"],["賽","さい"],["箍","たが"],["盆","ぼん"]]};
  const yomi=YOMI_ALL.concat(YOMI[opt.key]||[]).sort((a,b)=>b[0].length-a[0].length);
  const fixRead=t=>{for(const [a,b] of yomi)if(t.includes(a))t=t.split(a).join(b);return t.replace(/[＊*]/g,"")};
  const cmpPos=(a,b)=>a[0]-b[0]||a[1]-b[1];
  const chunkCache=new Map();
  /* ブロックを読む単位に分ける：{t:読む文, u:始まりの単位番号, pre/post:前後の間（ミリ秒）} */
  function chunksOf(k){
    if(chunkCache.has(k))return chunkCache.get(k);
    const b=TEXT.blocks[k]||[];let out=[];
    if(b[0]==="h")out=[{t:b[1].join("。　")+"。",u:0,pre:900,post:1300}];
    else if(b[0]==="s")out=[{t:"",u:0,pre:1500}];
    else if(b[0]==="g")out=[{t:"",u:0,pre:600}];
    else if(b[0]==="p"){
      const sp=window.Tate.speech(b[2]||""),S=sp.s,cuts=[0];
      const END="。！？!?",CLOSE="」』）)";
      for(let j=0;j<S.length;j++){
        let e=-1;
        if(END.includes(S[j])){e=j+1;while(e<S.length&&CLOSE.includes(S[e]))e++}
        else if(S[j]==="」"||S[j]==="』")e=j+1;
        if(e>0&&e<S.length&&e>cuts[cuts.length-1]){cuts.push(e);j=e-1}
      }
      cuts.push(S.length);
      /* 長すぎる文は読点で分ける（長い文を一度に渡すと途中で止まるブラウザがあるため） */
      const segs=[];
      for(let q=0;q+1<cuts.length;q++){
        let a=cuts[q];const z=cuts[q+1];
        const ML=maxLen();
        while(z-a>ML){const r=S.lastIndexOf("、",a+ML);const m=r>a+20?r+1:a+ML;segs.push([a,m]);a=m}
        segs.push([a,z]);
      }
      for(const [a,z] of segs){
        const t=S.slice(a,z);if(!t.trim())continue;
        let u=0;while(u<sp.off.length&&sp.off[u]<a)u++;
        /* 文と文のあいだに、人が息をつくくらいの間。読点で切ったところは短く */
        out.push({t,u,post:/[。！？!?」』）)]\s*$/.test(t)?320:90});
      }
      if(out.length){
        out[out.length-1].post=/^[「『]/.test(S)?520:700;   /* 段落の終わり（会話の行は少し短く） */
        if(/^[「『]/.test(S))out[0].pre=150;
      }
    }
    chunkCache.set(k,out);return out;
  }
  function jaVoices(){try{return SS.getVoices().filter(v=>/^ja/i.test(v.lang)||/日本語|Japanese/i.test(v.name))}catch(e){return[]}}
  /* 朗読者は男性の声（本人の指示、2026-12-04）。端末に入っている声のうち、男性で、なめらかな声（Natural・拡張など）を先に。
     Edge の Keita・Daichi・Naoki（Natural）、iPhone・Mac の Otoya・Hattori、Android の ja-jp-x-jac・jad など */
  const MALE=/Keita|Daichi|Naoki|Otoya|Hattori|Ichiro|Takumi|Shinji|Kenta|男性|\bmale\b|ja-jp-x-(jac|jad)/i;
  const FEMALE=/Kyoko|O-?ren|Nanami|Aoi|Mayu|Shiori|Haruka|Ayumi|Sayaka|Mizuki|Hina|Google 日本語|女性|female|ja-jp-x-(htm|jab)/i;
  const isMale=v=>!!v&&MALE.test(v.name)&&!FEMALE.test(v.name);
  function voiceRank(v){let r=0;if(isMale(v))r-=10;else if(FEMALE.test(v.name))r+=10;if(/Natural|Online|Neural|Premium|Enhanced|拡張|プレミアム/i.test(v.name))r-=5;return r}
  const sortedVoices=()=>jaVoices().sort((a,b)=>voiceRank(a)-voiceRank(b));
  function pickVoice(){
    const vs=sortedVoices(),saved=store.get("book:ttsVoice2");
    return vs.find(v=>v.name===saved)||vs[0]||null;
  }
  /* 一度に渡す長さ：Chrome の Google の声は長いと途中で止まるので短めに。ほかは長めのほうが抑揚が自然 */
  const maxLen=()=>{const v=pickVoice();return v&&/Google/i.test(v.name)?90:160};
  if(canSpeak)try{SS.getVoices()}catch(e){}
  function ttsUi(){
    ttsBox.classList.toggle("on",tts.on);
    tPlay.textContent=!tts.on?"朗読":tts.paused?"▶ つづき":"Ⅱ 休む";
    tPlay.setAttribute("aria-label",!tts.on?"このページから朗読する":tts.paused?"朗読のつづき":"朗読を一時停止");
    tPlay.title=tPlay.getAttribute("aria-label");
    tRate.textContent="速さ "+tts.rate.toFixed(1);tRate.setAttribute("aria-label","読む速さ "+tts.rate.toFixed(1)+"倍");
  }
  async function wake(on){
    try{
      if(on&&!tts.lock&&navigator.wakeLock){tts.lock=await navigator.wakeLock.request("screen");tts.lock.addEventListener("release",()=>{tts.lock=null})}
      else if(!on&&tts.lock){const l=tts.lock;tts.lock=null;await l.release()}
    }catch(e){}
  }
  const onVis=()=>{if(document.visibilityState==="visible"&&tts.on&&!tts.paused)wake(true)};
  document.addEventListener("visibilitychange",onVis);
  const voiceLabel=v=>v.name.replace(/^Microsoft\s+/,"").replace(/\s*[-–(（].*$/,"").trim()||v.name;
  function silence(){tts.seq++;clearTimeout(tts.timer);clearTimeout(tts.restartT);try{if(SS.speaking||SS.pending)SS.cancel()}catch(e){}}
  /* いま読む文（ブロックの終わりなら次のブロックへ） */
  function curChunk(){
    while(TEXT&&tts.k<TEXT.blocks.length){const cs=chunksOf(tts.k);if(tts.c<cs.length)return cs[tts.c];tts.k++;tts.c=0}
    return null;
  }
  function nextPos(){
    const cs=chunksOf(tts.k);
    return tts.c+1<cs.length?[tts.k,cs[tts.c+1].u]:[tts.k+1,0];
  }
  /* 読んでいる所がいまのページになければ、めくる */
  function follow(pos){
    tts.mark={a:pos,b:nextPos()};
    if(!PG)return;
    const p=PG.find(pos),vis=spread?[cur,cur+1]:[cur];
    if(vis.includes(p)||flip||(drag&&drag.on)){if(!anim)draw();return}
    tts.auto=true;
    if(p===cur+step()&&!anim)turn(1);else jump(p);
  }
  function speakNow(ch){
    const my=++tts.seq;
    if(!ch.t){tts.timer=setTimeout(()=>{if(my===tts.seq)advance()},ch.post||0);return}
    const u=new SpeechSynthesisUtterance(fixRead(ch.t));
    u.lang="ja-JP";const v=pickVoice();if(v)u.voice=v;u.rate=tts.rate;
    u.onend=()=>{if(my!==tts.seq)return;tts.timer=setTimeout(()=>{if(my===tts.seq)advance()},ch.post||120)};
    u.onerror=e=>{
      if(my!==tts.seq)return;
      if(e&&(e.error==="interrupted"||e.error==="canceled"))return;
      if(e&&e.error==="not-allowed"){ttsStop();say("朗読を始められませんでした。もう一度「朗読」を押してください",5000);return}
      tts.timer=setTimeout(()=>{if(my===tts.seq)advance()},300);
    };
    tts.u=u;
    try{SS.speak(u)}catch(e){ttsStop();say("この端末では朗読が使えないようです",5000)}
  }
  /* now：ボタンを押した直後は、iPhone の決まりで間をおかずにすぐ話しはじめる */
  function speakNext(now){
    clearTimeout(tts.timer);
    if(!tts.on||tts.paused||closed)return;
    const ch=curChunk();
    if(!ch){ttsStop();say("おしまいまで読みました",4000);return}
    follow([tts.k,ch.u]);
    if(now||!ch.pre)speakNow(ch);
    else{const my=++tts.seq;tts.timer=setTimeout(()=>{if(my===tts.seq)speakNow(ch)},ch.pre)}
  }
  function advance(){tts.c++;speakNext(false)}
  /* 位置 pos（[ブロック, 単位]）から読む。表紙・目次からなら本文の初めから */
  function ttsStart(pos,now){
    if(!TEXT)return;
    if(!pos||pos[0]<0){const pg=PG&&PG.pages.find(p=>!p.cover&&p.start&&p.start[0]>=0);pos=pg?pg.start:[0,0]}
    const cs=chunksOf(pos[0]);let c=0;
    for(let j=0;j<cs.length;j++)if(cs[j].u<=pos[1])c=j;
    silence();
    tts.k=pos[0];tts.c=c;tts.on=true;tts.paused=false;tts.cur=cur;
    if(!tts.toldVoice){
      tts.toldVoice=true;const v=pickVoice();
      if(!v)say("声が出ないときは、端末の設定で日本語の読み上げの声を入れてください",6000);
      else if(!isMale(v))say("この端末には男性の日本語の声がないようです。iPhone は「設定」→「アクセシビリティ」→「リーダーと読み上げ」（古い iPhone は「読み上げコンテンツ」）→「声」→「日本語」で Otoya（拡張）を、パソコンは Edge で開くと自然な男性の声（Keita）で読めます",9000);
      else say("声："+voiceLabel(v),2500);
    }
    wake(true);ttsUi();speakNext(now!==false);
  }
  function ttsStop(quiet){
    if(!tts.on&&!quiet)return;
    silence();tts.on=false;tts.paused=false;tts.mark=null;wake(false);
    if(!closed){ttsUi();draw()}
  }
  function ttsMoved(){
    if(tts.paused){
      /* 休んでいるあいだにめくったら、つづきはそのページから */
      const pg=PG&&PG.pages[cur];if(!pg)return;
      let pos=pg.start;if(!pos||pos[0]<0){const q=PG.pages.find(p=>!p.cover&&p.start&&p.start[0]>=0);pos=q?q.start:[0,0]}
      const cs=chunksOf(pos[0]);let c=0;for(let j=0;j<cs.length;j++)if(cs[j].u<=pos[1])c=j;
      tts.k=pos[0];tts.c=c;tts.mark=null;return;
    }
    silence();
    tts.restartT=setTimeout(()=>{if(tts.on&&!tts.paused&&PG&&PG.pages[cur])ttsStart(PG.pages[cur].start,false)},700);
  }
  tPlay.addEventListener("click",()=>{
    if(!tts.on){const pg=PG&&PG.pages[cur];ttsStart(pg?pg.start:null,true);return}
    if(tts.paused){tts.paused=false;wake(true);ttsUi();speakNext(true);return}
    tts.paused=true;silence();wake(false);ttsUi();
  });
  tStop.addEventListener("click",()=>ttsStop());
  tRate.addEventListener("click",()=>{
    let i=RATES.findIndex(r=>Math.abs(r-tts.rate)<.01);i=(i+1)%RATES.length;
    tts.rate=RATES[i];store.set("book:ttsRate2",String(tts.rate));ttsUi();
    if(tts.on&&!tts.paused){silence();speakNext(true)}
  });
  tVoice.addEventListener("click",()=>{
    const vs=sortedVoices();
    if(!vs.length){say("この端末には、ほかの日本語の声がありません",4000);return}
    const nowV=pickVoice(),i=Math.max(0,vs.findIndex(v=>nowV&&v.name===nowV.name)),nv=vs[(i+1)%vs.length];
    store.set("book:ttsVoice2",nv.name);chunkCache.clear();say("声："+voiceLabel(nv),3000);
    if(tts.on&&!tts.paused){silence();speakNext(true)}
  });
  /* 読んでいる行の右に細い印 */
  function markLines(){
    const vis=spread?[[cur,ox+W],[cur+1,ox]]:[[cur,ox]],a=tts.mark.a,b=tts.mark.b;
    ctx.save();ctx.fillStyle="rgba(190,110,30,.6)";
    for(const [i,x0] of vis){
      const pg=PG.pages[i];if(!pg||pg.cover)continue;
      const ls=pg.lines.filter(l=>l.kind==="t"&&l.pos&&l.items.length);
      ls.forEach((l,j)=>{
        const nxt=j+1<ls.length?ls[j+1].pos:(PG.pages[i+1]&&PG.pages[i+1].start)||[1e9,0];
        if(cmpPos(l.pos,b)>=0||cmpPos(nxt,a)<=0)return;
        const sz=l.size,it0=l.items[0],it1=l.items[l.items.length-1];
        const y0=oy+PG.P.mt+it0.y*sz,y1=oy+PG.P.mt+(it1.y+(it1.u.adv||1))*sz;
        ctx.fillRect(x0+l.x+sz*.68,y0,Math.max(2,sz*.09),y1-y0);
      });
    }
    ctx.restore();
  }

  /* ---- 読み込み ---- */
  let outline=[],task=null;
  /* 本文データがあれば本文モード、なければ PDF */
  const tateP=window.Tate?Promise.resolve():new Promise((res,rej)=>{const s=document.createElement("script");s.src="tate.js?v=6";s.onload=res;s.onerror=rej;document.head.append(s)});
  (opt.text?Promise.all([fetch(opt.text).then(r=>{if(!r.ok)throw 0;return r.json()}),tateP]).then(([data])=>data):Promise.reject()).then(data=>{
    if(closed)return;
    TEXT=data;doc={text:true};
    if(opt.cover)coverImg=new Promise(res=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>res(null);im.src=opt.cover});
    fontsReady=loadFonts(data);
    stage.classList.add("text-mode");
    ttsBox.hidden=!canSpeak;ttsUi();
    msg.remove();setTimeout(()=>{if(!closed)ui(false)},2600);
    zIn.setAttribute("aria-label","文字を大きく");zOut.setAttribute("aria-label","文字を小さく");zVal.setAttribute("aria-label","文字の大きさを元に戻す");
    zIn.title="文字を大きく";zOut.title="文字を小さく";zVal.title="文字の大きさを元に戻す";
    W=0;layout();
    zVal.textContent=Math.round(FS/fsDefault()*100)+"%";zOut.disabled=FS<=FSTEPS[0];zIn.disabled=FS>=FSTEPS[FSTEPS.length-1];
  }).catch(()=>{if(!closed&&!TEXT)startPdf()});
  /* 明朝体：Mac・iPhone・Windows は本体の明朝体。ないとき（Android など）は Noto Serif JP を読み込む */
  function loadFonts(data){
    const T=window.Tate,chars=T.allChars(data);
    /* その書体が本体にあるか：英数字の幅が既定の書体と違えばある */
    const mc=document.createElement("canvas").getContext("2d"),probe="abcdefghijklmnopqrstuvwxyzABCDEFGHIJ0123456789";
    const wOf=f=>{mc.font="40px "+f;return mc.measureText(probe).width};
    const has=f=>wOf(f+",monospace")!==wOf("monospace")||wOf(f+",sans-serif")!==wOf("sans-serif");
    const local=["Hiragino Mincho ProN","Yu Mincho","YuMincho","Noto Serif CJK JP","Source Han Serif JP","IPAexMincho"].some(f=>has('"'+f+'"'));
    if(!local&&!document.getElementById("noto-serif-jp")){
      const l=document.createElement("link");l.id="noto-serif-jp";l.rel="stylesheet";
      l.href="https://fonts.googleapis.com/css2?family=Noto+Serif+JP:wght@400;600&display=swap";document.head.append(l);
    }
    let late=false;
    const done=Promise.all([document.fonts.load(T.font(16),chars),document.fonts.load(T.font(16,true),chars)]).catch(()=>{});
    /* 6秒待っても読み込めなければいったん手持ちの書体で描き、読み込めたら描き直す */
    done.then(()=>{if(late&&!closed){gen++;for(const e of cache.values())if(e.c)e.c.width=0;cache.clear();prefetch();draw()}});
    return Promise.race([done,new Promise(r=>setTimeout(()=>{late=true;r()},6000))]);
  }
  function startPdf(){
  loadLib().then(lib=>{
    if(closed)return;
    task=lib.getDocument({url:opt.src,isEvalSupported:false});
    return task.promise;
  }).then(async d=>{
    if(!d||closed)return;
    doc=d;N=d.numPages;range.max=String(N);
    const p=await d.getPage(1),v=p.getViewport({scale:1});
    await findCrop();if(closed)return;
    ratio=(v.height*crop.h)/(v.width*crop.w);
    msg.remove();setTimeout(()=>{if(!closed)ui(false)},2600);W=0;layout();cur=norm(cur);if(Z>1)toStart();setZoom(Z,null,null,true);changed();
    try{
      const ol=await d.getOutline();
      if(ol&&ol.length){
        const flat=[];const walk=(a,dep)=>a.forEach(o=>{if(o.dest)flat.push({t:"　".repeat(dep)+o.title,dest:o.dest});if(o.items&&dep<1)walk(o.items,dep+1)});walk(ol,0);
        outline=flat;
        const o0=mk("option",null,"目次");o0.value="";tocSel.append(o0);
        flat.forEach((o,i)=>{const op=mk("option",null,o.t);op.value=String(i);tocSel.append(op)});
        tocSel.hidden=!flat.length;
      }
    }catch(err){}
  }).catch(()=>{if(!closed){msg.textContent="読み込めませんでした。上の「PDFで開く」からお読みください。"}});
  }
  requestAnimationFrame(()=>{if(TEXT||doc)layout()});

  return{close(){
    ttsStop(true);closed=true;finishAnim();document.removeEventListener("visibilitychange",onVis);
    document.removeEventListener("visibilitychange",onHide);window.removeEventListener("blur",resetPtrs);
    document.removeEventListener("keydown",onKey);window.removeEventListener("resize",onResize);if(ro)ro.disconnect();
    for(const e of cache.values())if(e.c)e.c.width=0;
    cache.clear();clearTimeout(zT);clearTimeout(uiT);host.classList.remove("ui-off");clearTimeout(hintT);try{if(task)task.destroy()}catch(e){}
  }};
}
window.BookReader={open};
})();
