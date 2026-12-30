import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const $ = s => document.querySelector(s);
const canvas=$('#scene'), statusEl=$('#status'), hintEl=$('#hint'), shotsEl=$('#shots'), clipEl=$('#clipName'), toastEl=$('#toast'), crosshair=$('#crosshair');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x9bc7d7);
scene.fog=new THREE.FogExp2(0x9bc7d7,.0025);
const camera=new THREE.PerspectiveCamera(43,innerWidth/innerHeight,.1,220);
camera.position.set(0,6.2,15.8);
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7)); renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.12;
scene.add(new THREE.HemisphereLight(0xdff5ff,0x263e2b,2.0));
const sun=new THREE.DirectionalLight(0xfff0d7,3.0); sun.position.set(-18,28,18); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=-38; sun.shadow.camera.right=38; sun.shadow.camera.top=35; sun.shadow.camera.bottom=-35; sun.shadow.bias=-.0002; scene.add(sun);
const fill=new THREE.DirectionalLight(0x9ccaff,.65); fill.position.set(20,12,-20); scene.add(fill);
const mat=(color,roughness=.8,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const box=(parent,w,h,d,material,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;};
const line=(parent,points,color=0xffffff,opacity=.9)=>{const g=new THREE.BufferGeometry().setFromPoints(points.map(p=>new THREE.Vector3(...p)));const l=new THREE.Line(g,new THREE.LineBasicMaterial({color,transparent:true,opacity}));parent.add(l);return l;};

// Stadium ground and professionally marked pitch
const ground= new THREE.Mesh(new THREE.PlaneGeometry(150,180),mat(0x182b28)); ground.rotation.x=-Math.PI/2;ground.position.y=-.12;ground.receiveShadow=true;scene.add(ground);
const pitch=new THREE.Mesh(new THREE.PlaneGeometry(68,105),mat(0x277a43,.95));pitch.rotation.x=-Math.PI/2;pitch.position.set(0,-.045,-8);pitch.receiveShadow=true;scene.add(pitch);
for(let i=0;i<13;i++){const stripe=new THREE.Mesh(new THREE.PlaneGeometry(68,4.05),new THREE.MeshBasicMaterial({color:i%2?0x398b4e:0x1e6e3a}));stripe.rotation.x=-Math.PI/2;stripe.position.set(0,-.035,-58+i*8.3);scene.add(stripe);}
const white=new THREE.LineBasicMaterial({color:0xe9f3e9,transparent:true,opacity:.88});
function pitchLine(points){const g=new THREE.BufferGeometry().setFromPoints(points.map(p=>new THREE.Vector3(p[0],.018,p[1])));scene.add(new THREE.Line(g,white));}
pitchLine([[-30,-58],[30,-58],[30,42],[-30,42],[-30,-58]]);
pitchLine([[-30,-8],[30,-8]]);
const centerCircle=new THREE.Mesh(new THREE.RingGeometry(9.12,9.28,80),new THREE.MeshBasicMaterial({color:0xe9f3e9,side:THREE.DoubleSide}));centerCircle.rotation.x=-Math.PI/2;centerCircle.position.set(0,.02,-8);scene.add(centerCircle);
const penaltyBox=[[-20,-58],[20,-58],[20,-42],[-20,-42],[-20,-58]];pitchLine(penaltyBox);
pitchLine([[-10,-58],[10,-58],[10,-50],[-10,-50],[-10,-58]]);
const spot=new THREE.Mesh(new THREE.CircleGeometry(.18,20),new THREE.MeshBasicMaterial({color:0xffffff}));spot.rotation.x=-Math.PI/2;spot.position.set(0,.025,-46);scene.add(spot);
const arc=new THREE.Mesh(new THREE.RingGeometry(9.1,9.22,60,1,Math.PI*.12,Math.PI*.76),new THREE.MeshBasicMaterial({color:0xe9f3e9,side:THREE.DoubleSide}));arc.rotation.x=-Math.PI/2;arc.position.set(0,.02,-42);scene.add(arc);

// Stands: tiered seating, roof trusses, crowd made with instanced meshes for mobile performance
const standMat=mat(0x25323b,.88), concrete=mat(0x89969a,.9), seatA=mat(0x243f55), seatB=mat(0x345f72);
for(const side of [-1,1]){
  const bank=box(scene,17,7,112,standMat,side*40,4,-8);bank.rotation.z=side*.035;
  for(let tier=0;tier<7;tier++){
    const step=box(scene,15.8,.65,110,concrete,side*(32.5+tier*.9),1.2+tier*.82,-8);
    step.rotation.z=side*.035;
    const seat=box(scene,15.4,.28,108,tier%2?seatA:seatB,side*(32.3+tier*.9),1.65+tier*.82,-8);
  }
  box(scene,17,.6,112,mat(0x101c25),side*39,10.7,-8);
  // upper roof canopy
  const roof=box(scene,19,.7,118,mat(0x17232d,.65,.25),side*40,13.2,-8);roof.rotation.z=side*.035;
  for(let z=-62;z<48;z+=18)box(scene,.35,12,.35,concrete,side*33,6,z);
}
// Far stand behind goal
box(scene,78,8,13,standMat,0,4,-70);
for(let i=0;i<6;i++)box(scene,76,.6,12,concrete,0,1.2+i*.9,-62.5-i*.45);
box(scene,82,.7,16,mat(0x17232d,.6,.2),0,11,-70);
const crowdGeo=new THREE.BoxGeometry(.23,.38,.2);
const crowdMats=[mat(0xd8e3df),mat(0xe4b34e),mat(0x397bb0),mat(0xb84948),mat(0x243b52),mat(0x68a17b)];
for(const side of [-1,1]){
  for(let c=0;c<crowdMats.length;c++){
    const count=105,inst=new THREE.InstancedMesh(crowdGeo,crowdMats[c],count);const dummy=new THREE.Object3D();
    for(let i=0;i<count;i++){dummy.position.set(side*(30+Math.random()*12),2.1+Math.random()*6.2,-59+Math.random()*100);dummy.rotation.y=Math.random()*Math.PI;dummy.scale.setScalar(.7+Math.random()*.6);dummy.updateMatrix();inst.setMatrixAt(i,dummy.matrix);}
    inst.castShadow=false;scene.add(inst);
  }
}
// Floodlight masts and lamps
const mastMat=mat(0x25313b,.45,.65), lampMat=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xd9edff,emissiveIntensity:2});
for(const x of [-1,1])for(const z of [-55,38]){
  const px=x*54;box(scene,.48,25,.48,mastMat,px,12.5,z);
  box(scene,5,.65,1.2,mastMat,px,25,z);
  for(let i=0;i<8;i++){const lamp=box(scene,.38,.25,.75,lampMat,px-2.1+(i%4)*1.4,24.7,z+(i<4?-.15:.15));}
}
// LED advertising boards along touchlines
for(const x of [-30.7,30.7]){box(scene,.38,1.05,96,mat(0x10232b,.4,.3),x,.55,-8);for(let z=-54;z<40;z+=12)box(scene,.42,.52,10,mat(z%2?0x93d9e8:0xc9f45d,.35,.15),x,.62,z);}

