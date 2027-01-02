# Packs Marc's level kit for the game: python3 -I tools/pack.py <kit folder with PC and Mobile> <levels.json: {level: [prop, ...]}> <out folder>
# Each level gets one file per edition. Same parts, names, joints and roles as his models. Colors move from the palette picture into the points, so one material draws everything.
import json,struct,sys,os,io,numpy as np
from PIL import Image
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}; Q=.0006
def load(f):
    b=open(f,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; return json.loads(b[20:20+n]),b[28+n:]
def acc(j,B,i):
    a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; t=CT[a['componentType']]; k=NC[a['type']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); st=v.get('byteStride') or k*t().itemsize
    r=np.ndarray((a['count'],k),t,B,o,(st,t().itemsize)).astype(np.float64); return r/{np.int8:127,np.int16:32767,np.uint8:255,np.uint16:65535}[t] if a.get('normalized') else r
def rot(q):
    x,y,z,w=q; return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def img(j,B,k):
    im=j['images'][j['textures'][k]['source']]; v=j['bufferViews'][im['bufferView']]; return np.array(Image.open(io.BytesIO(B[v.get('byteOffset',0):][:v['byteLength']])).convert('RGB'))
def prop(f):
    j,B=load(f); out=[]; pics={}
    def walk(i,M):
        n=j['nodes'][i]; T=np.eye(4); T[:3,:3]=rot(n.get('rotation',[0,0,0,1]))*np.array(n.get('scale',[1,1,1])); T[:3,3]=n.get('translation',[0,0,0]); M=M@T
        if 'mesh' in n:
            for p in j['meshes'][n['mesh']]['primitives']:
                m=j['materials'][p.get('material',0)]; P=acc(j,B,p['attributes']['POSITION'])@M[:3,:3].T; N=acc(j,B,p['attributes']['NORMAL'])@np.linalg.inv(M[:3,:3]); N/=np.linalg.norm(N,axis=1)[:,None]+1e-9; I=acc(j,B,p['indices']).ravel().astype(np.uint32); pb=m.get('pbrMetallicRoughness',{}); C=np.zeros((len(P),4)); gl=m.get('alphaMode')=='BLEND'
                if 'baseColorTexture' in pb:
                    k=pb['baseColorTexture']['index']
                    if k not in pics: pics[k]=(img(j,B,k),img(j,B,m['emissiveTexture']['index']) if 'emissiveTexture' in m else None)
                    b,e=pics[k]; uv=acc(j,B,p['attributes']['TEXCOORD_0']); s=b.shape; x=np.clip((uv[:,0]%1*s[1]).astype(int),0,s[1]-1); y=np.clip((uv[:,1]%1*s[0]).astype(int),0,s[0]-1); C[:,:3]=b[y,x]
                    if e is not None: y2=np.clip((uv[:,1]%1*e.shape[0]).astype(int),0,e.shape[0]-1); x2=np.clip((uv[:,0]%1*e.shape[1]).astype(int),0,e.shape[1]-1); ee=e[y2,x2].astype(float); on=ee.max(1)>20; C[on,:3]=np.maximum(C[on,:3],ee[on]); C[on,3]=255
                else:
                    c=pb.get('baseColorFactor',[1,1,1,1]); C[:]=[*(np.array(c[:3])**(1/2.2)*255),c[3]*255]
                x=n.get('extras',{}); out.append(dict(name=n.get('name',''),at=M[:3,3],P=P,N=N,C=C,I=I,glass=gl,role=x.get('role'),detach=bool(x.get('detach')),col=x.get('collider')))
        for c in n.get('children',[]): walk(c,M)
    for r in j['scenes'][0]['nodes']: walk(r,np.eye(4))
    return out
def write(props,f):
    buf=bytearray(); J=dict(asset=dict(version='2.0',generator='uprising pack'),extensionsUsed=['KHR_mesh_quantization'],extensionsRequired=['KHR_mesh_quantization'],scene=0,scenes=[dict(nodes=[])],nodes=[],meshes=[],accessors=[],bufferViews=[],buffers=[{}]); tri=0
    def view(a,t):
        while len(buf)%4: buf.append(0)
        o=len(buf); buf.extend(a.tobytes()); J['bufferViews'].append(dict(buffer=0,byteOffset=o,byteLength=a.nbytes,target=t)); return len(J['bufferViews'])-1
    def ac(a,ct,ty,t,**k): J['accessors'].append(dict(bufferView=view(a,t),componentType=ct,count=k.pop('count',len(a)),type=ty,**k)); return len(J['accessors'])-1
    for name,parts in props.items():
        kids=[]
        for p in parts:
            pi=np.zeros((len(p['P']),4),np.int16); pi[:,:3]=np.clip(np.round(p['P']/Q),-32767,32767); ni=np.zeros((len(pi),4),np.int8); ni[:,:3]=np.round(p['N']*127); ci=np.round(p['C']).astype(np.uint8)
            al=np.concatenate([pi.view(np.uint8).reshape(len(pi),-1),ni.view(np.uint8).reshape(len(pi),-1),ci],1); u,inv=np.unique(al,axis=0,return_inverse=True); pi=u[:,:8].copy().view(np.int16).reshape(-1,4); ni=u[:,8:12].copy().view(np.int8).reshape(-1,4); ci=u[:,12:16].copy(); idx=inv.ravel()[p['I']].astype(np.uint16 if len(u)<65535 else np.uint32); tri+=len(idx)//3
            def acs(a,ct,norm,stride,cnt): # vec3 with padding
                v=view(a,34962); J['bufferViews'][v]['byteStride']=stride; d=dict(bufferView=v,componentType=ct,count=cnt,type='VEC3'); d.update(dict(normalized=True) if norm else {}); J['accessors'].append(d); return len(J['accessors'])-1
            a=acs(pi,5122,False,8,len(u)); J['accessors'][a].update(min=pi[:,:3].min(0).tolist(),max=pi[:,:3].max(0).tolist()); b=acs(ni,5120,True,4,len(u)); c=ac(ci,5121,'VEC4',34962,normalized=True); i=ac(idx,5123 if idx.dtype==np.uint16 else 5125,'SCALAR',34963,count=len(idx))
            J['meshes'].append(dict(primitives=[dict(attributes=dict(POSITION=a,NORMAL=b,COLOR_0=c),indices=i)])); J['nodes'].append(dict(name=p['name'],mesh=len(J['meshes'])-1,translation=[round(float(x),4) for x in p['at']],scale=[Q]*3,extras=dict(role=p['role'],detach=p['detach'],collider=p['col'],glass=p['glass']))); kids.append(len(J['nodes'])-1)
        J['nodes'].append(dict(name=name,children=kids)); J['scenes'][0]['nodes'].append(len(J['nodes'])-1)
    while len(buf)%4: buf.append(0)
    J['buffers'][0]['byteLength']=len(buf); js=json.dumps(J,separators=(',',':')).encode(); js+=b' '*(-len(js)%4); open(f,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(js)+len(buf))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(buf),b'BIN\0')+bytes(buf)); return tri,os.path.getsize(f)
if __name__=='__main__':
    kit,lists,out=sys.argv[1:4]; L=json.load(open(lists)); cache={}
    for ed in('Mobile','PC'):
        for lv,names in L.items():
            props={}
            for n in names:
                if (ed,n) not in cache: cache[ed,n]=prop(f'{kit}/{ed}/{n}.glb')
                props[n]=cache[ed,n]
            os.makedirs(f'{out}/{ed.lower()}',exist_ok=True); t,s=write(props,f'{out}/{ed.lower()}/{lv}.glb'); print(ed,lv,len(props),'props',t,'triangles','%.2f MB'%(s/1e6))
