import re,base64,glob,json,os
R='/home/claude/cece-portfolio/';N='../node_modules/@fontsource'
b64=lambda f:base64.b64encode(open(f,'rb').read()).decode()
def face(n,f,w): return f"@font-face{{font-family:'{n}';src:url(data:font/woff2;base64,{b64(f)});font-weight:{w}}}"
g=lambda p:glob.glob(N+p)[0]
fonts=face('Bricolage Grotesque',g('-variable/bricolage-grotesque/files/*latin-opsz-normal.woff2'),'200 800')+face('Instrument Sans',g('-variable/instrument-sans/files/*latin-wght-normal.woff2'),'400 700')+face('IBM Plex Mono',g('/ibm-plex-mono/files/*latin-400-normal.woff2'),'400')

h=open(R+'index.html').read()

h=open('page.html').read().replace('/*FONTS*/',fonts).replace('/*JS*/',open('pots-steps.js').read())
open('Oat pots, step by step.html','w').write(h);print(len(h))