// Goal frame with detailed net lattice
const goal=new THREE.Group();scene.add(goal);const postMat=mat(0xf5f8f2,.25,.42);
const post=(x,y,z,sx,sy,sz)=>box(goal,sx,sy,sz,postMat,x,y,z);
post(-3.7,1.48,-25,.17,2.96,.2);post(3.7,1.48,-25,.17,2.96,.2);post(0,2.96,-25,7.55,.17,.2);
const netMat=new THREE.LineBasicMaterial({color:0xe8f0ed,transparent:true,opacity:.38});
for(let x=-3.6;x<=3.61;x+=.45){const g=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x,.08,-24.86),new THREE.Vector3(x,2.9,-24.86),new THREE.Vector3(x*.92,.08,-28),new THREE.Vector3(x*.92,2.9,-28)]);goal.add(new THREE.LineSegments(g,netMat));}
for(let y=.12;y<=2.9;y+=.38){goal.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-3.65,y,-24.86),new THREE.Vector3(3.65,y,-24.86)]),netMat));goal.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-3.65,y,-24.86),new THREE.Vector3(-3.35,y,-28)]),netMat));goal.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(3.65,y,-24.86),new THREE.Vector3(3.35,y,-28)]),netMat));}

// Ball: panelled football with soft contact shadow
const ball=new THREE.Group();scene.add(ball);
const ballMesh=new THREE.Mesh(new THREE.SphereGeometry(.34,40,32),mat(0xf5f5ee,.38));ballMesh.castShadow=true;ball.add(ballMesh);
const panelMat=mat(0x17242a,.55);
for(let i=0;i<5;i++){const patch=new THREE.Mesh(new THREE.CircleGeometry(.095,6),panelMat);patch.position.set(Math.sin(i*1.256)*.32,Math.cos(i*1.256)*.18,Math.cos(i*1.256)*.22);patch.lookAt(patch.position.clone().multiplyScalar(2));ball.add(patch);}
ball.position.set(0,.35,5.2);\n// Ground shadow stays on the grass and follows the ball in flight.\nconst ballShadow=new THREE.Mesh(new THREE.CircleGeometry(.48,32),new THREE.MeshBasicMaterial({color:0x07130d,transparent:true,opacity:.34,depthWrite:false}));ballShadow.rotation.x=-Math.PI/2;ballShadow.position.set(0,.012,5.2);ballShadow.renderOrder=2;scene.add(ballShadow);

