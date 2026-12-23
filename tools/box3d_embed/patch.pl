my($src,$css,$out)=@ARGV; local $/;
open F,'<:raw',$src;$_=<F>;close F; open F,'<:raw',$css;my $c=<F>;close F;
sub r{my($a,$b)=@_;my $n=0;my $i=0;$n++ while(($i=index($_,$a,$i))>=0 && ++$i);die "match $n: $a\n" if $n!=1;$i=index($_,$a);substr($_,$i,length $a)=$b;}
r("\@media (max-width:760px){.panel{left:12px", "\@media (max-width:760px){.panel{left:12px");
my $i=index($_,'</style></head>');die if $i<0;substr($_,$i,0)=$c;
r('<div class="loading" id="loading">','<div id="cap" aria-live="polite"></div><div class="loading" id="loading">');
r("(async()=>{\nconst \$=i=>document.getElementById(i),cv=\$('c'),q=new URLSearchParams(location.search),","(async()=>{\nconst \$=i=>document.getElementById(i),cv=\$('c'),q=new URLSearchParams(location.search),EM=q.has('embed'),CUT=q.has('cutout'),");
r("const CAM={assembled","if(EM){document.body.classList.add('embed');if(q.has('shot'))document.body.classList.add('shot');if(CUT)document.body.classList.add('cut');\$('loading').textContent='3D 瓜盒載入中…';const nm=()=>{const N=innerWidth<=620?{assembled:'外觀',inside:'內層',explode:'爆炸圖',reuse:'新功能',steps:'變喇叭'}:{assembled:'完整外觀',inside:'抽出內層',explode:'分層爆炸圖',reuse:'拆開後功能',steps:'變喇叭動畫'};for(const k in N)document.querySelector(`[data-mode=\${k}]`).textContent=N[k]};nm();addEventListener('resize',nm)}\nconst CAM={assembled");
r("await DG3D(cv,{k:6,raw:1})","await DG3D(cv,{k:6,raw:1,alpha:CUT})");
r("antialias: true, preserveDrawingBuffer: true }","antialias: true, alpha: !!opt.alpha, preserveDrawingBuffer: true }");
r("S.background = new T.Color('#EFE9DB');","if (!opt.alpha) S.background = new T.Color('#EFE9DB');");
r("rt=mob?0:360,top=mob?(unf?h*.26+90:80):unf?30:0,bot=mob?h*.45:0,","rt=mob||EM?0:360,top=EM?(CUT?0:mob?44:14):mob?(unf?h*.26+90:80):unf?30:0,bot=EM?(q.has('shot')?0:mob?68:104):mob?h*.45:0,");
r("const rt=innerWidth<=760?8:360;","const rt=EM||innerWidth<=760?8:360;");
r("addEventListener('wheel',e=>{e.preventDefault()","addEventListener('wheel',e=>{if(EM&&!e.ctrlKey)return;e.preventDefault()");
r("if(r)r.value=ste.t/TOT*1000}","if(r)r.value=ste.t/TOT*1000;if(EM&&n>0)\$('cap').innerHTML=`<i>\${n}</i>\${['打開蓋子','抽出內層','撕插槽、壓嘴巴','蓋回蓋子','插上手機','撕下杯墊放飲料','罐座變收納座'][n-1]}`;\$('cap').classList.toggle('on',EM&&n>0)}");
r("cur=m;view=null;","cur=m;view=null;\$('cap').classList.remove('on');");
r("mode(q.get('mode')||'assembled',true);loop(","mode(q.get('mode')||'assembled',true);if(q.has('az')||q.has('el')||q.has('zoom')){userCam=true;if(q.has('az'))cam[0]=+q.get('az');if(q.has('el'))cam[1]=+q.get('el');if(q.has('zoom'))zoom=+q.get('zoom')}loop(");
r("*h/fh*zoom;d.cam","*h/fh*zoom*(EM?q.has('shot')?.88:innerWidth>760?1-.12*Math.min(1,Math.max(0,(450-cam[4])/150)):.98:1);d.cam");
# 爆炸圖：右邊三個標籤統一排在零件右側，矮畫面也不會蓋住罐子
r("function placeLabs(){const rt=","function placeLabs(){if(EM&&cur==='explode'&&labs.length===4){const P=[[L.up[0]+88,L.up[1]+11],[L.c2[0]+40,L.c2[1]+57],[L.lo[0]+105,L.lo[1]+25]].map(p=>d.proj(p[0],p[1],0)),X=Math.max(...P.map(p=>p[0]))*innerWidth+12;let b=0;labs.forEach((e,i)=>{const w=e.offsetWidth,h=e.offsetHeight;let x=X,y;if(i){y=Math.max(b+6,P[i-1][1]*innerHeight-h/2);b=y+h}else{const c=d.proj(...e.p);x=c[0]*innerWidth-w/2;y=c[1]*innerHeight-h-6}e.style.transform=`translate(\${Math.max(8,Math.min(innerWidth-8-w,x))}px,\${Math.max(8,y)}px)`;e.style.visibility=anim?'hidden':'visible'});return}const rt=");
# 杯墊、罐座的標籤放在下面，不蓋住東西
r("Math.max(8,y*innerHeight-h-6)}px)`;","Math.max(8,EM&&labs.indexOf(e)===({inside:2,reuse:LAB.reuse.findIndex(a=>a[1].startsWith('西瓜片'))}[cur]??-1)?y*innerHeight-10:y*innerHeight-h-6)}px)`;");
open F,'>:raw',$out;print F $_;close F;
