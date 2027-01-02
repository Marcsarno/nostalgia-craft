# Turns clips from any Mixamo or Quaternius/Unreal-named figure into one set for our heroes. python3 moves.py
import json,struct,sys,math,numpy as np
from scipy.spatial.transform import Rotation as Ro, Slerp
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
UE={'pelvis':'Hips','spine_01':'Spine','spine_02':'Spine1','spine_03':'Spine2','neck_01':'Neck','Head':'Head','head':'Head'}
for s,S in(('_l','Left'),('_r','Right')):
    UE.update({'clavicle'+s:S+'Shoulder','upperarm'+s:S+'Arm','lowerarm'+s:S+'ForeArm','hand'+s:S+'Hand','thigh'+s:S+'UpLeg','calf'+s:S+'Leg','foot'+s:S+'Foot','ball'+s:S+'ToeBase'})
    for a,b in(('thumb','Thumb'),('index','Index'),('middle','Middle'),('ring','Ring'),('pinky','Pinky')):
        for k in(1,2,3): UE[f'{a}_0{k}{s}']=f'{S}Hand{b}{k}'
class G:
    def __init__(g,f):
        b=open(f,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; g.j=j=json.loads(b[20:20+n]); g.B=b[28+n:]; g.N=j['nodes']; g.par={c:i for i,x in enumerate(g.N) for c in x.get('children',[])}
        g.name={}; 
        for i in j['skins'][0]['joints']:
            n_=g.N[i]['name']; c=n_.split(':')[-1] if 'mixamorig' in n_ else UE.get(n_); 
            if c: g.name[c]=i
        sk=j['skins'][0]; ib=g.acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1); g.bind={i:np.linalg.inv(ib[k].astype(float)) for k,i in enumerate(sk['joints'])}; g.order=[]
        def go(i): g.order.append(i); [go(c) for c in g.N[i].get('children',[])]
        for i in range(len(g.N)):
            if i not in g.par: go(i)
    def acc(g,i):
        a=g.j['accessors'][i]; v=g.j['bufferViews'][a['bufferView']]; t=CT[a['componentType']]; k=NC[a['type']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); st=v.get('byteStride',0) or k*t().itemsize; r=np.ndarray((a['count'],k),t,g.B,o,(st,t().itemsize)).copy()
        return np.maximum(r/{np.int16:32767,np.int8:127,np.uint8:255,np.uint16:65535}[t],-1) if a.get('normalized') else r
    def play(g,an,fps=30): # world turns and places of every joint at even steps
        tr={}; end=0
        for c in an['channels']: s=an['samplers'][c['sampler']]; t=g.acc(s['input']).ravel().astype(float); v=g.acc(s['output']).astype(float); v=v.reshape(len(t),-1,v.shape[1])[:,1] if s.get('interpolation')=='CUBICSPLINE' else v; tr[(c['target']['node'],c['target']['path'])]=(t,v); end=max(end,t[-1])
        n=max(2,round(end*fps)+1); T=np.linspace(0,end,n); W={}
        for i in g.order:
            x=g.N[i]; p=np.tile(x.get('translation',[0,0,0]),(n,1)).astype(float); q=np.tile(x.get('rotation',[0,0,0,1]),(n,1)).astype(float); sc=np.array(x.get('scale',[1,1,1]),float)
            if (i,'translation') in tr: t,v=tr[(i,'translation')]; p=np.stack([np.interp(T,t,v[:,k]) for k in range(3)],1)
            if (i,'rotation') in tr: t,v=tr[(i,'rotation')]; q=Slerp(t,Ro.from_quat(v))(np.clip(T,t[0],t[-1])).as_quat() if len(t)>1 else np.tile(v[0],(n,1))
            r=Ro.from_quat(q)
            if i in g.par: P,R,S=W[g.par[i]]; p=P+R.apply(p*S); r=R*r; sc=S*sc
            W[i]=(p,r,sc)
        return T,W
