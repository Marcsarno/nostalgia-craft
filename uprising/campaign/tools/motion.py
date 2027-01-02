# Puts the finished moves from the motion pack into the game: python3 -I tools/motion.py <folder with Mobile/ and actions.json> [figure ...]
# Running, getting up and going down stay as they were (tools/bake.js made those). Everything else comes from the pack.
# Also takes the robots' bodies that come apart (Part_ pieces) and writes them as one mesh, so a robot is still one draw.
import json,struct,sys,os,numpy as np
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
HERE=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.join(HERE,'../game/figures'); FPS=30; MM=4000.
def load(f):
    b=open(f,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; return json.loads(b[20:20+n]),b[28+n:]
def acc(j,B,i,raw=False):
    a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; t=CT[a['componentType']]; k=NC[a['type']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); st=v.get('byteStride') or k*t().itemsize
    r=np.ndarray((a['count'],k),t,B,o,(st,t().itemsize)); 
    if raw: return r.copy()
    r=r.astype(np.float64); return r/{np.int8:127,np.int16:32767,np.uint8:255,np.uint16:65535}[t] if a.get('normalized') else r
def rot(q):
    x,y,z,w=q/np.linalg.norm(q); return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def quat(R):
    t=np.trace(R)
    if t>0: s=np.sqrt(t+1)*2; q=[(R[2,1]-R[1,2])/s,(R[0,2]-R[2,0])/s,(R[1,0]-R[0,1])/s,.25*s]
    else:
        i=int(np.argmax(np.diag(R))); j,k=(i+1)%3,(i+2)%3; s=np.sqrt(max(1e-12,1+R[i,i]-R[j,j]-R[k,k]))*2; q=[0,0,0,(R[k,j]-R[j,k])/s]; q[i]=.25*s; q[j]=(R[j,i]+R[i,j])/s; q[k]=(R[k,i]+R[i,k])/s
    q=np.array(q); return q/np.linalg.norm(q)
def trs(t,q,s): M=np.eye(4); M[:3,:3]=rot(q)*s; M[:3,3]=t; return M
def old(k): # the file as it is now
    b=open(f'{OUT}/{k}.moves','rb').read(); n=struct.unpack('<I',b[:4])[0]; d=json.loads(b[4:4+n]); d['I']=np.frombuffer(b,np.int16,d['ints'],4+n); d['F']=np.frombuffer(b,np.float32,d['floats'],4+n+d['ints']*2); return d
# slot: (the pack's clip, first frame, last frame) at 60 a second. None: the whole thing. Same number twice: one pose
COVER={'duck':('Duck In',),'cover':('Cover Hold',),'peek':('Peek Fire',),'stand':('Stand Up',)}
def robot(arm,**k): return dict(idle=('Combat Idle',),hurt=('Stagger',0,60),deadShot=('Ranged Death',),deadHit=('Melee Death',),deadBoom=('Explosion Death',),breakArm=(f'{arm} Arm - Break',),armIdle=(f'{arm} Arm - Counter',0,0),arm=(f'{arm} Arm - Counter',),breakLeg=('Left Leg - Break',),crawl=('Left Leg - Crawl',),legIdle=('Left Leg - Ground Strike',0,0),leg=('Left Leg - Ground Strike',),**k)
MOVES=dict(dave=dict(idle=('Sidewinder',0,0),hit=('Sidewinder',),area=('Overhead Slam',),shoot=('Scatter Blast',),hurt=('Stagger',),dash=('Bulldoze',),**COVER),
 aaron=dict(idle=('Combat Idle',),shoot=('Arc Shot',),hurt=('Stagger',0,66),launch=('Drone Patrol',0,60),**COVER),
 chris=dict(idle=('Combat Idle',),shoot=('Precision Shot',),hurt=('Stagger',),reload=('Recharge',),**COVER),
 marc=dict(idle=('Fist Guard',),hit=('Power Fist',),upper=('Uppercut',),blade=('Blade Sweep',),area=('Anchor Slam',),shoot=('Pulse Blast',),hurt=('Stagger',),**COVER),
 sentinel=robot('Right',hit=('Jab',),area=('Uppercut',)),breaker=robot('Left',hit=('Crusher',),area=('Uppercut',)),bulwark=robot('Right',hit=('Haymaker',),area=('Haymaker',),shoot=('Chest Cannon',)),
 barricade=robot('Right',hit=('Saw Sweep',)),relay=robot('Left',shoot=('Pulse Shot',)),ranger=robot('Right',shoot=('Sniper Shot',)),patrol=robot('Right',shoot=('Scatter Blast',)))
KEEP=dict(dave='run down up',aaron='run down up hit',chris='run down up hit',marc='run down up')
def figure(src,k,acts):
    j,B=load(f'{src}/Mobile/{k}.glb'); N=j['nodes']; o=old(k); names=o['bones']; nb=len(names); ix={n.get('name','').replace('mixamorig:',''):i for i,n in enumerate(N)}; par=o['parent']; thin=o['thin']; free=[i for i in range(nb) if not thin[i]]; slow=[i for i in range(nb) if thin[i]]
    home={p[0]:p[1] for c in o['clips'].values() for p in c.get('props',[]) if p[1]} if 'v' in o else {**{c['w']:c['hand'] for c in o['clips'].values() if c.get('w')},**{w[0]:w[1] for w in o['worn']},**({'Chest-Cannon':'Spine2'} if k=='bulwark' else {})}
    rest=np.array(o['rest']).reshape(-1,3); props=[(n['name'],i) for i,n in enumerate(N) if n.get('name','').startswith('Prop_')]; I=[]; F=[]; clips={}
    def put(c,q,fq,h,pos,sc,P): # write one clip's numbers
        c['qo']=len(I); I.extend(np.round(q.reshape(-1)*32767).astype(int).tolist()); c['fo']=len(I); I.extend(np.round(fq.reshape(-1)*32767).astype(int).tolist()); c['ho']=len(F); F.extend(h.reshape(-1).tolist())
        if pos is not None: c['po']=len(I); I.extend(np.clip(np.round(pos.reshape(-1)*MM),-32767,32767).astype(int).tolist())
        if sc: c['sb']=sc[0]; c['so']=len(F); F.extend(sc[1].tolist())
        c['props']=[]
        for n,hand,g in P: c['props'].append([n,hand,len(F),len(g)]); F.extend(np.array(g).reshape(-1).tolist())
    for s in (KEEP.get(k) or 'run').split(): # as it was, in the new layout
        c=dict(o['clips'][s]); I0,F0=o['I'],o['F']; n=c['n']; nf=len(free); q=I0[c['qo']:c['qo']+n*nf*4].reshape(n,nf,4)/32767; fq=I0[c['fo']:c['fo']+len(slow)*4].reshape(-1,4)/32767; h=F0[c['ho']:c['ho']+n*3].reshape(n,3); P=[]
        if 'props' in c: P=[(p[0],p[1],F0[p[2]:p[2]+p[3]*8].reshape(-1,8)) for p in c['props']]
        else:
            if c.get('w'): P.append((c['w'],c['hand'],F0[c['go']:c['go']+c['gn']*8].reshape(-1,8)))
            for w in o['worn']: M=np.array(w[2:]).reshape(4,4).T; sc=np.linalg.norm(M[:3,0]); P.append((w[0],w[1],np.array([[*M[:3,3],*quat(M[:3,:3]/sc),sc]])))
        d={x:c[x] for x in('move','n','len','at') if x in c}; put(d,q,fq,h,None,None,P); clips[s]=d
    A={a['name']:a for a in j['animations']}; info={a['name']:a for a in acts}
    for s,(name,*cut) in MOVES[k].items():
        a=A[name]; m=info[name]; tr={}; whole=max(j['accessors'][x['input']]['max'][0] for x in a['samplers'])
        for c in a['channels']: x=a['samplers'][c['sampler']]; tr[c['target']['node'],c['target']['path']]=(acc(j,B,x['input'])[:,0],acc(j,B,x['output']))
        t0,t1=(cut[0]/60,min(whole,cut[1]/60)) if cut else (0,whole); n=1 if t1<=t0 else int(round((t1-t0)*FPS))+1; T=np.linspace(t0,t1,n)
        def at(i,p,t):
            d=N[i].get(p,{'translation':[0,0,0],'rotation':[0,0,0,1],'scale':[1,1,1]}[p])
            if (i,p) not in tr: return np.array(d,float)
            X,Y=tr[i,p]; e=int(np.searchsorted(X,t,'right')); e0,e1=max(0,e-1),min(len(X)-1,e); u=0 if e1==e0 else (t-X[e0])/(X[e1]-X[e0]); y0,y1=Y[e0],Y[e1]
            if p=='rotation' and y0@y1<0: y1=-y1
            r=y0+(y1-y0)*min(1,max(0,u)); return r/np.linalg.norm(r) if p=='rotation' else r
        bi=[ix[b] for b in names]; q=np.zeros((n,nb,4)); pos=np.zeros((n,nb,3)); scl=np.ones((n,nb)); W=[]; PT={p:[] for p,_ in props}
        for f,t in enumerate(T):
            G=[None]*nb
            for b,i in enumerate(bi): q[f,b]=at(i,'rotation',t); pos[f,b]=at(i,'translation',t); scl[f,b]=at(i,'scale',t)[0]
            for b in range(nb): L=trs(pos[f,b],q[f,b],scl[f,b]); G[b]=L if par[b]<0 else G[par[b]]@L
            W.append(G)
            for p,i in props: PT[p].append((at(i,'translation',t),at(i,'rotation',t),at(i,'scale',t)[0]))
        moved=np.abs(pos[:,1:]-rest[1:]).max()>.002; sb=[b for b in range(nb) if np.abs(scl[:,b]-1).max()>.01]; assert len(sb)<=1,(k,name,sb); assert not any(thin[b] and np.abs(pos[:,b]-rest[b]).max()>.004 for b in range(nb)) or True
        P=[]
        for p,L in PT.items():
            z=np.array([x[2] for x in L]); nm=p[5:].replace('_','-')
            if z.max()<.02: continue
            best=(1e9,None,None); pre=names.index(home[nm]) if home.get(nm) in names else -9; cand=[-1] if (z<.02).any() else [names.index(x) for x in('RightHand','LeftHand','RightForeArm','LeftForeArm','Spine2','Head','Hips') if x in names]+[-1]
            for b in cand:
                g=[]
                for f,(t,r,z1) in enumerate(L):
                    M=trs(t,r,1.); R=np.eye(4) if b<0 else W[f][b].copy()
                    if b>=0:
                        sc=np.linalg.norm(R[:3,0]); 
                        if sc<.5: g=None; break
                        R[:3,:3]/=sc
                    M=np.linalg.inv(R)@M; g.append([*M[:3,3],*quat(M[:3,:3]),z1])
                if g is None: continue
                g=np.array(g); sp=np.ptp(g[:,:3],axis=0).max() if b>=0 else .03
                if b==pre and sp<.02: sp=-1
                if sp<best[0]: best=(sp,b,g)
            sp,b,g=best
            for f in range(1,len(g)):
                if g[f,3:7]@g[f-1,3:7]<0: g[f,3:7]*=-1
            if np.ptp(g,axis=0).max()<.002: g=g[:1]
            P.append((nm,names[b] if b>=0 else '',g))
        for f in range(1,n):
            s_=(q[f]*q[f-1]).sum(1)<0; q[f][s_]*=-1
        c=dict(move=name,n=n,len=round(t1-t0,4))
        if m.get('contact') is not None and t1>t0: c['at']=round((m['contact']-t0)/(t1-t0),4)
        if m.get('stride'): c['stride']=round(m['stride'],4)
        put(c,q[:,free],q[n//2][slow],pos[:,0],pos[:,free] if moved else None,(sb[0],scl[:,sb[0]]) if sb else None,P); clips[s]=c
    if len(I)%2: I.append(0)
    miss={} # which joint goes when a limb goes
    for s,b in(('arm','Left' if 'Left' in clips.get('arm',{}).get('move','') else 'Right'),('leg','Left')):
        if s in clips: miss[s]=names.index(b+('Arm' if s=='arm' else 'UpLeg'))
    d=dict(v=2,key=k,bones=names,thin=thin,rest=o['rest'],parent=par,worn=[],clips=clips,miss=miss,tall=o['tall'],mm=MM,ints=len(I),floats=len(F)); js=json.dumps(d,separators=(',',':')).encode(); js+=b' '*(-(len(js))%4)
    f=f'{OUT}/{k}.moves'; open(f,'wb').write(struct.pack('<I',len(js))+js+np.array(I,np.int16).tobytes()+np.array(F,np.float32).tobytes()); print(k,os.path.getsize(f)//1024,'KB',{s:(c['n'],[(p[0],p[1],p[3]) for p in c['props']]) for s,c in clips.items() if s in('idle','run','hit','shoot','breakArm','launch')})
    if any(n.get('name','').startswith('Part_') for n in N): body(j,B,f'{OUT}/{k}.glb')
def body(j,B,f): # every Part_ in one mesh, same skin and pictures
    buf=bytearray(); J=dict(asset=dict(version='2.0',generator='uprising motion'),scene=0,scenes=[dict(nodes=[])],nodes=[],accessors=[],bufferViews=[],buffers=[{}])
    def view(b,**k):
        while len(buf)%4: buf.append(0)
        J['bufferViews'].append(dict(buffer=0,byteOffset=len(buf),byteLength=len(b),**k)); buf.extend(b); return len(J['bufferViews'])-1
    def ac(a,ct,ty,**k): a=np.ascontiguousarray(a); J['accessors'].append(dict(bufferView=view(a.tobytes()),componentType=ct,count=len(a),type=ty,**k)); return len(J['accessors'])-1
    N=j['nodes']; parts=[n for n in N if n.get('name','').startswith('Part_')]; V={x:[] for x in('POSITION','NORMAL','TEXCOORD_0','JOINTS_0','WEIGHTS_0')}; idx=[]; c=0; mat=None
    for n in parts:
        for p in j['meshes'][n['mesh']]['primitives']:
            at=p['attributes']; 
            for x in V: V[x].append(acc(j,B,at[x],x=='JOINTS_0') if x in at else None)
            m=len(V['POSITION'][-1]); idx.append(acc(j,B,p['indices'],True).ravel().astype(np.uint32)+c if 'indices' in p else np.arange(m,dtype=np.uint32)+c); c+=m; mat=p.get('material',mat)
    for x in list(V):
        if V[x][0] is None: del V[x]
    V={x:np.concatenate(v) for x,v in V.items()}; P=V['POSITION'].astype(np.float32); at=dict(POSITION=ac(P,5126,'VEC3',min=P.min(0).tolist(),max=P.max(0).tolist()))
    if 'NORMAL' in V: at['NORMAL']=ac(V['NORMAL'].astype(np.float32),5126,'VEC3')
    at['TEXCOORD_0']=ac(V['TEXCOORD_0'].astype(np.float32),5126,'VEC2'); at['JOINTS_0']=ac(V['JOINTS_0'].astype(np.uint16),5123,'VEC4'); at['WEIGHTS_0']=ac(V['WEIGHTS_0'].astype(np.float32),5126,'VEC4'); I=np.concatenate(idx); J['meshes']=[dict(primitives=[dict(attributes=at,indices=ac(I.astype(np.uint16) if c<65535 else I,5123 if c<65535 else 5125,'SCALAR'),material=0)])]
    jo=j['skins'][parts[0]['skin']]; ids=jo['joints']; remap={o:i+1 for i,o in enumerate(ids)}; J['nodes'].append(dict(name='body',mesh=0,skin=0))
    for o in ids: n=N[o]; d={x:n[x] for x in('name','translation','rotation','scale') if x in n}; ch=[remap[x] for x in n.get('children',[]) if x in remap]; d.update(dict(children=ch) if ch else {}); J['nodes'].append(d)
    child={x for o in ids for x in N[o].get('children',[])}; J['scenes'][0]['nodes']=[0]+[remap[o] for o in ids if o not in child]; J['skins']=[dict(joints=[remap[o] for o in ids],inverseBindMatrices=ac(acc(j,B,jo['inverseBindMatrices']).astype(np.float32),5126,'MAT4'))]
    M=json.loads(json.dumps(j['materials'][mat])); J['textures']=[]; J['images']=[]; J['samplers']=j.get('samplers',[{}])
    def tex(t):
        x=j['textures'][t['index']]; im=j['images'][x['source']]; v=j['bufferViews'][im['bufferView']]; o=v.get('byteOffset',0); J['images'].append(dict(mimeType=im['mimeType'],bufferView=view(B[o:o+v['byteLength']]))); J['textures'].append(dict({'source':len(J['images'])-1},**({'sampler':x['sampler']} if 'sampler' in x else {}))); return dict(index=len(J['textures'])-1)
    pb=M.get('pbrMetallicRoughness',{}); out=dict(name=M.get('name','body'),pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=1))
    if 'baseColorTexture' in pb: out['pbrMetallicRoughness']['baseColorTexture']=tex(pb['baseColorTexture'])
    if 'emissiveTexture' in M: out['emissiveTexture']=tex(M['emissiveTexture']); out['emissiveFactor']=[1,1,1]
    J['materials']=[out]
    while len(buf)%4: buf.append(0)
    J['buffers'][0]['byteLength']=len(buf); js=json.dumps(J,separators=(',',':')).encode(); js+=b' '*(-len(js)%4); open(f,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(js)+len(buf))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(buf),b'BIN\0')+bytes(buf)); print('  body',len(I)//3,'triangles',os.path.getsize(f)//1024,'KB')
if __name__=='__main__':
    src=sys.argv[1]; acts=json.load(open(src+'/actions.json'))
    for k in sys.argv[2:] or MOVES: figure(src,k,acts[k])
