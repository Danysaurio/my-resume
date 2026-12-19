"""Run with blender -b scripts/robot/DZ-01.blend -P scripts/robot/export_web.py."""
from pathlib import Path

import bpy

scene = bpy.context.scene
scene.frame_set(1)
bpy.ops.object.select_all(action='DESELECT')
for obj in scene.objects:
    if obj.type not in ('MESH', 'EMPTY') or obj.name == 'Cyclorama':
        continue
    obj.select_set(True)
    if obj.type != 'MESH':
        continue
    bpy.context.view_layer.objects.active = obj
    # Reduce small rounded parts, keeping the eye and milled housing intact.
    if len(obj.data.polygons) > 600 and obj.name.startswith(
        ('Hand', 'Elbow', 'Shoulder', 'Pad', 'Wrist', 'Tip', 'Grip')
    ):
        mod = obj.modifiers.new('Web', 'DECIMATE')
        mod.ratio = .32
        bpy.ops.object.modifier_apply(modifier=mod.name)
    if any(len(face.vertices) > 4 for face in obj.data.polygons):
        mod = obj.modifiers.new('GLB', 'TRIANGULATE')
        mod.min_vertices = 5
        if hasattr(mod, 'keep_custom_normals'):
            mod.keep_custom_normals = True
        bpy.ops.object.modifier_apply(modifier=mod.name)

target = Path(__file__).resolve().parents[2] / 'public/robot/DZ-01.glb'
bpy.ops.export_scene.gltf(
    filepath=str(target), use_selection=True, export_format='GLB',
    export_animation_mode='SCENE', export_anim_scene_split_object=False,
    export_frame_range=True, export_tangents=True,
    export_image_format='WEBP', export_image_quality=90,
)
