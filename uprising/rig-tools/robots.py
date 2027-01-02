# Puts Marc's robots on the same 65-joint skeleton as the heroes, so they play the same recorded moves.
# python3 -I robots.py <Marc's PC weapon folder> <his robot .blend folder> <out folder> <marc.glb> [robots]
# His parts are rigid: every point follows one bone. So each part is only turned into the T pose, never bent. Also writes robots.json: where the weapon sits, the finger turns and where the hands belong.
import bpy,sys,json,os,struct,io,zlib
import numpy as np
from mathutils import Matrix
SRC,BOTS,OUT,HERO=sys.argv[1:5]; C=np.array([[1,0,0],[0,0,1],[0,-1,0]],float)
JOBS={'sentinel':(None,'Sentinel',[]),'relay':('W01-Pulse-Pistol','Relay',[('Pulse Pistol','Pulse-Pistol','Hand.L')]),'ranger':('W02-Arc-Rifle','Ranger',[('Arc Rifle','Sniper-Rifle','Hand.R')]),'patrol':('W03-Scattergun','Patrol',[('Scattergun','Scattergun','Hand.R')]),
'breaker':('A02-Hydraulic-Crusher','Breaker',[('Hydraulic Crusher','Hydraulic-Crusher','Forearm.L')]),'barricade':('M00','Barricade',[('Arm Mounted Chainsaw','Arm-Mounted-Chainsaw','Forearm.L'),('Riot Shield','Riot-Shield','Hand.R')]),'bulwark':('M05-Chest-Cannon','Bulwark',[('Chest Cannon','Chest-Cannon','Torso')])}
# ---------- the heroes' skeleton: names, parents, how each joint is turned in the T pose, and which way each bone points
b=open(HERO,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; g=json.loads(b[20:20+n]); raw=b[28+n:]; sk=g['skins'][0]; a=g['accessors'][sk['inverseBindMatrices']]; v=g['bufferViews'][a['bufferView']]; IB=np.frombuffer(raw,'f4',a['count']*16,v.get('byteOffset',0)).reshape(-1,4,4).transpose(0,2,1)
NAMES=[g['nodes'][j]['name'].split(':')[-1] for j in sk['joints']]; par={c:i for i,x in enumerate(g['nodes']) for c in x.get('children',[])}; PAR={NAMES[i]:(NAMES[sk['joints'].index(par[j])] if par.get(j) in sk['joints'] else None) for i,j in enumerate(sk['joints'])}
RB={};HP={}
for i,nm in enumerate(NAMES): m=np.linalg.inv(IB[i]); RB[nm]=m[:3,:3]; HP[nm]=m[:3,3]
MAP={'Pelvis':'Hips','Torso':'Spine2','Neck':'Neck','Head':'Head'}
for s,S in(('L','Left'),('R','Right')):
    MAP.update({f'Thigh.{s}':S+'UpLeg',f'Shin.{s}':S+'Leg',f'Foot.{s}':S+'Foot',f'Upper arm.{s}':S+'Arm',f'Forearm.{s}':S+'ForeArm',f'Hand.{s}':S+'Hand',f'Thumb.1.{s}':S+'HandThumb1',f'Thumb.2.{s}':S+'HandThumb2'})
    for a_,b_ in(('Index','Index'),('Middle','Middle'),('Ring','Ring'),('Little','Pinky')): MAP.update({f'{a_}.{k}.{s}':f'{S}Hand{b_}{k}' for k in(1,2,3)})
NEXT={'UpLeg':'Leg','Leg':'Foot','Arm':'ForeArm','ForeArm':'Hand','Hand':'HandMiddle1'}
def toward(nm): # the way this bone points in the heroes' T pose
    side=nm[:4] if nm.startswith('Left') else nm[:5]; rest=nm[len(side):]; k=side+NEXT[rest] if rest in NEXT else nm[:-1]+str(int(nm[-1])+1); d=HP[k]-HP[nm]; return d/np.linalg.norm(d)
def minrot(a,b):
    a=a/np.linalg.norm(a); c=a@b; v=np.cross(a,b); K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]); return np.eye(3)+K+K@K/(1+c)
def quat(R):
    q=Matrix(R.tolist()).to_quaternion(); return[q.x,q.y,q.z,q.w]
