'use strict';
{
const $=i=>document.getElementById(i), V3=THREE.Vector3, Q4=THREE.Quaternion;
const HERO={dave:'Dave',aaron:'Aaron',chris:'Chris',marc:'Marc'};
// how far each hero holds his arms off the body, in degrees (Mixamo's "character arm space")
const BOTS={sentinel:'Sentinel',relay:'Relay',ranger:'Ranger',patrol:'Patrol',breaker:'Breaker',barricade:'Barricade',bulwark:'Bulwark'};
const SPACE={dave:22,aaron:5,chris:3,marc:3,mixamo:0};
const QUICK=[['Walk','Quaternius|q_Walk_Loop'],['Run','Mixamo|m_run_plain'],['Stand','stand'],['T pose','tpose'],['Arms up','up'],['Squat','squat']];
const CAM={Front:[0,1],'Three-quarter':[35,1],Side:[90,1],Back:[180,1],Face:[15,0],Hands:[20,2],Shoulders:[25,3],Feet:[40,4]};
const S={target:true,hero:'dave',move:'ready',show:'Skin',mate:false,play:true,speed:1,spot:true,joint:'',t:0,from:null,fade:0,blend:.3,with:'',amount:.5};

const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}); R.outputEncoding=THREE.sRGBEncoding; R.setPixelRatio(Math.min(devicePixelRatio||1,2)); $('view').prepend(R.domElement);
const scene=new THREE.Scene(); scene.background=new THREE.Color('#cdbfc0');
scene.add(new THREE.HemisphereLight('#ffffff','#a89aa6',.85)); const sun=new THREE.DirectionalLight('#fff',.8); sun.position.set(3,8,6); scene.add(sun);
const grid=new THREE.GridHelper(12,24,'#8f7f90','#b3a4ab'); scene.add(grid);
const cam=new THREE.PerspectiveCamera(28,1,.05,60), eye={yaw:.5,pitch:.12,dist:6,at:new V3(0,.95,0)}, follow=new V3(); let wide=1; // the picture goes along when a move carries him off
const hue=(i,n)=>new THREE.Color().setHSL((i*.381966)%1,.75,.5);
const figs={}; let moves=[], cur=[], DT=0;

// ---------- a figure: skin, skeleton lines, weight colours, moves fitted to his height
function figure(g,key){
  const o=new THREE.Group(), f={key,o,bones:{},clips:{}}; o.add(g.scene);
  g.scene.traverse(m=>{ if(m.isSkinnedMesh) f.mesh=m; if(m.isBone) f.bones[m.name.replace(/^mixamorig:?/,'')]=m; });
  const m=f.mesh; m.frustumCulled=false; if(!m.geometry.attributes.normal){ m.geometry=m.geometry.toNonIndexed(); m.geometry.computeVertexNormals(); } /* robots: flat facets */ { const w=m.geometry.attributes.skinWeight; if(w.normalized) m.geometry.setAttribute('skinWeight',new THREE.BufferAttribute(Float32Array.from(w.array,x=>x/255),4)); } f.B=m.skeleton.bones; f.name=f.B.map(b=>b.name.replace(/^mixamorig:?/,''));
  f.skin=new THREE.MeshLambertMaterial({map:m.material.map,emissive:m.material.emissiveMap?'#fff':'#000',emissiveMap:m.material.emissiveMap||null,vertexColors:!!m.geometry.attributes.color&&!m.material.map,skinning:true,side:THREE.DoubleSide});
  f.own=m.geometry.attributes.color; f.paint=new THREE.MeshLambertMaterial({vertexColors:true,skinning:true,side:THREE.DoubleSide}); f.ghost=new THREE.MeshLambertMaterial({color:'#e9dfe0',skinning:true,transparent:true,opacity:.35,depthWrite:false});
  // the T pose he was modelled and weighted in
  const world={}; f.B.forEach(b=>{ if(!b.userData.bind) return; const w=world[b.name]=new Q4().fromArray(b.userData.bind), p=world[b.parent.name]; b.quaternion.copy(p?p.clone().invert().multiply(w):w); });
  f.rest=f.B.map(b=>({q:b.quaternion.clone(),p:b.position.clone(),s:b.userData.stand?new Q4().fromArray(b.userData.stand):null}));
  o.updateMatrixWorld(true); f.at=f.B.map(b=>new V3().setFromMatrixPosition(b.matrixWorld)); f.hip=f.at[0].clone();
  const pos=m.geometry.attributes.position; f.toe=f.at[f.name.indexOf('LeftToeBase')].y;
  // points used to keep the feet on the ground: the soles, and some of everything else for falls
  f.sole=[]; f.some=[]; const si=m.geometry.attributes.skinIndex, sw=m.geometry.attributes.skinWeight;
  for(let i=0;i<pos.count;i++){ const n=f.name[si.getX(i)]; if(/Foot|Toe/.test(n)&&pos.getY(i)<.03) f.sole.push(i); else if(i%Math.ceil(pos.count/160)===0) f.some.push(i); }
  const st=Math.ceil(f.sole.length/60); f.sole=f.sole.filter((_,i)=>i%st===0);
  // bones as thin diamonds
  const lines=[], joints=[]; f.B.forEach((b,i)=>{ const p=f.B.indexOf(b.parent); if(p>=0&&!/_End$/.test(f.name[i])) lines.push([p,i]); });
  f.links=lines; const shape=new THREE.OctahedronGeometry(1,0); shape.translate(0,0,0);
  const inst=(geo,n,color)=>{ const m=new THREE.InstancedMesh(geo,new THREE.MeshLambertMaterial({color:'#fff',depthTest:true,transparent:true}),n); m.frustumCulled=false; m.renderOrder=5; for(let i=0;i<n;i++) m.setColorAt(i,color(i)); scene.add(m); return m; }, tone=n=>new THREE.Color(/^Left/.test(n)?'#1f6feb':/^Right/.test(n)?'#d6123e':'#3a2b45');
  f.lines=inst(shape,lines.length,i=>tone(f.name[lines[i][1]])); f.dots=inst(new THREE.SphereGeometry(1,10,8),f.B.length,i=>tone(f.name[i]).lerp(new THREE.Color('#fff'),.35));
  f.mix=new THREE.AnimationMixer(g.scene); f.space=SPACE[key]; scene.add(o); return f;
}
function paint(f){ // weight colours: every joint its own colour mixed by weight, or one joint from blue to red
  const g=f.mesh.geometry, si=g.attributes.skinIndex, sw=g.attributes.skinWeight, n=si.count, a=new Float32Array(n*3), c=new THREE.Color(), one=S.joint?f.name.indexOf(S.joint):-1;
  const pal=f.name.map(x=>{ const b=x.replace(/^(Left|Right)/,''), i=[...new Set(f.name.map(y=>y.replace(/^(Left|Right)/,'')))].indexOf(b), k=hue(i); if(/^Right/.test(x)) k.offsetHSL(0,0,.13); return k; });
  for(let i=0;i<n;i++){ let r=0,gg=0,b=0,w1=0; for(const k of['getX','getY','getZ','getW']){ const w=sw[k](i), j=si[k](i); if(!w) continue; r+=pal[j].r*w; gg+=pal[j].g*w; b+=pal[j].b*w; if(j===one) w1+=w; }
    if(one>=0){ c.setHSL(.66*(1-w1),.85,.5); r=c.r; gg=c.g; b=c.b; } a.set([r,gg,b],i*3); }
  g.setAttribute('color',new THREE.BufferAttribute(a,3));
}
function look(f){ const m=f.mesh; if(S.show==='Weights'){ paint(f); m.material=f.paint; } else { if(f.own) m.geometry.setAttribute('color',f.own); m.material=S.show==='Skeleton'?f.ghost:f.skin; } m.visible=S.show!=='Bones only'; f.lines.visible=f.dots.visible=S.show==='Skeleton'||S.show==='Bones only'; }

