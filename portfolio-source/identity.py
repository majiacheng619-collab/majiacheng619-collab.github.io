"""The shared M silhouette used on the site and in the course illustration."""
from pathlib import Path
import hashlib
import io

POINTS = ((0,27), (12,4), (18,4), (20,16), (30,4), (36,4), (39,27),
          (32,27), (30,13), (19,27), (16,27), (13,13), (6,27))
PATH = 'M' + ' '.join(f'{x} {y}' for x,y in POINTS) + 'Z'
MARK = f'<svg aria-hidden="true" focusable="false" viewBox="0 0 39 31" fill="currentColor"><path d="{PATH}"/></svg>'
SKY = (0, 112, 232)
INK = (13, 38, 164)


def build(root):
    from PIL import Image, ImageDraw
    def save(name, ext, data):
        path = 'assets/' + name + '.' + hashlib.sha256(data).hexdigest()[:12] + '.' + ext
        (root/path).write_bytes(data)
        return path

    # A tab uses the silhouette against the browser theme. The larger
    # launcher tile keeps the blue from the course set.
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">'
           '<style>path{fill:#1d1d1f}@media(prefers-color-scheme:dark){path{fill:#f5f5f7}}</style>'
           f'<path d="{PATH}" transform="translate(1.575 6.175) scale(1.15)"/></svg>')
    icon = save('identity', 'svg', svg.encode())
    def raster(coverage):
        size=720
        img=Image.new('RGB',(size,size))
        brush=ImageDraw.Draw(img)
        for y in range(size):
            t=y/(size-1)
            brush.line((0,y,size-1,y),fill=tuple(round(a+(b-a)*t) for a,b in zip(SKY,INK)))
        factor=size*coverage/39
        brush.polygon([(round(size/2+(x-19.5)*factor),round(size/2+(y-15.5)*factor))
                        for x,y in POINTS],fill='white')
        return img
    touch_file = io.BytesIO()
    raster(.704).resize((180,180),Image.Resampling.LANCZOS).save(touch_file,format='PNG',optimize=True)
    touch = save('identity-touch','png',touch_file.getvalue())
    # Stable legacy path also serves clients that do not parse SVG rel=icon.
    tab = Image.new('RGBA',(720,720))
    curve=[(round(360+(x-19.5)*17.25),round(360+(y-15.5)*17.25)) for x,y in POINTS]
    brush=ImageDraw.Draw(tab)
    brush.line(curve+[curve[0]],fill=(255,255,255,220),width=28,joint='curve')
    brush.polygon(curve,fill=(29,29,31,255))
    tab.save(root/'favicon.ico',format='ICO',sizes=[(16,16),(32,32),(48,48)])
    for old in (root/'assets').glob('identity*'):
        if old.name not in {Path(icon).name, Path(touch).name}:
            old.unlink()
    return icon,touch
