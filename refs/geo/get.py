import requests,io,json,re,struct,sys,time
from concurrent.futures import ThreadPoolExecutor
import pyarrow.parquet as pq, shapely
B=(159.92,-9.56,160.19,-9.36);H='https://overturemaps-us-west-2.s3.amazonaws.com/';R='release/2026-12-16.0/'
S=requests.Session();S.mount('https://',requests.adapters.HTTPAdapter(pool_maxsize=48,max_retries=4))
def rng(k,a,b):
    r=S.get(H+k,headers={'Range':f'bytes={a}-{b-1}'},timeout=60);r.raise_for_status();return r.content
class F(io.RawIOBase):
    def __init__(s,k,n):s.k=k;s.n=n;s.p=0;s.tail=rng(k,max(0,n-1500000),n);s.t0=max(0,n-1500000)
    def seekable(s):return True
    def readable(s):return True
    def tell(s):return s.p
    def seek(s,o,w=0):s.p=[0,s.p,s.n][w]+o;return s.p
    def read(s,n=-1):
        if n<0:n=s.n-s.p
        e=min(s.n,s.p+n);d=s.tail[s.p-s.t0:e-s.t0] if s.p>=s.t0 else rng(s.k,s.p,e) if e>s.p else b'';s.p=e;return d
def keys(p):
    o=[];t=''
    while 1:
        x=S.get(H,params={'list-type':2,'prefix':p,**({'continuation-token':t} if t else {})}).text;o+=[(a,int(b)) for a,b in re.findall(r'<Key>(.*?)</Key>.*?<Size>(\d+)</Size>',x)]
        m=re.search('<NextContinuationToken>(.*?)<',x)
        if not m:return o
        t=m[1]
def one(a):
    k,n=a
    try:f=F(k,n);P=pq.ParquetFile(f);M=P.metadata
    except Exception as e:return('ERR '+str(e)[:100])
    ix={M.schema.column(i).path:i for i in range(M.num_columns)};G=[]
    for g in range(M.num_row_groups):
        s=lambda c:M.row_group(g).column(ix['bbox.'+c]).statistics
        if s('xmin').min<B[2] and s('xmax').max>B[0] and s('ymin').min<B[3] and s('ymax').max>B[1]:G.append(g)
    out=[]
    if G:
        have=[c for c in['height','num_floors','class','subtype','names','sources','bbox','geometry','surface','width_rules','road_surface'] if c in P.schema_arrow.names]
        for r in P.read_row_groups(G,columns=have).to_pylist():
            b=r['bbox']
            if b['xmin']<B[2] and b['xmax']>B[0] and b['ymin']<B[3] and b['ymax']>B[1]:
                r['geometry']=shapely.geometry.mapping(shapely.from_wkb(r['geometry']));r['names']=(r.get('names') or {}).get('primary');r['src']=[q['dataset'] for q in r.pop('sources') or []];r.pop('bbox');out.append(r)
    return out
for name,p in[('infra','theme=base/type=infrastructure'),('water','theme=base/type=water'),('landuse','theme=base/type=land_use'),('roads','theme=transportation/type=segment'),('buildings','theme=buildings/type=building')]:
    if len(sys.argv)>1 and name not in sys.argv[1:]:continue
    t=time.time();K=keys(R+p+'/')
    with ThreadPoolExecutor(32) as X:L=list(X.map(one,K))
    e=[q for q in L if isinstance(q,str)];o=[r for q in L if not isinstance(q,str) for r in q];json.dump(o,open(name+'.json','w'));print(name,len(K),'files',len(o),'things',len(e),'errors',e[:1],round(time.time()-t),flush=True)
