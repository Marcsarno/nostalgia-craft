# The Mixamo figure with her own weights, joints renamed-in-place to our turned convention so she plays the same clips
import json,struct,numpy as np
from moves import G,Ro,RT,BN,PAR
import sys,io
from PIL import Image
g=G('rig/ref/Michelle.glb'); j=g.j; P=[];N=[];J=[];W=[];I=[];C=[]; T=[]; k=0; sk=j['skins'][0]['joints']; inv={v:n for n,v in g.name.items()}
def up(b):
    while b not in BN: b=next((inv[p] for p in [g.par.get(g.name[b])] if p in inv),'Hips')
    return BN.index(b)
slot=np.array([up(inv[i]) if i in inv else 0 for i in sk])
for m in j['meshes']:
    for p in m['primitives']:
        a=p['attributes']; x=g.acc(a['POSITION']); P.append(x); N.append(g.acc(a['NORMAL'])); J.append(slot[g.acc(a['JOINTS_0']).astype(int)]); W.append(g.acc(a['WEIGHTS_0'])); I.append(g.acc(p['indices']).ravel()+k); k+=len(x); T.append(g.acc(a['TEXCOORD_0'])); C.append(np.tile((.42,.46,.5) if p['material'] else (.78,.8,.82),(len(x),1)))
P,N,J,W,I,C,T=[np.concatenate(v) for v in(P,N,J,W,I,C,T)]; B0=g.bind[g.name['Hips']]; print('raw',P.min(0),P.max(0)); c={b:g.bind[g.name[b]][:3,3] for b in BN if b in g.name}
s=1 
if np.ptp([v[1] for v in c.values()])>10: s=.01
mesh=np.ptp(P,0).max(); bones=np.ptp([v[1] for v in c.values()]); print('mesh size',mesh,'bones tall',bones)
# bones and skin in the same units: where each joint is, from the skin's own matrices
sc=mesh/bones if bones/mesh>2 or bones/mesh<.5 else 1
up_=c['Neck']-c['Hips']
if abs(up_[1])<abs(up_[2]): # the skin is stored lying down
    f=lambda a:np.stack([a[:,0],a[:,2],-a[:,1]],1); c={b:f(v[None])[0] for b,v in c.items()}; P=f(P); N=f(N)
M=[]
c={b:v.copy() for b,v in c.items()}; y0=P[:,1].min(); 
for v in c.values(): v[1]-=y0
P[:,1]-=y0
nodes=[{'name':'figure','mesh':0,'skin':0}]; ib=[]
for i,b in enumerate(BN):
    p=c.get(b); q=RT[b]; pa=PAR.get(b); t=p if not pa else RT[pa].inv().apply(p-c[pa]); r=(q if not pa else RT[pa].inv()*q).as_quat(); n={'name':'mixamorig:'+b,'translation':t.tolist(),'rotation':r.tolist()}; ch=[BN.index(k)+1 for k in BN if PAR.get(k)==b]; 
    if ch: n['children']=ch
    nodes.append(n); m=np.eye(4); m[:3,:3]=q.as_matrix(); m[:3,3]=p; ib.append(np.linalg.inv(m).T)
out=b'';views=[];accs=[]
def put(a,t,mm=False):
    global out
    b=a.tobytes(); views.append({'buffer':0,'byteOffset':len(out),'byteLength':len(b)}); out+=b+b'\0'*(-len(b)%4); d={'bufferView':len(views)-1,'componentType':{'f4':5126,'u2':5123,'u4':5125}[a.dtype.str[1:]],'count':len(a),'type':t}
    if mm: d['min']=a.min(0).tolist(); d['max']=a.max(0).tolist()
    accs.append(d); return len(accs)-1
W=W/W.sum(1,keepdims=True)
at={'POSITION':put(P.astype('f4'),'VEC3',True),'NORMAL':put(N.astype('f4'),'VEC3'),'TEXCOORD_0':put(T.astype('f4'),'VEC2'),'JOINTS_0':put(J.astype('u2'),'VEC4'),'WEIGHTS_0':put(W.astype('f4'),'VEC4')}; ix=put(I.astype('u4').reshape(-1,1),'SCALAR'); ibm=put(np.array(ib).reshape(-1,16).astype('f4'),'MAT4')
v_=j['bufferViews'][j['images'][j['textures'][j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]['bufferView']]; im=Image.open(io.BytesIO(g.B[v_.get('byteOffset',0):v_.get('byteOffset',0)+v_['byteLength']])).convert('RGB').resize((1024,1024)); bo=io.BytesIO(); im.save(bo,'JPEG',quality=85); views.append({'buffer':0,'byteOffset':len(out),'byteLength':len(bo.getvalue())}); out+=bo.getvalue()+b'\0'*(-len(bo.getvalue())%4); iv=len(views)-1
D={'images':[{'bufferView':iv,'mimeType':'image/jpeg'}],'textures':[{'source':0}],'asset':{'version':'2.0'},'scene':0,'scenes':[{'nodes':[0,1]}],'nodes':nodes,'meshes':[{'primitives':[{'attributes':at,'indices':ix,'material':0}]}],'materials':[{'pbrMetallicRoughness':{'metallicFactor':0,'roughnessFactor':.9,'baseColorTexture':{'index':0}}}],'skins':[{'joints':list(range(1,len(BN)+1)),'inverseBindMatrices':ibm,'skeleton':1}],'accessors':accs,'bufferViews':views,'buffers':[{'byteLength':len(out)}]}
js=json.dumps(D,separators=(',',':')).encode(); js+=b' '*(-len(js)%4); open('rig/v2/mixamo.glb','wb').write(b'glTF'+struct.pack('<II',2,28+len(js)+len(out))+struct.pack('<I',len(js))+b'JSON'+js+struct.pack('<I',len(out))+b'BIN\0'+out); print('figure',len(P),'points',len(I)//3,'triangles',(len(out)>>10),'KB; tall',np.ptp(P[:,1]), {b:c[b].round(3).tolist() for b in('Hips','LeftArm','LeftForeArm','LeftHand','LeftUpLeg','LeftLeg','LeftFoot')})
