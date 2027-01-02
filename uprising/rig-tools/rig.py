# Hero rig: new five-digit hands, the 65-joint Mixamo skeleton (exact mirror), painted-by-region weights, arms at rest.
# python3 rig2.py NAME   -> rig/v2/NAME.glb (standing, no joints) and rig/v2/NAME-rig.glb (skeleton + weights + picture)
import json,struct,sys,math,subprocess,os,io,numpy as np
from PIL import Image
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
import bpy
# leg: hip, knee, ankle. hz: how deep the hip joint sits. inw: degrees the legs hang inward when a move says "straight down" (Dave's hang outward, his thighs are thick)
# jaw, coll: (depth, height) under the chin and at the nape, and where the collar sits in front and behind. All above the jaw line is head and moves as one; only the throat between the two lines bends
# stand: half the distance between the ankles at rest. fold, bw: where the seat ends below the hip joint at the back, and how wide hip and thigh blend, front and back
name=sys.argv[1]; OUT='rig/v2/'
from orig import load,slice_
P,Nn,UV,IX,jpg=load(name); WAS=np.ptp(P[:,0]); im_=Image.open(io.BytesIO(jpg)).convert('RGB'); pic=np.asarray(im_).astype(float); o_=io.BytesIO(); im_.resize((1024,1024),Image.LANCZOS).save(o_,'JPEG',quality=86,optimize=True); jpg=o_.getvalue()
unit=lambda v:np.asarray(v,float)/np.linalg.norm(v); MX=np.array([-1.,1,1]); H=P[:,1].max()
# ---------- where things are: joints seen from the front (x right of centre, y up), measured from the shapes
K=dict(
 dave =dict(sh=(.415,1.345),el=.625,wr=.880,pit=(.440,1.185),top=(.375,1.485),leg=[(.19,.78),(.25,.50),(.275,.175)],hz=-.04,inw=-2.5,stand=.225,fold=-.10,bw=(.075,.11),crotch=.63,hipw=.47,neck=1.475,head=1.56,jaw=[(.055,1.492),(-.22,1.565)],coll=[(.033,1.428),(-.267,1.505)],hand=(.262,.172,.078,.45),band=.085,down=9),
 aaron=dict(sh=(.222,1.318),el=.455,wr=.697,pit=(.205,1.222),top=(.218,1.405),leg=[(.105,.83),(.14,.49),(.155,.155)],hz=.02,inw=-.3,stand=.105,fold=-.03,bw=(.06,.07),crotch=.73,hipw=.20,neck=1.415,head=1.50,jaw=[(.133,1.424),(-.055,1.49)],coll=[(.10,1.385),(-.067,1.45)],hand=(.215,.128,.060,.47),band=.06,down=10),
 chris=dict(sh=(.305,1.440),el=.545,wr=.803,pit=(.285,1.310),top=(.292,1.55),leg=[(.12,.955),(.165,.575),(.20,.15)],hz=-.02,inw=-.3,stand=.125,fold=-.03,bw=(.065,.075),crotch=.87,hipw=.24,neck=1.56,head=1.645,jaw=[(.11,1.573),(-.117,1.64)],coll=[(.06,1.525),(-.133,1.605)],hand=(.258,.180,.082,.50),band=.08,down=10),
 marc =dict(sh=(.255,1.468),el=.515,wr=.783,pit=(.232,1.375),top=(.250,1.565),leg=[(.105,.935),(.145,.585),(.18,.155)],hz=.01,inw=-.3,stand=.115,fold=-.03,bw=(.065,.075),crotch=.84,hipw=.205,neck=1.54,head=1.625,jaw=[(.128,1.595),(-.10,1.672)],coll=[(.11,1.555),(-.10,1.632)],hand=(.235,.155,.066,.44),band=.065,down=8))[name]
def weld(P,T):
    key=np.round(P/2e-4).astype(int); _,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); F=inv[T]; return P[first],F,inv
def pieces(W,F): g=coo_matrix((np.ones(len(F)*3),(F.ravel(),np.roll(F,1,1).ravel())),shape=(len(W),)*2); return connected_components(g,directed=False)[1]
if name=='dave': # his straps were never joined to his shirt at the shoulders: sew the six slots shut with strap-coloured cloth, or the inside of his neck shows when he bends
    W,F,inv=weld(P,IX); e=np.sort(np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]],1); e=e[e[:,0]!=e[:,1]]; u,c=np.unique(e,axis=0,return_counts=True); b=u[c==1]; lab=connected_components(coo_matrix((np.ones(len(b)),(b[:,0],b[:,1])),shape=(len(W),)*2),directed=False)[1]; add=[]
    for l in np.unique(lab[b[:,0]]):
        i=np.where(lab==l)[0]; q=W[i]
        if len(i)>12 or q[:,1].min()<1.2 or q[:,1].max()>1.53 or abs(q[:,0]).max()>.25 or q[:,2].max()>-.03: continue
        v0=i[np.argmax(q[:,1])]; add+=[(v0,a_,b_) for a_,b_ in b[lab[b[:,0]]==l] if v0 not in(a_,b_)]
    S_=pic.shape[0]; near=np.where(np.linalg.norm(P-[.16,1.43,-.30],axis=1)<.09)[0]; pt=lambda k:pic[max(0,int(UV[k,1]%1*S_)-4):int(UV[k,1]%1*S_)+5,max(0,int(UV[k,0]%1*S_)-4):int(UV[k,0]%1*S_)+5].reshape(-1,3); best=min(near,key=lambda k:abs(pt(k).mean(0)-[98,80,70]).sum()+pt(k).std(0).sum())
    add=np.array(add); n_=len(P); q=W[add.ravel()]; P=np.r_[P,q].astype(P.dtype); Nn=np.r_[Nn,np.tile([0,0,-1.],(len(q),1))].astype(Nn.dtype); UV=np.r_[UV,np.tile(UV[best],(len(q),1))].astype(UV.dtype); IX=np.r_[np.asarray(IX).reshape(-1,3),np.arange(n_,n_+len(q)).reshape(-1,3)].astype(np.asarray(IX).dtype); print('sewn shut: %d small triangles, colour'%len(add),pt(best).mean(0).round())
