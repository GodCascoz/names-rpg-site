"""Blender background test for the six-second fitting rehearsal."""
from pathlib import Path
import bpy
from mathutils.bvhtree import BVHTree

def check(path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(path.resolve()))
    scene=bpy.context.scene
    meshes={o.name:o for o in scene.objects if o.type=='MESH' and o.name!='Icosphere'}
    rigs=[o for o in scene.objects if o.type=='ARMATURE']
    assert len(rigs)==1 and len(rigs[0].data.bones)==22
    assert len(bpy.data.actions)==1
    def sample(name):
        ob=meshes[name].evaluated_get(bpy.context.evaluated_depsgraph_get())
        pts=[ob.matrix_world@v.co for v in ob.data.vertices]
        return BVHTree.FromPolygons(pts,[p.vertices[:] for p in ob.data.polygons]),pts
    stats={}
    for frame in range(145):
        scene.frame_set(frame)
        objects={n:sample(n) for n in meshes if n.startswith(('Cauda','Manga','Coxa','Bota','Mecha','Palma','Corpete'))}
        for n,(tree,pts) in objects.items():
            if not n.startswith(('Cauda','Mecha')):continue
            for target,(other,_) in objects.items():
                if target.startswith(('Cauda','Mecha')):continue
                overlap=tree.overlap(other)
                if n=='Cauda_do_traje' and target=='Corpete':
                    # Waist seam is sewn into the bodice at the first strip.
                    overlap=[(i,j) for i,j in overlap if max(meshes[n].data.polygons[i].vertices)>=130]
                assert not overlap,(path,frame,n,target,len(overlap))
            if n in ('Cauda_do_traje','Mecha_5'):
                stats.setdefault(n,[]).append(pts[-1].x)
    assert len(stats)==2 and all(max(a)-min(a)>.02 for a in stats.values())
    print('PASS',path.name,len(meshes),sum(len(o.data.polygons) for o in meshes.values()),'145 frames')
check(Path('dist/Wanda.glb'))
check(Path('dist/Wanda-65.glb'))
check(Path('dist/Wanda-140.glb'))