// ---------- moves
const loco=n=>/walk|run|strafe|jog|sprint/i.test(n);
function fitClip(f,name){ // turns are shared by everybody; only where the hips are depends on the hero's height
  if(f.clips[name+S.spot]) return f.clips[name+S.spot]; const src=moves.find(c=>c.name===name); if(!src) return null;
  const c=src.clone(); c.tracks=c.tracks.map(t=>{ if(!/position$/.test(t.name)) return t; const k=t.clone(), v=k.values=Float32Array.from(t.values), n=v.length/3, h=f.hip.y, dx=v[(n-1)*3], dz=v[(n-1)*3+2], flat=S.spot&&loco(name);
    for(let i=0;i<n;i++){ const u=flat?i/(n-1):0; v[i*3]=f.hip.x+(v[i*3]-dx*u)*h; v[i*3+1]*=h; v[i*3+2]=f.hip.z+(v[i*3+2]-dz*u)*h; } return k; });
  // one height for the whole move, so that the soles touch the ground the way they do in the original
  const act=f.mix.clipAction(c); f.mix.stopAllAction(); act.play(); const low=[]; c.lift=0; f.clip=c; for(let i=0;i<20;i++){ f.mix.setTime(c.duration*i/20); arms(f); f.o.updateMatrixWorld(true); low.push(lowest(f,f.sole)); } f.mix.stopAllAction(); const first0=low[0]; low.sort((a,b)=>a-b); const mid=/^Dave/.test(name)?first0:low[loco(name)?3:8]; /* his attacks begin and end in the ready stance, so its feet are on the floor */ c.lift=Math.abs(mid)<.3?-mid:0;
  return f.clips[name+S.spot]=c;
}
const tmp=new V3(), M=new THREE.Matrix4(), acc=new V3();
function point(f,i,out){ const g=f.mesh.geometry, p=g.attributes.position, si=g.attributes.skinIndex, sw=g.attributes.skinWeight; out.set(0,0,0); for(const k of['getX','getY','getZ','getW']){ const w=sw[k](i); if(!w) continue; const j=si[k](i); tmp.fromBufferAttribute(p,i).applyMatrix4(f.mesh.skeleton.boneInverses[j]).applyMatrix4(f.B[j].matrixWorld); out.addScaledVector(tmp,w); } return out; }
function lowest(f,list){ let y=9; for(const i of list) y=Math.min(y,point(f,i,acc).y); return y-f.o.position.y; }
const qa=new Q4(), qb=new Q4(), qc=new Q4(), va=new V3(), vb=new V3(), fw=new V3();
function turnWorld(b,q){ b.parent.getWorldQuaternion(qa); b.getWorldQuaternion(qb); b.quaternion.copy(qa.invert().multiply(qc.copy(q).multiply(qb))); b.updateMatrixWorld(true); }
function arms(f){ // hold a hanging arm off the body; an arm that is raised or swung away is left alone
  if(!f.space) return; f.o.updateMatrixWorld(true); f.bones.Spine2.getWorldQuaternion(qa); fw.set(0,0,1).applyQuaternion(qa); const side=new V3(1,0,0).applyQuaternion(qa), up=new V3(0,1,0).applyQuaternion(qa);
  for(const[s,L]of[[1,'Left'],[-1,'Right']]){ const a=f.bones[L+'Arm'], e=f.bones[L+'ForeArm']; va.setFromMatrixPosition(a.matrixWorld); vb.setFromMatrixPosition(e.matrixWorld).sub(va).normalize(); const out=vb.dot(side)*s, k=THREE.MathUtils.clamp(1-(out-.15)/.6,0,1)*THREE.MathUtils.clamp(-vb.dot(up)+.35,0,1); if(k<=0) continue;
    const d=s*f.space*k*Math.PI/180; turnWorld(a,new Q4().setFromAxisAngle(fw,d)); turnWorld(e,new Q4().setFromAxisAngle(fw,-d*.45)); }
}
// what is playing and how strongly: the move fading out, the move itself, and the move mixed into it
function parts(){ const k=S.from?Math.min(1,S.fade/S.blend):1, e=k*k*(3-2*k), o=[]; if(S.from) o.push([S.from.move,1-e]); if(S.with&&S.with!==S.move){ o.push([S.with,e*S.amount]); o.push([S.move,e*(1-S.amount)]); } else o.push([S.move,e]); return o; }
function change(m){ const ok=x=>moves.some(c=>c.name===x); S.from=S.play&&S.blend>0&&ok(S.move)&&ok(m)&&m!==S.move?{move:S.move,t:S.t}:null; S.fade=0; if(!(S.from&&loco(S.move)&&loco(m))) S.t=0; S.move=m; draw(); }
// Dave's belly is wider than the man the moves were recorded on: his forearms and hands slide round it instead of through it
const BELLY={dave:{bone:'Spine',at:[0,1.03,.01],r:[.52,.47,.42],pad:.085}};
function belly(f){ const b=BELLY[f.key]; if(!b) return; const bone=f.bones[b.bone], c=f.bell||(f.bell=new V3(...b.at).applyMatrix4(f.mesh.skeleton.boneInverses[f.B.indexOf(bone)])), r=new V3(...b.r).addScalar(b.pad), inv=new Q4(), q=new Q4(), p=new V3(), n=new V3(), o=new V3(), ax=new V3();
  for(const L of['Left','Right']) for(let k=0;k<10;k++){ bone.updateWorldMatrix(true,false); const mid=c.clone().applyMatrix4(bone.matrixWorld); bone.getWorldQuaternion(q); inv.copy(q).invert(); const E=f.bones[L+'ForeArm'], A=f.bones[L+'Arm'], W=f.bones[L+'Hand'], T=f.bones[L+'HandMiddle2']; let best=0, at=null, join=null;
    const e=new V3().setFromMatrixPosition(E.matrixWorld), w=new V3().setFromMatrixPosition(W.matrixWorld), t=new V3().setFromMatrixPosition(T.matrixWorld);
    for(const x of[e.clone().lerp(w,.5),w,t]){ p.copy(x).sub(mid).applyQuaternion(inv).divide(r); const d=1-p.length(); if(d>best){ best=d; at=x; n.copy(p).divide(r).normalize(); } } if(!at||best<.005) break;
    n.y*=.3; n.normalize().applyQuaternion(q); const depth=best*Math.min(r.x,r.z);
    for(const[J,share]of[[A,.6],[E,.5]]){ o.setFromMatrixPosition(J.matrixWorld); p.copy(at).sub(o); ax.crossVectors(p,n); if(ax.lengthSq()<1e-6) continue; turnWorld(J,new Q4().setFromAxisAngle(ax.clone().normalize(),Math.min(.35,share*depth/Math.max(.12,ax.length()))).clone()); } } }
