import sys;sys.path.insert(0,sys.argv[1]);from cs import q
for t in sys.argv[2:]:
    r=q(generator='categorymembers',gcmtitle='Category:'+t,gcmlimit=200,gcmtype='file|subcat',prop='imageinfo',iiprop='size|extmetadata',iiextmetadatafilter='LicenseShortName');print('## CAT',t)
    for m in r.get('query',{}).get('pages',{}).values():
        i=(m.get('imageinfo')or[{}])[0];print(m['title'],i.get('width'),i.get('height'),i.get('extmetadata',{}).get('LicenseShortName',{}).get('value'),flush=True)
