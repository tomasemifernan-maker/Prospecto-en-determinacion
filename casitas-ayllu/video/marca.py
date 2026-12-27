from PIL import Image, ImageFilter
im=Image.open('logo.png').convert('RGBA'); im=im.crop(im.getbbox()).resize((146,149),Image.LANCZOS)
a=Image.new('L',(1080,1920),0); a.paste(im.getchannel('A'),(467,100))
def capa(color,alpha):
    c=Image.new('RGBA',a.size,color+(0,)); c.putalpha(alpha); return c
wm=capa((0,0,0),a.filter(ImageFilter.GaussianBlur(14)).point(lambda v:min(255,int(v*.75))))  # halo suave
wm.alpha_composite(capa((255,255,255),a.filter(ImageFilter.GaussianBlur(9)).point(lambda v:int(v*.5))))  # difuminado
wm.alpha_composite(capa((255,255,255),a.filter(ImageFilter.GaussianBlur(1.8)).point(lambda v:int(v*.52))))
wm.save('marca.png')