const POSE={ // test poses, in degrees round the hero's own axes: x = nod forward, y = turn, z = lean
  up:{LeftShoulder:[0,0,14],RightShoulder:[0,0,-14],LeftArm:[0,0,62],RightArm:[0,0,-62],LeftForeArm:[0,0,78],RightForeArm:[0,0,-78]},
  squat:{LeftUpLeg:[-88,0,10],RightUpLeg:[-88,0,-10],LeftLeg:[28,0,0],RightLeg:[28,0,0],LeftFoot:[0,0,0],RightFoot:[0,0,0],Spine:[22,0,0],Spine1:[28,0,0],Spine2:[30,0,0],Head:[5,0,0],LeftArm:[0,-80,0],RightArm:[0,80,0],LeftForeArm:[0,-80,0],RightForeArm:[0,80,0]}};
const only=(f,name,t)=>{ const k=[S.move,S.from,S.with], g=GEAR3D.baking; GEAR3D.baking=true; S.move=name; S.from=null; S.with=''; pose(f,t); GEAR3D.baking=g; f.o.position.set(f.o.position.x,f.o.position.y,f.o.position.z); [S.move,S.from,S.with]=k; }; // one bare move, nothing in the hands
const ready={}; function prepare(f){ // work out, once, the hammer's path and how the guns sit level
  const w=GEAR3D.form(S.hero)[1], p=GEAR3D.form(S.hero)[2], key=S.move+w; if(!w||ready[key]) return; const x=f.o.position.x; let did=false;
  if(GEAR3D.isGun(S.move)&&f.key!=='marc'){ f.o.position.x=0; GEAR3D.level(f,p,w,()=>only(f,f.key==='aaron'?'Yola|pistol_idle':f.key==='relay'?'Mirror|pistol_idle':'Yola|rifle_aim_idle',0)); did=true; }
  ready[key]=1; if(S.move!=='ready'&&f.key!=='mixamo'&&GEAR3D.solves(f,S)&&!GEAR3D.saved(f.key+w+S.move)){ GEAR3D.solve(f,S,f.key+w+S.move,()=>{ only(f,S.move,S.t); f.o.updateMatrixWorld(true); }); did=true; } f.o.position.x=x; if(did){ f.on=null; GEAR3D.baking=true; pose(f,S.t); GEAR3D.baking=false; } }
