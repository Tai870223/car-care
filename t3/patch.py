s=open('t3/app/index.html').read();a='\nhot?.ready?hot.ready(boot):boot(hot?.data);\n'
if '__t=' not in s:
    assert s.count(a)==1;s=s.replace(a,'\nwindow.__t={tstage,tgoto,tstop,tint,grab,tb:()=>TB};'+a);open('t3/app/index.html','w').write(s)