// Keeper and wall are detailed placeholder rigs until animated character assets are assigned
function makeHumanoid(parent,x,z,shirt,skin=0xb98262){
 const root=new THREE.Group();root.position.set(x,0,z);parent.add(root);
 const jersey=mat(shirt),skinMat=mat(skin),shorts=mat(0x18232b),socks=mat(0xe9e9df),boots=mat(0x101519,.45);
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.34,.68,5,12),jersey);torso.position.y=1.18;torso.castShadow=true;root.add(torso);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.235,20,16),skinMat);head.position.y=1.92;head.castShadow=true;root.add(head);
 const hair=new THREE.Mesh(new THREE.SphereGeometry(.24,16,12,0,Math.PI*2,0,Math.PI*.48),mat(0x24201b));hair.position.y=2.04;root.add(hair);
 for(const side of [-1,1]){
  const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.105,.62,4,8),shorts);leg.position.set(side*.16,.53,0);leg.castShadow=true;root.add(leg);
  const sock=new THREE.Mesh(new THREE.CylinderGeometry(.075,.09,.38,10),socks);sock.position.set(side*.16,.2,0);root.add(sock);
  const boot=new THREE.Mesh(new THREE.BoxGeometry(.17,.11,.32),boots);boot.position.set(side*.16,.07,-.09);root.add(boot);
  const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.09,.55,4,8),jersey);arm.position.set(side*.43,1.25,0);arm.rotation.z=side*-.22;root.add(arm);
  const glove=new THREE.Mesh(new THREE.SphereGeometry(.13,12,10),mat(0xf0f0e9));glove.position.set(side*.49,.88,0);root.add(glove);
 }
 return root;
}
const keeper=makeHumanoid(scene,0,-23.9,0xe5a02c);keeper.rotation.y=Math.PI;
const wall=new THREE.Group();scene.add(wall);for(let i=0;i<4;i++){const defender=makeHumanoid(wall,-2.2+i*1.45,-4.3,0x244d9c);defender.rotation.y=Math.PI;}

// Player GLB loader with auto scan for an animated file
let player=null,mixer=null,actions=[],currentAction=null,clips=[];
const loader=new GLTFLoader();
function fitModel(root){const bounds=new THREE.Box3().setFromObject(root);const size=bounds.getSize(new THREE.Vector3());const scale=1.95/Math.max(size.y,.01);root.scale.setScalar(scale);root.position.y=-bounds.min.y*scale;root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(o.material){o.material.side=THREE.FrontSide;}}});}
async function loadPlayer(){
 const candidates=['./model 3.glb','./model 4.glb','./model 5.glb','./model 6.glb','./model 2.glb','./model.glb'];let selected=null,selectedPath='';
 for(const path of candidates){try{const gltf=await loader.loadAsync(path);console.info('GLB',path,'animations:',gltf.animations.map(a=>a.name));if(!selected||gltf.animations.length){selected=gltf;selectedPath=path;}if(gltf.animations.length)break;}catch(e){console.warn('GLB not loaded:',path,e);}}
 if(!selected){statusEl.textContent='Spielermodell nicht gefunden';return;}
 player=selected.scene;fitModel(player);player.position.set(0,0,7.1);player.rotation.y=Math.PI;scene.add(player);
 if(selected.animations.length){mixer=new THREE.AnimationMixer(player);clips=selected.animations;actions=clips.map(c=>mixer.clipAction(c));currentAction=actions[0];currentAction.play();clipEl.textContent='ANIMATION: '+clips[0].name.toUpperCase().slice(0,18);statusEl.textContent='Spieler geladen · '+clips.length+' Animationen';}
 else{statusEl.textContent='Spieler geladen · '+selectedPath;clipEl.textContent='ANIMATION: —';}
}
loadPlayer();

