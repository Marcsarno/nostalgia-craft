# Puts Marc's hero weapons in the rigged heroes' hands: reaches with both arms, closes the fingers, keeps elbows out of the body.
# python3 hold.py <fit folder from dump.py> <weapon glb folder> <out folder> <folder with the plain rigs> [hero ...]
# -> NAME[-form].glb (posed, standing still, for the game) and hold.json (weapon places for the game, and per-bone for the viewer)
import os,sys,json,struct,math,io,numpy as np
from rigio import rig
from PIL import Image
import bpy
from mathutils.bvhtree import BVHTree
FIT,GEAR,OUT,BASE=sys.argv[1:5]; BASE+='/'; ONLY=sys.argv[5:] # BASE: the heroes as rig.py made them, before any weapon
unit=lambda v:np.asarray(v,float)/np.linalg.norm(v); C=np.array([[1,0,0,0],[0,0,1,0],[0,-1,0,0],[0,0,0,1.]])
def rot(ax,t): a=unit(ax); k=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]]); return np.eye(3)+math.sin(t)*k+(1-math.cos(t))*k@k
def swing(a,b): a,b=unit(a),unit(b); v=np.cross(a,b); s=np.linalg.norm(v); return np.eye(3) if s<1e-9 else rot(v,math.atan2(s,a@b))
SCALE={'Aaron':.9855,'Chris':.9864,'Marc-Fist':1.004} # his fitted bodies against ours
def place(f,n,mv=(0,0,0)): m=C@np.array(json.load(open(f'{FIT}/{f}.json'))[n])@np.linalg.inv(C); m=m.copy(); m[:3,3]/=SCALE.get(f,1); m[:3,3]+=mv; return m
# loadout: weapon, its place (from Marc's fitted scene), and what each hand holds: point and thumb direction in the weapon's own space, grip thickness, knuckle direction or None to let it turn freely
GUN=dict(at=(0,-.004,-.012),up=(0,1,.33),out=(0,0,1),r=.021,trig=(0,.021,.040)) # the grips lean: their top is further forward than their foot; trig: where the finger pad rests
SIZE={'Arc-Pistol':1.35,'Precision-Pulse':1.3} # Marc, January 2: the pistol a little bigger, the rifle bigger
JOB={
'dave':      [('dave',[('Hammer','Dave-Hammer','Hammer',(0,0,.035))],{'Right':dict(at=(0,0,0),up=(0,1,0),r=.027),'Left':dict(at=(0,.31,0),up=(0,1,0),r=.027)})
             ,('dave-shotgun',[('Energy-Shotgun','Dave-Energy-Shotgun','Energy-Shotgun',(0,0,.05))],{'Right':dict(GUN,r=.026),'Left':dict(at=(0,.02,.36),up=(0,0,1),r=.040,palm=(0,1,0))})],
'aaron':     [('aaron',[('Arc-Pistol','Aaron','Arc-Pistol',(0,0,0)),('Drone-Backpack','Aaron','Drone-Backpack',(0,.01,-.005))],{'Right':dict(GUN,r=.022),'Left':dict(at=(0,-.016,-.014),up=(0,1,.33),out=(0,0,1),r=.040,aim=1)})], # Left: wraps the right hand, only when he aims
'chris':     [('chris',[('Precision-Pulse','Chris','Precision-Pulse',(0,.015,.02)),('Tracker','Chris','Tracker',(0,.01,0))],{'Right':dict(GUN,r=.021),'Left':dict(at=(0,.045,.31),up=(0,0,1),r=.028,palm=(0,1,0))})],
'marc':      [('marc',[('Fist','Marc-Fist','Fist',(0,0,0))],{})]}
def depth(bt,q,far=.25): # distance from the body, minus inside
    o=[]
    for v in q.tolist():
        p,n,i,d=bt.find_nearest(v,far)
        o.append(far if p is None else (d if (np.array(v)-np.array(p))@np.array(n)>=0 else -d))
    return np.array(o)
