# Poses each robot from Marc's fitted scenes and writes the body (4,000 triangles) and where its weapon sits.
import bpy,sys,json,os
from mathutils import Matrix
SRC,OUT=sys.argv[1],sys.argv[2]; C=Matrix(((1,0,0,0),(0,0,1,0),(0,-1,0,0),(0,0,0,1)))
JOBS={'relay':('W01-Pulse-Pistol','Relay',[('Pulse Pistol','Pulse-Pistol')]),'ranger':('W02-Arc-Rifle','Ranger',[('Arc Rifle','Sniper-Rifle')]),
'patrol':('W03-Scattergun','Patrol',[('Scattergun','Scattergun')]),'breaker':('A02-Hydraulic-Crusher','Breaker',[('Hydraulic Crusher','Hydraulic-Crusher')]),
'bulwark':('M05-Chest-Cannon','Bulwark',[('Chest Cannon','Chest-Cannon')]),'barricade':('M00','Barricade',[('Arm Mounted Chainsaw','Arm-Mounted-Chainsaw'),('Riot Shield','Riot-Shield')])}
k=sys.argv[3]; scene,body,gear=JOBS[k]; op=lambda s:bpy.ops.wm.open_mainfile(filepath=f'{SRC}/Equipped/{s}.blend',load_ui=False,use_scripts=False)
if k=='barricade': # chainsaw arm from his own scene; the shield goes in the right hand, as a mirror of the Patrol shield pose
    op('W09-Riot-Shield'); r=bpy.data.objects['Patrol rig']; F=Matrix.Diagonal((-1,1,1,1))
    pose={b.name[:-1]+'R':F@b.matrix@F for b in r.pose.bones if b.name.endswith('.L') and not b.name.startswith(('Thigh','Shin','Foot'))}
    shield=F@bpy.data.objects['Riot Shield'].matrix_world@F; hand=F@r.pose.bones['Hand.L'].matrix@F
    op('A06-Arm-Mounted-Chainsaw'); r=bpy.data.objects['Barricade rig']
    for n in sorted(pose,key=lambda n:len(r.pose.bones[n].parent_recursive)):
        b=r.pose.bones[n]; bpy.context.view_layer.update(); q=pose[n].to_quaternion(); at=b.matrix.translation.copy(); b.matrix=Matrix.Translation(at)@q.to_matrix().to_4x4()
    bpy.context.view_layer.update(); h=r.pose.bones['Hand.R'].matrix; print('hand off by',(h.translation-hand.translation)); shield=Matrix.Translation(h.translation-hand.translation)@shield
else: op(scene); shield=None
o=bpy.data.objects[body]
dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg); me.transform(o.matrix_world)
n=bpy.data.objects.new(k,me); bpy.context.scene.collection.objects.link(n); tri=sum(len(p.vertices)-2 for p in me.polygons)
d=n.modifiers.new('d','DECIMATE'); d.ratio=min(1,4000/tri); d.use_collapse_triangulate=True
dg.update(); flat=bpy.data.meshes.new_from_object(n.evaluated_get(bpy.context.evaluated_depsgraph_get())); n.modifiers.clear(); n.data=flat
def look(m): # base color and glow of a plain material
    if not m or not m.node_tree: return (.5,.5,.5),(0,0,0)
    p=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'); i=p.inputs; e=i['Emission Strength'].default_value
    assert not i['Base Color'].links,m.name
    return tuple(i['Base Color'].default_value[:3]),tuple(min(1,c*min(1,e)) for c in i['Emission Color'].default_value[:3])
import numpy as np
used=[look(m) for m in flat.materials]; N=32; srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.maximum(c,1e-9)**(1/2.4)-.055)
def sheet(name,i):
    px=np.zeros((4,N*4,4),np.float32); px[...,3]=1
    for j,c in enumerate(used): px[:,j*4:j*4+4,:3]=srgb(np.array(c[i]))
    im=bpy.data.images.new(name,N*4,4); im.pixels=px.ravel(); im.pack(); return im
mat=bpy.data.materials.new(k); mat.use_nodes=True; T=mat.node_tree; p=next(x for x in T.nodes if x.type=='BSDF_PRINCIPLED'); p.inputs['Emission Strength'].default_value=1
for i,sock in enumerate(('Base Color','Emission Color')):
    t=T.nodes.new('ShaderNodeTexImage'); t.image=sheet(k+sock[0],i); t.interpolation='Closest'; T.links.new(t.outputs[0],p.inputs[sock])
while flat.uv_layers: flat.uv_layers.remove(flat.uv_layers[0])
uv=flat.uv_layers.new(name='UVMap'); ix=[p.material_index for p in flat.polygons]
for p in flat.polygons:
    for l in p.loop_indices: uv.data[l].uv=((ix[p.index]*4+2)/(N*4),.5)
flat.materials.clear(); flat.materials.append(mat); print([ (round(sum(c[0]),2),round(sum(c[1]),2)) for c in used])
bpy.ops.object.select_all(action='DESELECT'); n.select_set(True); bpy.context.view_layer.objects.active=n
bpy.ops.export_scene.gltf(filepath=f'{OUT}/{k}.glb',use_selection=True,export_apply=True,export_skins=False,export_animations=False,export_normals=False,export_vertex_color='NONE',export_image_format='AUTO')
at={f:[round(v,4) for row in (C@(shield if g=='Riot Shield' and shield else bpy.data.objects[g].matrix_world)@C.inverted()).transposed() for v in row] for g,f in gear}
json.dump(at,open(f'{OUT}/{k}.json','w')); print(k,tri,os.path.getsize(f'{OUT}/{k}.glb'),at)
