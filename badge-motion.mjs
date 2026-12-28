import {Vector3 as V, Quaternion, Euler, MathUtils} from 'three';

const dt = 1/120, reach = 2.48, links = 16;
const clamp = MathUtils.clamp;
export function motion(top = 3.4, length = 1.4) {
  const anchor = new V(0, top, 0);
  const center = new V(0, top-length-reach, 0), velocity = new V();
  const angle = new V(), spin = new V(), rotation = new Quaternion();
  const clip = new V(), arm = new V(), force = new V(), torque = new V();
  const axis = new V(), tmp = new V(), euler = new Euler();
  const nodes = Array.from({length:links+1}, (_,i)=>new V(0,top-length*i/links,0));
  const previous = nodes.map(p=>p.clone());
  let grab, tension = 0, time = 0, flip = 0, flipped = false;
  function pose(){
    rotation.setFromEuler(euler.set(angle.x, angle.y+flip, angle.z,'ZXY'));
    clip.set(0,reach,0).applyQuaternion(rotation).add(center);
  }
  pose();
  function start(point, stamp){
    grab = {local:point.clone().sub(center).applyQuaternion(rotation.clone().invert()),
      target:point.clone(), speed:new V(), stamp};
  }
  function move(point, stamp){
    if(!grab) return;
    const elapsed = Math.max(.004,(stamp-grab.stamp)/1000);
    grab.speed.lerp(tmp.subVectors(point,grab.target).divideScalar(elapsed).clampLength(0,11),1-Math.exp(-elapsed*32));
    grab.target.copy(point);
    grab.stamp = stamp;
  }
  function release(stamp, cancelled=false){
    if(!grab) return;
    if(!cancelled){
      const impulse = grab.speed.multiplyScalar(.32*Math.exp(-Math.max(0,stamp-grab.stamp)/65));
      velocity.add(impulse);
      arm.copy(grab.local).applyQuaternion(rotation);
      spin.addScaledVector(torque.crossVectors(arm,impulse),.32);
      // Kick the lower links transverse to the rope. The constraints propagate the pulse.
      axis.subVectors(clip,anchor).normalize();
      tmp.set(-axis.y,axis.x,0).multiplyScalar((.008+.026*tension)*Math.sign(velocity.x||center.x||1));
      previous[links-1].add(tmp);
      previous[links-2].addScaledVector(tmp,.5);
    }
    grab = null;
  }
  function rope(distance){
    const segment = Math.max(length,distance)/links;
    nodes[links].copy(clip);
    for(let i=1;i<links;i++){
      const p=nodes[i];
      tmp.subVectors(p,previous[i]).multiplyScalar(.976);
      previous[i].copy(p);
      p.add(tmp).y -= 18*dt*dt;
    }
    for(let k=0;k<7;k++) for(let i=1;i<=links;i++){
      const a=nodes[i-1], b=nodes[i];
      tmp.subVectors(b,a);
      tmp.multiplyScalar(1-segment/Math.max(.00001,tmp.length()));
      if(i>1) a.addScaledVector(tmp,i===links?1:.5);
      if(i<links) b.addScaledVector(tmp,i===1?-1:-.5);
    }
  }
  function step(){
    flip = MathUtils.damp(flip,flipped?Math.PI:0,10,dt);
    pose();
    force.set(0,-18,0);
    torque.set(0,0,0);
    if(grab){
      arm.copy(grab.local).applyQuaternion(rotation);
      const cursor = axis.subVectors(grab.target,center).sub(arm);
      cursor.multiplyScalar(245).addScaledVector(velocity,-28).addScaledVector(grab.speed,4);
      force.add(cursor);
      torque.crossVectors(arm,cursor).multiplyScalar(.36).clampLength(0,34);
      grab.speed.multiplyScalar(.94);
    }
    // One-sided tension at the swivel, with preload balancing gravity at rest.
    axis.subVectors(clip,anchor);
    const stretch=axis.length()-length;
    axis.normalize();
    const extension = Math.max(0,stretch);
    const load = Math.max(0,18+12*stretch+extension*extension+3.6*velocity.dot(axis));
    tension=MathUtils.damp(tension,extension/(extension+2),20,dt);
    force.addScaledVector(axis,-load);
    arm.subVectors(clip,center);
    torque.addScaledVector(tmp.crossVectors(arm,axis),-.16*Math.min(load,52));
    velocity.addScaledVector(force,dt).multiplyScalar(.991).clampLength(0,42);
    center.addScaledVector(velocity,dt);
    spin.addScaledVector(torque,dt).addScaledVector(angle,-dt*15).multiplyScalar(.962).clampLength(0,4);
    angle.addScaledVector(spin,dt).clampScalar(-.56,.56);
    pose();
    rope(clip.distanceTo(anchor));
  }
  return {center,angle,rotation,clip,nodes,start,move,release,
    get tension(){return tension}, get flip(){return flip},
    toggle(){return flipped=!flipped},
    advance(delta){time+=Math.min(delta,.08);while(time>=dt){step();time-=dt}}
  };
}