W,F,inv=weld(P,IX)
def mid(x,y,r=.07): # depth of the middle of a limb there, both sides averaged
    z=[]
    for s in (1,-1): q=W[(np.hypot(W[:,0]-s*x,W[:,1]-y)<r)][:,2]; z.append((q.min()+q.max())/2)
    return float(np.mean(z))
def core(x): # middle of the arm at this distance out, both sides averaged
    r=[]
    for d in(-.02,0,.02):
        for s_ in(1,-1): q=slice_(P,IX,0,s_*(x+d)); q=q[q[:,1]>K['pit'][1]-.06]; r.append([(q[:,1].min()+q[:,1].max())/2,(q[:,2].min()+q[:,2].max())/2])
    return np.array([x,*np.mean(r,0)])
el,wr=core(K['el']),core(K['wr']); zs=core(K['sh'][0]+.09)[2]; sh=np.array([*K['sh'],zs]); el[2]=(el[2]+(sh[2]+wr[2])/2)/2; el[1]=(el[1]*2+(sh[1]+wr[1])/2)/3
K['lean']=90-K['down']; hd=unit([math.sin(math.radians(K['lean'])),-math.cos(math.radians(K['lean'])),0])
LEN,WID,THK,PALM=K['hand']; hf=np.array([0,0,1.]); hn=np.cross(hf,hd); hn*=np.sign(hn[1]) # to the thumb side; out of the back of the hand
# ---------- new hands
def section(side): # the sleeve or cuff opening where the old hand is cut off
    c=wr*(1 if side>0 else MX); d=hd*(1 if side>0 else MX); s=(P-c)@d; near=(np.linalg.norm(P-c,axis=1)<.135)&(P[:,0]*side>K['wr']-.115); t=IX[near[IX].all(1)&(s[IX].min(1)<0)&(s[IX].max(1)>0)]; pts=[]
    for a in t:
        for i,j in((0,1),(1,2),(2,0)):
            if s[a[i]]*s[a[j]]<0: u=s[a[i]]/(s[a[i]]-s[a[j]]); pts.append(P[a[i]]+u*(P[a[j]]-P[a[i]]))
    q=np.array(pts)*(1 if side>0 else MX)-wr; return q@hf,q@hn
S=[section(1),section(-1)]; fr=[(min(a.min() for a,_ in S)+0,max(a.max() for a,_ in S)),(min(b.min() for _,b in S),max(b.max() for _,b in S))]
fr=[tuple(np.mean([(a.min(),a.max()) for a,_ in S],0)),tuple(np.mean([(b.min(),b.max()) for _,b in S],0))]
cf,cn=np.mean(fr[0]),np.mean(fr[1]); rf,rn=np.ptp(fr[0])/2,np.ptp(fr[1])/2; HO=wr+cf*hf+cn*hn # the middle of the opening: the wrist joint sits here
print(name,'wrist opening %.3f x %.3f'%(2*rf,2*rn),'hand width',WID)
wr=HO.copy()
V=[];Q=[];T_=[];Wh=[] # corners, quads, colour role, weights
def ring(c,u,v,a,b,bev=.3): # eight corners, a box with cut edges, facing along u x v
    return [c+u*x*a+v*y*b for x,y in((1,1-bev*1.4),(1-bev,1),(-1+bev,1),(-1,1-bev*1.4),(-1,-1+bev*1.4),(-1+bev,-1),(1-bev,-1),(1,-1+bev*1.4))]
def loft(rings,ws,roles,cap0=False,cap1=True):
    b=len(V)
    for r,w in zip(rings,ws): V.extend(r); Wh.extend([w]*8)
    for i in range(len(rings)-1):
        for k in range(8): Q.append([b+i*8+k,b+i*8+(k+1)%8,b+i*8+8+(k+1)%8,b+i*8+8+k]); T_.append(roles[i])
    for on,i,rev in((cap0,0,1),(cap1,len(rings)-1,0)):
        if on:
            o=[b+i*8+k for k in range(8)]; o=o[::-1] if rev else o
            for q in((0,1,2,3),(0,3,4,7),(4,5,6,7)): Q.append([o[k] for k in q]); T_.append(roles[-1])
pl=LEN*PALM; fl=LEN-pl; metal=name=='marc'
at=lambda t,f=0.,n=0.:HO+hd*t+hf*f+hn*n
half=lambda w:.5*w
palm=[(-.016,rf*.93,rn*.9,0,0),(.008,rf*.95,rn*.92,0,0),(pl*.38,WID*.49,THK*.56,0,.0),(pl*.80,WID*.50,THK*.54,0,.002),(pl*1.0,WID*.485,THK*.46,0,.002),(pl*1.07,WID*.455,THK*.34,0,0)]
loft([ring(at(t,f,nn),hf,hn,a,b,.26) for t,a,b,f,nn in palm],[{'ForeArm':.5,'Hand':.5},{'ForeArm':.25,'Hand':.75}]+[{'Hand':1.}]*4,['dark','glove','glove','glove','glove2'])
loft([ring(at(t),hf,hn,rf*k,rn*k,.24) for t,k in((-.021,1.06),(-.016,1.13),(.010,1.13),(.016,1.02))],[{'ForeArm':.6,'Hand':.4}]*2+[{'ForeArm':.4,'Hand':.6}]*2,['dark','band','dark'],False,False) # a strap over the cut
JT={} # finger joints
FG=[('Index',.345,.245,.91,.0),('Middle',.113,.255,1.0,.0),('Ring',-.118,.24,.92,-.015),('Pinky',-.345,.205,.74,-.06)]
def finger(nm,base,d,u,v,L,a,b,cuts,bare,start):
    J4=[base]+[base+d*L*c for c in cuts]+[base+d*L]; JT[nm]=J4; e=.085*fl if nm!='Thumb' else .07*fl; rings=[];ws=[];roles=[]; pos=[np.linalg.norm(j-base) for j in J4]
    def add(t,k,w): rings.append(ring(base+d*t,u,v,a*k,b*k,.32)); ws.append(w)
    n1,n2,n3=nm+'1',nm+'2',nm+'3'; skin='skin' if bare else 'glove'
    if nm=='Thumb': add(-start,.72,{'Hand':.8,n1:.2}); add(pos[1]*.5,1.10,{'Hand':.25,n1:.75}); roles+=['glove']
    else: add(-start,.90,{'Hand':.85,n1:.15}); add(.10*L,1.0,{'Hand':.15,n1:.85}); roles+=['glove']
    for p,k1,k2,g in((pos[1],n1,n2,1.0 if nm!='Thumb' else 1.0),(pos[2],n2,n3,.93)):
        add(p-e*.55,g,{k1:.82,k2:.18}); roles.append(skin if (nm!='Thumb' or k1!=n1) else 'glove')
        add(p,g*.90,{k1:.5,k2:.5}); roles.append('joint' if not bare else 'skin2'); add(p+e*.55,g*.985,{k1:.18,k2:.82}); roles.append('joint' if not bare else 'skin2')
    add(L*.90,.84,{n3:1.}); roles.append(skin); add(L,.52,{n3:1.}); roles.append(skin); loft(rings,ws,roles)