function pose(f,t){
  f.o.position.y=0;
  if(S.move==='tpose'||POSE[S.move]){ f.B.forEach((b,i)=>{ b.quaternion.copy(f.rest[i].q); b.position.copy(f.rest[i].p); }); const P=POSE[S.move]; if(P){ f.o.updateMatrixWorld(true); const W={}, e=new THREE.Euler(), D=Math.PI/180; f.B.forEach((b,i)=>{ const n=f.name[i], par=f.name[f.B.indexOf(b.parent)], r=new Q4(); if(P[n]) r.setFromEuler(e.set(P[n][0]*D,P[n][1]*D,P[n][2]*D)); else if(par) r.copy(W[par].d); W[n]={d:r,w:r.clone().multiply(b.getWorldQuaternion(new Q4()))}; }); f.B.forEach((b,i)=>{ const par=f.name[f.B.indexOf(b.parent)]; b.quaternion.copy(par?W[par].w.clone().invert().multiply(W[f.name[i]].w):W[f.name[i]].w); }); f.o.updateMatrixWorld(true); f.o.position.y=-lowest(f,f.sole); } }
  else if((S.move==='stand'||S.move==='ready')&&f.rest[1].s) { f.B.forEach((b,i)=>{ b.quaternion.copy(f.rest[i].s); b.position.copy(f.rest[i].p); }); f.o.updateMatrixWorld(true); f.o.position.y=-lowest(f,f.sole); }
  else { const list=parts().map(([n,w])=>[fitClip(f,n==='stand'||n==='ready'?'Mixamo|Stand':n),w]).filter(x=>x[0]&&x[1]>0); if(!list.length) return; const key=list.map(x=>x[0].name+x[0].uuid).join();
    if(f.on!==key){ f.mix.stopAllAction(); for(const[c]of list) f.mix.clipAction(c).reset().play(); f.on=key; } let l=0, sum=0; for(const[c,w]of list) sum+=w;
    for(const[c,w]of list){ const a=f.mix.clipAction(c); a.setEffectiveWeight(w/sum); a.time=Math.min(c===list[list.length-1][0]||!S.from?t:S.from.t,.99999)*c.duration; l+=c.lift*w/sum; } if(f.clean) f.B.forEach((b,i)=>{ b.quaternion.copy(f.clean[i][0]); b.position.copy(f.clean[i][1]); }); f.mix.update(0); f.clean=f.B.map(b=>[b.quaternion.clone(),b.position.clone()]); arms(f); if(f.key==='dave'&&GEAR3D.strikes(f,S)){ const d=(moves.find(c=>c.name===S.move)||{}).duration||1, q=Math.min(t,1-t)*d; GEAR3D.tall(f,/^Dave/.test(S.move)?THREE.MathUtils.smoothstep(q,0,.25):1); } belly(f); /* the player skips joints that did not change, so yesterday's corrections are taken off first */ f.o.updateMatrixWorld(true); const s=lowest(f,f.sole), y=Math.min(s,lowest(f,f.some)), m=S.move, air=loco(m)?(/run|sprint|jog/i.test(m)?.06:.004):9; f.o.position.y=Math.max(Math.min(l,-s+air),-y); }
  f.o.updateMatrixWorld(true); if(f===figs[S.hero]&&!GEAR3D.baking){ const c=moves.find(m=>m.name===S.move); S.len=c?c.duration:0; prepare(f); GEAR3D.wear(f,S,DT); DT=0; f.o.updateMatrixWorld(true); }
  if(f.lines.visible){ const Z=new V3(0,0,1), at=f.B.map(b=>new V3().setFromMatrixPosition(b.matrixWorld)), small=i=>/Hand\w+\d/.test(f.name[i])?.5:1;
    f.links.forEach(([a,b],i)=>{ const d=at[b].clone().sub(at[a]), l=d.length(), w=Math.min(.022,l*.16)*small(b); M.compose(at[a].clone().lerp(at[b],.5),new Q4().setFromUnitVectors(Z,l>1e-5?d.normalize():Z),new V3(w,w,l/2)); f.lines.setMatrixAt(i,M); });
    at.forEach((p,i)=>{ const r=.014*small(i); M.compose(p,new Q4(),new V3(r,r,r)); f.dots.setMatrixAt(i,M); }); f.lines.instanceMatrix.needsUpdate=f.dots.instanceMatrix.needsUpdate=true; }
}

