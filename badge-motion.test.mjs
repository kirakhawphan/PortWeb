import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {motion} from './badge-motion.mjs';

function pull(x, distance) {
  const s=motion();
  const start=s.center.clone().add(new Vector3(x,0,.1));
  s.start(start,0);
  s.move(start.add(new Vector3(0,-distance,0)),50);
  for(let i=0;i<120;i++) s.advance(1/120);
  return s;
}

test('successive pulls have diminishing travel as tension rises',()=>{
  const [a,b,c]=[.25,.5,.75].map(d=>pull(0,d));
  assert.ok(a.tension<b.tension && b.tension<c.tension);
  assert.ok(a.center.y>b.center.y && b.center.y>c.center.y);
  assert.ok(a.center.y-b.center.y>b.center.y-c.center.y);
  const far=pull(0,10);
  assert.ok(far.clip.distanceTo(a.nodes[0])>9);
  assert.ok(far.tension>c.tension);
});

test('wide sideways pull stretches, rebounds and settles across frame rates',()=>{
  for(const fps of [30,60,120]){
    const s=motion();
    const start=s.center.clone();
    s.start(start,0);
    s.move(start.clone().add(new Vector3(-12,0,0)),100);
    for(let i=0;i<fps;i++)s.advance(1/fps);
    assert.ok(s.center.x < -10);
    s.release(1000);
    let peak=0;
    for(let i=0;i<8*fps;i++){
      s.advance(1/fps);
      peak=Math.max(peak,s.center.x);
    }
    assert.ok(peak>.25);
    assert.ok(s.center.distanceTo(start)<.03);
  }
});

test('opposite grips produce opposite torque',()=>{
  assert.ok(pull(-1,.6).angle.z>.05);
  assert.ok(pull(1,.6).angle.z<-.05);
  assert.ok(Math.abs(pull(0,.6).angle.z)<.001);
});

test('a flick carries through release, crosses center and settles on the reverse face',()=>{
  const s=motion();
  const p=s.center.clone().add(new Vector3(.95,-1,.1));
  s.start(p,0);
  for(let i=1;i<=24;i++){
    s.move(p.clone().add(new Vector3(i/24,0,i/240)),i*1000/60);
    s.advance(1/60);
  }
  const x=s.center.x;
  s.release(400);
  for(let i=0;i<12;i++)s.advance(1/60);
  assert.ok(s.center.x>x+.1);
  let min=0;
  for(let i=0;i<360;i++){
    if(i===120)s.toggle();
    s.advance(1/60);
    min=Math.min(min,s.center.x);
    assert.ok(s.nodes.every(p=>Number.isFinite(p.length())));
  }
  assert.ok(min<-.05);
  assert.ok(s.center.distanceTo(new Vector3(0,-.48,0))<.02);
  assert.ok(Math.abs(s.flip-Math.PI)<.01);
});