def glb(path,P,N,UV,IX):
    out=b'';V=[];A=[]
    def put(a,t,mm=0):
        nonlocal out; c=a.tobytes(); V.append(dict(buffer=0,byteOffset=len(out),byteLength=len(c))); out+=c+b'\0'*(-len(c)%4); d=dict(bufferView=len(V)-1,componentType={'f':5126,'u':5123}[a.dtype.kind],count=len(a),type=t)
        if mm: d.update(min=a.min(0).tolist(),max=a.max(0).tolist())
        A.append(d); return len(A)-1
    at=dict(POSITION=put(P.astype('f4'),'VEC3',1),NORMAL=put(N.astype('f4'),'VEC3'),TEXCOORD_0=put(UV.astype('f4'),'VEC2')); i=put(IX.astype('u2').ravel(),'SCALAR')
    g=dict(asset=dict(version='2.0',generator='Uprising hold.py'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(name='hero',mesh=0)],meshes=[dict(primitives=[dict(attributes=at,indices=i)])],accessors=A,bufferViews=V,buffers=[dict(byteLength=len(out))]); js=json.dumps(g).encode(); js+=b' '*(-len(js)%4)
    open(path,'wb').write(b'glTF'+struct.pack('<II',2,28+len(js)+len(out))+struct.pack('<I',len(js))+b'JSON'+js+struct.pack('<I',len(out))+b'BIN\0'+out)
def rigged(h,r): # the same changed body with its skeleton, for the viewer
    b=open(BASE+h+'.glb','rb').read(); n=struct.unpack('<I',b[12:16])[0]; g=json.loads(b[20:20+n]); B=b[20+n+8:]; pr=g['meshes'][0]['primitives'][0]; at=pr['attributes']; o=np.argsort(-r['W'],1)[:,:4]; w=np.take_along_axis(r['W'],o,1); o[w==0]=0
    new={at['POSITION']:r['P'].astype('f4'),at['NORMAL']:r['N'].astype('f4'),at['TEXCOORD_0']:r['UV'].astype('f4'),at['JOINTS_0']:o.astype('u1'),at['WEIGHTS_0']:(w/w.sum(1,keepdims=True)).astype('f4'),pr['indices']:r['IX'].astype('u2').reshape(-1,1)}; out=b''; of={g['accessors'][i]['bufferView']:(i,a) for i,a in new.items()}
    for i,v in enumerate(g['bufferViews']):
        c=B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]
        if i in of: k,a=of[i]; c=a.tobytes(); A=g['accessors'][k]; A['count']=len(a); A.pop('byteOffset',None); A.update(min=a.min(0).tolist(),max=a.max(0).tolist()) if 'min' in A else 0
        v.update(byteOffset=len(out),byteLength=len(c)); out+=c+b'\0'*(-len(c)%4)
    g['buffers'][0]['byteLength']=len(out); js=json.dumps(g).encode(); js+=b' '*(-len(js)%4); open(f'{OUT}/{h}-rig.glb','wb').write(b'glTF'+struct.pack('<II',2,28+len(js)+len(out))+struct.pack('<I',len(js))+b'JSON'+js+struct.pack('<I',len(out))+b'BIN\0'+out)
