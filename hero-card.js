import React, { useEffect, useMemo, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const mount = document.getElementById('heroCard3d');
const canvasMount = document.getElementById('heroCardCanvas');
const home = document.getElementById('home');
const flipButton = document.getElementById('flipHeroCard');
const photoUrl = mount?.dataset.photo;
const h = React.createElement;
import {motion} from './badge-motion.mjs';
import {fallback} from './badge-fallback.js';
const stopFallback=fallback(mount);

function roundedShape(w, height, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -height / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + height - r);
  s.quadraticCurveTo(x + w, y + height, x + w - r, y + height);
  s.lineTo(x + r, y + height);
  s.quadraticCurveTo(x, y + height, x, y + height - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function makeCard(photo, ready) {
  const group = new THREE.Group();
  const holder = new THREE.Group(); holder.position.y = -0.48; group.add(holder);
  const metal = new THREE.MeshStandardMaterial({ color: 0xa7adb1, metalness: 0.86, roughness: 0.24 });
  const edgeMat = new THREE.MeshPhysicalMaterial({
    color:0xc5e5fa, transparent:true, opacity:.46, roughness:.04, clearcoat:1,
    ior:1.5, reflectivity:1, side:THREE.DoubleSide
  });
  const shape = roundedShape(2.72,3.9,.16);
  shape.holes.push(roundedShape(2.52,3.7,.07));
  const rim = new THREE.ExtrudeGeometry(shape, {
    depth:.12, bevelThickness:.018, bevelSize:.012, bevelSegments:3
  });
  rim.center();
  holder.add(new THREE.Mesh(rim,edgeMat));
  const shine = new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.78,depthWrite:false});
  const outline = new THREE.BufferGeometry().setFromPoints(shape.getPoints(16));
  for(const z of [-.08,.08]){
    const line = new THREE.LineLoop(outline,shine);
    line.position.z=z;
    holder.add(line);
  }
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(2.54, 3.72), new THREE.MeshBasicMaterial({ color: 0xf7faf9, side: THREE.DoubleSide }));
  paper.position.z = 0.008; holder.add(paper);

  const frontCanvas = document.createElement('canvas'); frontCanvas.width = 1024; frontCanvas.height = 1500;
  const c = frontCanvas.getContext('2d');
  c.fillStyle = '#f9fbfa'; c.fillRect(0, 0, 1024, 1500);
  c.fillStyle = '#344d66'; c.fillRect(0, 0, 1024, 155);
  c.fillStyle = '#68a9ae'; c.beginPath(); c.moveTo(730, 0); c.lineTo(1024, 0); c.lineTo(1024, 155); c.lineTo(620, 155); c.fill();
  c.fillStyle = '#fff'; c.font = '700 54px Prompt, sans-serif'; c.fillText('KIRA.', 55, 100);
  c.fillStyle = '#d7e5eb'; c.font = '500 27px Prompt, sans-serif'; c.fillText('IDENTITY  /  PORTFOLIO', 265, 101);
  c.strokeStyle = '#c5d2d5'; c.lineWidth = 5; c.strokeRect(130, 235, 764, 805);
  c.fillStyle = '#e8eef0'; c.fillRect(140, 245, 744, 785);
  c.fillStyle = '#193b52'; c.font = '700 47px Prompt, sans-serif'; c.fillText('KIRAKORN SAEHENG', 70, 1122);
  c.fillStyle = '#5d7480'; c.font = '500 34px Prompt, sans-serif'; c.fillText('TOI22 Delegate', 70, 1180);
  c.strokeStyle = '#d5dcde'; c.lineWidth = 3; c.beginPath(); c.moveTo(70, 1210); c.lineTo(940, 1210); c.stroke();
  c.fillStyle = '#9caeb5'; c.fillRect(385, 1280, 505, 18); c.fillRect(385, 1325, 420, 14); c.fillRect(385, 1365, 465, 14);
  c.fillStyle = '#354d58';
  for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) {
    if ((x * 13 + y * 19 + x * y * 3) % 9 < 4) c.fillRect(70 + x * 11, 1242 + y * 9, 8, 8);
  }
  const frontMap = new THREE.CanvasTexture(frontCanvas); frontMap.colorSpace = THREE.SRGBColorSpace; frontMap.anisotropy = 16;
  const front = new THREE.Mesh(new THREE.PlaneGeometry(2.54, 3.72), new THREE.MeshBasicMaterial({ map: frontMap, toneMapped:false }));
  front.position.z = 0.026; holder.add(front);

  const photoMap = new THREE.TextureLoader().load(photo, t => {
    const a = t.image.width / t.image.height, frame = 1.85 / 2.0;
    if (a < frame) { t.repeat.set(1, a / frame); t.offset.y = (1 - t.repeat.y) / 2; }
    else { t.repeat.set(frame / a, 1); t.offset.x = (1 - t.repeat.x) / 2; }
    t.needsUpdate = true; ready();
  });
  photoMap.colorSpace = THREE.SRGBColorSpace; photoMap.anisotropy = 16;
  photoMap.minFilter = THREE.LinearMipmapLinearFilter; photoMap.magFilter = THREE.LinearFilter;
  const portrait = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 2), new THREE.MeshBasicMaterial({ map: photoMap, toneMapped: false }));
  portrait.position.set(0, 0.19, 0.042); holder.add(portrait);
  const chip = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.18, 0.014), new THREE.MeshStandardMaterial({ color: 0xb1afa5, metalness: 0.7, roughness: 0.42 }));
  chip.position.set(0.91, -1.58, 0.05); holder.add(chip);

  const backCanvas = document.createElement('canvas'); backCanvas.width = 1024; backCanvas.height = 1500;
  const b = backCanvas.getContext('2d'); b.fillStyle = '#f7faf9'; b.fillRect(0, 0, 1024, 1500);
  b.strokeStyle = '#dce5e6'; b.lineWidth = 10; b.strokeRect(48, 48, 928, 1404);
  b.fillStyle = '#d5e6e8'; b.fillRect(330, 90, 364, 35); b.fillRect(340, 1400, 344, 22);
  const backMap = new THREE.CanvasTexture(backCanvas); backMap.colorSpace = THREE.SRGBColorSpace; backMap.anisotropy = 16;
  const back = new THREE.Mesh(new THREE.PlaneGeometry(2.54, 3.72), new THREE.MeshBasicMaterial({ map: backMap, toneMapped:false }));
  back.rotation.y = Math.PI; back.position.z = -0.02; holder.add(back);


  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 10, 32), metal);
  ring.position.y = 1.59; group.add(ring);
  const swivel = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.23, 16), metal);
  swivel.position.y = 1.9; group.add(swivel);
  const clasp = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.052, 10, 32, Math.PI * 1.7), metal);
  clasp.position.set(0.01, 1.35, 0.03); clasp.rotation.z = -0.2; group.add(clasp);
  const latch = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 0.07), metal);
  latch.position.set(0.17, 1.36, 0.03); latch.rotation.z = -0.45; group.add(latch);
  const slot = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.1, 0.23), edgeMat);
  slot.position.y = 1.51; group.add(slot);
  const hardware = new THREE.Group();
  group.add(hardware);
  for(const part of [ring,swivel,clasp,latch]){
    hardware.add(part);
    part.position.y -= 1.35;
  }
  hardware.position.y = 1.35;
  group.position.y = .48;
  const root = new THREE.Group();
  root.add(group);
  return {root,hardware,holder};
}

