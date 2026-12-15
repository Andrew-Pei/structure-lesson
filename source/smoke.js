// 运行期冒烟测试：用最小 DOM 桩执行 index.html 的主脚本，逐站 tick/draw 多帧
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'main.js'),'utf8');
function ctxStub(){return new Proxy({},{get:(t,k)=>{
  if(k==='measureText')return()=>({width:10});
  if(k==='createLinearGradient')return()=>({addColorStop(){}});
  if(k==='canvas')return {};
  if(typeof k==='string'&&['fillStyle','strokeStyle','lineWidth','font','textAlign','textBaseline','lineCap','globalAlpha','lineDashOffset'].includes(k))return t[k];
  return typeof k==='string'?(()=>{}):t[k];},set:(t,k,v)=>{t[k]=v;return true;}});}
function elStub(tag){const el={tagName:tag||'DIV',style:{setProperty(){},},innerHTML:'',textContent:'',className:'',value:'0',
  children:[],dataset:{},disabled:false,offsetWidth:100,
  classList:{_s:new Set(),add(c){this._s.add(c)},remove(c){this._s.delete(c)},toggle(c,f){f?this._s.add(c):this._s.delete(c)},contains(c){return this._s.has(c)}},
  appendChild(c){this.children.push(c)},addEventListener(){},querySelector(){return elStub()},querySelectorAll(){return []},
  getBoundingClientRect(){return {left:0,top:0,width:760,height:480}},getContext(){return ctxStub()},setPointerCapture(){}};return el;}
const byId={};['cv','cv3','lesson','title','brief','controls','fb','stage','overlay','toc','blackout','pager','bar','btnPrev','btnNext','btnMenu','btnFull']
  .forEach(id=>byId[id]=elStub(id==='cv'||id==='cv3'?'CANVAS':'DIV'));
const cover=elStub(),end=elStub();end.querySelector=()=>elStub();
const listeners={};
global.window=global;global.THREE=undefined;global.innerWidth=1280;global.innerHeight=720;
global.document={getElementById:id=>byId[id]||elStub(),querySelector:s=>s==='.cover'?cover:(s==='.end'?end:elStub()),
  querySelectorAll:()=>[],createElement:()=>elStub(),addEventListener(){}};
global.addEventListener=()=>{};global.location={hash:''};global.devicePixelRatio=1;
let rafCb=null;global.requestAnimationFrame=cb=>{rafCb=cb};
global.performance={now:()=>Date.now()};
global.Image=function(){return {complete:false,naturalWidth:0}};
(0,eval)(src+'\n;globalThis.__X={steps,go,solveTruss,TOTAL,ensure3D,render3D,R3:()=>R3};');
const {steps,go,solveTruss,TOTAL,ensure3D,render3D}=globalThis.__X;
const R3=()=>globalThis.__X.R3();
const ok=[];let fail=null;
for(let i=1;i<steps.length+1;i++){
  go(i,{all:true});const s=steps[i-1];
  // 确保演示台已显示
  byId.lesson.querySelector('.screen').classList.add('on');
  for(let f=0;f<90;f++){const now=f*16;try{
    if(s.tick)s.tick(.016,f*.016);
    if(s.draw)s.draw(.016,f*.016);
    if(s.d3){ensure3D();if(R3.ok)render3D(f*.016);}
  }catch(e){fail={i,msg:e.message,stack:(e.stack||'').split('\n').slice(0,3).join(' | ')};break;}}
  if(fail)break;
  // 点击画面中部，测试 click 处理
  if(s.click&&!s.dragStart){try{s.click(380,240);}catch(e){fail={i,msg:'click:'+e.message};break;}}
  ok.push(s.t);
}
if(fail){console.log('FAIL at station',fail.i,':',fail.msg,'\n',fail.stack);process.exit(1);}
console.log('OK stations:',ok.length,'| total pages',TOTAL);
// 额外：桁架求解器自检
const r=solveTruss({});console.log('truss ok',r.ok,'maxN',Math.max(...r.N.map(Math.abs)).toFixed(2),'tension count',r.N.filter(v=>v>1e-6).length,'compression count',r.N.filter(v=>v<-1e-6).length);
const d0=maxAbs(solveTruss({}).u);
const r2=solveTruss({21:true});console.log('remove extra X diagonal (21): ok',r2.ok,'maxDisp',maxAbs(r2.u).toFixed(3),'(intact',d0.toFixed(3)+')');
const r3=solveTruss({21:true,17:true});console.log('remove X + diagonal in next panel: ok',r3.ok,'maxDisp',r3.ok?maxAbs(r3.u).toFixed(3):'-');
const r4=solveTruss({17:true,18:true});console.log('remove both diagonals of panels 2-3: ok',r4.ok,'(expect false)');
const r5=solveTruss({15:true});console.log('remove end post: ok',r5.ok,'(expect false)');