// ---------- a robot to hit: he stands where the blow is fastest, and goes back with it
const clampN=(x,a,b)=>Math.max(a,Math.min(b,x)), blows={}; let stop=0; function blowsOf(f){ const key=f.key+GEAR3D.form(f.key)[1]+S.move; if(blows[key]) return blows[key]; const t0=S.t, k0=[S.from,S.with], x0=f.o.position.x, N=72, tips=[]; S.from=null; S.with=''; f.o.position.x=0; for(let i=0;i<=N;i++){ S.t=Math.min(i/N,.9999); pose(f,S.t); tips.push(GEAR3D.tips(f,S)); } f.o.position.x=x0; S.t=t0; [S.from,S.with]=k0;
  const dt=(S.len||1)/N, near=f.key==='dave'?1.0:.62, ramp=(a,b,x)=>THREE.MathUtils.smoothstep(x,a,b); let top=0, at=null; const V=(i,j)=>tips[Math.min(N,i+1)][j].clone().sub(tips[Math.max(0,i-1)][j]).multiplyScalar(1/(2*dt)); for(let i=1;i<N;i++) tips[i].forEach((p,j)=>{ const v=V(i,j), q=v.length()*ramp(.35,.9,p.z)*(1-ramp(1.7,2.2,p.y))*(.35+.65*ramp(.1,.9,p.y)); if(q>top){ top=q; at={i,j,p,v}; } });
  if(!at||top<1.2) return blows[key]={hits:[]}; const d=new V3(at.v.x,0,at.v.z), flat=d.length(); d.normalize(); const P=new V3(at.p.x,0,at.p.z).addScaledVector(d,.17*Math.min(1,flat/2)); if(P.z<0) P.z=.3; const far=Math.hypot(P.x,P.z); if(far<near) P.multiplyScalar(near/far); const hits=[]; let was=false;
  for(let i=1;i<N;i++){ let on=null; tips[i].forEach((p,j)=>{ const v=V(i,j), r=GEAR3D.form(f.key)[1]==='Hammer'?.34:.26; if(p.y<1.85&&Math.hypot(p.x-P.x,p.z-P.z)<r&&v.length()>Math.max(1.5,top*.3)) on={t:i/N,v,y:p.y}; }); if(on&&!was&&(!hits.length||(on.t-hits[hits.length-1].t)*S.len>.3)) hits.push(on); was=!!on; }
  const sw=GEAR3D.form(f.key)[1]==='Hammer'&&!/Kick/.test(S.move)&&GEAR3D.swings[S.move]; if(sw){ const down=GEAR3D.BLOW(S.move)[1], m=clampN(Math.round(sw.hit/(sw.n-1)*N),1,N-1), tip=tips[m][0], Q=new V3(tip.x,0,tip.z); if(Q.z<.55) Q.z=.55; if(Q.length()<near) Q.setLength(near); // the swing was made for this moment
    let t=m; while(t>1&&m-t<8&&Math.hypot(tips[t-1][0].x-Q.x,tips[t-1][0].z-Q.z)<.27&&tips[t-1][0].y<1.45) t--; const more=down?[]:[], all=[{t:t/N,v:V(t,0),y:tips[t][0].y}]; if(/combo|Slash [ABC]/i.test(S.move)&&!down){ let was=false; for(let i=1;i<N;i++){ const p=tips[i][0], on=p.y<1.7&&Math.hypot(p.x-Q.x,p.z-Q.z)<.36&&V(i,0).length()>2; if(on&&!was&&Math.abs(i-t)*dt>.35&&!more.some(h=>Math.abs(h.t*N-i)*dt<.35)) more.push({t:i/N,v:V(i,0),y:p.y}); was=on; } } return blows[key]={P:Q,hits:all.concat(more).sort((a,b)=>a.t-b.t)}; }
  return blows[key]={P,hits}; }
function robot(f){ const b=figs.sentinel; if(!b) return; const on=S.target&&f.key!=='sentinel'&&!S.mate&&GEAR3D.strikes(f,S)&&S.show==='Skin'; if(!on){ if(!cur.includes(b)) b.o.visible=false; return; } const B=blowsOf(f); b.o.visible=B.hits.length>0; if(!b.o.visible) return; look(b); b.o.rotation.y=Math.atan2(-B.P.x,-B.P.z); const sec=S.t*(S.len||1); let last=null, x=B.P.x, z=B.P.z;
  for(const h of B.hits){ const s=sec-h.t*S.len; if(s<0) break; last=s; const v=new V3(h.v.x+B.P.x*1.5,0,h.v.z+B.P.z*1.5).normalize(), k=.42*(1-Math.exp(-s*7))*(1-THREE.MathUtils.smoothstep(s,1.0,1.5)); x+=v.x*k; z+=v.z*k; }
  const hurt=moves.find(m=>m.name==='Quaternius|q_Hit_Knockback'), idle=moves.find(m=>m.name==='Quaternius|q_Idle_Loop'); if(last!=null&&last<hurt.duration) { only(b,idle.name,(sec/idle.duration)%1); const was=b.B.map(x=>[x.quaternion.clone(),x.position.clone()]), y0=b.o.position.y, e=THREE.MathUtils.smoothstep(last,0,.16); only(b,hurt.name,Math.min(.999,last/hurt.duration)); b.B.forEach((x,i)=>{ x.quaternion.copy(was[i][0].slerp(x.quaternion,e)); x.position.copy(was[i][1].lerp(x.position,e)); }); b.o.position.y=y0+(b.o.position.y-y0)*e; } else only(b,idle.name,(sec/idle.duration)%1); b.o.position.x=x+f.o.position.x; b.o.position.z=z; b.skin.emissive.set(last!=null&&last<.09?'#ffd9c0':'#fff'); b.glow=b.glow||b.skin.emissiveMap; const m=last!=null&&last<.09?null:b.glow; if(m!==b.skin.emissiveMap){ b.skin.emissiveMap=m; b.skin.needsUpdate=true; } }

