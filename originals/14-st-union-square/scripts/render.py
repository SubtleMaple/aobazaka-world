"""Render the frozen Three.js scene using Cycles. No modeling is done in this step."""
from pathlib import Path
from mathutils import Vector
import bpy, numpy as np, struct, base64, json, os, math, sys

ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT / "work"
OUT = ROOT / "renders"
OUT.mkdir(exist_ok=True)
args = sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
width, height, samples = map(int, args[:3]) if args else (1600,1000,8)
name = args[3] if len(args)>3 else "studio"
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
prefs = bpy.context.preferences.addons['cycles'].preferences
try:
    prefs.compute_device_type='OPTIX'
    prefs.refresh_devices()
    for d in prefs.devices:
        d.use = (d.type=='OPTIX')
    if any(d.use for d in prefs.devices):
        scene.cycles.device='GPU'
except (AttributeError, TypeError, RuntimeError):
    print('Using CPU for Cycles')
scene.cycles.samples=samples
scene.cycles.use_denoising=True
scene.cycles.denoiser='OPENIMAGEDENOISE'
scene.cycles.use_adaptive_sampling=True
scene.cycles.adaptive_threshold=.024
scene.cycles.max_bounces=6
scene.cycles.glossy_bounces=3
scene.cycles.diffuse_bounces=3
scene.cycles.transparent_max_bounces=8
scene.cycles.sample_clamp_indirect=5.0
scene.cycles.use_auto_tile=True
scene.cycles.tile_size=1536
scene.render.resolution_x=width
scene.render.resolution_y=height
scene.render.resolution_percentage=100
scene.render.film_transparent=True
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_depth='8'
scene.render.image_settings.color_mode='RGB'
scene.render.image_settings.compression=18
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.view_settings.exposure=0.2
scene.render.filepath=str(OUT / (name+'.png'))
scene.render.use_file_extension=True
stream=open(WORK/'station.bin','rb')
header=json.loads(stream.read(struct.unpack('<I',stream.read(4))[0]))
imgs=[]
for i,data in enumerate(header['images']):
    path=WORK / ('map_%03d.png' % i)
    path.write_bytes(base64.b64decode(data))
    img=bpy.data.images.load(str(path))
    img.alpha_mode='STRAIGHT'
    imgs.append(img)

def make_material(m):
    mat=bpy.data.materials.new(m['name'])
    mat.use_nodes=True
    tree=mat.node_tree
    node=tree.nodes.new
    link=tree.links.new
    p=tree.nodes.get('Principled BSDF')
    def val(key,v):
        if key in p.inputs:p.inputs[key].default_value=v
    val('Base Color',(*m['color'],1.))
    val('Roughness',m['rough'])
    val('Metallic',m['metal'])
    val('Specular IOR Level',.44)
    if m.get('brushed'):
        val('Anisotropic',.42)
        tangent=node('ShaderNodeTangent')
        tangent.direction_type='UV_MAP'
        link(tangent.outputs[0],p.inputs['Tangent'])
    if m.get('glass'):
        val('Transmission Weight',.22)
        val('Coat Weight',.53)
        val('Coat Roughness',.14)
        val('Alpha',.83)
        val('Metallic',.19)
    e=m.get('emissive')
    if e and max(e)>0:
        val('Emission Color',(*e,1.))
        power=m.get('power',1.)
        val('Emission Strength',power*3.3 if power>1.85 else power)
    if m['texture']>=0:
        tex=node('ShaderNodeTexImage')
        tex.image=imgs[m['texture']]
        tex.location=(-800,250)
        mul=node('ShaderNodeMixRGB')
        mul.blend_type='MULTIPLY'
        mul.inputs[0].default_value=1
        mul.inputs[2].default_value=(*m['color'],1.)
        link(tex.outputs['Color'],mul.inputs[1])
        link(mul.outputs[0],p.inputs['Base Color'])
        if m.get('alpha'):link(tex.outputs['Alpha'],p.inputs['Alpha'])
        if e and max(e)>0:link(tex.outputs['Color'],p.inputs['Emission Color'])
        if m['bump']:
            bump=node('ShaderNodeBump')
            bump.inputs['Strength'].default_value=.43
            bump.inputs['Distance'].default_value=m['bump']
            link(tex.outputs['Color'],bump.inputs['Height'])
            link(bump.outputs['Normal'],p.inputs['Normal'])
    return mat