def shape(h): # the hero, with what his new gear replaces taken away
    r=rig(h,BASE); P,N,UV,IX,W=r['P'],r['N'],r['UV'],r['IX'],r['W']
    if h=='marc': # the old metal arm goes; the new one starts at the elbow
        def split(x): # a straight cut across the sleeve, so its edge is clean
            nonlocal P,N,UV,IX,W
            sd=P[:,0]-x; cr=(sd[IX].min(1)<-1e-6)&(sd[IX].max(1)>1e-6); nt=[];ad=[];base=len(P)
            for t in IX[cr]:
                f={1:[],-1:[]}
                for k in range(3):
                    i,j=t[k],t[(k+1)%3]; f[1 if sd[i]>=0 else -1].append(i)
                    if sd[i]*sd[j]<0: ad.append((i,j,sd[i]/(sd[i]-sd[j]))); v=base+len(ad)-1; f[1].append(v); f[-1].append(v)
                for q in f.values(): nt+=[[q[0],q[k],q[k+1]] for k in range(1,len(q)-1)]
            i,j,u=np.array([a[0] for a in ad]),np.array([a[1] for a in ad]),np.array([a[2] for a in ad])[:,None]; P,N,UV,W=[np.vstack([a,a[i]+u*(a[j]-a[i])]) for a in(P,N,UV,W)]; IX=np.vstack([IX[~cr],nt])
        split(.457); split(.500); c=P[IX].mean(1)[:,0]; IX=IX[c<.500]; c=c[c<.500]; ring=c>.457 # blue sleeve, then a dark ring that the metal elbow sits in
        im=np.asarray(Image.open(io.BytesIO(r['jpg'])).convert('RGB')).astype(int); th,tw=im.shape[:2]; cu=UV[IX].mean(1); px=im[np.clip((cu[:,1]*th).astype(int),0,th-1),np.clip((cu[:,0]*tw).astype(int),0,tw-1)]; gray=np.where((np.ptp(px,axis=1)<22)&(abs(px.mean(1)-70)<14))[0]; assert len(gray),'no dark gray'
        o=IX[ring].ravel(); b_=len(P); P,N,W=[np.vstack([a,a[o]]) for a in(P,N,W)]; UV=np.vstack([UV,np.tile(cu[gray[0]],(len(o),1))]); IX=np.vstack([IX[~ring],np.arange(b_,b_+len(o)).reshape(-1,3)])
    if h=='aaron': # the painted goggles become hair, exactly as in Marc's fitted scene
        m=np.load(f'{FIT}/aaron-match.npz'); z=np.load(f'{FIT}/Aaron.npz'); Q=z['P'][:,[0,2,1]]*[1,1,-1]; ok,k,ro=m['ok'],m['k'],m['rot']; hd=W[:,r['BN'].index('Head')]; arm=W[:,[i for i,b in enumerate(r['BN']) if 'Arm' in b or 'Hand' in b]].sum(1); T=z['T']
        src={}
        for t in np.where(ok)[0]:
            v=np.roll(IX[k[t]],-ro[t]) # our corner matching each of his
            if arm[v].max()>.01: continue
            for a,b in zip(v,T[t]): src[a]=b
        a=np.array(list(src)); b=np.array([src[i] for i in a]); back=lambda q:q/SCALE['Aaron']; e=np.linalg.norm(back(Q[b])-P[a],axis=1); print('aaron: unchanged points',(e<.002).sum(),'reshaped',(e>=.002).sum()); P=P.copy(); P[a]=back(Q[b])
        import PIL.Image as I; im=np.asarray(I.open(io.BytesIO(r['jpg'])).convert('RGB')).astype(int); S=im.shape; uvh=UV[IX].mean(1); px=im[np.clip((uvh[:,1]*S[0]).astype(int),0,S[0]-1),np.clip((uvh[:,0]*S[1]).astype(int),0,S[1]-1)]; top=P[IX].mean(1)[:,1]>1.66; lum=px.mean(1); hair=uvh[(hd[IX].min(1)>.9)&top&(lum>150)&(np.ptp(px,axis=1)<35)]; brow=uvh[(hd[IX].min(1)>.9)&(lum<62)&(lum>30)&(P[IX].mean(1)[:,1]>1.55)]; brow=brow if len(brow) else uvh[lum<60]
        M=z['M']; UV=UV.copy(); nP=[];nN=[];nU=[];nI=[];drop=np.zeros(len(IX),bool); base=len(P); rng=np.random.default_rng(3)
        def flat(p,u): # a loose triangle of one color
            nonlocal base; n=np.cross(p[1]-p[0],p[2]-p[0]); nP.append(p); nN.append(np.tile(n/max(1e-12,np.linalg.norm(n)),(3,1))); nU.append(np.tile(u,(3,1))); nI.append([base,base+1,base+2]); base+=3
        fc=P[IX].mean(1); skin=uvh[(hd[IX].min(1)>.9)&(abs(px-[240,162,104]).max(1)<12)&(fc[:,1]>1.5)&(fc[:,1]<1.6)]; grey=uvh[(hd[IX].min(1)>.9)&(abs(lum-140)<22)&(np.ptp(px,axis=1)<30)&(fc[:,1]>1.5)&(fc[:,1]<1.62)&(fc[:,2]<.03)]; print('  forehead colors',len(skin),len(grey)); mid=np.array([0,1.60,.02])
        for t in np.where(ok&(M>0))[0]: # what the painted goggles covered: bare forehead in front, short grey hair at the temples; the rest is white hair
            drop[k[t]]=True; q=back(Q[T[t]]); c=q.mean(0); front=abs(c[0])<.086 and c[2]>.055
            flat(q,(hair[rng.integers(len(hair))] if M[t]!=1 else skin[0] if front else grey[0]))
            if M[t]==1: nN[-1]=(lambda d:d/np.linalg.norm(d,axis=1,keepdims=True))((q-mid)*[1,.8,1])
        crn=im[np.clip((UV[IX][...,1]*S[0]).astype(int),0,S[0]-1),np.clip((UV[IX][...,0]*S[1]).astype(int),0,S[1]-1)].mean(2).min(1); ed=np.where(~drop&(hd[IX].min(1)>.9)&(fc[:,1]>1.606)&(fc[:,1]<1.67)&(fc[:,2]>.05)&(abs(fc[:,0])<.10)&((crn<105)|(lum<105)))[0]; print('  dark rims',len(ed))
        for t in ed: drop[t]=True; flat(P[IX[t]],skin[0]); nN[-1]=(lambda d:d/np.linalg.norm(d,axis=1,keepdims=True))((P[IX[t]]-mid)*[1,.8,1]) # slivers of the old goggle frame
        for p in json.load(open(f'{FIT}/Aaron-extra.json')): flat(back(np.array(p)[:,[0,2,1]]*[1,1,-1]),hair[rng.integers(len(hair))])
        n0=len(P); P=np.vstack([P]+nP); N=np.vstack([N]+nN); UV=np.vstack([UV]+nU); w=np.zeros((len(P)-n0,W.shape[1])); w[:,r['BN'].index('Head')]=1; W=np.vstack([W,w]); IX=np.vstack([IX[~drop],nI]); print('  recolored',drop.sum(),'hair colors',len(hair),'brow',len(brow))
    u=np.zeros(len(P),bool); u[IX]=1; re=np.cumsum(u)-1; r.update(P=P[u],N=N[u],UV=UV[u],W=W[u],IX=re[IX]); return r
