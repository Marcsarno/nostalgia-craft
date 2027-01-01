import json,struct,io,numpy as np
from PIL import Image
TALL=dict(dave=1.8288,aaron=1.7526,chris=1.8542,marc=1.8974)
def load(name):
    raw=open(f'../heroes/{name}.glb','rb').read(); n=struct.unpack('<I',raw[12:16])[0]; J=json.loads(raw[20:20+n]); B=raw[28+n:]
    CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}; NC={'SCALAR':1,'VEC2':2,'VEC3':3}
    def acc(i):
        a=J['accessors'][i]; v=J['bufferViews'][a['bufferView']]; t=CT[a['componentType']]; k=NC[a['type']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); st=v.get('byteStride',0) or k*t().itemsize
        return np.ndarray((a['count'],k),t,B,o,(st,t().itemsize)).copy()
    p=J['meshes'][0]['primitives'][0]['attributes']; P,N,UV=[acc(p[k]).astype(float) for k in('POSITION','NORMAL','TEXCOORD_0')]; I=acc(J['meshes'][0]['primitives'][0]['indices']).ravel().astype(int).reshape(-1,3)
    v=J['bufferViews'][J['images'][0]['bufferView']]; jpg=B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]; k=TALL[name]/np.ptp(P[:,1]); y0=P[:,1].min()
    f=lambda a:np.stack([-a[:,2],a[:,1],a[:,0]],1); P=f(P); P[:,1]-=y0; P*=k; N=f(N); N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9); return P,N,UV,I,jpg
def slice_(P,I,ax,v,lim=None):
    d=P[:,ax]-v; t=I[(d[I].min(1)<0)&(d[I].max(1)>0)]; o=[]
    for a in t:
        for i,j in((0,1),(1,2),(2,0)):
            if d[a[i]]*d[a[j]]<0: u=d[a[i]]/(d[a[i]]-d[a[j]]); o.append(P[a[i]]+u*(P[a[j]]-P[a[i]]))
    return np.array(o).reshape(-1,3)
if __name__=='__main__':
    for n in TALL:
        P,N,UV,I,jpg=load(n); print(n,'half width %.3f'%np.ptp(P[:,0]).__truediv__(2),'centre %.4f'%((P[:,0].max()+P[:,0].min())/2),Image.open(io.BytesIO(jpg)).size)
        for x in np.arange(.18,1.0,.04):
            r=[]
            for s in(1,-1):
                q=slice_(P,I,0,s*x); q=q[q[:,1]>1.02] if len(q) else q
                r.append((q[:,1].min(),q[:,1].max(),q[:,2].min(),q[:,2].max()) if len(q) else None)
            if r[0] and r[1]: print('  x %.2f'%x,' '.join('y %.3f-%.3f z %.3f-%.3f |'%a for a in r))
