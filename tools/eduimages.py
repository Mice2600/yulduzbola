"""Pictures for the kindergarten & school section: app screens (scratch/edu, from tools/edushots.mjs),
the two start pictures and the task art of the "YulduzBola Ta'lim" app.
Run: python -I tools/eduimages.py [path to the Ta'lim app project]"""
import sys, glob, os
from PIL import Image, ImageFilter
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP = sys.argv[1] if len(sys.argv) > 1 else r'E:\Programs\yulduzbola_maktab'
out = os.path.join(ROOT, 'public', 'img')
os.makedirs(os.path.join(out, 'app'), exist_ok=True)
os.makedirs(os.path.join(out, 'edu'), exist_ok=True)


def edge(shot, y):
    """Same as tools/images.py: one clean pixel row of the screen as the colour of the status/home bar strips."""
    row = shot.crop((0, y, 780, y + 1))
    px = list(row.getdata())
    med = tuple(sorted(c[i] for c in px)[len(px) // 2] for i in range(3))
    row.putdata([c if max(abs(c[i] - med[i]) for i in range(3)) < 14 else med for c in px])
    return row.filter(ImageFilter.BoxBlur(12))


for p in glob.glob(os.path.join(ROOT, 'scratch', 'edu', 'edu-*-??.png')):
    shot = Image.open(p).convert('RGB').resize((780, 1688), Image.LANCZOS)
    TOP, BOTTOM = 88, 48
    im = Image.new('RGB', (780, TOP + 1688 + BOTTOM))
    im.paste(edge(shot, 3).resize((780, TOP)), (0, 0))
    im.paste(shot, (0, TOP))
    im.paste(edge(shot, 1684).resize((780, BOTTOM)), (0, TOP + 1688))
    im.save(os.path.join(out, 'app', os.path.basename(p)[:-4] + '.webp'), quality=88, method=6)
print('edu screens done')

for src, dst in (('hero-kindergarten.jpg', 'edu-kg.jpg'), ('hero-school.jpg', 'edu-school.jpg')):
    im = Image.open(os.path.join(APP, 'assets', 'images', src)).convert('RGB')
    im = im.resize((1400, round(1400 * im.height / im.width)), Image.LANCZOS)
    im.save(os.path.join(out, dst), quality=84, optimize=True, progressive=True)
    print(dst, im.size, os.path.getsize(os.path.join(out, dst)) // 1024, 'KB')

for p in glob.glob(os.path.join(APP, 'assets', 'images', 'task-*.*')):
    n = os.path.basename(p).split('.')[0].replace('task-', '')
    Image.open(p).convert('RGB').resize((240, 240), Image.LANCZOS).save(os.path.join(out, 'edu', n + '.webp'), quality=84, method=6)
print('task art done')