for nm,f,w,l,dy in FG:
    base=at(pl*(1.0+dy),f*WID); finger(nm,base,unit(hd+hf*f*.10),hf,hn,fl*l*1.04,w*WID*.5*.97,THK*.37*(.9 if nm=='Pinky' else 1),(.44,.73),name=='chris',pl*.16)
td=unit(hd*.80+hf*.56-hn*.20); tu=unit(hf-td*(hf@td)); tv=np.cross(td,tu); tv*=np.sign(tv@hn)
finger('Thumb',at(pl*.20,WID*.27,-THK*.10),td,tu,tv,LEN*.60,WID*.150,THK*.40,(.42,.73),name=='chris',pl*.02)
if metal: pass
V=np.array(V); Q=np.array(Q)
# colours: picked from the old hand's own picture, by brightness
def cut(side): c=wr*(1 if side>0 else MX); d=hd*(1 if side>0 else MX); ce=P[IX].mean(1); return ((ce-c)@d>.004)&(np.linalg.norm(ce-c,axis=1)<.36)&(ce[:,0]*side>A0)
A0=K['wr']-.16
for side in(1,-1): # a straight cut: triangles that cross the wrist are split on the line, so the cuff ends clean
    c=wr*(1 if side>0 else MX); d=hd*(1 if side>0 else MX); sd=(P-c)@d-.004; nr=(np.linalg.norm(P-c,axis=1)<.30)&(P[:,0]*side>A0); cr=nr[IX].any(1)&(P[IX][:,:,0]*side>A0).all(1)&(sd[IX].min(1)<-1e-6)&(sd[IX].max(1)>1e-6); nt=[]; nP=[];nN=[];nU=[]; b_=len(P)
    for t in IX[cr]:
        fb={1:[],-1:[]}
        for k in range(3):
            i,j=t[k],t[(k+1)%3]; fb[1 if sd[i]>=0 else -1].append(i)
            if sd[i]*sd[j]<0:
                u=sd[i]/(sd[i]-sd[j]); nP.append(P[i]+u*(P[j]-P[i])); nN.append(unit(Nn[i]+u*(Nn[j]-Nn[i]))); nU.append(UV[i]+u*(UV[j]-UV[i])); v_=b_+len(nP)-1; fb[1].append(v_); fb[-1].append(v_)
        for poly in fb.values():
            for k in range(1,len(poly)-1): nt.append([poly[0],poly[k],poly[k+1]])
    if nP: P=np.vstack([P,nP]); Nn=np.vstack([Nn,nN]); UV=np.vstack([UV,nU]); IX=np.vstack([IX[~cr],nt])
# only what hangs on the arm may go: flood from the fingertips
pc=pieces(W,F)
def paint(side):
    t=np.where(cut(side))[0]; uv=UV[IX[t]].mean(1); px=pic[np.clip((uv[:,1]*pic.shape[0]).astype(int),0,pic.shape[0]-1),np.clip((uv[:,0]*pic.shape[1]).astype(int),0,pic.shape[1]-1)]
    area=np.linalg.norm(np.cross(P[IX[t,1]]-P[IX[t,0]],P[IX[t,2]]-P[IX[t,0]]),axis=1); ok=area>np.quantile(area,.35); lum=px.mean(1); warm=px[:,0]-px[:,2]; sk=warm>85; pick={}
    def pal(m,lo,hi): i=np.where(ok&m)[0]; l=lum[i]; a,b=np.quantile(l,[lo,hi]); return uv[i[(l>=a)&(l<=b)]]
    g=(warm<48) if sk.any() and name=='chris' else np.ones(len(t),bool)
    pick['glove']=pal(g,.50,.80); pick['glove2']=pal(g,.45,.7); pick['dark']=pal(g,.12,.3); pick['band']=pal(g,.3,.55); pick['joint']=pal(g,.30,.42) if not(metal and side>0) else pal(g,.06,.2)
    if name=='chris': pick['skin']=pal(sk,.5,.85); pick['skin2']=pal(sk,.3,.5)
    return t,pick
gone=[];NP=[P];NN=[Nn];NU=[UV];NT=[];handw=[];rng=np.random.default_rng(4); base=len(P)
for side in(1,-1):
    t,pick=paint(side); gone.append(t); m=np.ones(3) if side>0 else MX; rs=np.random.default_rng(7)
    for q,role in zip(Q,T_):
        v=V[q]; nn=np.cross(v[1]-v[0],v[3]-v[0]); nn=nn if np.linalg.norm(nn)>1e-12 else np.cross(v[2]-v[1],v[3]-v[1]); nn=unit(nn); c=pick[role]; u=c[rs.integers(len(c))]
        NP.append(v*m); NN.append(np.tile(nn*m,(4,1))); NU.append(np.tile(u,(4,1))); tri=[[0,1,2],[0,2,3]]; NT+= [[base+k for k in(x if side>0 else x[::-1])] for x in tri]; handw+=[(('L' if side>0 else 'R'),Wh[i]) for i in q]; base+=4
