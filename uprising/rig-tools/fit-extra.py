import bpy,json,sys
bpy.ops.wm.open_mainfile(filepath=sys.argv[1],load_ui=False,use_scripts=False); o=[]
for x in bpy.data.objects:
    if x.type=='MESH' and (x.name.startswith('Hairline') or x.name.startswith('Swept')):
        dg=bpy.context.evaluated_depsgraph_get(); e=x.evaluated_get(dg); m=e.to_mesh(); m.calc_loop_triangles()
        for t in m.loop_triangles: o.append([list(x.matrix_world@m.vertices[i].co) for i in t.vertices])
json.dump(o,open(sys.argv[2],'w')); print('##',len(o))