// ---------- page
function press(id,on){ $(id).setAttribute('aria-pressed',on); }
function row(id,list,now,go){ $(id).replaceChildren(...list.map(([label,v])=>{ const b=document.createElement('button'); b.textContent=label; b.setAttribute('aria-pressed',v===now); b.onclick=()=>go(v); return b; })); }
function draw(){
  const K=GEAR3D.KIT[S.hero], form=GEAR3D.form(S.hero); GEAR3D.hide(); row('gear',K.forms.map((x,i)=>[x[0],i]),GEAR3D.now[S.hero],i=>{ GEAR3D.pick(S.hero,i,S.move); const k=K.moves[K.forms[i][1]]; if(!k&&S.move==='ready') S.move='stand'; else if(k&&!k.some(x=>x[1]===S.move)&&/^(stand|Mirror)/.test(S.move)) S.move='ready'; draw(); }); row('suits',K.moves[form[1]]||[],S.move,change); $('goggles').hidden=S.hero!=='aaron'; $('goggles').textContent=GEAR3D.up?'Put goggles down':'Lift goggles up';
  $('bot').value=BOTS[S.hero]?S.hero:''; $('bot').classList.toggle('on',!!BOTS[S.hero]);
  row('who',Object.entries(HERO).map(([k,n])=>[n,k]),S.hero,v=>{ S.hero=v; if(!/^(stand|ready|tpose|up|squat)$/.test(S.move)&&!/Walk_Loop$|run_plain$/.test(S.move)) S.move='ready'; draw(); aim(); });
  row('quick',QUICK,S.move,change); row('show',['Skin','Skeleton','Bones only','Weights'].map(x=>[x,x]),S.show,v=>{S.show=v;draw();});
  row('cam',Object.keys(CAM).map(x=>[x,x]),S.cam,v=>{S.cam=v;aim();draw();});
  $('move').value=moves.some(m=>m.name===S.move)?S.move:''; $('wb').hidden=S.show!=='Weights'; press('mate',S.mate); press('target',S.target); $('target').hidden=!GEAR3D.strikes(figs[S.hero],S); press('play',S.play); $('play').textContent=S.play?'Playing':'Stopped'; press('spot',S.spot);
  cur=[figs[S.hero]]; if(S.mate) cur.push(figs.mixamo); for(const f of Object.values(figs)){ const on=cur.includes(f); f.o.visible=on; if(on) look(f); else f.lines.visible=f.dots.visible=false; f.on=null; }
  const a=S.mate?(S.hero==='dave'?.85:.7):0; cur[0].o.position.x=-a; if(cur[1]) cur[1].o.position.x=a*.9;
  const f=cur[0]; $('space').value=f.space; $('as').textContent=f.space+'°';
  const P=n=>f.at[f.name.indexOf(n)], len=(a,b)=>P(a).distanceTo(P(b)).toFixed(3)+' m';
  $('dims').innerHTML='<dt></dt><dd>left</dd><dd>right</dd>'+[['Collarbone','Shoulder','Arm'],['Upper arm','Arm','ForeArm'],['Forearm','ForeArm','Hand'],['Hand','Hand','HandMiddle4'],['Thigh','UpLeg','Leg'],['Shin','Leg','Foot'],['Foot','Foot','ToeBase']].map(([n,a,b])=>`<dt>${n}</dt><dd>${len('Left'+a,'Left'+b)}</dd><dd>${len('Right'+a,'Right'+b)}</dd>`).join('');
  let off=0,mid=0; f.name.forEach(n=>{ const p=P(n); if(/^Left/.test(n)){ const q=P(n.replace('Left','Right')); off=Math.max(off,Math.hypot(p.x+q.x,p.y-q.y,p.z-q.z)); } else if(!/^Right/.test(n)) mid=Math.max(mid,Math.abs(p.x)); });
  $('sym').textContent=`Biggest left and right difference: ${(off*1000).toFixed(2)} mm. Spine off the middle: ${(mid*1000).toFixed(2)} mm. ${f.name.length} joints, Mixamo names.`;
  $('tag').textContent=(HERO[S.hero]||BOTS[S.hero])+(S.mate?' on the left, Mixamo figure on the right':'');
}
function aim(){ const[y,w]=CAM[S.cam]||CAM['Three-quarter'], f=figs[S.hero], p=n=>f.at[f.name.indexOf(n)], q=n=>{ const v=new V3().setFromMatrixPosition(f.bones[n].matrixWorld); return v; }; eye.yaw=y*Math.PI/180; eye.pitch=.08;
  const asp=Math.min(1,cam.aspect); eye.dist=w===1?(S.mate?Math.max(4.9,5.1/cam.aspect):Math.max(4.7,3.1/asp)):[1.1,0,1.1,2.3,1.9][w]/Math.min(1,asp*1.1);
  eye.at=w===1?new V3(0,.95,0):w===0?q('Head').add(new V3(0,.1,0)):w===2?q('LeftHand').add(new V3(0,-.08,0)):w===3?q('Neck').add(new V3(0,-.1,0)):new V3(f.o.position.x,.35,0); }
