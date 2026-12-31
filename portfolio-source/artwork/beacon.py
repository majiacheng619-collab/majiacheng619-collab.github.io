"""Marine Fresnel lamp study for the water-world introduction, Blender 4.3.
blender -b -t 2 -P artwork/beacon.py -- FRAMES
"""
import argparse, sys
from math import cos, sin, pi, radians
from pathlib import Path
import bpy
from mathutils import Vector

p=argparse.ArgumentParser()
p.add_argument('output',type=Path)
p.add_argument('--width',type=int,default=864)
p.add_argument('--frames',type=int,default=90)
p.add_argument('--samples',type=int,default=9)
p.add_argument('--first',type=int,default=0)
p.add_argument('--stop',type=int,default=90)
p.add_argument('--step',type=int,default=1)
args=p.parse_args(sys.argv[sys.argv.index('--')+1:])
args.output.mkdir(parents=True,exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.render.engine='CYCLES'
s.render.threads_mode='FIXED'
s.render.threads=2
s.cycles.samples=args.samples
s.cycles.use_adaptive_sampling=False
s.cycles.use_denoising=True
s.cycles.max_bounces=7
s.cycles.transmission_bounces=6
s.cycles.glossy_bounces=3
s.cycles.diffuse_bounces=1
s.cycles.seed=27
s.cycles.blur_glossy=.8
s.cycles.caustics_reflective=False
s.cycles.caustics_refractive=False
s.cycles.sample_clamp_indirect=5
s.render.resolution_x=args.width
s.render.resolution_y=args.width
s.render.resolution_percentage=100
s.render.use_persistent_data=True
s.render.image_settings.file_format='PNG'
s.render.image_settings.color_mode='RGB'
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.world=bpy.data.worlds.new('Dark stage')
s.world.use_nodes=True
s.world.node_tree.nodes['Background'].inputs[0].default_value=(.046,.048,.069,1)
s.world.node_tree.nodes['Background'].inputs[1].default_value=.34
s.render.film_transparent=True

def mat(name,color,rough=.25,metal=.0,grain=None):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    graph=m.node_tree
    base=graph.nodes['Principled BSDF']
    base.inputs['Base Color'].default_value=(*color,1)
    base.inputs['Metallic'].default_value=metal
    base.inputs['Roughness'].default_value=rough
    if grain:
        noise=graph.nodes.new('ShaderNodeTexNoise')
        noise.inputs['Scale'].default_value=grain[0]
        noise.inputs['Detail'].default_value=3
        bump=graph.nodes.new('ShaderNodeBump')
        bump.inputs['Distance'].default_value=grain[1]
        bump.inputs['Strength'].default_value=.26
        graph.links.new(noise.outputs['Fac'],bump.inputs['Height'])
        graph.links.new(bump.outputs[0],base.inputs['Normal'])
    return m,base.inputs

al,_=mat('Brushed anodised steel',(.117,.141,.16),.29,.94,(235,.013))
edge,_=mat('Turned bezel',(.37,.36,.328),.24,1,(205,.009))
cast,_=mat('Cast and enamelled aluminium',(.028,.035,.046),.345,.73,(115,.022))
brass,_=mat('Aged bronze',(.315,.136,.038),.29,.94,(130,.011))
rubber,_=mat('Gasket',(.008,.009,.011),.62)
glass,g=mat('Flint red glass',(.67,.026,.006),.088)
g['Transmission Weight'].default_value=.965
g['IOR'].default_value=1.502
g['Coat Weight'].default_value=.18
g['Coat Roughness'].default_value=.07
g['Emission Color'].default_value=(.96,.016,.0018,1)
bulb,h=mat('Filament column',(1,.661,.15),.2)
h['Emission Color'].default_value=(1,.306,.046,1)
dark,_=mat('Lens backing',(.103,.004,.001),.24,.6)
mirror,_=mat('Reflector',(.751,.54,.387),.11,1.)

def body(name,profile,m,n=160,closed=False):
    pts=[(r*cos(i*2*pi/n),r*sin(i*2*pi/n),z) for r,z in profile for i in range(n)]
    faces=[]
    for j in range(len(profile) if closed else len(profile)-1):
        for i in range(n):
            nxt=(i+1)%n
            row=(j+1)%len(profile)
            faces.append((j*n+i,j*n+nxt,row*n+nxt,row*n+i))
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(pts,[],faces)
    mesh.update()
    obj=bpy.data.objects.new(name,mesh)
    s.collection.objects.link(obj)
    mesh.materials.append(m)
    for face in mesh.polygons:face.use_smooth=True
    return obj

def tube(name,r,z0,z1,m,b=.012,k=128,x=0,y=0):
    b=min(b,r*.25,(z1-z0)*.36)
    section=[(.0005,z0),(r-b,z0),(r-b*.3,z0+b*.3),(r,z0+b),(r,z1-b),(r-b*.3,z1-b*.3),(r-b,z1),(.0005,z1)]
    o=body(name,section,m,k)
    o.location=(x,y,0)
    if k<=8:
        for p in o.data.polygons:p.use_smooth=False
    return o

def loop(name,r,z,wire,m):
    return body(name,[(r+wire*cos(2*pi*i/16),z+wire*sin(2*pi*i/16)) for i in range(16)],m,176,True)

def bolt(r,a,z,size):
    x,y=r*cos(a),r*sin(a)
    tube('Washer',size*1.28,z,z+.018,edge,.006,32,x,y)
    cap=tube('Hex bolt',size,z+.015,z+.061,al,.005,6,x,y)
    cap.rotation_euler.z=a
    tube('Thread end',size*.51,z+.059,z+.076,edge,.004,24,x,y)

# Cylindrical dioptric lens. The smooth core and the tapered rings are solid
# glass with a continuous inner surface, rather than layered transparent disks.
profile=[(.602,-.766),(.703,-.766)]
for i in range(5):
    a=-.744+i*.111
    r=.84-i*.012
    profile.extend([(.704,a),(.709,a+.007),(r-.014,a+.063),(r,a+.077),(r,a+.089),
                    (r-.009,a+.095),(.713,a+.1),(.706,a+.108)])
profile.extend([(.706,-.182),(.715,-.177)])
for j in range(25):
    a=pi*(j/24-.5)
    profile.append((.712+.11*cos(a),.172*sin(a)))
profile.extend([(r,-z) for r,z in profile[:44][::-1]])
body('Ruby signal optic',profile,glass,240,True)
tube('Rear optic',.51,-.775,.775,dark)
# A rotational reflector and its hot line inside the lens.
arm=bpy.data.objects.new('Rotating head',None)
s.collection.objects.link(arm)
for a in (0,pi):
    x,y=.555*cos(a),.555*sin(a)
    tube('Moving filament',.042,-.667,.667,bulb,.009,48,x,y).parent=arm
    for offset in (-.19,.19):
        x,y=.55*cos(a+offset),.55*sin(a+offset)
        tube('Reflector lip',.03,-.684,.684,mirror,.009,28,x,y).parent=arm
# Metalwork, weather seal, stay rods, post and fasteners.
for z in (-.759,.759):
    tube('Neoprene seal',.774,z-.044,z+.044,rubber)
    tube('Lens retainer',.848,z-.023,z+.023,edge,.007)
    loop('Lens seal',.81,z+(.033 if z<0 else -.033),.014,brass)
tube('Collar',.869,-.93,-.785,cast,.022)
tube('Rim',.905,-.946,-.91,edge,.013)
tube('Case',.931,-1.129,-.940,al,.027)
for j in range(4):loop('Grip',.926,-.995-j*.03,.005,cast)
tube('Upper lip',.92,.787,.851,cast,.019)
tube('Upper highlight',.935,.804,.849,edge,.012)
body('Spun canopy',[(.003,.848),(.91,.848),(.926,.854),(.926,.868),(.912,.891),
                    (.837,.925),(.721,.953),(.521,.999),(.308,1.025),(.003,1.034)],al)
tube('Crown',.316,1.019,1.058,cast)
tube('Crown rim',.279,1.051,1.066,edge)
tube('Crown nut',.147,1.061,1.136,al,.013,6)
tube('Mount ring',1.107,-1.225,-1.127,cast,.028)
tube('Foot rim',1.105,-1.20,-1.17,al,.009)
tube('Mount gasket',1.01,-1.252,-1.221,rubber)
body('Post',[(.367,-3.5),(.367,-1.668),(.407,-1.582),(.768,-1.311),(.836,-1.286),(.854,-1.239)],cast)
tube('Spindle joint',.482,-1.726,-1.586,al,.025)
for z in (-1.673,-1.643):loop('Spindle seam',.482,z,.009,cast)
for j in range(8):
    a=j*2*pi/8
    bolt(1.003,a,-1.127,.059)
    if j%2==0:
        bolt(.825,a,.909,.051)
        x,y=.877*cos(a),.877*sin(a)
        tube('Guard stay',.024,-.924,.836,edge,.007,32,x,y)
        for z in (-.894,.617):
            tube('Stay ferrule',.041,z,z+.185,al,.008,28,x,y)
            tube('Stop',.048,z+.073,z+.096,brass,.004,28,x,y)

def card(name,color,power,at,dx,dy):
    light=bpy.data.lights.new(name,'AREA')
    light.energy=power
    light.color=color
    light.shape='RECTANGLE'
    light.size=dx
    light.size_y=dy
    el=bpy.data.objects.new(name,light)
    s.collection.objects.link(el)
    el.location=at
    el.rotation_euler=(-Vector(at)).to_track_quat('-Z','Y').to_euler()
    return el
card('Cool rim',(.57,.763,1),535,(-3.2,.9,3.4),1.1,4.2)
card('Edge strip',(1,.62,.317),284,(3.1,1.2,2.7),.46,4.7)
card('Overhead',(1,.948,.875),164,(-1.4,-2.4,4.8),2.8,.94)
card('Standing strip',(.934,.936,1),45,(-1.48,-3,.06),.13,3.3)
card('Return',(1,.234,.042),28,(2.5,-2,-1.4),1.3,1.2)
card('Rear',(1,.122,.036),98,(0,2.7,-.8),2.1,.74)

data=bpy.data.cameras.new('Portrait')
data.lens=68
data.clip_start=.02
data.dof.use_dof=True
data.dof.aperture_fstop=.85
cam=bpy.data.objects.new('Camera',data)
s.collection.objects.link(cam)
s.camera=cam
s.use_nodes=True
tree=s.node_tree
tree.nodes.clear()
origin=tree.nodes.new('CompositorNodeRLayers')
glow=tree.nodes.new('CompositorNodeGlare')
glow.glare_type='FOG_GLOW'
glow.quality='HIGH'
glow.threshold=1.72
glow.size=8
glow.mix=0
output=tree.nodes.new('CompositorNodeComposite')
tree.links.new(origin.outputs['Image'],glow.inputs['Image'])
tree.links.new(glow.outputs['Image'],output.inputs['Image'])

def curve(t):return t*t*(3-2*t)
def unit(t):return min(1.,max(0.,t))

for i in range(args.first,min(args.frames,args.stop),args.step):
    file=args.output/('beacon-%04d.png'%i)
    if file.is_file() and file.stat().st_size>1000:continue
    t=i/(args.frames-1)
    move=curve(unit(t/.86))
    distance=1.98+4.63*curve(unit((t-.055)/.805))
    azimuth=radians(-117+72*move)
    z=.1+1.26*move
    focus=Vector((0,0,.192*(1-move)-.12*move))
    cam.location=(distance*cos(azimuth),distance*sin(azimuth),z)
    look=focus-cam.location
    cam.rotation_euler=look.to_track_quat('-Z','Y').to_euler()
    data.dof.focus_distance=look.length-.77
    arm.rotation_euler.z=radians(-83-181*t)
    strength=curve(unit((t-.055)/.36))
    h['Emission Strength'].default_value=.52+strength*13
    g['Emission Strength'].default_value=.001+strength*.13
    s.render.filepath=str(file)
    print('Beacon pose',i,flush=True)
    bpy.ops.render.render(write_still=True)