finishes=[make_material(m) for m in header['materials']]
def vec(a):
    return (a[0],-a[2],a[1])
def coords(n):
    v=np.frombuffer(stream.read(12*n),dtype='<f4').reshape(-1,3)
    return np.ascontiguousarray(v[:,[0,2,1]] * np.array([1,-1,1],dtype=np.float32))
sections={}
for data in header['meshes']:
    mat=finishes[data['material']]
    n=data['count']
    vertices=coords(n)
    normals=coords(n)
    uv=np.frombuffer(stream.read(n*8),dtype='<f4')
    assert np.isfinite(vertices).all()
    geo=bpy.data.meshes.new(mat.name)
    geo.vertices.add(n)
    geo.loops.add(n)
    geo.polygons.add(n//3)
    geo.vertices.foreach_set('co',vertices.ravel())
    geo.loops.foreach_set('vertex_index',np.arange(n,dtype=np.int32))
    geo.polygons.foreach_set('loop_start',np.arange(0,n,3,dtype=np.int32))
    geo.polygons.foreach_set('use_smooth',np.ones(n//3,dtype=bool))
    geo.update(calc_edges=True)
    layer=geo.uv_layers.new(name='UVMap')
    layer.data.foreach_set('uv',uv)
    geo.normals_split_custom_set_from_vertices(normals.tolist())
    geo.materials.append(mat)
    ob=bpy.data.objects.new(mat.name,geo)
    if not data['section'] in sections:
        coll=bpy.data.collections.new(data['section'])
        scene.collection.children.link(coll)
        sections[data['section']]=coll
    sections[data['section']].objects.link(ob)
assert not stream.read(1)
stream.close()

world=bpy.data.worlds.new("Studio fill")
scene.world=world
world.use_nodes=True
bg=world.node_tree.nodes.get('Background')
bg.inputs['Color'].default_value=(.78,.84,.95,1.)
bg.inputs['Strength'].default_value=.18
def area(name,position,aim,size,power,color):
    l=bpy.data.lights.new(name, type='AREA')
    l.energy=power
    l.color=color
    l.shape='RECTANGLE'
    l.size=size[0]
    l.size_y=size[1]
    a=bpy.data.objects.new(name,l)
    scene.collection.objects.link(a)
    a.location=vec(position)
    a.rotation_euler=(Vector(vec(aim))-a.location).to_track_quat('-Z','Y').to_euler()
    return a

area("Softbox 01",[-6,16,8],[-2,0,1],[14,7],3300,(1,.945,.86))
area("Right edge",[15,10,1],[3,1,0],[7,10],2450,(.79,.885,1))
area("Rim",[-4,10,-11],[-3,1,1],[18,3],2850,(.86,.928,1))
area("Silver strip",[-7,5.8,13],[-4,2,3.6],[14,1.2],1130,(.98,.985,1))
card=area("Camera side reflector",[-8.2,-.7,11.6],[-7.2,1.95,4],[16,1.35],90,(.8,.866,.96))
card.visible_diffuse=False

area("End card",[-17,8,-1],[-8,2,1],[5,7],1600,(1,.91,.79))
for x,z,w in [(-9.15,-3.79,4.9),(9.7,-4.78,4.6),(9.7,-1.16,4.1),(-9.1,.66,5.3)]:
    area("Platform practical",[x,4.91,z],[x,1.15,z],[w,.22],115,(1,.924,.79))

v=header['view']
a,e=math.radians(v['azimuth']),math.radians(v['elevation'])
cam=bpy.data.cameras.new('Product photography')
cam.sensor_width=36
cam.sensor_fit='HORIZONTAL'
cam.clip_end=400
cam.lens=36*v['distance']/max(v['width'],v['height']*width/height)
camera=bpy.data.objects.new('Product photography',cam)
scene.collection.objects.link(camera)
scene.camera=camera
center=Vector(vec(v['target']))
offset=Vector((math.cos(e)*math.sin(a),-math.cos(e)*math.cos(a),math.sin(e)))
camera.location=center+offset*v['distance']
camera.rotation_euler=(-offset).to_track_quat('-Z','Y').to_euler()
print('Three.js geometry',header['stats'], 'Cycles',scene.cycles.device,flush=True)
bpy.ops.render.render(write_still=True)