function Badge({flipRef}) {
  const {camera,gl,size}=useThree();
  const sim=useMemo(()=>motion(),[]);
  useEffect(()=>{flipRef.current=sim},[sim,flipRef]);
  const card=useMemo(()=>makeCard(photoUrl,()=>{
    stopFallback();
    mount.classList.add('is-ready');
    canvasMount.classList.add('is-ready');
  }),[]);
  const ribbon=useMemo(()=>{
    // Rounded rectangular cross section, repeated along the elastic centerline.
    const profile=roundedShape(.27,.052,.024).getPoints(3);
    const geo=new THREE.PlaneGeometry(1,1,profile.length-1,sim.nodes.length-1);
    geo.userData.profile=profile;
    const mat=new THREE.MeshPhysicalMaterial({color:0x263d5c,roughness:.35,clearcoat:.25,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(geo,mat);
    mesh.frustumCulled=false;
    return mesh;
  },[sim]);
  useEffect(()=>{
    const canvas=gl.domElement, ray=new THREE.Raycaster(), plane=new THREE.Plane();
    const grip=document.createElement('div');
    grip.className='badge-grip';
    canvasMount.appendChild(grip);
    card.grip=grip;
    const panAtGrab=new THREE.Vector3();
    let pointer=null;
    function aim(e){
      const box=canvas.getBoundingClientRect();
      ray.setFromCamera({x:2*(e.clientX-box.left)/box.width-1,y:1-2*(e.clientY-box.top)/box.height},camera);
    }
    function down(e){
      if(pointer!==null||e.button!==0)return;
      aim(e);
      const hit=ray.intersectObject(card.holder,true)[0];
      if(!hit)return;
      e.preventDefault();
      pointer=e.pointerId;
      grip.setPointerCapture(pointer);
      grip.style.cursor='grabbing';
      // Keep the plane through the actual surface hit with a small depth component.
      plane.setFromNormalAndCoplanarPoint(dir.set(.045,-.055,1).normalize(),hit.point);
      panAtGrab.copy(camera.position).setZ(0);
      sim.start(hit.point,e.timeStamp);
    }
    function move(e){
      if(e.pointerId!==pointer)return;
      aim(e);
      ray.ray.origin.x-=camera.position.x;
      ray.ray.origin.y-=camera.position.y;
      ray.ray.origin.add(panAtGrab);
      const point=ray.ray.intersectPlane(plane,new THREE.Vector3());
      if(point)sim.move(point,e.timeStamp);
    }
    function up(e){
      if(pointer===null||(e.type!=='blur'&&pointer!==e.pointerId))return;
      const id=pointer;
      pointer=null;
      sim.release(e.timeStamp,e.type!=='pointerup');
      grip.style.cursor='grab';
      if(grip.hasPointerCapture(id))grip.releasePointerCapture(id);
    }
    const controller=new AbortController(), options={signal:controller.signal};
    grip.addEventListener('pointerdown',down,options);
    grip.addEventListener('pointermove',move,options);
    for(const type of ['pointerup','pointercancel','lostpointercapture'])grip.addEventListener(type,up,options);
    window.addEventListener('blur',up,options);
    return ()=>{controller.abort();grip.remove()};
  },[camera,gl,card,sim]);
  const dir=useMemo(()=>new THREE.Vector3(),[]);
  const bounds=useMemo(()=>new THREE.Box3(),[]);
  useEffect(()=>{
    function frame(){
      const area=canvasMount.getBoundingClientRect(), stage=mount.getBoundingClientRect();
      const desktop=window.innerWidth>=1024;
      const scale=Math.min((desktop?area.height*.93:stage.height)/6.5,area.width/5.1);
      const cx=stage.left+stage.width/2-area.left;
      const cy=desktop?area.height*.465:stage.top+stage.height/2-area.top;
      Object.assign(camera,{left:-cx/scale,right:(area.width-cx)/scale,top:cy/scale,bottom:(cy-area.height)/scale,manual:true});
      camera.updateProjectionMatrix();
    }
    frame();
    const observer=new ResizeObserver(frame);
    observer.observe(mount);
    observer.observe(home);
    return ()=>observer.disconnect();
  },[camera,size]);
  useFrame((_,delta)=>{
    sim.advance(delta);
    card.root.position.copy(sim.center);
    card.root.quaternion.copy(sim.rotation);
    const nodes=sim.nodes, n=nodes.length-1;
    dir.subVectors(nodes[0],sim.clip).applyQuaternion(card.root.quaternion.clone().invert());
    card.hardware.rotation.z=THREE.MathUtils.clamp(Math.atan2(-dir.x,dir.y),-.6,.6)*(.33+.6*sim.tension);
    // Pin the last ribbon vertex to the rotated swivel even during a flip.
    card.root.updateMatrixWorld(true);
    // Pan only when the rotated silhouette reaches a screen edge.
    bounds.setFromObject(card.root).expandByScalar(.035);
    const scale=size.width/(camera.right-camera.left);
    const header=window.innerWidth>=1024?72:64;
    camera.position.x=Math.min(0,bounds.min.x-camera.left)+Math.max(0,bounds.max.x-camera.right);
    camera.position.y=Math.min(0,bounds.min.y-camera.bottom)+Math.max(0,bounds.max.y-camera.top+header/scale);
    if(card.grip) Object.assign(card.grip.style,{
      left:(bounds.min.x-camera.left-camera.position.x)*scale+'px',
      top:(camera.top+camera.position.y-bounds.max.y)*scale+'px',
      width:(bounds.max.x-bounds.min.x)*scale+'px',
      height:(bounds.max.y-bounds.min.y)*scale+'px'
    });
    const end=dir.set(0,.66,0).applyMatrix4(card.hardware.matrixWorld);
    const pos=ribbon.geometry.attributes.position;
    const profile=ribbon.geometry.userData.profile;
    const shrink=1-.32*sim.tension;
    const ax=camera.position.x, ay=camera.position.y+camera.top-nodes[0].y+.12;
    const dx=end.x-sim.clip.x-ax,dy=end.y-sim.clip.y-ay;
    for(let i=0;i<=n;i++){
      const a=nodes[Math.max(0,i-1)],b=nodes[Math.min(n,i+1)],p=nodes[i];
      const x=p.x+ax+dx*i/n,y=p.y+ay+dy*i/n;
      const z=p.z+(end.z-sim.clip.z)*i/n;
      const step=(i===0||i===n?1:2)/n;
      const tilt=Math.atan2(b.x-a.x+dx*step,a.y-b.y-dy*step);
      const cos=Math.cos(tilt)*shrink,sin=Math.sin(tilt)*shrink;
      for(let j=0;j<profile.length;j++){
        const q=profile[j];
        pos.setXYZ(i*profile.length+j,x+q.x*cos,y+q.x*sin,z+q.y*shrink);
      }
    }
    pos.needsUpdate=true;
    ribbon.geometry.computeVertexNormals();
  });
  return h(React.Fragment,null,h('primitive',{object:ribbon}),h('primitive',{object:card.root}));
}

function Scene() {
  const flip = useRef(false);
  useEffect(() => {
    if (!flipButton) return;
    const toggle = () => {
      const flipped = flip.current.toggle();
      flipButton.setAttribute('aria-pressed', String(flipped));
      flipButton.textContent = flipped ? 'ดูด้านหน้า' : 'พลิกดูด้านหลัง';
    };
    flipButton.addEventListener('click', toggle);
    return () => flipButton.removeEventListener('click', toggle);
  }, []);
  return h(Canvas, { flat:true, orthographic:true, camera: { position: [0, 0, 50], manual:true }, dpr: [1, 2], gl: { alpha: true, antialias: true }, onCreated: ({ gl }) => { gl.outputColorSpace = THREE.SRGBColorSpace; } },
    h('ambientLight', { intensity: 2.4 }),
    h('directionalLight', { position: [-3, 5, 7], intensity: 2.2 }),
    h('directionalLight', { position: [4, -2, -4], intensity: 1.1, color: '#b4e1ef' }),
    h(Badge, { flipRef: flip })
  );
}

if (mount && canvasMount && photoUrl) {
  home.appendChild(canvasMount);
  createRoot(canvasMount).render(h(Scene));
}