"""Original product illustration for Ma Jiacheng's e-commerce course.

Optional source for the rendered sequence. This is a conceptual package, not
a picture of the actual teaching material. No scene assets are downloaded.
Use Blender 4.3+ in background mode, with an output path after '--'.
  blender -b -t 2 -P commerce.py -- ./frames
Supply --preview for a small contact sheet pass.
"""
from pathlib import Path
import bpy
import sys, argparse, math, time
from mathutils import Vector
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from identity import POINTS
from optics.generate_field import FRAMES, sample, smooth
parser=argparse.ArgumentParser()
parser.add_argument('folder',type=Path)
parser.add_argument('--preview', action='store_true')
parser.add_argument('--samples',type=int,default=38)
parser.add_argument('--size',type=int,default=864)
parser.add_argument('--frames',type=int,default=FRAMES)
parser.add_argument('--start',type=int,default=0)
parser.add_argument('--stride',type=int,default=1)
parser.add_argument('--font',default='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc')
args=parser.parse_args(sys.argv[sys.argv.index('--')+1:])
out=args.folder.resolve()
out.mkdir(exist_ok=True,parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.engine='CYCLES'
sc.cycles.samples=4 if args.preview else args.samples
sc.cycles.max_bounces=4
sc.cycles.diffuse_bounces=2
sc.cycles.glossy_bounces=3
sc.cycles.use_denoising=False
sc.render.image_settings.file_format='PNG'
sc.render.image_settings.color_mode='RGBA'
sc.render.film_transparent=True
sc.render.resolution_x=sc.render.resolution_y=440 if args.preview else args.size
sc.render.resolution_percentage=100
sc.render.use_persistent_data=True
sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'
world=bpy.data.worlds.new('Sweep')
world.use_nodes=True
world.node_tree.nodes['Background'].inputs[0].default_value=(.88,.92,1,1)
world.node_tree.nodes['Background'].inputs[1].default_value=.42
sc.world=world
pi=math.pi
def mat(name,rgb,rough=.42,metal=0.,grain=0.):
 m=bpy.data.materials.new(name);m.use_nodes=True
 nodes=m.node_tree.nodes
 p=nodes.get('Principled BSDF')
 p.inputs['Base Color'].default_value=(*rgb,1)
 p.inputs['Metallic'].default_value=metal
 p.inputs['Roughness'].default_value=rough
 if grain:
  n=nodes.new('ShaderNodeTexNoise')
  n.inputs['Scale'].default_value=166;n.inputs['Detail'].default_value=2.5
  b=nodes.new('ShaderNodeBump')
  b.inputs['Distance'].default_value=.0018;b.inputs['Strength'].default_value=grain
  m.node_tree.links.new(n.outputs['Fac'],b.inputs['Height'])
  m.node_tree.links.new(b.outputs['Normal'],p.inputs['Normal'])
 return m
blue=mat('ultramarine textured wrap',(.003,.023,.43),.4,0,.31)
ink=mat('ink',(.002,.009,.056),.41)
foil=mat('blue foil',(.012,.082,.67),.22,.48)
band=mat('satin',(.03,.116,.91),.20,.3)
liner=mat('velvet insert',(.003,.011,.078),.8,0,.63)
navy=mat('indigo',(.003,.023,.33),.36)
interior=mat('inside',(.015,.065,.61),.55)
paper=mat('paper',(.94,.94,.93),.54,0,.26)
pages=mat('endpaper',(.72,.735,.755),.66)
white=mat('soft',(.9,.9,.9),.32)
chrome=mat('palladium',(.75,.8,.86),.21,.925)
silver=mat('brushed silver',(.49,.54,.64),.34,.86)
stamp=mat('stamp',(.85,.9,1),.24,.61)
edges=mat('cut pages',(.6,.62,.66),.68)
def group(name,parent=None):
 o=bpy.data.objects.new(name,None)
 sc.collection.objects.link(o);o.parent=parent
 return o
def place(o,parent,xyz,m):
 if m:o.data.materials.append(m)
 o.parent=parent;o.location=xyz
 return o
def block(parent,xyz,size,m,r=.008):
 bpy.ops.mesh.primitive_cube_add(size=1)
 o=bpy.context.object;o.dimensions=size
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if r:
  b=o.modifiers.new('paper radius','BEVEL')
  b.width=min(r,min(size)*.46);b.segments=6
  n=o.modifiers.new('tangents','WEIGHTED_NORMAL');n.keep_sharp=True
 return place(o,parent,xyz,m)
def bar(parent,xyz,length,r,m):
 bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=r,depth=length)
 o=bpy.context.object;o.rotation_euler.x=pi/2
 bevel=o.modifiers.new('machined edges','BEVEL');bevel.segments=3;bevel.width=min(.008,r*.14)
 o.modifiers.new('normals','WEIGHTED_NORMAL')
 return place(o,parent,xyz,m)
def mark(parent,xyz,width,m):
 c=bpy.data.curves.new('M','CURVE');c.dimensions='2D';c.fill_mode='BOTH';c.extrude=.0015;c.bevel_depth=.0016
 p=c.splines.new('POLY');p.points.add(len(POINTS)-1)
 for i,(x,y) in enumerate(POINTS):p.points[i].co=((x-19.5)*width/39,(15.5-y)*width/39,0,1)
 p.use_cyclic_u=True
 o=bpy.data.objects.new('Ma',c);sc.collection.objects.link(o);return place(o,parent,xyz,m)