function size(){ const b=$('view').getBoundingClientRect(); R.setSize(b.width,b.height); cam.aspect=b.width/Math.max(1,b.height); cam.updateProjectionMatrix(); }
let last=0; function frame(now){ const dt=Math.min(.1,(now-last)/1000||0); last=now; DT=dt; const c=moves.find(m=>m.name===S.move); const hitNow=S.target&&figs.sentinel&&figs.sentinel.o.visible&&!cur.includes(figs.sentinel)&&blows[S.hero+GEAR3D.form(S.hero)[1]+S.move]; if(stop>0&&S.play) stop-=dt; else if(c&&S.play&&!S.hold){ const before=S.t;  const two=moves.find(m=>m.name===S.with), d=two?c.duration*(1-S.amount)+two.duration*S.amount:c.duration; S.t=(S.t+dt*S.speed/d)%1; if(S.from){ S.from.t=(S.from.t+dt*S.speed/moves.find(m=>m.name===S.from.move).duration)%1; S.fade+=dt*S.speed; if(S.fade>=S.blend) S.from=null; } if(hitNow&&!S.from) for(const h of hitNow.hits) if(before<h.t&&S.t>=h.t){ S.t=h.t; stop=.07/Math.max(.2,S.speed); } /* a beat of stillness when it lands */ $('time').value=S.t*1000; } for(const f of cur) pose(f,S.t); robot(cur[0]);
  cam.position.set(Math.sin(eye.yaw)*Math.cos(eye.pitch),Math.sin(eye.pitch),Math.cos(eye.yaw)*Math.cos(eye.pitch)).multiplyScalar(eye.dist*wide).add(eye.at); { const f=figs[S.hero], g=new V3(); if(/^(Dave|Wedding)/.test(S.move)){ f.bones.Hips.getWorldPosition(g); g.x-=f.o.position.x; g.y=Math.max(0,g.y-1)*.5; } { const far=S.target&&GEAR3D.strikes(f,S)&&S.show==='Skin'&&S.cam!=='Hands'&&S.cam!=='Face'&&!S.mate?1.45:1; wide+=(far-wide)*(S.play?.12:1); g.y+=(wide-1)*.45; g.z+=(wide-1)*.6; } follow.lerp(g,S.play?.25:1); } cam.position.add(follow); cam.lookAt(follow.clone().add(eye.at)); R.render(scene,cam); requestAnimationFrame(frame); }
const fingers=new Map(); let gap=0; const v=$('view');
v.onpointerdown=e=>{ fingers.set(e.pointerId,[e.clientX,e.clientY]); v.setPointerCapture(e.pointerId); gap=0; };
v.onpointermove=e=>{ const p=fingers.get(e.pointerId); if(!p) return; const dx=e.clientX-p[0], dy=e.clientY-p[1]; fingers.set(e.pointerId,[e.clientX,e.clientY]); const k=eye.dist*.0008, slide=(x,y)=>{ eye.at.add(new V3(-Math.cos(eye.yaw)*x*k,y*k,Math.sin(eye.yaw)*x*k)); };
  if(fingers.size===2){ const[a,b]=[...fingers.values()], d=Math.hypot(a[0]-b[0],a[1]-b[1]); if(gap) eye.dist=THREE.MathUtils.clamp(eye.dist*gap/d,.4,14); gap=d; slide(dx/2,dy/2); } else if(e.buttons===2||e.shiftKey) slide(dx,dy); else { eye.yaw-=dx*.008; eye.pitch=THREE.MathUtils.clamp(eye.pitch+dy*.006,-1.3,1.5); } };
v.onpointerup=v.onpointercancel=e=>{ fingers.delete(e.pointerId); gap=0; }; v.oncontextmenu=e=>e.preventDefault(); v.addEventListener('wheel',e=>{ e.preventDefault(); eye.dist=THREE.MathUtils.clamp(eye.dist*Math.exp(e.deltaY*.001),.4,14); },{passive:false});
$('move').onchange=e=>{ change(e.target.value); }; $('with').onchange=e=>{ S.with=e.target.value; draw(); }; $('amount').oninput=e=>{ S.amount=e.target.value/100; $('am').textContent=e.target.value+'%'; }; $('blend').oninput=e=>{ S.blend=+e.target.value; $('bl').textContent=S.blend.toFixed(2)+' s'; };
$('joint').onchange=e=>{ S.joint=e.target.value; draw(); }; $('speed').oninput=e=>{ S.speed=e.target.value/100; $('sp').textContent=e.target.value+'%'; };
$('time').oninput=e=>{ S.play=false; S.from=null; S.t=e.target.value/1000; press('play',false); $('play').textContent='Stopped'; }; $('play').onclick=()=>{ S.play=!S.play; draw(); }; $('spot').onclick=()=>{ S.spot=!S.spot; draw(); }; $('goggles').onclick=()=>{ GEAR3D.up=1-GEAR3D.up; draw(); }; $('target').onclick=()=>{ S.target=!S.target; draw(); }; $('mate').onclick=()=>{ S.mate=!S.mate; aim(); draw(); }; $('space').oninput=e=>{ figs[S.hero].space=+e.target.value; $('as').textContent=e.target.value+'°'; figs[S.hero].clips={}; figs[S.hero].on=null; };
addEventListener('resize',size); new ResizeObserver(size).observe(v);