# outward check: normals must point away from each part's middle
keep=np.ones(len(IX),bool); [keep.__setitem__(t,False) for t in gone]; old=IX[keep]; nOld=len(P); P=np.concatenate(NP);Nn=np.concatenate(NN);UV=np.concatenate(NU); IX=np.concatenate([old,np.array(NT)])
used=np.zeros(len(P),bool); used[IX]=True; re=np.cumsum(used)-1; isnew=np.arange(len(P))>=nOld; handw=[h for h in handw]; P,Nn,UV,isnew=P[used],Nn[used],UV[used],isnew[used]; IX=re[IX]; print('removed',[len(t) for t in gone],'triangles, added',len(NT),'; now',len(IX),'triangles',len(P),'points')
no=int((~isnew).sum()); W,F,inv=weld(P[:no],IX[(IX<no).all(1)]); pc=pieces(W,F)
# ---------- skeleton
leg=[np.array([x,y,mid(x,y,.05) if i else K['hz']]) for i,(x,y) in enumerate(K['leg'])]; foot=W[(W[:,1]<.1)&(W[:,0]>0)]; f0,f1=foot[:,2].min(),foot[:,2].max(); fx=(foot[:,0].min()+foot[:,0].max())/2
leg[2][2]=f0+(f1-f0)*.28; ball=np.array([fx,.03,f0+(f1-f0)*.68]); toe=np.array([fx,.03,f1]); hipz=leg[0][2]
nz=W[(abs(W[:,1]-K['neck']-.03)<.04)&(abs(W[:,0])<.12)][:,2]; nz=(nz.min()+nz.max())/2; hy=leg[0][1]+.055*H/1.8
spine=lambda t:np.array([0,hy+(K['neck']-hy)*t,hipz+(nz-hipz)*t**1.5])
JP={'Hips':spine(0),'Spine':spine(.19),'Spine1':spine(.41),'Spine2':spine(.64),'Neck':spine(1.),'Head':np.array([0,K['head'],nz+.012]),'HeadTop_End':np.array([0,H,nz+.012])}; PAR={'Hips':None,'Spine':'Hips','Spine1':'Spine','Spine2':'Spine1','Neck':'Spine2','Head':'Neck','HeadTop_End':'Head'}
L_={'Shoulder':np.array([.055*H/1.8,sh[1]+.02,(sh[2]+nz)/2]),'Arm':sh,'ForeArm':el,'Hand':wr,'UpLeg':leg[0],'Leg':leg[1],'Foot':leg[2],'ToeBase':ball,'Toe_End':toe}
LP={'Shoulder':'Spine2','Arm':'Shoulder','ForeArm':'Arm','Hand':'ForeArm','UpLeg':'Hips','Leg':'UpLeg','Foot':'Leg','ToeBase':'Foot','Toe_End':'ToeBase'}
for nm in('Thumb','Index','Middle','Ring','Pinky'):
    for k in range(4): L_[f'Hand{nm}{k+1}']=JT[nm][k]; LP[f'Hand{nm}{k+1}']='Hand' if k==0 else f'Hand{nm}{k}'
for s,m in(('Left',np.ones(3)),('Right',MX)):
    for k,v in L_.items(): JP[s+k]=v*m; PAR[s+k]=LP[k] if LP[k] in('Spine2','Hips') else s+LP[k]
BN=list(JP); BI={b:i for i,b in enumerate(BN)}
# how each joint is turned: the usual Mixamo way (Y runs down the bone; X is the hinge)
fr=lambda y,x:(lambda y,x:np.stack([x,y,np.cross(x,y)],1))(unit(y),unit(np.asarray(x,float)-unit(y)*(np.asarray(x,float)@unit(y))))
def turned(a,b): a,b=unit(a),unit(b); v=np.cross(a,b); c=a@b; k=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]); return np.eye(3)+k+k@k/(1+c)
RT={};RB={} # in the T pose; as modelled
for b in('Hips','Spine','Spine1','Spine2','Neck','Head','HeadTop_End'): RT[b]=RB[b]=np.eye(3)
armT=fr([1,0,0],[0,0,-1]); legT=fr([0,-1,0],[-1,0,0]); footT=fr([0,-.63,.77],[-1,0,0]); toeT=fr([0,0,1],[-1,0,0]); X=np.array([1.,0,0])
def put(k,t,b): RT['Left'+k],RB['Left'+k]=t,b; m=np.diag(MX); f=np.diag([-1.,1,1]); RT['Right'+k],RB['Right'+k]=m@t@f,m@b@f
g=fr(sh-L_['Shoulder'],[0,0,-1]); put('Shoulder',g,g)
dA,dF,dH=turned(X,el-sh),turned(X,wr-el),turned(X,hd); put('Arm',armT,dA@armT); put('ForeArm',armT,dF@armT); put('Hand',armT,dH@armT)
for nm in('Thumb','Index','Middle','Ring','Pinky'):
    d=JT[nm][1]-JT[nm][0]; b=fr(d,hf*-1) if nm!='Thumb' else fr(d,-(tu*.85-tv*.25)) # the thumb's hinge is turned inward
    for k in range(4): put(f'Hand{nm}{k+1}',dH.T@b,b)