unit=lambda v:v/np.linalg.norm(v)
def turned(a,b): a,b=unit(a),unit(b); v=np.cross(a,b); s=np.linalg.norm(v); return Ro.identity() if s<1e-9 else Ro.from_rotvec(v/s*math.atan2(s,a@b))
# our own joints: how they are turned in the T pose
R=json.loads((lambda b:b[20:20+struct.unpack('<I',b[12:16])[0]])(open('rig/v2/marc-rig.glb','rb').read())); BN=[x['name'].split(':')[1] for x in R['nodes'][1:]]; RT={x['name'].split(':')[1]:Ro.from_quat(x['extras']['t']) for x in R['nodes'][1:]}; PAR={R['nodes'][c]['name'].split(':')[1]:x['name'].split(':')[1] for x in R['nodes'][1:] for c in x.get('children',[])}
# Yola was bound with her head hanging and her legs a little turned: measured against the same four clips on a Mixamo figure (cmp.py)
FIX={'Neck':(-23.6,0,.5),'Head':(-24,0,.2)}
for S,m in(('Left',1),('Right',-1)): FIX.update({S+'Shoulder':(2.4,6*m,8*m),S+'Hand':(3.9,-4.7*m,1*m),S+'UpLeg':(-2,0,0),S+'Leg':(.3,.2*m,0),S+'Foot':(4.6,-1.7*m,-1.8*m),S+'ToeBase':(.5,-2.8*m,-.3*m)})
def fit(g,an,fps=30,fix=None):
    c={k:g.bind[i][:3,3] for k,i in g.name.items()}; up=unit(c['Neck']-c['Hips']); lf=c['LeftUpLeg']-c['RightUpLeg']; lf=unit(lf-up*(lf@up)); C=Ro.from_matrix(np.stack([lf,up,np.cross(lf,up)])) # bind pose turned to face us, upright
    up_=np.array([0,1,0.]); rest={}
    for k,i in g.name.items():
        m=g.bind[i][:3,:3]; m=m/np.linalg.norm(m,axis=0); rest[k]=C*Ro.from_matrix(m); nxt=None; s=1 if k.startswith('Left') else -1
        if k[4:] in('Arm',) or k[5:] in('Arm',): nxt=k.replace('Arm','ForeArm')
        elif k.endswith('ForeArm'): nxt=k.replace('ForeArm','Hand')
        elif k.endswith('Hand'): nxt=k+'Middle1'
        elif 'Hand' in k and 'Thumb' not in k and k[-1] in '12': nxt=k[:-1]+str(int(k[-1])+1)
        elif 'Hand' in k and 'Thumb' not in k and k[-1]=='3': rest[k]=al*rest[k]; continue
        elif k.endswith('UpLeg') or k.endswith('Leg'): nxt=k.replace('UpLeg','Leg') if 'UpLeg' in k else k.replace('Leg','Foot'); al=turned(C.apply(c[nxt]-c[k]),[0,-1,0]); rest[k]=al*rest[k]; continue # legs: straight down is straight down, for everybody
        if nxt and nxt in c: al=turned(C.apply(c[nxt]-c[k]),[s,0,0]); rest[k]=al*rest[k]
        elif 'Thumb' in k: rest[k]=turned(C.apply(c[k.split('Hand')[0]+'HandMiddle1']-c[k.split('Hand')[0]+'Hand']),[s,0,0])*rest[k]
    T,W=g.play(an,fps); n=len(T); l=(W[g.name['LeftUpLeg']][0]-W[g.name['RightUpLeg']][0]).mean(0); face=unit(l*[1,0,1]); out={}; w={}
    for b in BN:
        if b in g.name: w[b]=C*W[g.name[b]][1]*rest[b].inv()*(Ro.from_rotvec(fix[b],degrees=True).inv() if fix and b in fix else Ro.identity())*RT[b]
        else: # a joint the figure does not have follows its parent
            p=PAR.get(b); w[b]=w[p]*RT[p].inv()*RT[b] if p else Ro.identity(n)
        q=(w[PAR[b]].inv()*w[b] if b in PAR else w[b]).as_quat(); 
        for k in range(1,n): q[k]*=-1 if q[k]@q[k-1]<0 else 1
        out[b]=q
    hp=W[g.name['Hips']][0]; foot=lambda k:c[k]@up; hh=(c['Hips']-c['LeftToeBase'])@up; sc=W[g.name['Hips']][2]; k=(hp[:,1].mean())/1 
    wl=np.mean([np.linalg.norm(W[g.name['LeftLeg']][0]-W[g.name['LeftUpLeg']][0],axis=1).mean()/np.linalg.norm(c['LeftLeg']-c['LeftUpLeg'])]); hb=wl*min((c['Hips']-c[q])@up for q in('LeftToeBase','RightToeBase') )
    lowest=min(W[g.name[q]][0][:,1].min() for q in('LeftToeBase','RightToeBase','LeftFoot','RightFoot')); hp=C.apply(hp); hp[:,[0,2]]-=hp[0,[0,2]]; return T,out,hp,hb,C.apply(face)