res=json.load(open(OUT+'/hold.json')) if ONLY and os.path.exists(OUT+'/hold.json') else {}
for h,jobs in JOB.items():
    if ONLY and h not in ONLY: continue
    r=shape(h); rigged(h,r); P,W,BN,PAR=r['P'],r['W'],r['BN'],r['PAR']; I={b:i for i,b in enumerate(BN)}; J={b:r['BIND'][b][:3,3] for b in BN}; RB={b:r['BIND'][b][:3,:3] for b in BN}
    def world(D):
        M={}
        for b in BN: p=PAR.get(b); d=D.get(b,M[p][0] if p else np.eye(3)); M[b]=(d,J[b] if not p else M[p][0]@(J[b]-J[p])+M[p][1])
        return M
    def skin(M,ix=slice(None),nor=False):
        q=(r['N'] if nor else P)[ix]; w=W[ix]; o=np.zeros_like(q)
        for b in BN:
            k=w[:,I[b]]; s=k>0
            if s.any(): d,t=M[b]; o[s]+=k[s,None]*(q[s]@d.T if nor else (q[s]-J[b])@d.T+t)
        return o
    armw=W[:,[i for i,b in enumerate(BN) if 'Arm' in b or 'Hand' in b]].sum(1); body=r['IX'][(armw[r['IX']]<.03).all(1)]; bt=BVHTree.FromPolygons(P.tolist(),body.tolist())
    q2m=lambda q:(lambda x,y,z,w:np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]))(*q)
    SG={} # the arms at rest he already had
    for b in BN: l=q2m(r['ex'][b]['stand']); SG[b]=l if b not in PAR else SG[PAR[b]]@l
    REST={b:SG[b]@RB[b].T for b in BN}
    def handframe(S): # fingers, thumb side, back of the hand, as modelled
        hd=unit(J[S+'HandMiddle1']-J[S+'Hand']); hf=unit(J[S+'HandIndex1']-J[S+'HandPinky1']); hf=unit(hf-hd*(hf@hd)); return hd,hf,np.cross(hf,hd)*(1 if S=='Left' else -1)
    def reach(S,g,Mw): # returns turns of the joints of one arm
        hd,hf,hn=handframe(S); pl=np.linalg.norm(J[S+'HandMiddle1']-J[S+'Hand']); vx=W[:,I[S+'Hand']]>.95; tn=(P[vx]-J[S+'Hand'])@hn; tk=np.quantile(tn,.96)-np.quantile(tn,.04); rr=g['r']
        G=Mw[:3,:3]@np.array(g['at'])+Mw[:3,3]; up=unit(Mw[:3,:3]@np.array(g['up'],float)); sh,el,wr=J[S+'Arm'],J[S+'ForeArm'],J[S+'Hand']; l1,l2=np.linalg.norm(el-sh),np.linalg.norm(wr-el); ref=unit(np.cross(up,[.3,.1,1])); best=None
        offs=hd*(pl*.93+rr*.25)+hn*(np.quantile(tn,.04)-rr*.98) # where the middle of the handle sits, from the wrist
        if 'out' in g: o_=Mw[:3,:3]@np.array(g['out'],float); free=[unit(o_-up*(o_@up))]
        elif 'palm' in g: o_=Mw[:3,:3]@np.array(g['palm'],float); pn=unit(o_-up*(o_@up)); b_=-np.cross(up,pn)*(-1 if S=='Left' else 1); free=[rot(up,math.radians(a))@unit(b_) for a in range(-50,51,10)]
        else: free=[rot(up,math.radians(a))@ref for a in range(0,360,10)]
        side=1 if S=='Left' else -1
        for d in free:
            b=np.cross(up,d)*(1 if S=='Left' else -1); Rh=np.stack([d,up,b],1)@np.stack([hd,hf,hn],1).T; wp=G-Rh@offs
            DS=swing(el-sh,(el-sh)*.72+(unit(wp-sh)*l1)*.28) if S else None; M0=world({S+'Shoulder':rot([0,1,0],0)@DS}); s0=M0[S+'Arm'][1]; v=wp-s0; L=np.linalg.norm(v)
            if L>l1+l2-.004: short=L-(l1+l2-.004); v=v/L*(l1+l2-.004); L=l1+l2-.004
            else: short=0
            a=(l1*l1-l2*l2+L*L)/(2*L); hgt=math.sqrt(max(0,l1*l1-a*a)); ax=unit(v); low=unit(np.array([side*.45,-1,-.35])-ax*(ax@np.array([side*.45,-1,-.35])))
            for t in range(-100,101,10):
                e=s0+ax*a+rot(ax,math.radians(t))@low*hgt; f=unit(wp-e); bend=math.degrees(math.acos(np.clip(f@d,-1,1))); q=np.array([s0+(e-s0)*x for x in(.45,.7,1)]+[e+(wp-e)*x for x in(.3,.6,.9)]+[wp+Rh@hd*pl*.8]); dd=depth(bt,q); need=np.array([.0,.03,.055,.055,.05,.045,.03])*(1.25 if h=='dave' else 1); pen=np.maximum(0,need-dd).sum()
                # a wrist bends up and down well, sideways little
                fl=Rh.T@f; sw=math.degrees(abs(math.asin(np.clip(fl@hf,-1,1)))); c=bend*.5+max(0,bend-35)*3+max(0,sw-15)*1.5+pen*2500+abs(t)*.25+short*4000
                if best is None or c<best[0]: best=(c,e,wp,Rh,d,bend,pen,t,short,DS,s0)
        return best,G,up,rr
    LAST=[None,None]
    def grip(S,g,Mw): # returns turns of the joints of one arm
        best,G,up,rr=reach(S,g,Mw); LAST[0],LAST[1]=best[3],best[2]; hd,hf,hn=handframe(S); side=1 if S=='Left' else -1; sh,el,wr=J[S+'Arm'],J[S+'ForeArm'],J[S+'Hand']
        c,e,wp,Rh,d,bend,pen,t,short,DS,s0=best; print(f'  {h} {S}: wrist bends {bend:.0f}, sideways ok, elbow turned {t}, too close to the body {pen*1e3:.0f} mm, out of reach {short*1e3:.0f} mm')
        D={S+'Shoulder':DS}; DA=swing(DS@(el-sh),e-s0)@DS; u=unit(e-s0); f=unit(wp-e); DF=swing(DA@(wr-el),f)@DA
        z=DF@hf; z=unit(z-f*(z@f)); y=Rh@hf; y=y-f*(y@f); tw=math.atan2(np.cross(z,y)@f,z@y) if np.linalg.norm(y)>.2 else 0; DA2=rot(u,tw*.28)@DA; DF=rot(f,tw*.68)@DF; print('    forearm roll',round(math.degrees(tw))); D.update({S+'Arm':DA2,S+'ForeArm':DF,S+'Hand':Rh})
        # fingers: each joint turns until it meets the handle
        M=world(D); axis=unit(up); lim=(95,100,75); hinge=lambda b:RB[b][:,0]
        for fn in('Index','Middle','Ring','Pinky'):
            cur=Rh; base=M[S+'Hand']; tot=0
            for k in(1,2,3):
                b=f'{S}Hand{fn}{k}'; nx=f'{S}Hand{fn}{k+1}'; pr=world(D)[PAR[b]]; jt=pr[0]@(J[b]-J[PAR[b]])+pr[1]; okd=None; th=.0095*(1.25 if h in('dave','chris') else 1); cap=lim[k-1]
                for a in range(0,int(cap)+1,3):
                    R=cur@rot(hinge(b),math.radians(a)); tip=jt+R@(J[nx]-J[b]); mid=(jt+tip)/2; dist=lambda p:np.linalg.norm(np.cross(p-G,axis)); okd=R
                    if a>8 and min(dist(mid),dist(tip))<rr+th: break
                D[b]=okd; cur=okd
        if g.get('trig'): # the trigger finger leaves the grip and lies on the trigger
            goal=Mw[:3,:3]@np.array(g['trig'])+Mw[:3,3]; b=[f'{S}HandIndex{k}' for k in(1,2,3,4)]; j0=world(D)[PAR[b[0]]]; j0=j0[0]@(J[b[0]]-J[PAR[b[0]]])+j0[1]; fb=None
            for sp in range(-18,19,6):
                R0=rot(Rh@np.cross(hd,hf),math.radians(sp))@Rh
                for a1 in range(0,71,7):
                    R1=R0@rot(hinge(b[0]),math.radians(a1)); p1=j0+R1@(J[b[1]]-J[b[0]])
                    for a2 in range(0,96,8):
                        R2=R1@rot(hinge(b[1]),math.radians(a2)); p2=p1+R2@(J[b[2]]-J[b[1]])
                        for a3 in(8,20,35,50):
                            R3=R2@rot(hinge(b[2]),math.radians(a3)); pad=p2+R3@(J[b[3]]-J[b[2]])*.75; e_=np.linalg.norm(pad-goal)+abs(sp)*1e-4+abs(a3-a2*.5)*1e-5
                            if fb is None or e_<fb[0]: fb=(e_,R1,R2,R3,a1,a2,a3,sp)
            D[b[0]],D[b[1]],D[b[2]]=fb[1:4]; print('    trigger finger misses by %.0f mm'%(fb[0]*1e3),fb[4:])
        # thumb: closes over the other side
        bb=f'{S}HandThumb1'; best=None
        for a in range(-10,71,8):
            for c_ in range(-30,61,10):
                R=rot(Rh@hd,math.radians(a)*side)@rot(Rh@hf,math.radians(c_)*side)@Rh; D_={**D,bb:R,f'{S}HandThumb2':R@rot(hinge(f'{S}HandThumb2'),.35),f'{S}HandThumb3':R@rot(hinge(f'{S}HandThumb3'),.75)}; M=world(D_); p=[M[f'{S}HandThumb{k}'][1] for k in(2,3,4)]; ds=[np.linalg.norm(np.cross(x-G,axis)) for x in p]; want=rr+.012; pc=sum((x-want)**2*(6 if x<want else 1) for x in ds)+2e-8*(a*a+c_*c_); idx=M[f'{S}HandIndex2'][1]; near=min(np.linalg.norm(x-idx) for x in p); pc+=max(0,.022-near)*.02
                if best is None or pc<best[0]: best=(pc,D_)
        return best[1]
    def settle(w,Mw,hands,name): # the nearest place to Marc's that both arms can reach without the weapon touching the body
        b=open(f'{GEAR}/{w}.glb','rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); pts=[]
        for m in j['meshes']: a=j['accessors'][m['primitives'][0]['attributes']['POSITION']]; o=20+n+8+j['bufferViews'][a['bufferView']].get('byteOffset',0)+a.get('byteOffset',0); pts.append(np.frombuffer(b,'f4',a['count']*3,o).reshape(-1,3))
        pts=np.vstack(pts).astype(float); pts=pts[::max(1,len(pts)//160)]; rng=np.random.default_rng(5); hd0=J['Head']+[0,.09,.02]
        def put(x): m=Mw.copy(); m[:3,:3]=rot([0,1,0],x[3])@rot([1,0,0],x[4])@rot([0,0,1],x[5])@Mw[:3,:3]; m[:3,3]+=x[:3]; return m
        def cost(x):
            m=put(x); q=pts@m[:3,:3].T+m[:3,3]; c=np.maximum(0,.018-depth(bt,q,.06)).max()*30000+abs(x[:3]).sum()*60+abs(x[3:]).sum()*25
            face=np.maximum(0,.20-np.linalg.norm((q-hd0)[:,:2],axis=1)).max()*1500*(q[:,2].max()>0); return c+face+sum(reach(S,g,m)[0][0] for S,g in hands.items())
        best=(cost(np.zeros(6)),np.zeros(6)); sg=np.array([.12,.12,.08,.5,.3,.3])
        for i in range(260):
            k=.3+.7*max(0,1-i/120) if i<150 else .25*(1-(i-150)/130); x=best[1]+rng.normal(size=6)*sg*k; c=cost(x)
            if c<best[0]: best=(c,x)
        print(' settled',name,round(best[0]),'moved',best[1][:3].round(3),'turned',np.degrees(best[1][3:]).round()); return put(best[1])
    for form,gear,hands in jobs:
        D={b:REST[b] for b in BN}; Ms={}
        for w,f,n,mv in gear: Ms[w]=place(f,n,mv); Ms[w][:3,:3]*=SIZE.get(w,1)
        hands={S:dict(g,r=g['r']*SIZE.get(gear[0][0],1)**.6) for S,g in hands.items()}
        if h=='dave': Ms[gear[0][0]]=settle(gear[0][0],Ms[gear[0][0]],hands,form)
        main=Ms[gear[0][0]]
        far={}
        for S,g in hands.items():
            if g.get('aim'): far[S]=({**D,**grip(S,g,main)},LAST[0],LAST[1]); continue
            for b in BN:
                if b.startswith(S) and ('Arm' in b or 'Hand' in b or 'Shoulder' in b): D.pop(b)
            D.update(grip(S,g,main))
        if h=='marc': # the arm reaches the way he posed it; the new forearm hangs on the elbow
            E=main[:3,3]; u=unit(E-J['LeftArm']); DA=swing(J['LeftForeArm']-J['LeftArm'],u); D={b:v for b,v in D.items() if not b.startswith('Left') or 'Leg' in b or 'Foot' in b or 'Toe' in b}; D['LeftShoulder']=np.eye(3); D['LeftArm']=DA; f=main[:3,:3]@[0,0,1]; D['LeftForeArm']=swing(DA@(J['LeftHand']-J['LeftForeArm']),f)@DA; main=main.copy(); main[:3,3]=world(D)['LeftForeArm'][1]; Ms[gear[0][0]]=main
        if h=='aaron': Ms['Lift-Goggles']=place('Aaron','Lift-Goggles')
        M=world(D); Q=skin(M); lift=-Q[:,1].min(); Q[:,1]+=lift; N=skin(M,nor=True); N/=np.maximum(1e-9,np.linalg.norm(N,axis=1,keepdims=True)); glb(f'{OUT}/{form}.glb',Q,N,r['UV'],r['IX'])
        at={'Hammer':'RightHand','Energy-Shotgun':'RightHand','Arc-Pistol':'RightHand','Precision-Pulse':'RightHand','Drone-Backpack':'Spine2','Tracker':'Hips','Lift-Goggles':'Head','Fist':'LeftForeArm'}
        o={'gear':{},'bone':{},'fingers':{}}
        for w,m in Ms.items():
            b=at[w]; X=np.eye(4); X[:3,:3]=M[b][0]@RB[b]; X[:3,3]=M[b][1]; mg=m.copy(); mg[1,3]+=lift; o['gear'][w]=[round(float(v),4) for v in mg.T.ravel()]; o['bone'][w]=[b]+[round(float(v),5) for v in (np.linalg.inv(X)@m).T.ravel()]
        M0=M
        for S,g in hands.items():
            M=world(far[S][0]) if S in far else M0
            o['fingers'][S]={b:[round(float(x),5) for x in((M[PAR[b]][0]@RB[PAR[b]]).T@M[b][0]@RB[b]).T.ravel()] for b in BN if b.startswith(S+'Hand') and b!=S+'Hand' and not b.endswith('4')}
            o.setdefault('at',{})[S]=list(g['at']); b=S+'Hand'; X=np.eye(4); X[:3,:3]=M[b][0]@RB[b]; X[:3,3]=M[b][1]
            if S in far: X[:3,:3]=far[S][1]@RB[b]; X[:3,3]=far[S][2]
            o.setdefault('hand',{})[S]=[round(float(v),5) for v in (np.linalg.inv(main)@X).T.ravel()] # the hand, seen from the weapon
        M=M0; hd,hf,hn=handframe('Left'); vx=W[:,I['LeftHand']]>.95
        if vx.any() and h!='marc': o['palm']=[round(float(v),5) for v in RB['LeftHand'].T@(hd*np.linalg.norm(J['LeftHandMiddle1']-J['LeftHand'])+hn*(np.quantile((P[vx]-J['LeftHand'])@hn,.04)-.022))] # the middle of something held in the left hand, seen from its joint
        o['pose']={b:[round(float(x),5) for x in((M[PAR[b]][0]@RB[PAR[b]]).T@M[b][0]@RB[b]).T.ravel()] for b in BN if any(k in b for k in('Shoulder','Arm','Hand')) and not b.endswith('4')}
        res[form]=o; print(form,'points',len(Q),'triangles',len(r['IX']))
json.dump(res,open(OUT+'/hold.json','w'))