const L=new THREE.GLTFLoader(), got={}, files=['dave','aaron','chris','marc','mixamo','moves'], armed=GEAR3D.load(scene,L);
const need=async k=>{ if(figs[k]) return; $('tag').textContent='Loading '+BOTS[k]+'…'; const[g]=await Promise.all([new Promise((ok,no)=>L.load(`models/${k}.glb`,ok,null,no)),GEAR3D.loadBot(k,L)]); if(!figs[k]) figs[k]=figure(g,k); };
$('bot').replaceChildren(new Option('Robots',''),...Object.entries(BOTS).map(([k,n])=>new Option(n,k))); $('bot').onchange=async e=>{ const k=e.target.value; if(!k) return draw(); try{ await need(k); S.hero=k; S.from=null; if(!/^(tpose|up|squat)$/.test(S.move)&&!/Walk_Loop$|run_plain$/.test(S.move)) S.move=GEAR3D.form(k)[1]?'ready':'stand'; draw(); aim(); }catch(x){ $('tag').textContent=BOTS[k]+' did not load: '+(x.message||x); } };
Promise.all(files.map(n=>new Promise((ok,no)=>L.load(`models/${n}.glb`,ok,e=>{ got[n]=e.loaded; $('wait').textContent='Loading the heroes… '+(Object.values(got).reduce((a,b)=>a+b,0)/1048576).toFixed(1)+' of about 14 MB'; },no)))).then(async g=>{ await armed;
  files.forEach((n,i)=>{ if(n!=='moves') figs[n]=figure(g[i],n); }); moves=g[5].animations; for(const n of['Quaternius|q_Melee_Hook','Quaternius|q_Sword_Regular_A','Quaternius|q_Sword_Heavy_Combo','Mixamo|m_melee_horizontal','Mixamo|m_axe_backhand','Yola|pistol_idle','Yola|pistol_walk','Yola|pistol_run']) moves.push(GEAR3D.mirror(moves.find(m=>m.name===n))); { const M=n=>moves.find(m=>m.name===n); for(const k of['Yola','Mirror']) moves.push(GEAR3D.layer(M('Quaternius|q_Walk_Loop'),M(k+'|pistol_idle'),k+'|pistol_walk_level')); } { const f=figs.dave, ready=GEAR3D.readyOf('dave'); for(const n in GEAR3D.ATTACKS){ const c=GEAR3D.attackClip(moves,n,(bone,what)=>{ const i=f.name.indexOf(bone.replace(/^mixamorig:?/,'')); if(i<0) return null; if(what==='q') return (ready[f.name[i]]||f.rest[i].s||f.rest[i].q).toArray(); const p=f.rest[i].p; return[(p.x-f.hip.x)/f.hip.y,p.y/f.hip.y,(p.z-f.hip.z)/f.hip.y]; }); if(c) moves.push(c); } } const nice=n=>n.replace(/^(q|m|p|t|gs|sg)_/,'').replace(/_/g,' ');
  const groups={Mixamo:'Mixamo',Yola:"Yola's moves",Quaternius:'Quaternius',Wedding:'Wedding Quest',Mirror:'Left-handed copies',Dave:"Dave's hammer"}; for(const[id,first]of[['move','Choose a move'],['with','Nothing mixed in']]) $(id).replaceChildren(new Option(first,''),...Object.entries(groups).map(([k,t])=>{ const o=document.createElement('optgroup'); o.label=t; for(const m of moves) if(m.name.startsWith(k+'|')) o.append(new Option(nice(m.name.split('|')[1]),m.name)); return o; }));
  $('joint').replaceChildren(new Option('All joints',''),...figs.marc.name.filter(n=>!/(4|_End)$/.test(n)).map(n=>new Option(n,n)));
  const h=new URLSearchParams(window.VIEW||''); for(const[k,x]of h) S[k]=x==='0'?false:x==='1'?true:x; if(h.has('at')){ S.play=false; S.t=+h.get('at'); }
  size(); S.cam=S.cam||'Three-quarter'; draw(); aim(); $('wait').remove(); requestAnimationFrame(frame); window.VIEWER={need2:async k=>{ if(!figs[k]) await need(k); },blowsOf,robot,need,S,figs,eye,draw,aim,pose,only,point,moves,cam}; window.READY=1; need('sentinel').then(()=>{ if(!cur.includes(figs.sentinel)) figs.sentinel.o.visible=figs.sentinel.lines.visible=figs.sentinel.dots.visible=false; if(BOTS[S.hero]) return; draw(); });
}).catch(e=>{ $('wait').textContent='The heroes did not load: '+(e.message||e);console.error(e.stack); });
}
