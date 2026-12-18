import re,base64,glob,json,os
R='/home/claude/cece-portfolio/';N='../node_modules/@fontsource'
b64=lambda f:base64.b64encode(open(f,'rb').read()).decode()
def face(n,f,w): return f"@font-face{{font-family:'{n}';src:url(data:font/woff2;base64,{b64(f)});font-weight:{w}}}"
g=lambda p:glob.glob(N+p)[0]
fonts=face('Bricolage Grotesque',g('-variable/bricolage-grotesque/files/*latin-opsz-normal.woff2'),'200 800')+face('Instrument Sans',g('-variable/instrument-sans/files/*latin-wght-normal.woff2'),'400 700')+face('IBM Plex Mono',g('/ibm-plex-mono/files/*latin-400-normal.woff2'),'400')

h=open(R+'index.html').read()
i=h.index('<section class="about"');j=h.index('</section>',i)
A=re.sub(r'AB/(\w+)\.webp',lambda m:'data:image/webp;base64,'+b64(m[1]+'.webp'),open('about.html').read())
h=h[:j]+A+h[j:]
h=re.sub(r'<link[^>]*fonts[^>]*>\n?','',h)
h=re.sub(r'<noscript>.*?</noscript>','',h)
h=re.sub(r'<link rel="stylesheet" href="styles.css[^>]*>',lambda m:'<style>'+fonts+open(R+'styles.css').read()+open('about.css').read()+'</style>',h)
j=open(R+'stake-story.js').read()
j=re.sub(r'images/(stake-story-\w+\.webp)',lambda m:'data:image/webp;base64,'+b64(R+m[0]),j)
h=re.sub(r'<script src="script.js[^>]*></script>\n<script src="stake-story.js[^>]*></script>',lambda m:'<script>'+open(R+'script.js').read()+j+open('pots.js').read()+open('about.js').read()+'</script>',h)
h=re.sub(r'src="(images/[^"]+)"',lambda m:'src="data:image/webp;base64,'+b64(R+m[1].split('?')[0])+'"',h)
assert 'src="script' not in h
open('About preview 4.html','w').write(h);print(len(h))

p='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Oat pots animation</title><style>'+fonts+'html,body{margin:0;height:100%;background:#ffc9d5}canvas{width:100vw;height:100vh;display:block}</style><canvas></canvas><script>'+open('pots.js').read()+'var A=potsAnimation(document.querySelector("canvas"));A.play(true);</script></html>'
open('Oat pots animation.html','w').write(p)