font=bpy.data.fonts.load(args.font)
def printline(text,xyz,size,m):
 c=bpy.data.curves.new('print','FONT');c.font=font;c.body=text;c.size=size;c.extrude=.001;c.resolution_u=10
 o=bpy.data.objects.new('type',c);sc.collection.objects.link(o);place(o,manual,xyz,m)
def light(pos,target,power,w,h,color):
 l=bpy.data.lights.new('studio','AREA');l.energy=power;l.color=color;l.shape='RECTANGLE';l.size=w;l.size_y=h
 o=bpy.data.objects.new('softbox',l);sc.collection.objects.link(o);o.location=pos;o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
light((-4,-4.5,7),(0,0,.5),700,5,6,(1,.97,.94))
light((3.5,2,5.5),(0,0,.2),570,2.2,6,(.74,.85,1))
light((0,4,3),(0,.45,.32),380,5,.66,(1,.97,.9))
light((5,-3,2.2),(1.5,0,.3),175,.46,4,(.89,.93,1))
housing=group('base')
lid=group('cap')
manual=group('manual',housing)
pen=group('pen',housing)
# The walls are open on the underside so the lid can slide over the base.
def sides(ob,w,h,z,depth,m):
 for sign in (-1,1):
  block(ob,(sign*(w/2-.027),0,z),(.054,h-.01,depth),m,.017)
  block(ob,(0,sign*(h/2-.027),z),(w-.006,.054,depth),m,.017)
block(housing,(0,0,.074),(3.48,3.18,.148),navy,.042)
sides(housing,3.48,3.18,.354,.62,blue)
block(housing,(0,0,.26),(3.4,3.1,.33),liner,.03)
block(housing,(1.04,0,.451),(.076,2.99,.077),navy)
block(housing,(0,0,.028),(3.38,3.09,.046),ink,.02)
# Rigid box cap with a narrow foil edge.
sides(lid,3.62,3.32,-.212,.43,blue)
block(lid,(0,0,.036),(3.62,3.32,.093),blue,.026)
block(lid,(0,0,-.03),(3.48,3.18,.036),interior,.015)
mark(lid,(0,0,.083),.94,stamp)
# A simple bound handbook with a blue spine, coloured page edges and foil title.
block(manual,(0,0,-.09),(2.325,2.72,.027),blue,.012)
block(manual,(0,0,0),(2.27,2.673,.17),pages,.012)
for k in range(8):block(manual,(0,-1.336,-.074+k*.02),(2.26,.003,.003),edges,.0006)
block(manual,(0,0,.094),(2.325,2.72,.035),paper,.014)
block(manual,(-1.12,0,.005),(.102,2.716,.225),blue,.028)
block(manual,(-1.035,0,.112),(.005,2.68,.002),pages,0)
mark(manual,(-.739,1.09,.113),.205,foil)
printline('电商实操',(-.84,.528,.112),.445,ink)
printline('操作手册',(-.823,.24,.112),.182,foil)
for j in range(15):
 t=j/14
 sheet=block(manual,(-.62+1.54*t,-.828+.165*math.sin(t*5.6),.1135),(.068,.452+.27*math.sin(t*2.6),.002),blue if j<10 else band,.0009)
 sheet.rotation_euler.z=-.13-.5*t
block(manual,(.74,-1.327,-.031),(.176,.274,.012),band,.001)
# Machined retractable stylus and spring clip.
bar(pen,(0,0,0),2.135,.091,silver)
for y in [-1.05,.644,.69,1.041]:bar(pen,(0,y,0),.018,.095,chrome)
bar(pen,(0,.665,0),.025,.092,ink)
bar(pen,(0,1.119,0),.10,.067,chrome)
bar(pen,(0,1.184,0),.04,.069,blue)
block(pen,(0,1.0,.093),(.059,.075,.05),chrome)
block(pen,(0,.665,.123),(.062,.74,.025),chrome,.011)
bpy.ops.mesh.primitive_cone_add(vertices=64,radius1=.09,radius2=.018,depth=.213)
point=bpy.context.object;point.rotation_euler.x=pi/2;place(point,pen,(0,-1.163,0),chrome)
bar(pen,(0,-1.291,0),.053,.015,ink)
bpy.ops.object.camera_add(location=(4.2,-7,10.5))
cam=bpy.context.object;sc.camera=cam
cam.data.type='ORTHO'
def pose(t):
 shot=sample(t)
 lift,detach,pop=shot.lift,shot.detach,shot.pop
 cam.location=shot.position
 cam.rotation_euler=(Vector(shot.target)-cam.location).to_track_quat('-Z','Y').to_euler()
 cam.data.ortho_scale=shot.width
 housing.location=(1.21*detach,-.52*detach,0)
 housing.rotation_euler.z=-.06+t*.11
 lid.location=(-2.015*detach,1.18*detach,.725+1.52*lift-.66*smooth((t-.63)/.37))
 lid.rotation_euler=(-.076*lift+.11*pop,-.145*detach+.14*pop,housing.rotation_euler.z+.33*detach)
 manual.location=(-.278,-.01,.532+.48*pop)
 manual.rotation_euler=(.14*pop,.025*pop,-.075*pop)
 pen.location=(1.344,0,.521+.21*pop)
 pen.rotation_euler.z=-.054*pop
for i in ([round((args.frames-1)*x/4) for x in range(5)] if args.preview else range(args.start,args.frames,args.stride)):
 pose(i/(args.frames-1))
 sc.render.filepath=str(out/f'{"test" if args.preview else "image"}{i:03}.png')
 start=time.monotonic()
 bpy.ops.render.render(write_still=True)
 print('rendered',i,round(time.monotonic()-start,2),'s',flush=True)
