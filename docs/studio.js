import * as T from 'three';
import {OrbitControls} from './OrbitControls.js';
const $=s=>document.querySelector(s), canvas=$('canvas'),stage=$('.stage'),spin=$('#spin'),modes=[...document.querySelectorAll('#switch button')];
const loader=new T.TextureLoader();
function face(t,x,y,w,h){
 t.colorSpace=T.SRGBColorSpace;t.repeat.set(w/1200,h/1200);t.offset.set(x/1200,1-(y+h)/1200);t.anisotropy=4;
 return new T.MeshBasicMaterial({map:t})
}
async function run(){
 const [front,back]=await Promise.all(['front.jpg','back.jpg'].map(src=>loader.loadAsync(src)));
 const render=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
 render.setPixelRatio(Math.min(2,devicePixelRatio));
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(29,1,.1,1200),ctrl=new OrbitControls(camera,canvas);
 ctrl.enablePan=false;ctrl.enableZoom=false;
 const light=new T.DirectionalLight(0xfff8ea,2.4);light.position.set(-50,90,120);
 scene.add(light,new T.HemisphereLight(0xffffff,0x697b96,1.9));
 const mat=(color,metalness=.1)=>new T.MeshStandardMaterial({color,metalness,roughness:.43});
 const edge=mat(0x474436),silver=mat(0xcbcdd1,.58),gold=mat(0xe4b84e,.52),dark=mat(0x17181c),blue=mat(0x10377a),green=mat(0x165542);
 function mesh(parent,g,m,x,y,z){const obj=new T.Mesh(g,m);obj.position.set(x,y,z);parent.add(obj);return obj}
 const box=(p,m,x,y,z,w,h,d)=>mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z);
 box(scene,[edge,edge,edge,edge,face(front,124,203,960,795),face(back,119,202,956,794)],0,0,0,96,79.5,1.5);
 const groups=[];
 function unit(x,y,lift){const p=new T.Group();scene.add(p);p.position.set(x,y,0);p.userData.lift=lift;groups.push(p);return p}
 function pin(p,x,y){box(p,gold,x,y,3,.68,.68,8);box(p,dark,x,y,3,2.35,2.35,2.8);box(p,silver,x,y,6,1.48,1.48,.5)}
 const host=unit(-17,-22,27);
 box(host,dark,0,0,5,57,33,1.35);
 for(let i=0;i<19;i++)for(let y of [-15.1,15.1])pin(host,-27+i*3.0,y);
 box(host,silver,13,0,7,21,19,3);box(host,dark,26,0,6,5,18,.8);box(host,silver,-26,0,7.5,7,9,4);box(host,dark,-29.6,0,7.5,.4,7,2.4);
 box(host,dark,-13,0,6.6,6,6,1.6);
 for(let i=0;i<9;i++)for(let y of [-10,10])box(host,i%3?silver:gold,-20+i*2.35,y,6.3,1.4,2,.9);
 const rf=unit(-37,22,20);box(rf,green,0,0,5,17.8,33,1.2);
 for(let i=0;i<4;i++)for(let y of [-13,-10])pin(rf,-4.5+i*3,y);
 box(rf,dark,0,0,6.5,5,5,1.5).rotation.z=.785;
 for(let i=0;i<6;i++)box(rf,silver,-5+i*2,6,6,1.3,2,1);
 box(rf,gold,0,14,8,7,8,5);
 mesh(rf,new T.CylinderGeometry(3,3,8,32),gold,0,21,8);
 const oled=unit(-4.6,20.3,34);box(oled,blue,0,0,5,32,32,1.3);
 for(let i=0;i<4;i++)pin(oled,-4.5+i*3,14);
 for(let x of [-13,13])for(let y of [-13,13]){box(oled,silver,x,y,5.9,3,3,.3);box(oled,dark,x,y,6.1,2,2,.3)}
 box(oled,dark,0,0,7,30,17,2.4);box(oled,mat(0x091725),0,0,8.3,26,13,.4);
 for(let y of [32.1,20.1,8.3,-3.3]){
 const sw=unit(28,y,14);box(sw,dark,0,0,2.5,7,7,3.5);box(sw,silver,0,0,4.4,7,7,.6);
 for(let x of [-5,5])for(let a of [-2.6,2.6])box(sw,silver,x*.85,a,1.15,2,.8,1.3);
 mesh(sw,new T.CylinderGeometry(2,2,2.6,28),dark,0,0,5.7).rotation.x=Math.PI/2}
 let mode=0,dist,turn=false,anim=0;
 function draw(){render.render(scene,camera)}
 function pose(){
 const v=[[-.12,.33,1],[-.38,.46,1],[-.68,.78,1],[0,0,-1]][mode];
 ctrl.target.set(0,0,mode===2?16:0);camera.position.set(...v).setLength(dist*(mode===2?1.19:1)).add(ctrl.target);ctrl.update();draw()
 }
 function resize(){const w=stage.clientWidth,h=stage.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();dist=Math.max(227,230*h/w);render.setSize(w,h,false);pose()}
 function rotate(on){turn=on;spin.textContent=on?'Pause':'Rotate';ctrl.autoRotate=on;ctrl.autoRotateSpeed=1.6;cancelAnimationFrame(anim);if(on)tick()}
 function tick(){ctrl.update();anim=requestAnimationFrame(tick)}
 function select(i){
 rotate(false);mode=i;pose();modes.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
 $('#caption').textContent=['Bare PCB · Drag to rotate · Approximate dimensions','Illustrative build · Components sold separately','Illustrative spacing · Components sold separately','Reverse side · Original markings'][i];
 const start=performance.now(),from=groups.map(p=>p.position.z);
 function step(t){if(i!==mode)return;const u=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,(t-start)/570);
 groups.forEach((p,k)=>{p.visible=i===1||i===2;p.position.z=T.MathUtils.lerp(from[k],i===2?p.userData.lift:0,u*u*(3-2*u))});draw();if(u<1)requestAnimationFrame(step)}
 step(start)
 }
 ctrl.addEventListener('change',draw);ctrl.addEventListener('start',()=>rotate(false));
 spin.onclick=()=>rotate(!turn);modes.forEach((b,i)=>b.onclick=()=>select(i));
 resize();select(0);$('#still').hidden=true;canvas.hidden=spin.hidden=$('#switch').hidden=false;
 new ResizeObserver(resize).observe(stage);document.addEventListener('visibilitychange',()=>{if(document.hidden)rotate(false)})
}
run().catch(()=>{$('#caption').textContent='Static preview · Open the photos below for detail'});
