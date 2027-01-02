import json,struct,numpy as np
CT={5121:'u1',5123:'u2',5125:'u4',5126:'f4'};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def rig(h,base='/home/user/nostalgia-craft/uprising/rig-viewer/models/'):
    b=open(base+h+'.glb','rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); B=b[20+n+8:]
    def acc(i): a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); k=NC[a['type']]; return np.frombuffer(B,CT[a['componentType']],a['count']*k,o).reshape(-1,k)
    p=j['meshes'][0]['primitives'][0]; A=p['attributes']; s=j['skins'][0]; ib=acc(s['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1).astype(float)
    nm=[j['nodes'][k]['name'].split(':')[-1] for k in s['joints']]; par={}
    for k in s['joints']:
        for c in j['nodes'][k].get('children',[]): par[j['nodes'][c]['name'].split(':')[-1]]=j['nodes'][k]['name'].split(':')[-1]
    im=j['images'][0]; v=j['bufferViews'][im['bufferView']]; jpg=B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]
    W=np.zeros((len(acc(A['POSITION'])),len(nm))); J=acc(A['JOINTS_0']); w=acc(A['WEIGHTS_0'])
    for k in range(4): np.add.at(W,(np.arange(len(W)),J[:,k]),w[:,k])
    st={j['nodes'][k]['name'].split(':')[-1]:j['nodes'][k]['extras'] for k in s['joints']}
    return dict(P=acc(A['POSITION']).astype(float),N=acc(A['NORMAL']).astype(float),UV=acc(A['TEXCOORD_0']).astype(float),IX=acc(p['indices']).reshape(-1,3).astype(int),W=W,BN=nm,PAR=par,BIND={n:np.linalg.inv(ib[i]) for i,n in enumerate(nm)},jpg=jpg,ex=st)
