# fitted hero mesh -> npz (world, blender axes) and weapon matrices
import bpy,sys,json,numpy as np
f,out,body=sys.argv[1:4]; bpy.ops.wm.open_mainfile(filepath=f,load_ui=False,use_scripts=False)
o=bpy.data.objects[body]; me=o.data; me.calc_loop_triangles()
P=np.array([o.matrix_world@v.co for v in me.vertices]); T=np.array([t.vertices[:] for t in me.loop_triangles]); L=np.array([t.loops[:] for t in me.loop_triangles]); M=np.array([t.material_index for t in me.loop_triangles])
uv=np.array([d.uv[:] for d in me.uv_layers.active.data]) if me.uv_layers else np.zeros((len(me.loops),2))
np.savez(out,P=P,T=T,UV=uv[L],M=M); print('##',body,P.min(0).round(3),P.max(0).round(3),len(P),len(T),[m.name for m in me.materials],[x.name for x in me.uv_layers])
json.dump({x.name:[list(r) for r in x.matrix_world] for x in bpy.data.objects if x.type=='EMPTY'},open(out+'.json','w'))