def ortho(M): u,_,w=np.linalg.svd(M); return u@w
def look(m):
    if not m or not m.node_tree: return(.5,.5,.5),(0,0,0)
    p=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'); i=p.inputs; e=i['Emission Strength'].default_value
    assert not i['Base Color'].links,m.name
    return tuple(i['Base Color'].default_value[:3]),tuple(min(1,c*min(1,e)) for c in i['Emission Color'].default_value[:3])
def png(row): # one row of colors, 4 pixels each
    srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.maximum(c,1e-9)**(1/2.4)-.055); px=(np.clip(srgb(np.array(row)),0,1)*255+.5).astype('u1').repeat(4,0); w=len(px); d=b''.join(b'\0'+px.tobytes() for _ in range(4)); ch=lambda t,x:struct.pack('>I',len(x))+t+x+struct.pack('>I',zlib.crc32(t+x)); return b'\x89PNG\r\n\x1a\n'+ch(b'IHDR',struct.pack('>IIBBBBB',w,4,8,2,0,0,0))+ch(b'IDAT',zlib.compress(d,9))+ch(b'IEND',b'')
def col9(R): return[round(float(x),5) for x in R.T.ravel()]
def col16(R,p): m=np.eye(4); m[:3,:3]=R; m[:3,3]=p; return[round(float(x),5) for x in m.T.ravel()]
out={}; op=lambda f:bpy.ops.wm.open_mainfile(filepath=f,load_ui=False,use_scripts=False)
for k in sys.argv[5:] or JOBS:
    scene,body,gear=JOBS[k]; shield=None
    if k=='barricade': # as in arm.py: chainsaw arm from his scene, and the shield arm as a mirror of Patrol's
        op(f'{SRC}/Equipped/W09-Riot-Shield.blend'); r=bpy.data.objects['Patrol rig']; F=Matrix.Diagonal((-1,1,1,1)); pose={x.name[:-1]+'R':F@x.matrix@F for x in r.pose.bones if x.name.endswith('.L') and not x.name.startswith(('Thigh','Shin','Foot'))}; shield=F@bpy.data.objects['Riot Shield'].matrix_world@F; hand=F@r.pose.bones['Hand.L'].matrix@F
        op(f'{SRC}/Equipped/A06-Arm-Mounted-Chainsaw.blend'); r=bpy.data.objects['Barricade rig']
        for nm in sorted(pose,key=lambda q:len(r.pose.bones[q].parent_recursive)): x=r.pose.bones[nm]; bpy.context.view_layer.update(); at=x.matrix.translation.copy(); x.matrix=Matrix.Translation(at)@pose[nm].to_quaternion().to_matrix().to_4x4()
        bpy.context.view_layer.update(); h=r.pose.bones['Hand.R'].matrix; shield=Matrix.Translation(h.translation-hand.translation)@shield
    else: op(f'{SRC}/Equipped/{scene}.blend' if scene else f'{BOTS}/{body}.blend')
    o=bpy.data.objects[body]; arm=next(m.object for m in o.modifiers if m.type=='ARMATURE'); AW=np.array(arm.matrix_world); wm=lambda M:AW@np.array(M)
    rest={x.name:wm(x.bone.matrix_local) for x in arm.pose.bones}; posed={x.name:wm(x.matrix) for x in arm.pose.bones}; tail={x.name:(AW@np.array([*x.bone.tail_local,1]))[:3] for x in arm.pose.bones}
    J={x:C@rest[x][:3,3] for x in rest}; T={x:C@tail[x] for x in rest}; Q={x:C@ortho(posed[x][:3,:3])@ortho(rest[x][:3,:3]).T@C.T for x in rest}; PP={x:C@posed[x][:3,3] for x in rest}; up={x.name:(x.parent.name if x.parent else None) for x in arm.data.bones}
    order=sorted(rest,key=lambda x:len(arm.data.bones[x].parent_recursive)); D={};P={}
    for x in order:
        p=up[x]; Dp=D[p] if p else np.eye(3); P[x]=J[x] if not p else P[p]+Dp@(J[x]-J[p])
        if x.startswith('Foot'): D[x]=np.eye(3)
        elif MAP[x] in('Hips','Spine2','Neck','Head'): D[x]=Dp
        else: D[x]=minrot(Dp@(T[x]-J[x]),toward(MAP[x]))@Dp
    # mesh at rest, 4,000 triangles, each point on its one bone
    for m in o.modifiers: m.show_viewport=False
    bpy.context.view_layer.update(); me=o.data.copy(); ob=bpy.data.objects.new('t',me); bpy.context.scene.collection.objects.link(ob)
    for vg in o.vertex_groups: ob.vertex_groups.new(name=vg.name)
    tri=sum(len(p.vertices)-2 for p in me.polygons); d=ob.modifiers.new('d','DECIMATE'); d.ratio=min(1,5000/tri); d.use_collapse_triangulate=True; bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(ob.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg); OW=np.array(o.matrix_world)
    V=np.array([x.co[:] for x in me.vertices]); V=(OW[:3,:3]@V.T).T+OW[:3,3]; V=V@C.T; grp=[ob.vertex_groups[max(x.groups,key=lambda q:q.weight).group].name for x in me.vertices]
    V=np.array([P[q]+D[q]@(x-J[q]) for x,q in zip(V,grp)]); low=V[:,1].min(); V[:,1]-=low; P={x:y-[0,low,0] for x,y in P.items()}
    # joints the robot does not have: spine pieces sit at his waist, collarbones just inside the shoulder, toes on the sole
    Z={MAP[x]:P[x] for x in P}; w=P['Torso']; Z['Spine']=w-[0,.02,0]; Z['Spine1']=w-[0,.01,0]; Z['HeadTop_End']=Z['Head']+[0,.2,0]
    for s,S,sg in(('L','Left',1),('R','Right',-1)):
        Z[S+'Shoulder']=Z[S+'Arm']-[sg*.05,0,0]; f=np.array([c==f'Foot.{s}' for c in grp]); F_=V[f]; z1=F_[:,2].max(); an=Z[S+'Foot']; Z[S+'ToeBase']=np.array([an[0],.03,an[2]+(z1-an[2])*.6]); Z[S+'Toe_End']=np.array([an[0],.03,z1])
        for nm in NAMES: # fingers a robot lacks, and every fingertip
            if nm.startswith(S) and nm not in Z: Z[nm]=Z[PAR[nm]]+RB[PAR[nm]]@(RB[PAR[nm]].T@(HP[nm]-HP[PAR[nm]])) if PAR[nm] in Z else Z[S+'ForeArm']
    JI={nm:i for i,nm in enumerate(NAMES)}; ix=np.array([JI[MAP[q]] for q in grp]); used=[look(m) for m in me.materials]; N=len(used)
    # one point per corner color
    key={};vo=[];io_=[]
    for p in me.polygons:
        q=list(p.vertices)
        for t in range(1,len(q)-1):
            for c in(q[0],q[t],q[t+1]):
                kk=(c,p.material_index)
                if kk not in key: key[kk]=len(vo); vo.append(kk)
                io_.append(key[kk])
    pts=np.array([V[c] for c,_ in vo],'f4'); uv=np.array([((m*4+2)/(N*4),.5) for _,m in vo],'f4'); ji=np.zeros((len(vo),4),'u1'); ji[:,0]=[ix[c] for c,_ in vo]; jw=np.zeros((len(vo),4),'u1'); jw[:,0]=255; ia=np.array(io_,'u2')
    buf=b'';views=[];acc=[]
    def put(a,t=None,mm=False,norm=False):
        global buf
        x=a if t is None else a.tobytes(); views.append({'buffer':0,'byteOffset':len(buf),'byteLength':len(x)}); buf+=x+b'\0'*(-len(x)%4)
        if t is None: return len(views)-1
        d={'bufferView':len(views)-1,'componentType':{'f4':5126,'u2':5123,'u1':5121}[a.dtype.str[1:]],'count':len(a),'type':t}
        if mm: d['min']=a.min(0).tolist(); d['max']=a.max(0).tolist()
        if norm: d['normalized']=True
        acc.append(d); return len(acc)-1
    at={'POSITION':put(pts,'VEC3',True),'TEXCOORD_0':put(uv,'VEC2'),'JOINTS_0':put(ji,'VEC4'),'WEIGHTS_0':put(jw,'VEC4',norm=True)}; ii=put(ia,'SCALAR'); ib=np.zeros((65,4,4),'f4')
    for i,nm in enumerate(NAMES): m=np.eye(4); m[:3,:3]=RB[nm].T; m[:3,3]=-RB[nm].T@Z[nm]; ib[i]=m.T
    im=[put(png([u[j] for u in used])) for j in(0,1)]; bi=put(ib.reshape(-1,16),'MAT4'); nodes=[{'name':k,'mesh':0,'skin':0}]
    for nm in NAMES:
        p=PAR[nm]; d={'name':'mixamorig:'+nm,'translation':[float(x) for x in(Z[nm] if p is None else RB[p].T@(Z[nm]-Z[p]))],'rotation':quat(ortho(RB[nm] if p is None else RB[p].T@RB[nm])),'extras':{'bind':[round(x,6) for x in quat(ortho(RB[nm]))]}}; ch=[1+JI[c] for c in NAMES if PAR[c]==nm]
        if ch: d['children']=ch
        nodes.append(d)
    G={'asset':{'version':'2.0','generator':'Uprising robots.py'},'scene':0,'scenes':[{'nodes':[0,1]}],'nodes':nodes,'meshes':[{'primitives':[{'attributes':at,'indices':ii,'material':0}]}],'skins':[{'joints':list(range(1,66)),'inverseBindMatrices':bi,'skeleton':1}],'images':[{'bufferView':x,'mimeType':'image/png'} for x in im],'samplers':[{'magFilter':9728,'minFilter':9728}],'textures':[{'source':0,'sampler':0},{'source':1,'sampler':0}],'materials':[{'name':k,'emissiveFactor':[1,1,1],'emissiveTexture':{'index':1},'pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':.9}}],'accessors':acc,'bufferViews':views,'buffers':[{'byteLength':len(buf)}]}
    js=json.dumps(G).encode(); js+=b' '*(-len(js)%4); open(f'{OUT}/{k}.glb','wb').write(b'glTF'+struct.pack('<II',2,28+len(js)+len(buf))+struct.pack('<I',len(js))+b'JSON'+js+struct.pack('<I',len(buf))+b'BIN\0'+buf)
    # his fitted pose, told in the heroes' joints
    W={MAP[x]:Q[x]@D[x].T@RB[MAP[x]] for x in rest}
    for S in('Left','Right'): W[S+'Shoulder']=Q['Torso']@RB[S+'Shoulder']
    loc=lambda nm:col9(ortho(W[PAR[nm]].T@W[nm])); has=lambda nm:nm in W and PAR[nm] in W
    H={'pose':{nm:loc(nm) for nm in NAMES if has(nm) and nm[:4] in('Left','Righ') and not any(q in nm for q in('Leg','Foot','Toe'))},'fingers':{S:{nm:loc(nm) for nm in NAMES if nm.startswith(S+'Hand') and nm!=S+'Hand' and has(nm)} for S in('Right','Left')},'bone':{},'hand':{},'at':{}}
    for i,(ob_,file,bone) in enumerate(gear):
        M=np.array(shield if ob_=='Riot Shield' and shield is not None else bpy.data.objects[ob_].matrix_world); MR=C@M[:3,:3]@C.T; Mp=C@M[:3,3]; nm=MAP[bone]; H['bone'][file]=[nm]+col16(W[nm].T@MR,W[nm].T@(Mp-PP[bone]))
        if i==0 and bone.startswith('Hand'):
            iv=np.linalg.inv(MR)
            for s,S in(('L','Left'),('R','Right')):
                if f'Index.1.{s}' not in PP: continue
                mid=(PP[f'Index.1.{s}']+PP[f'Ring.1.{s}']+PP[f'Index.3.{s}']+PP[f'Ring.3.{s}'])/4; pt=iv@(mid-Mp)
                if k=='relay' and S=='Right': continue
                H['hand'][S]=col16(iv@W[S+'Hand'],iv@(PP[f'Hand.{s}']-Mp)); H['at'][S]=[round(float(x),4) for x in pt]
                if S=='Left': H['palm']=[round(float(x),4) for x in W['LeftHand'].T@(mid-PP['Hand.L'])]
    if k=='relay': H['main']='Left'
    out[k]=H; print(k,'triangles',len(ia)//3,'points',len(pts),os.path.getsize(f'{OUT}/{k}.glb')//1024,'KB height',round(float(V[:,1].max()),2),'moved up',round(-float(low),3),{a:round(float(np.linalg.norm(P[f'Upper arm.{a}']-P[f'Hand.{a}'])),2) for a in'LR' if f'Hand.{a}' in P})
json.dump(out,open(f'{OUT}/robots.json','w'),separators=(',',':'))
