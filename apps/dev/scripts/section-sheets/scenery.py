# Procedural mountain scenes as neutral stand-in photos for the section sheets.
import numpy as np, sys
from PIL import Image, ImageFilter
rng = np.random.default_rng(7)
def ridge(w, base, amp, rough, seed):
    r = np.random.default_rng(seed); x = np.zeros(w); step = amp
    pts = np.array([base]*2, float); n = 2
    while n < w:
        mid = (pts[:-1]+pts[1:])/2 + r.normal(0, step, len(pts)-1)
        out = np.empty(len(pts)*2-1); out[0::2]=pts; out[1::2]=mid; pts=out; n=len(pts); step*=rough
    return np.interp(np.linspace(0,1,w), np.linspace(0,1,len(pts)), pts)
def scene(w, h, sky_top, sky_bot, layers, sun, seed, out):
    y = np.linspace(0,1,h)[:,None,None]
    img = (np.array(sky_top)*(1-y) + np.array(sky_bot)*y) * np.ones((1,w,1))
    yy, xx = np.mgrid[0:h,0:w]
    d = np.sqrt((xx-sun[0]*w)**2 + (yy-sun[1]*h)**2)/max(w,h)
    glow = np.exp(-d*6)[...,None]; img = img + glow*np.array(sun[2])*0.6
    for i,(col, base, amp) in enumerate(layers):
        line = ridge(w, base*h, amp*h, 0.55, seed+i)
        mask = (yy >= line[None,:]).astype(float)[...,None]
        shade = (1 - 0.25*((yy-line[None,:]).clip(0)/h))[...,None]
        img = img*(1-mask) + mask*np.array(col)*shade + mask*glow*np.array(sun[2])*0.15*(1-i/len(layers))
    im = Image.fromarray(img.clip(0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))
    noise = rng.normal(0,4,(h,w,1)); im = Image.fromarray((np.asarray(im)+noise).clip(0,255).astype(np.uint8))
    im.save(out, quality=86)
d='/home/user/core/apps/dev/public/images/sheets/'
dawn = ([38,52,92],[236,170,140],[(118,104,140),0.46,0.12],[(80,74,110),0.58,0.10],[(46,46,72),0.72,0.08],[(24,26,42),0.84,0.05]),(0.62,0.48,[255,200,150])
day  = ([92,150,206],[208,226,238],[(150,170,190),0.44,0.14],[(96,120,140),0.58,0.10],[(52,78,84),0.72,0.08],[(28,44,44),0.86,0.05]),(0.3,0.2,[255,250,230])
dusk = ([16,20,44],[120,72,110],[(70,56,96),0.5,0.12],[(44,38,70),0.62,0.10],[(26,24,46),0.76,0.07],[(12,12,24),0.88,0.04]),(0.4,0.55,[255,140,120])
snow = ([170,190,214],[236,240,246],[(226,232,240),0.42,0.16],[(176,190,206),0.56,0.12],[(120,138,158),0.70,0.08],[(70,84,100),0.84,0.05]),(0.7,0.25,[255,255,255])
for name,(p,s),(w,h),seed in [('ridge-dawn',dawn,(2400,1500),11),('ridge-day',day,(2400,1500),23),('ridge-dusk',dusk,(2400,1500),37),('ridge-snow',snow,(2400,1500),41),('portrait-dawn',dawn,(1200,1500),53),('portrait-snow',snow,(1200,1500),67)]:
    scene(w,h,p[0],p[1],p[2:],s,seed,d+name+'.jpg')
