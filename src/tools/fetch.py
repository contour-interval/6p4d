# fetch.py toolsdir outdir width "File:x=name"...   saves picture and appends source+licence to CREDITS.tsv
import sys,re,os;sys.path.insert(0,sys.argv[1]);from cs import q,get
out=sys.argv[2];w=int(sys.argv[3]);L=[a.rsplit('=',1) for a in sys.argv[4:]]
r=q(titles='|'.join(t for t,_ in L),prop='imageinfo',iiprop='url|size|extmetadata',iiurlwidth=w,iiextmetadatafilter='LicenseShortName|Artist|ImageDescription')
P={p['title']:p for p in r['query']['pages'].values()}
for t,n in L:
    if any(os.path.exists(out+'/'+n+x) for x in('.png','.jpg')):continue
    p=P.get(t)
    if not p or 'imageinfo' not in p:print('MISSING',t);continue
    i=p['imageinfo'][0];u=i.get('thumburl')or i['url']
    try:b=get(u)
    except (Exception,SystemExit) as e:
        print('ERR',t,e);continue
    if not(b[:3]==b'\xff\xd8\xff' or b[:4]==b'\x89PNG'):print('NOT A PICTURE',t);continue
    f=out+'/'+n+('.png' if b[1:4]==b'PNG' else '.jpg');open(f,'wb').write(b)
    m=lambda k:re.sub(r'<[^>]+>|\s+',' ',i['extmetadata'].get(k,{}).get('value','')).strip()
    open(out+'/CREDITS.tsv','a').write('\t'.join([n,t,i['descriptionurl'],m('LicenseShortName'),m('Artist')[:120],m('ImageDescription')[:200]])+'\n');print(n,i.get('thumbwidth'),m('LicenseShortName'),m('ImageDescription')[:120],flush=True)
