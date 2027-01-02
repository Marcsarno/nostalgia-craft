# Packs the cleaned-up level pieces for the game: python3 -I tools/pieces.py <pack folder with PC and Mobile> <used.json: {level: [kind, ...]}> <out folder>
# One file per level and edition, in the same form as tools/pack.py makes: <out>/<edition>/<level>-pieces.glb. Each named child stays one breakable part.
import sys,os,json,glob,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import pack
SET={'street':'1-neighborhood','bowl':'2-bowling-alley','ware':'3-warehouse','factory':'4-robot-factory','core':'5-server-room'}
ELSE={'bowl':'57431','core':'47321','factory':'57321','ware':'74521','street':'73425'} # where to look when the level's own set doesn't have it
PAINT={('bowl','Aisle-Door'):{(0x56,0x62,0x9c):(0xf6,0xe6,0xff)}} # the hall's own doors are pale, the server room's are not
def repaint(ps,how):
    for p in ps:
        for a,b in how.items(): p['C'][(p['C'][:,:3]==a).all(1),:3]=b
    return ps
def parts(f):
    j,B=pack.load(f); out=[]
    def walk(i,M):
        n=j['nodes'][i]; T=np.eye(4); T[:3,:3]=pack.rot(n.get('rotation',[0,0,0,1]))*np.array(n.get('scale',[1,1,1])); T[:3,3]=n.get('translation',[0,0,0]); M=M@T
        if 'mesh' in n:
            got={}
            for p in j['meshes'][n['mesh']]['primitives']:
                m=j['materials'][p['material']]; P=pack.acc(j,B,p['attributes']['POSITION'])@M[:3,:3].T; N=pack.acc(j,B,p['attributes']['NORMAL'])@np.linalg.inv(M[:3,:3]); N/=np.linalg.norm(N,axis=1)[:,None]+1e-9
                h=m['name'].split('_')[-1]; h=h if len(h)==6 and all(c in '0123456789abcdef' for c in h) else None; f=m['pbrMetallicRoughness']['baseColorFactor'][:3]; rgb=[int(h[k:k+2],16) for k in(0,2,4)] if h else [round((12.92*c if c<=.0031308 else 1.055*c**(1/2.4)-.055)*255) for c in f]
                C=np.zeros((len(P),4)); C[:,:3]=rgb; C[:,3]=255 if any(m.get('emissiveFactor',[0])) else 0
                g=got.setdefault(m.get('alphaMode')=='BLEND',dict(P=[],N=[],C=[],I=[],n=0)); g['I'].append(pack.acc(j,B,p['indices']).ravel().astype(np.uint32)+g['n']); g['n']+=len(P); g['P'].append(P); g['N'].append(N); g['C'].append(C)
            x=n.get('extras',{})
            for gl,g in got.items(): out.append(dict(name=n['name']+('_glass' if gl else ''),at=M[:3,3],P=np.concatenate(g['P']),N=np.concatenate(g['N']),C=np.concatenate(g['C']),I=np.concatenate(g['I']),glass=gl,role=x.get('role'),detach=True,col=x.get('collider')))
        for c in n.get('children',[]): walk(c,M)
    for r in j['scenes'][0]['nodes']: walk(r,np.eye(4))
    return out
kit,lists,out=sys.argv[1:4]; used=json.load(open(lists)); dirs={os.path.basename(d)[0]:d for d in glob.glob(f'{kit}/PC/*')}
for ed in('Mobile','PC'):
    for lv,own in SET.items():
        props={}; near=lambda d:f'{kit}/{ed}/{d}'
        for f in sorted(glob.glob(near(own)+'/*.glb')): props[os.path.basename(f)[:-4]]=parts(f)
        for k in('Wall','Window','Doorway'): props[k]=parts(near('6-walls')+f'/{k}_{own[2:]}.glb')
        for k in used[lv]:
            if k in('Studs','Rail'): props[k]=parts(near('6-walls')+f'/{k}.glb')
            elif k not in props:
                f=next((g for d in ELSE[lv] for g in[near(os.path.basename(dirs[d]))+f'/{k}.glb'] if os.path.exists(g)),None)
                if f: props[k]=repaint(parts(f),PAINT.get((lv,k),{}))
        os.makedirs(f'{out}/{ed.lower()}',exist_ok=True); t,s=pack.write(props,f'{out}/{ed.lower()}/{lv}-pieces.glb'); print(ed,lv,len(props),'props',t,'triangles','%.2f MB'%(s/1e6))
