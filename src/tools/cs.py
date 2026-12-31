import sys,json,urllib.request,urllib.parse,urllib.error,time
UA={'User-Agent':'ref-picture-fetch/1.0 (generic script)'}
def get(u,tries=12):
    for n in range(tries):
        try:
            r=urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=30).read();time.sleep(15);return r
        except urllib.error.HTTPError as e:
            if e.code not in(429,503):raise
            w=int(e.headers.get('retry-after')or 5)+3+n*3;print('wait',w,flush=True);time.sleep(w)
    raise SystemExit('still limited: '+u[:80])
def q(**k):
    k.update(format='json',action='query',maxlag=5);
    for n in range(8):
        r=json.loads(get('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(k)))
        if 'error' not in r:return r
        print('server says',r['error'].get('code'),str(r['error'].get('info'))[:80],flush=True);time.sleep(20+15*n)
    return {}
if __name__=='__main__':
  for t in sys.argv[1:]:
    print('##',t)
    r=q(generator='search',gsrsearch=t,gsrnamespace=6,gsrlimit=25,prop='imageinfo',iiprop='size|extmetadata',iiextmetadatafilter='LicenseShortName')
    for p in sorted(r.get('query',{}).get('pages',{}).values(),key=lambda p:p['index']):
        i=p['imageinfo'][0];print(p['title'],i['width'],i['height'],i['extmetadata'].get('LicenseShortName',{}).get('value'),flush=True)