# the legs were modelled apart: a leg that hangs straight down in a move must hang straight down here too, whatever way it was modelled
down=np.array([-math.sin(math.radians(K['inw'])),-math.cos(math.radians(K['inw'])),0.]); dT,dL=turned(down,leg[1]-leg[0]),turned(down,leg[2]-leg[1]); put('UpLeg',legT,dT@legT); put('Leg',legT,dL@legT)
so=W[(W[:,1]<.05)&(W[:,0]>0)][:,[0,2]]; ev=np.linalg.eigh(np.cov(so.T))[1][:,1]; ev*=np.sign(ev[1]); yaw=math.atan2(ev[0],ev[1]); out_=max(0,yaw-math.radians(4)); cy,sy_=math.cos(out_),math.sin(out_); dY=np.array([[cy,0,sy_],[0,1,0],[-sy_,0,cy]]); print('joints of the leg',[v.round(3).tolist() for v in leg],'toes out %.1f'%math.degrees(yaw))
put('Foot',footT,dY@footT); put('ToeBase',toeT,dY@toeT); put('Toe_End',toeT,dY@toeT)
# ---------- weights
sm=lambda x:(lambda t:t*t*(3-2*t))(np.clip(x,0,1))
def wtrunk(p): # body, belt, legs, feet: by height, with a slanted line at the groin
    o=np.zeros((len(p),len(BN))); x,y,z=p.T; ax=abs(x); ks=['Hips','Spine','Spine1','Spine2','Neck','Head']; ys=[JP[k][1] for k in ks]
    bd=[.5*(ys[1]-ys[0]),.45*(ys[2]-ys[1]),.45*(ys[3]-ys[2]),.05,.04]; up=[np.ones(len(p))]+[sm((y-ys[i+1])/(2*b)+.5) for i,b in enumerate(bd)]
    nk=up[4]*(1-sm((ax-.10*H/1.8)/(.07))) ; up[4]=nk; up[5]=up[5]*(nk>0)
    ln=lambda q:q[0][1]+(np.minimum(z,q[0][0])-q[0][0])*(q[1][1]-q[0][1])/(q[1][0]-q[0][0]); yc=ln(K['coll']); g=np.maximum(ln(K['jaw'])-yc,.035); side=1-sm((ax-.17*H/1.8)/.03)
    nk=sm((y-yc)/(.7*g))*side; hd_=sm((y-yc-.2*g)/(.8*g))*side; cl_=cloth if len(cloth)==len(p) else np.zeros(len(p),bool); up[4]=np.where(cl_,.6*up[4],nk); up[5]=np.where(cl_,0,hd_)
    for i,k in enumerate(ks): o[:,BI[k]]=up[i]*(1-(up[i+1] if i<5 else 0)) if i<5 else up[5]
    for i in range(1,6): pass
    c=np.ones(len(p)); tot=np.zeros(len(p))
    for i in range(5,-1,-1): w=up[i]*c; o[:,BI[ks[i]]]=w; c=c-w
    # legs
    bk=sm((leg[0][2]+.04-z)/.12+.0); hi=leg[0][1]+.015+(K['fold']-.015)*bk; yl=K['crotch']-.01+(hi-K['crotch']+.01)*np.clip(ax/K['hipw'],0,1)**.8; bw=K['bw'][0]+(K['bw'][1]-K['bw'][0])*bk; lg=sm((yl-y)/(2*bw)+.5); o*=(1-lg)[:,None]
    r=sm(x/.05+.5); kn=sm((leg[1][1]-(.065 if name=='dave' else 0)-y)/(.11 if name=='dave' else .20)+.5); an=sm((leg[2][1]-y)/.07+.5); to=sm((z-ball[2])/.05+.5)*sm((.13-y)/.04)
    for s,q in(('Left',r),('Right',1-r)):
        o[:,BI[s+'UpLeg']]=lg*q*(1-kn); o[:,BI[s+'Leg']]=lg*q*kn*(1-an); o[:,BI[s+'Foot']]=lg*q*kn*an*(1-to); o[:,BI[s+'ToeBase']]=lg*q*kn*an*to
    return o
pit=np.array([*K['pit'],0]); top=np.array([*K['top'],0]); cutn=unit([(top-pit)[1],-(top-pit)[0],0]); cutn*=np.sign(cutn[0])
def past(p,s): q=p*(1 if s>0 else MX); return (q-pit)@cutn # how far out past the shoulder seam
def warm_(p,s): # along the arm
    o=np.zeros((len(p),len(BN))); S_='Left' if s>0 else 'Right'; q=p*(1 if s>0 else MX); u,f=unit(el-sh),unit(wr-el); be=.055*H/1.8*(1.25 if name=='dave' else 1); e=sm(((q-el)@unit(u+f))/(2*be)+.5); w=sm(((q-wr)@unit(f+hd))/.05+.5)
    o[:,BI[S_+'Arm']]=1-e; o[:,BI[S_+'ForeArm']]=e*(1-w); o[:,BI[S_+'Hand']]=e*w; return o
uo=UV[:no]; px=pic[np.clip((uo[:,1]%1*pic.shape[0]).astype(int),0,pic.shape[0]-1),np.clip((uo[:,0]%1*pic.shape[1]).astype(int),0,pic.shape[1]-1)]; c_=np.zeros((len(W),3)); n_=np.zeros(len(W)); np.add.at(c_,inv,px); np.add.at(n_,inv,1); c_/=n_[:,None]
cloth=(c_[:,2]>c_[:,0]*1.25)&(c_[:,2]>70)&(name=='marc')&(W[:,1]<1.74) # his hood stands higher than his jaw but is no part of his head
wt=wtrunk(W); flag=np.zeros(len(W)); adj=coo_matrix((np.ones(len(F)*6),(np.r_[F.ravel(),np.roll(F,1,1).ravel()],np.r_[np.roll(F,1,1).ravel(),F.ravel()])),shape=(len(W),)*2).tocsr(); adj.data[:]=1
segd=lambda p,a,b:(lambda t:np.linalg.norm(p-(a+t[:,None]*(b-a)),axis=1))(np.clip(((p-a)@(b-a))/((b-a)@(b-a)),0,1))
armk=[BI[s+k] for s in('Left','Right') for k in('Arm','ForeArm','Hand')]; band=K['band']; info=[]
for s in(1,-1):
    S_='Left' if s>0 else 'Right'; q=W*(1 if s>0 else MX); d=past(W,s); onarm=np.zeros(len(W),bool)
    for c in np.unique(pc):
        i=np.where(pc==c)[0]; near=np.minimum(segd(q[i],sh,el),segd(q[i],el,wr)); 
        if (near<.13).sum()==0 or q[i][:,0].max()<K['pit'][0]: continue
        ok=i[(d[i]>-band)&(q[i][:,0]>0)&((q[i][:,1]>K['pit'][1]-.012)|(q[i][:,0]>K['pit'][0]+.07)&(q[i][:,1]>K['pit'][1]-.13))]; 
        if len(ok)==0: continue
        sub=adj[ok][:,ok]; lab=connected_components(sub,directed=False)[1]; seed=ok[np.argsort(np.linalg.norm(q[ok]-(sh+.9*(el-sh)),axis=1))[:4]]; 
        if np.linalg.norm(q[seed[0]]-(sh+.9*(el-sh)))>.16 and segd(q[i],el,wr).mean()>.11: continue
        if np.linalg.norm(q[seed[0]]-(sh+.9*(el-sh)))>.16: ok_=ok; 
        else: ok_=ok[np.isin(lab,lab[np.isin(ok,seed)])]
        onarm[ok_]=True; info.append((S_,len(i),len(ok_)))
    a=np.where(onarm,sm(d/(2*band)+.5),0); flag=np.maximum(flag,a)
    # collarbone: the cap of the shoulder and the strap above it
    cl=sm((q[:,0]-.06*H/1.8)/(K['sh'][0]-.06*H/1.8))*sm((W[:,1]-(K['pit'][1]-.02))/.12)*.85*(q[:,0]>0)
    wt=wt*(1-cl)[:,None]; wt[:,BI[S_+'Shoulder']]+=cl; wt=wt*(1-a)[:,None]+warm_(W,s)*a[:,None]