const clock=new THREE.Clock();let shots=5,swipeStart=null,shotVelocity=null,shotActive=false,shotTimer=0,shotTarget=new THREE.Vector3(0,1.4,-25);
const aimGeometry=new THREE.BufferGeometry().setFromPoints([ball.position.clone(),new THREE.Vector3(0,.08,-25)]);
const aimLine=new THREE.Line(aimGeometry,new THREE.LineDashedMaterial({color:0xd5ff55,dashSize:.55,gapSize:.3,transparent:true,opacity:.9}));aimLine.computeLineDistances();scene.add(aimLine);
const marker=new THREE.Mesh(new THREE.RingGeometry(.22,.31,40),new THREE.MeshBasicMaterial({color:0xd5ff55,side:THREE.DoubleSide}));marker.position.set(0,1.4,-25);scene.add(marker);
function toast(t){toastEl.textContent=t;toastEl.style.opacity='1';setTimeout(()=>toastEl.style.opacity='0',1200);}
function playClip(i=0){if(!actions.length){toast('Keine Animation in diesem Modell');return;}if(currentAction)currentAction.fadeOut(.2);currentAction=actions[i%actions.length];currentAction.reset().fadeIn(.2).play();toast(clips[i%clips.length].name);}
function setAim(e){const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*2-1,y=-((e.clientY-r.top)/r.height)*2+1;const v=new THREE.Vector3(x,y,.5).unproject(camera),d=v.sub(camera.position).normalize(),t=(-25-camera.position.z)/d.z,p=camera.position.clone().add(d.multiplyScalar(t));shotTarget.set(THREE.MathUtils.clamp(p.x,-3.35,3.35),THREE.MathUtils.clamp(p.y,.45,2.75),-25);aimGeometry.setFromPoints([ball.position.clone(),new THREE.Vector3(shotTarget.x,.08,-25)]);aimLine.computeLineDistances();marker.position.copy(shotTarget);crosshair.style.left=e.clientX+'px';crosshair.style.top=e.clientY+'px';crosshair.style.display='block';}
canvas.addEventListener('pointerdown',e=>{if(shotActive||shots<=0)return;swipeStart={x:e.clientX,y:e.clientY};setAim(e);canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{if(swipeStart)setAim(e);});
canvas.addEventListener('pointerup',e=>{if(!swipeStart)return;setAim(e);swipeStart=null;hintEl.textContent='Ziel gewählt · Tippe auf SCHIESSEN';});
function shoot(){if(shotActive||shots<=0)return;shots--;shotsEl.textContent=shots+' übrig';shotActive=true;shotTimer=0;const start=ball.position.clone(),delta=shotTarget.clone().sub(start),flight=2.1,g=8.5;shotVelocity=new THREE.Vector3(delta.x/flight,(delta.y+.5*g*flight*flight)/flight,delta.z/flight);playClip(0);hintEl.textContent='Schuss unterwegs …';}
$('#shootBtn').addEventListener('click',shoot);$('#animBtn').addEventListener('click',()=>playClip(actions.length>1?1:0));
$('#resetBtn').addEventListener('click',()=>{shotActive=false;ball.position.set(0,.35,5.2);ball.rotation.set(0,0,0);ballShadow.position.set(0,.012,5.2);ballShadow.material.opacity=.34;ballShadow.scale.setScalar(1);keeper.position.x=0;shotVelocity=null;shotTarget.set(0,1.4,-25);aimGeometry.setFromPoints([ball.position.clone(),new THREE.Vector3(0,.08,-25)]);aimLine.computeLineDistances();marker.position.copy(shotTarget);crosshair.style.display='none';hintEl.textContent='Wische zum Zielen und tippe SCHIESSEN';if(shots===0){shots=5;shotsEl.textContent='5 übrig';}});
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);if(mixer)mixer.update(dt);
 if(shotActive&&shotVelocity){shotTimer+=dt;ball.position.addScaledVector(shotVelocity,dt);shotVelocity.y-=8.5*dt;ball.rotation.x+=dt*7;ball.rotation.z+=dt*3;ballShadow.position.set(ball.position.x,.012,ball.position.z);ballShadow.material.opacity=THREE.MathUtils.clamp(.38-ball.position.y*.055,.08,.32);ballShadow.scale.setScalar(THREE.MathUtils.clamp(1.25-ball.position.y*.12,.48,1.1));const kx=THREE.MathUtils.clamp(shotTarget.x*.7,-2.8,2.8);keeper.position.x=THREE.MathUtils.damp(keeper.position.x,kx,2.7,dt);if(ball.position.z<-25||ball.position.y<.34||shotTimer>4){const scored=ball.position.z<-24.7&&ball.position.y<2.8&&Math.abs(ball.position.x)<3.55;toast(scored?'GOAL!':'SAVED!');shotActive=false;shotVelocity=null;hintEl.textContent='Neu starten für den nächsten Schuss';}}
 aimLine.visible=!shotActive;marker.visible=!shotActive;const pulse=1+Math.sin(clock.elapsedTime*3.2)*.08;marker.scale.setScalar(pulse);if(!shotActive)ballShadow.position.set(ball.position.x,.012,ball.position.z);camera.lookAt(0,1.4,-9);renderer.render(scene,camera);
}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));});
