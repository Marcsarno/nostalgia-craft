# Adds clips from one of Marc's Tripo-rigged figures (Wedding Quest's Rig Lab) to the shared set. Run from the folder that holds rig/v2, like moves.py:
# python3 moves-add.py SOURCE.glb IN-moves.glb OUT-moves.glb Prefix clip=New_name clip=New_name ...
import json,struct,sys,os,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import moves as M
T={'Hip':'Hips','Waist':'Spine','Spine01':'Spine1','Spine02':'Spine2','NeckTwist01':'Neck','Head':'Head'}
for s,S in(('L_','Left'),('R_','Right')):
    T.update({s+'Clavicle':S+'Shoulder',s+'Upperarm':S+'Arm',s+'Forearm':S+'ForeArm',s+'Hand':S+'Hand',s+'Thigh':S+'UpLeg',s+'Calf':S+'Leg',s+'Foot':S+'Foot',s+'ToeBase':S+'ToeBase'})
    for a,b in(('Thumb','Thumb'),('Index','Index'),('Mid','Middle'),('Ring','Ring'),('Pinky','Pinky')):
        for k in(1,2,3): T[f'{s}{a}{k}']=f'{S}Hand{b}{k}'
M.UE.clear(); M.UE.update(T); src,old,out,who=sys.argv[1:5]; pick=dict(a.split('=') for a in sys.argv[5:]); g=M.G(src); print('joints matched',len(g.name))
b=open(old,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; J=json.loads(b[20:20+n]); B=bytearray(b[28+n:][:J['buffers'][0]['byteLength']]); J['animations']=[a for a in J['animations'] if not a['name'].startswith(who+'|')]; BN=M.BN; idx={x['name'].split(':')[1]:i for i,x in enumerate(J['nodes'])}
def put(a,t,norm=False,mm=False):
    B.extend(b'\0'*(-len(B)%4)); c=a.tobytes(); J['bufferViews'].append({'buffer':0,'byteOffset':len(B),'byteLength':len(c)}); B.extend(c); d={'bufferView':len(J['bufferViews'])-1,'componentType':5126 if a.dtype==np.float32 else 5122,'count':len(a),'type':t}
    if norm: d['normalized']=True
    if mm: d['min']=[float(a.min())]; d['max']=[float(a.max())]
    J['accessors'].append(d); return len(J['accessors'])-1
for an in g.j['animations']:
    if an['name'] not in pick: continue
    t,q,hp,hb,face=M.fit(g,an); hp=hp/hb; ti=put(t.astype('f4'),'SCALAR',mm=True); S=[]; C=[]
    for k in BN:
        if k.endswith(('4','_End')): continue
        S.append({'input':ti,'output':put(np.round(q[k]*32767).astype('i2'),'VEC4',True),'interpolation':'LINEAR'}); C.append({'sampler':len(S)-1,'target':{'node':idx[k],'path':'rotation'}})
    S.append({'input':ti,'output':put(hp.astype('f4'),'VEC3'),'interpolation':'LINEAR'}); C.append({'sampler':len(S)-1,'target':{'node':idx['Hips'],'path':'translation'}}); J['animations'].append({'name':who+'|'+pick[an['name']],'samplers':S,'channels':C})
    print(pick[an['name']],'%.2f s, faces %s, hips %.2f..%.2f of standing height, travels %.2f'%(t[-1],face.round(2),hp[:,1].min(),hp[:,1].max(),np.linalg.norm(hp[-1]-hp[0])))
B.extend(b'\0'*(-len(B)%4)); J['buffers']=[{'byteLength':len(B)}]; js=json.dumps(J,separators=(',',':')).encode(); js+=b' '*(-len(js)%4); open(out,'wb').write(b'glTF'+struct.pack('<II',2,28+len(js)+len(B))+struct.pack('<I',len(js))+b'JSON'+js+struct.pack('<I',len(B))+b'BIN\0'+B); print(len(J['animations']),'clips',(28+len(js)+len(B))>>10,'KB')
