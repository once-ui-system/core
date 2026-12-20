import sys, os
from PIL import Image, ImageDraw, ImageFont
src, type_, dst, order = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4].split(',')
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 40) if os.path.exists('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf') else ImageFont.load_default()
os.makedirs(dst, exist_ok=True)
for scheme in ['dark','light']:
    bg = (10,10,10) if scheme=='dark' else (249,249,249); fg = (240,240,240) if scheme=='dark' else (20,20,20)
    # desktop: layouts stacked 2 per row at half scale
    ims = [Image.open(f'{src}/{type_}/{scheme}-desktop/{l}.png').convert('RGB') for l in order]
    s = 0.5; W = int(max(i.width for i in ims)*s); gap = 60
    rows = [ims[i:i+2] for i in range(0,len(ims),2)]
    heights = [int(max(i.height for i in r)*s) for r in rows]
    sheet = Image.new('RGB', (2*W+3*gap, sum(heights)+gap*(len(rows)+1)), bg)
    y = gap
    for r, h in zip(rows, heights):
        for j, im in enumerate(r):
            sheet.paste(im.resize((int(im.width*s), int(im.height*s))), (gap + j*(W+gap), y))
        y += h + gap
    sheet.save(f'{dst}/{type_}-desktop-{scheme}.png')
    # phone: side by side
    ims = [Image.open(f'{src}/{type_}/{scheme}-phone/{l}.png').convert('RGB') for l in order]
    s = 0.5; W = int(ims[0].width*s); H = int(max(i.height for i in ims)*s)
    sheet = Image.new('RGB', (len(ims)*(W+gap)+gap, H+2*gap), bg)
    for j, im in enumerate(ims):
        sheet.paste(im.resize((int(im.width*s), int(im.height*s))), (gap + j*(W+gap), gap))
    sheet.save(f'{dst}/{type_}-phone-{scheme}.png')