print('arm skin (side, piece, on the arm)',info)
# let neighbours share a little so no edge tears
deg=np.maximum(np.asarray(adj.sum(1)).ravel(),1); big=np.isin(pc,[c for c in np.unique(pc) if (pc==c).sum()>200])
for _ in range(3): nb=(adj@wt)/deg[:,None]; wt=np.where(big[:,None],.6*wt+.4*nb,wt)
hipz_=big&(W[:,1]>K['crotch']-.14)&(W[:,1]<leg[0][1]+.14)&(flag<.02) # the seat and groin bend softest
for _ in range(8): nb=(adj@wt)/deg[:,None]; wt=np.where(hipz_[:,None],.5*wt+.5*nb,wt)
# small hard parts (buckles, pouches, knee plates, brace discs) move as one
tr=cKDTree(W[big]); 
for c in np.unique(pc):
    i=np.where(pc==c)[0]; e=np.ptp(W[i],axis=0).max()
    if name!='dave' and leg[1][1]-.10<W[i][:,1].mean()<K['crotch']+.06 and not big[i[0]]: wt[i]=wt[big][tr.query(W[i],4)[1]].mean(1); continue # knee pads and thigh straps bend exactly like the trousers under them
    if not big[i[0]] and e<.24: w=wt[i].mean(0); w=w*(w>.12); 
    else: continue
    wt[i]=w/w.sum()
# the sleeve's hem and the arm inside it are not joined: points that lie together move together
ha=np.where((flag>.35))[0]; t_=cKDTree(W[ha])
for _ in range(2): nbr=t_.query_ball_point(W[ha],.055); wt[ha]=.35*wt[ha]+.65*np.array([wt[ha[n]].mean(0) for n in nbr])
if name=='dave': # the leg braces are metal: cuff and disc at the knee stay on the thigh, bar and ankle cuff on the shin
    c_=np.zeros((len(W),3)); n_=np.zeros(len(W)); uo=UV[:no]; px=pic[np.clip((uo[:,1]%1*pic.shape[0]).astype(int),0,pic.shape[0]-1),np.clip((uo[:,0]%1*pic.shape[1]).astype(int),0,pic.shape[1]-1)]; np.add.at(c_,inv,px); np.add.at(n_,inv,1); c_/=n_[:,None]; ky,ay=leg[1][1],leg[2][1]
    metal_=((c_.max(1)>118)&(c_[:,2]>c_[:,0]*.86))&(W[:,1]<.93)&(abs(W[:,0])>.10)&(W[:,1]>.10)
    nbm=np.asarray(adj@metal_.astype(float)).ravel()/np.maximum(np.asarray(adj.sum(1)).ravel(),1); metal_=(metal_&(nbm>.2))|(nbm>.7)&(W[:,1]<.93)&(abs(W[:,0])>.10)&(W[:,1]>.10); print('metal points',metal_.sum(), 'heights',np.histogram(W[metal_][:,1],bins=8))
    for c in np.unique(pc):
        i=np.where(pc==c)[0]; m_=W[i].mean(0)
        if big[i[0]] or not .1<m_[1]<.93 or abs(m_[0])<.18 or (m_[1]>.7 and m_[2]>.2): 
            if not big[i[0]]: metal_[i]=False
            continue
        metal_[i]=True
    shirt=(c_[:,0]>100)&(W[:,1]>.80)&big; lab_=connected_components(adj[metal_][:,metal_],directed=False)[1]; mi_=np.where(metal_)[0]
    for c in np.unique(lab_):
        i=mi_[lab_==c]; m_=W[i].mean(0); S_='Left' if m_[0]>0 else 'Right'; print('  brace part',len(i),'middle',m_.round(2),'size',np.ptp(W[i],axis=0).round(2))
        if .28<m_[1]<.46 and np.ptp(W[i][:,1])>.15: continue # the shin bar slides out of the knee disc when the leg bends, so no gap opens
        wt[i]=0
        if W[i][:,1].min()>.70 and m_[1]>.80: wt[i,BI['Hips']]=.55; wt[i,BI[S_+'UpLeg']]=.45 # the paddle hangs between belt and thigh
        else: wt[i,BI[S_+('UpLeg' if m_[1]>.43 else 'Leg')]]=1
def four(w): o=np.argsort(-w,1)[:,4:]; w=w.copy(); np.put_along_axis(w,o,0,1); w[w<.01]=0; return w/w.sum(1,keepdims=True)
wt=four(wt); wv=np.zeros((len(P),len(BN))); wv[:no]=wt[inv]
for i,(s,w) in enumerate(handw):
    for k,v in w.items(): wv[no+i,BI[('Left' if s=='L' else 'Right')+(k if k in('ForeArm','Hand') else 'Hand'+k)]]=v
