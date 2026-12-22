"""Run with Blender in background and --factory-startup, only on smoke test files."""
from pathlib import Path
import bpy

def measure(name, size, animated):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(Path('dist', name+'.glb').resolve()))
    scene = bpy.context.scene
    rigs = [o for o in scene.objects if o.type == 'ARMATURE']
    if animated:
        assert len(rigs) == 1 and len(rigs[0].data.bones) == 25
        assert len(bpy.data.actions) == 1
    # Blender creates a display helper named Icosphere for the armature.
    meshes = [o for o in scene.objects if o.type == 'MESH' and o.name != 'Icosphere']
    assert len(meshes) == (22 if animated else 1)
    if animated:
        parts = {o.name: o for o in meshes}
        for side in ("D","E"):
            for prefix, joints in [("Palma_e_dedos_",["Mao_"]), ("Bota_",["Joelho_", "Tornozelo_"]), ("Perna_",["Coxa_","Joelho_"]), ("Aro_",["Cabeca"])]:
                obj = parts[prefix+side]
                assigned = {obj.vertex_groups[w.group].name for v in obj.data.vertices for w in v.groups if w.weight>0}
                assert assigned == {j+side if j.endswith("_") else j for j in joints}, (prefix, assigned)
            assert parts["Perna_"+side].active_material != parts["Bota_"+side].active_material
            assert parts["Cranio"].active_material != parts["Aro_"+side].active_material
    left = []
    for frame in (0, 24, 48):
        scene.frame_set(frame)
        deps = bpy.context.evaluated_depsgraph_get()
        points = [o.matrix_world @ v.co for o in (m.evaluated_get(deps) for m in meshes)
                  for v in o.data.vertices]
        height = max(p.z for p in points) - min(p.z for p in points)
        assert abs(height - size) < (.02 if animated else .001)
        left.append(min(p.x for p in points))
    if animated:
        assert max(left) - min(left) > .01
    print(name, 'OK')

measure('Dr-Axio', 1.2, True)
measure('Dr-Axio-Visual', 1.2, True)
measure('Estudo', 1.8, False)
