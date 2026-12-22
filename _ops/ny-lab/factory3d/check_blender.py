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
    assert len(meshes) == (18 if animated else 1)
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
measure('Estudo', 1.8, False)