# mirror test on the weights: a point and its mirror twin must follow mirrored joints
mi=[BI[b.replace('Left','#').replace('Right','Left').replace('#','Right')] for b in BN]; dd,jj=cKDTree(P).query(P*MX); tw=dd<.004; print('weights, left against right: biggest difference %.3f, average %.4f over %d%% of points'%(abs(wv[tw]-wv[jj[tw]][:,mi]).sum(1).max()/2,abs(wv[tw]-wv[jj[tw]][:,mi]).sum(1).mean()/2,100*tw.mean()))
# ---------- arms at rest
rot=lambda ax,deg:(lambda a,t:(lambda k:np.eye(3)+math.sin(t)*k+(1-math.cos(t))*k@k)(np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]])))(unit(ax),math.radians(deg))
def world(D): # D: turn of each joint in the world, from how it was modelled; missing ones follow their parent
    M={}
    for b in BN:
        p=PAR[b]; d=D.get(b,M[p][0] if p else np.eye(3)); o=JP[b] if p is None else M[p][0]@(JP[b]-JP[p])+M[p][1]; M[b]=(d,o)
    return M
def skin(M,pts,w): o=np.zeros_like(pts); 
def skin(M,pts,w):
    o=np.zeros_like(pts)
    for b in BN:
        k=w[:,BI[b]]; u=k>0
        if u.any(): d,t=M[b]; o[u]+=k[u,None]*((pts[u]-JP[b])@d.T+t)
    return o
lean=lambda a,b:math.degrees(math.atan2(abs(b[0]-a[0]),a[1]-b[1]))
CURL={'Index':(10,16,8),'Middle':(13,19,10),'Ring':(16,22,11),'Pinky':(19,24,12),'Thumb':(2,6,6)}
def stand(U,Fo,Ha,cl=5,fwd=(-2,9,12)):
    D={}
    for s,S_ in((1,'Left'),(-1,'Right')):
        z=lambda d:rot([0,0,1],-s*d); x=lambda d:rot([1,0,0],-d); D[S_+'Shoulder']=z(cl); D[S_+'Arm']=x(fwd[0])@z(lean(sh,el)-U); D[S_+'ForeArm']=x(fwd[1])@z(lean(el,wr)-Fo); D[S_+'Hand']=x(fwd[2])@z(K['lean']-Ha)
        t=math.degrees(math.atan2(leg[2][0]-leg[0][0],leg[0][1]-leg[2][1])-math.atan2(K['stand']-leg[0][0],leg[0][1]-leg[2][1])); D[S_+'UpLeg']=D[S_+'Leg']=z(t); D[S_+'Foot']=np.eye(3) # feet under the hips
        for nm,c in CURL.items():
            t=0
            for k in range(3): b=f'{S_}Hand{nm}{k+1}'; t+=c[k]; D[b]=D[S_+'Hand']@rot(RB[b][:,0],s*t if False else t*(1 if s>0 else 1))
    return D
def winding(pts,tri): # how many times the body wraps a point: 1 inside, 0 outside, holes do not confuse it
    o=np.zeros(len(pts))
    for i in range(0,len(pts),200):
        a,b,c=[tri[None,:,k]-pts[i:i+200,None] for k in range(3)]; la,lb,lc=[np.linalg.norm(q,axis=2) for q in(a,b,c)]
        o[i:i+200]=(2*np.arctan2(np.einsum('ijk,ijk->ij',a,np.cross(b,c)),la*lb*lc+np.einsum('ijk,ijk->ij',a,b)*lc+np.einsum('ijk,ijk->ij',b,c)*la+np.einsum('ijk,ijk->ij',c,a)*lb)).sum(1)/(4*np.pi)
    return o
from mathutils.bvhtree import BVHTree
armb=[i for i,b in enumerate(BN) if any(k in b for k in('Arm','Hand'))]; arm=wv[:,armb].sum(1); body=IX[(arm[IX]<.03).all(1)]; hand=[i for i,b in enumerate(BN) if 'Hand' in b]
far=np.minimum(np.linalg.norm(P-sh,axis=1),np.linalg.norm(P-sh*MX,axis=1))>{'dave':.20}.get(name,.15); ap=np.where((arm>.95)&far)[0]; hp=wv[ap][:,hand].sum(1)>.5
Y0=skin(world(stand(10,10,10)),P,wv); tri=Y0[body]; bt=BVHTree.FromPolygons(Y0.tolist(),body.tolist()) # the body does not move while the arms swing
def hits(a,idx=None,far=.3):
    ii=ap if idx is None else ap[idx]; q=skin(world(stand(*a)),P[ii],wv[ii]); d=np.array([(lambda r:r[3] if r[3] is not None else 9.)(bt.find_nearest(v,far)) for v in q.tolist()]); c=np.where(d<.07)[0]; w=abs(winding(q[c],tri))>.5 if len(c) else np.zeros(0,bool); d[c[w]]*=-1; return d
best=None; l1,l2=np.linalg.norm(el-sh),np.linalg.norm(wr-el); S1=lambda v:math.sin(math.radians(v)); todo=[]
for U in range(5,48,2):
    for Fo in range(max(-2,U-26),U+3,2):
        for Ha in(Fo-4,Fo): todo.append((l1*S1(U)+l2*S1(Fo)+LEN*S1(Ha)+.00012*max(0,U-6-Fo)**2,U,Fo,Ha))
n_=0; hot=np.array([],int); few=np.arange(0,len(ap),12)
for c,U,Fo,Ha in sorted(todo): # the closest the arm can hang without touching; points that touched before are tried first
    n_+=1; a=(U,Fo,Ha)
    if len(hot) and hits(a,hot,.08).min()<=.006: continue
    d=hits(a,few,.08)
    if d.min()<=.006: hot=np.unique(np.r_[hot,few[np.argsort(d)[:4]]]); continue
    d=hits(a,None,.08)
    if d.min()>.006: best=a; break
    hot=np.unique(np.r_[hot,np.argsort(d)[:6]])
