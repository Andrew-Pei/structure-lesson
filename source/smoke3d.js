// 三维场景构建测试：真实 three.min.js + 假渲染器，检查 ensure3D / apply3D / render3D 不报错
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'main.js'),'utf8');
global.THREE=require('./three.min.js');
let rendered=0;
global.THREE.WebGLRenderer=function(){return {setPixelRatio(){},setSize(){},shadowMap:{},render(){rendered++},domElement:{}};};
function ctxStub(){return new Proxy({},{get:(t,k)=>{if(k==='measureText')return()=>({width:10});if(k==='createLinearGradient')return()=>({addColorStop(){}});return typeof k==='string'?(()=>{}):t[k];},set:(t,k,v)=>{t[k]=v;return true;}});}
function elStub(tag){const el={tagName:tag||'DIV',style:{setProperty(){}},innerHTML:'',textContent:'',className:'',value:'0',children:[],dataset:{},disabled:false,offsetWidth:100,
  classList:{add(){},remove(){},toggle(){},contains(){return false}},appendChild(){},addEventListener(){},querySelector(){return elStub()},querySelectorAll(){return []},
  getBoundingClientRect(){return {left:0,top:0,width:760,height:480}},getContext(){return ctxStub()},setPointerCapture(){}};return el;}
const byId={};['cv','cv3','lesson','title','brief','controls','fb','stage','overlay','toc','blackout','pager','bar','btnPrev','btnNext','btnMenu','btnFull'].forEach(id=>byId[id]=elStub('CANVAS'));
const cover=elStub(),end=elStub();end.querySelector=()=>elStub();
global.window=global;global.innerWidth=1280;global.innerHeight=720;
global.document={getElementById:id=>byId[id]||elStub(),querySelector:s=>s==='.cover'?cover:(s==='.end'?end:elStub()),querySelectorAll:()=>[],createElement:()=>elStub(),addEventListener(){}};
global.addEventListener=()=>{};global.location={hash:''};global.devicePixelRatio=1;
global.requestAnimationFrame=()=>{};global.performance={now:()=>Date.now()};global.Image=function(){return {complete:false,naturalWidth:0}};
(0,eval)(src+'\n;globalThis.__X={steps,go,ensure3D,apply3D,render3D,R3:()=>R3,S:()=>S};');
const {steps,go,ensure3D,apply3D,render3D}=globalThis.__X;const St=()=>globalThis.__X.S();
go(8,{all:true});
const R=ensure3D();
console.log('R3.ok',R.ok,'| scene children',R.scene.children.length,'| parts',R.parts.length,'| braces',R.braces.children.length,'| walls',R.walls.children.length);
for(const mode of ['none','brace','wall']){const S=St();S.mode=mode;for(let i=0;i<400;i++){S.gust=i<40?1:0;steps[7].tick(.016,i*.016);apply3D();render3D(i*.016);S.yaw+=.05;}
  console.log('mode',mode,'sway x',S.x.toFixed(3),'top cm',(S.x*40).toFixed(1),'braces visible',R.braces.visible,'walls visible',R.walls.visible);}
console.log('render calls',rendered,'| H',R.H);