if __name__=='__main__':
    SRC=[('Mixamo','rig/ref/Xbot.glb',{'walk':'Walk','run':'Run','idle':'Stand'}),('Yola','yola/yola.glb',None),('Mixamo','lab/xbot.glb',None),('Quaternius','lab/ual.glb',None)]; clips=[]
    import re
    for who,f,pick in SRC:
        g=G(f); miss=[b for b in BN if b not in g.name and not b.endswith(('4','_End'))]; print(f,'joints matched',len(g.name),'missing',miss)
        for an in g.j['animations']:
            if pick and an['name'] not in pick: continue
            nm=(pick or {}).get(an['name'],an['name']); T,q,hp,hb,face=fit(g,an,fix=FIX if who=='Yola' else None); clips.append(dict(name=nm,src=who,T=T,q=q,hip=hp/hb,face=face)); 
            if len(clips)%25==1 or abs(face[0]-1)>.1: print('  ',nm,'faces %s'%face.round(2),'hips %.2f..%.2f of standing height, drift %.2f'%((hp/hb)[:,1].min(),(hp/hb)[:,1].max(),np.linalg.norm((hp[-1]-hp[0])/hb)))
    out=b'';views=[];accs=[]
    def put(a,t,norm=False,mm=False):
        global out
        c=a.tobytes(); views.append({'buffer':0,'byteOffset':len(out),'byteLength':len(c)}); out+=c+b'\0'*(-len(c)%4); d={'bufferView':len(views)-1,'componentType':{np.dtype('f4'):5126,np.dtype('i2'):5122}[a.dtype],'count':len(a),'type':t}; 
        if norm: d['normalized']=True
        if mm: d['min']=[float(a.min())]; d['max']=[float(a.max())]
        accs.append(d); return len(accs)-1
    an=[]
    for c in clips:
        ti=put(c['T'].astype('f4'),'SCALAR',mm=True); S=[];Ch=[]
        for b in BN:
            if b.endswith(('4','_End')): continue
            q=c['q'][b]; S.append({'input':ti,'output':put(np.round(q*32767).astype('i2'),'VEC4',True),'interpolation':'LINEAR'}) if np.ptp(q,axis=0).max()>2e-4 else S.append({'input':put(np.array([0],'f4'),'SCALAR',mm=True),'output':put(np.round(q[:1]*32767).astype('i2'),'VEC4',True),'interpolation':'LINEAR'}); Ch.append({'sampler':len(S)-1,'target':{'node':BN.index(b),'path':'rotation'}})
        S.append({'input':ti,'output':put(c['hip'].astype('f4'),'VEC3'),'interpolation':'LINEAR'}); Ch.append({'sampler':len(S)-1,'target':{'node':0,'path':'translation'}}); an.append({'name':c['src']+'|'+c['name'],'samplers':S,'channels':Ch})
    nodes=[{'name':'mixamorig:'+b,**({'children':[BN.index(k) for k in BN if PAR.get(k)==b]} if any(PAR.get(k)==b for k in BN) else {})} for b in BN]; J={'asset':{'version':'2.0','generator':'Uprising moves.py; hip places are in units of each hero\'s own hip height'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':nodes,'animations':an,'accessors':accs,'bufferViews':views,'buffers':[{'byteLength':len(out)}]}; js=json.dumps(J,separators=(',',':')).encode(); js+=b' '*(-len(js)%4); open('rig/v2/moves.glb','wb').write(b'glTF'+struct.pack('<II',2,28+len(js)+len(out))+struct.pack('<I',len(js))+b'JSON'+js+struct.pack('<I',len(out))+b'BIN\0'+out); print(len(clips),'clips',(28+len(js)+len(out))>>10,'KB')