print('pose search',n_,'of',len(todo),best)
U,Fo,Ha=best; d=hits(best); cl_=(d[~hp].min(),d[hp].min())
D=stand(U,Fo,Ha); M=world(D); Y=skin(M,P,wv); Y[:,1]-=Y[:,1].min(); print('arm angle from straight down: was',[round(q) for q in(lean(sh,el),lean(el,wr),K['lean'])],'now',(U,Fo,Ha),'closest to the body: arm %.0f mm, hand %.0f mm; touching: %d; poses tried %d'%(cl_[0]*1e3,cl_[1]*1e3,(d<0).sum(),n_)); print('width %.2f -> %.2f m'%(WAS,np.ptp(Y[:,0])))
def normals(M):
    o=np.zeros_like(Nn)
    for b in BN: k=wv[:,BI[b]]; o+=k[:,None]*(Nn@M[b][0].T)
    return o/np.linalg.norm(o,axis=1,keepdims=True)
# ---------- files
def quat(R):
    w=np.array([1+R[0,0]+R[1,1]+R[2,2],1+R[0,0]-R[1,1]-R[2,2],1-R[0,0]+R[1,1]-R[2,2],1-R[0,0]-R[1,1]+R[2,2]]); i=int(np.argmax(w)); s=2*math.sqrt(w[i]); a=[(R[2,1]-R[1,2])/s,(R[0,2]-R[2,0])/s,(R[1,0]-R[0,1])/s]
    q=[a+[s/4],[s/4,(R[0,1]+R[1,0])/s,(R[0,2]+R[2,0])/s,(R[2,1]-R[1,2])/s],[(R[0,1]+R[1,0])/s,s/4,(R[1,2]+R[2,1])/s,(R[0,2]-R[2,0])/s],[(R[0,2]+R[2,0])/s,(R[1,2]+R[2,1])/s,s/4,(R[1,0]-R[0,1])/s]][i]; return [float(x) for x in q]
def glb(path,pts,nor,rig):
    out=b'';views=[];accs=[]
    def put(a,t,mm=False,view=False):
        nonlocal out
        c=a if view else a.tobytes(); views.append({'buffer':0,'byteOffset':len(out),'byteLength':len(c)}); out+=c+b'\0'*(-len(c)%4)
        if view: return len(views)-1
        d={'bufferView':len(views)-1,'componentType':{np.dtype('f4'):5126,np.dtype('u2'):5123,np.dtype('u1'):5121}[a.dtype],'count':len(a),'type':t}
        if mm: d['min']=a.min(0).tolist(); d['max']=a.max(0).tolist()
        accs.append(d); return len(accs)-1
    at={'POSITION':put(pts.astype('f4'),'VEC3',True),'NORMAL':put(nor.astype('f4'),'VEC3'),'TEXCOORD_0':put(UV.astype('f4'),'VEC2')}; ixa=put(IX.astype('u2').ravel(),'SCALAR'); nodes=[{'name':name,'mesh':0}]; prim={'attributes':at,'indices':ixa}; g={'asset':{'version':'2.0','generator':'Uprising rig2.py'},'scene':0}
    if rig:
        o=np.argsort(-wv,1)[:,:4]; w4=np.take_along_axis(wv,o,1); o[w4==0]=0; at['JOINTS_0']=put(o.astype('u1'),'VEC4'); at['WEIGHTS_0']=put((w4/w4.sum(1,keepdims=True)).astype('f4'),'VEC4'); ib=np.zeros((len(BN),4,4),'f4')
        for b in BN: m=np.eye(4); m[:3,:3]=RB[b].T; m[:3,3]=-RB[b].T@JP[b]; ib[BI[b]]=m.T
        nodes[0]['skin']=0
        for b in BN:
            p=PAR[b]; G=lambda k:D_all[k]@RB[k]; d={'name':'mixamorig:'+b,'translation':[float(x) for x in(JP[b] if p is None else RB[p].T@(JP[b]-JP[p]))],'rotation':quat(G(b) if p is None else G(p).T@G(b)),'extras':{'t':[round(x,6) for x in quat(RT[b])],'bind':[round(x,6) for x in quat(RB[b])],'stand':[round(x,6) for x in quat(M[b][0]@RB[b] if p is None else (M[p][0]@RB[p]).T@M[b][0]@RB[b])]}}; ch=[1+BI[c] for c in BN if PAR[c]==b]; d.update({'children':ch} if ch else {}); nodes.append(d)
        g['skins']=[{'joints':[1+i for i in range(len(BN))],'inverseBindMatrices':put(ib.reshape(-1,16),'MAT4'),'skeleton':1}]; im=put(jpg,None,view=True); g.update({'images':[{'bufferView':im,'mimeType':'image/jpeg'}],'samplers':[{'magFilter':9729,'minFilter':9987}],'textures':[{'source':0,'sampler':0}],'materials':[{'name':name,'pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':.9}}]}); prim['material']=0
    g.update({'scenes':[{'nodes':[0]+([1] if rig else [])}],'nodes':nodes,'meshes':[{'primitives':[prim]}],'accessors':accs,'bufferViews':views,'buffers':[{'byteLength':len(out)}]}); js=json.dumps(g).encode(); js+=b' '*(-len(js)%4); open(path,'wb').write(b'glTF'+struct.pack('<II',2,28+len(js)+len(out))+struct.pack('<I',len(js))+b'JSON'+js+struct.pack('<I',len(out))+b'BIN\0'+out)
D_all={b:M[b][0] for b in BN}; glb(OUT+name+'.glb',Y,normals(M),False); glb(OUT+name+'-rig.glb',P,Nn,True); open(OUT+name+'.jpg','wb').write(jpg); np.savez(OUT+name+'.npz',W=W,F=F,wt=wt,BN=BN,P=P,IX=IX,wv=wv); print('joints',{k:JP[k].round(3).tolist() for k in('LeftShoulder','LeftArm','LeftForeArm','LeftHand','LeftHandMiddle1')})
