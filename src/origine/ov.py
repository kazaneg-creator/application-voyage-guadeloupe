import pyarrow.fs as fs, pyarrow.dataset as ds, pyarrow.compute as pc, time, pyarrow.parquet as pq,sys
s3=fs.S3FileSystem(anonymous=True,region='us-west-2')
R='overturemaps-us-west-2/release/2026-12-16.0/'
f=(pc.field('bbox','xmin')>-61.9)&(pc.field('bbox','xmax')<-60.95)&(pc.field('bbox','ymin')>15.8)&(pc.field('bbox','ymax')<16.56)
jobs=[('theme=places/type=place/',['id','names','basic_category','taxonomy','bbox','addresses','websites','phones','confidence','operating_status'],'places'),
('theme=base/type=land/',['id','names','subtype','class','bbox'],'land'),('theme=base/type=water/',['id','names','subtype','class','bbox'],'water')]
for path,cols,name in jobs:
    t=time.time()
    try:
        d=ds.dataset(R+path,filesystem=s3,format='parquet')
        cols=[c for c in cols if c in d.schema.names]
        tb=d.to_table(columns=cols,filter=f)
        if name!='places': tb=tb.filter(pc.is_valid(pc.struct_field(tb['names'],'primary')))
        pq.write_table(tb,f'/tmp/claude-0/s/121878052145/scratchpad/geo/gp_{name}.parquet')
        print(name,tb.num_rows,round(time.time()-t),flush=True)
    except Exception as e: print(name,'ERR',str(e)[:300],flush=True)
