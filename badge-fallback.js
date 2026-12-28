import {Vector3} from 'three';
import {motion} from './badge-motion.mjs';

export function fallback(stage) {
  const card=stage.querySelector('.hero-card-fallback');
  const home=document.getElementById('home');
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('class','badge-fallback-rope');
  svg.innerHTML='<path fill="none" stroke="#344150" stroke-linecap="round"/>';
  stage.prepend(svg);
  const sim=motion();
  let scale, top, x, y, pointer, last=performance.now(), frame;
  function resize(){
    scale=card.offsetHeight/3.9;
    top=window.innerWidth>=1024?home.getBoundingClientRect().top-stage.getBoundingClientRect().top:0;
  }
  resize();
  const observer=new ResizeObserver(resize);
  observer.observe(home);
  observer.observe(stage);
  function point(e){
    const rect=stage.getBoundingClientRect();
    return new Vector3((e.clientX-rect.left-rect.width/2)/scale,
      (rect.top+card.offsetTop+card.offsetHeight/2-e.clientY)/scale-.48,.1);
  }
  card.onpointerdown=e=>{
    if(pointer!=null||e.button!==0)return;
    e.preventDefault();
    pointer=e.pointerId;
    card.setPointerCapture(pointer);
    card.classList.add('is-dragging');
    sim.start(point(e),e.timeStamp);
  };
  card.onpointermove=e=>{if(pointer===e.pointerId)sim.move(point(e),e.timeStamp)};
  card.onpointerup=card.onpointercancel=card.onlostpointercapture=e=>{
    if(pointer!==e.pointerId)return;
    pointer=null;
    card.classList.remove('is-dragging');
    sim.release(e.timeStamp,e.type!=='pointerup');
  };
  function draw(now){
    sim.advance((now-last)/1000);
    last=now;
    x=sim.center.x*scale;
    y=-(sim.center.y+.48)*scale;
    const a=sim.angle;
    card.style.transform=`perspective(900px) translate3d(${x}px,${y}px,0) rotateZ(${-a.z}rad) rotateX(${a.x}rad) rotateY(${-a.y}rad)`;
    const end=card.offsetTop+y+card.offsetHeight*(1-Math.cos(a.z))/2+5;
    const mid=stage.clientWidth/2;
    svg.firstChild.setAttribute('d',sim.nodes.map((p,i)=>{
      const t=i/(sim.nodes.length-1);
      return (i?'L':'M')+(mid+p.x*scale+t*(x+card.offsetHeight*Math.sin(a.z)/2-sim.clip.x*scale))+' '+(top+t*(end-top)+(3.4-p.y-t*(3.4-sim.clip.y))*scale);
    }).join(' '));
    svg.firstChild.setAttribute('stroke-width',18-3*sim.tension);
    frame=requestAnimationFrame(draw);
  }
  frame=requestAnimationFrame(draw);
  return ()=>{observer.disconnect();cancelAnimationFrame(frame);svg.remove()};
}