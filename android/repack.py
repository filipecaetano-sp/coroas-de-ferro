#!/usr/bin/env python3
"""Offline packer for our own compiled Android WebView shell, API 26+.
Native DEX and resource IDs are retained. Android APK v2 signing follows the
AOSP scheme: https://source.android.com/docs/security/features/apksigning/v2
No SDK is needed to change the HTML payload. A full SDK rebuild remains required
for any change to Main.java or native resources.
"""
import argparse, hashlib, io, os, secrets, struct, zipfile
from datetime import datetime, timedelta, timezone
from pathlib import Path
from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import rsa, padding
from cryptography.hazmat.primitives.serialization import pkcs12
from cryptography.x509.oid import NameOID

BASE_PACKAGE='br.com.valedouro.coroas'
PACKAGE='br.com.valedouro.coroas.v2'
ACTIVITY=BASE_PACKAGE+'.Main'
LABEL='Coroas de Ferro (novo)'
MAGIC=b'APK Sig Block 42'
V2=0x7109871a
ALG=0x0103
FILES=('AndroidManifest.xml','resources.arsc','classes.dex')
def u32(n):return struct.pack('<I',n)
def u64(n):return struct.pack('<Q',n)
def n32(data,pos=0):return struct.unpack_from('<I',data,pos)[0]
def n64(data,pos=0):return struct.unpack_from('<Q',data,pos)[0]
def lp(data):return u32(len(data))+data
def readlp(data,pos=0):
    if pos+4>len(data):raise ValueError('Truncated field')
    n=n32(data,pos);end=pos+4+n
    if end>len(data):raise ValueError('Truncated payload')
    return data[pos+4:end],end
def chunks(data):
    pos=0
    while pos<len(data):
        x,pos=readlp(data,pos);yield x
    if pos!=len(data):raise ValueError('Extra bytes')
def h(data):return hashlib.sha256(data).digest()
def digest(parts):
    result=[]
    for part in parts:
        for off in range(0,len(part),1<<20):
            chunk=part[off:off+(1<<20)]
            result.append(h(b'\xa5'+u32(len(chunk))+chunk))
    return h(b'\x5a'+u32(len(result))+b''.join(result))
def zip_sections(blob):
    # EOCD must terminate the file, with an optional bounded ZIP comment.
    low=max(0,len(blob)-65557)
    pos=blob.rfind(b'PK\x05\x06',low)
    if pos<0 or pos+22>len(blob) or pos+22+struct.unpack_from('<H',blob,pos+20)[0]!=len(blob):raise ValueError('Invalid EOCD')
    cd=n32(blob,pos+16)
    if cd+n32(blob,pos+12)!=pos:raise ValueError('Invalid central directory')
    return cd,pos
def sign(blob,key,cert):
    cd,end=zip_sections(blob)
    cert_bytes=cert.public_bytes(serialization.Encoding.DER)
    pub=key.public_key().public_bytes(serialization.Encoding.DER,serialization.PublicFormat.SubjectPublicKeyInfo)
    hashed=digest((blob[:cd],blob[cd:end],blob[end:]))
    signed=lp(lp(u32(ALG)+lp(hashed)))+lp(lp(cert_bytes))+lp(b'')
    signature=key.sign(signed,padding.PKCS1v15(),hashes.SHA256())
    signer=lp(signed)+lp(lp(u32(ALG)+lp(signature)))+lp(pub)
    val=lp(lp(signer))
    pair=u64(len(val)+4)+u32(V2)+val
    size=len(pair)+24
    block=u64(size)+pair+u64(size)+MAGIC
    eocd=bytearray(blob[end:]);struct.pack_into('<I',eocd,16,cd+len(block))
    return blob[:cd]+block+blob[cd:end]+eocd
def verify(blob):
    cd,end=zip_sections(blob)
    if blob[cd-16:cd]!=MAGIC:raise ValueError('No v2 signature block')
    size=n64(blob,cd-24);start=cd-size-8
    if start<0 or n64(blob,start)!=size:raise ValueError('Invalid signature block')
    pos=start+8;v2=None
    while pos<cd-24:
        n=n64(blob,pos)
        if n<4 or pos+8+n>cd-24:raise ValueError('Malformed signing ID')
        if n32(blob,pos+8)==V2:
            if v2 is not None:raise ValueError('Duplicate v2 ID')
            v2=blob[pos+12:pos+8+n]
        pos+=8+n
    if v2 is None or pos!=cd-24:raise ValueError('Missing or invalid v2')
    seq,endp=readlp(v2)
    if endp!=len(v2):raise ValueError('Malformed signer sequence')
    eocd=bytearray(blob[end:]);struct.pack_into('<I',eocd,16,start)
    expected=digest((blob[:start],blob[cd:end],eocd))
    fingerprints=[]
    for signer in chunks(seq):
        signed,p=readlp(signer);sigs,p=readlp(signer,p);pub,p=readlp(signer,p)
        if p!=len(signer):raise ValueError('Extra signer data')
        digests,q=readlp(signed);certs,q=readlp(signed,q);attrs,q=readlp(signed,q)
        # Some apksig v2 encoders append an empty compatibility field; it is signed.
        if q<len(signed):
            extra,q=readlp(signed,q)
            if extra or q!=len(signed):raise ValueError('Extra signed data')
        cert=x509.load_der_x509_certificate(next(chunks(certs)))
        if cert.public_key().public_bytes(serialization.Encoding.DER,serialization.PublicFormat.SubjectPublicKeyInfo)!=pub:raise ValueError('Key mismatch')
        signature=None;claimed=None
        for record in chunks(sigs):
            if n32(record)==ALG:
                signature,p=readlp(record,4)
                if p!=len(record):raise ValueError('Malformed signature')
        for record in chunks(digests):
            if n32(record)==ALG:
                claimed,p=readlp(record,4)
                if p!=len(record):raise ValueError('Malformed digest')
        if signature is None or claimed!=expected:raise ValueError('Digest mismatch')
        cert.public_key().verify(signature,signed,padding.PKCS1v15(),hashes.SHA256())
        fingerprints.append(cert.fingerprint(hashes.SHA256()).hex())
    if not fingerprints:raise ValueError('No signer')
    with zipfile.ZipFile(io.BytesIO(blob)) as z:
        if z.testzip() is not None:raise ValueError('ZIP CRC failure')
        if len(z.namelist())!=len(set(z.namelist())):raise ValueError('Duplicate entries')
    return fingerprints

def manifest_parts(data):
    typ,header,total=struct.unpack_from('<HHI',data)
    if typ!=3 or header!=8 or total!=len(data):raise ValueError('Not AXML')
    pos=header
    while pos<len(data):
        t,hdr,size=struct.unpack_from('<HHI',data,pos)
        if size<hdr or pos+size>len(data):raise ValueError('Invalid chunk')
        yield t,hdr,pos,data[pos:pos+size]
        pos+=size
    if pos!=len(data):raise ValueError('Bad manifest chunk boundary')
def pool_text(chunk):
    typ,head,total,count,styles,flags,start,style_start=struct.unpack_from('<HH6I',chunk)
    if typ!=1 or head!=28 or styles or flags&256:raise ValueError('Unexpected template string pool')
    result=[]
    for i in range(count):
        off=start+n32(chunk,head+4*i);length=struct.unpack_from('<H',chunk,off)[0]
        if length&0x8000:raise ValueError('Long string unsupported')
        result.append(chunk[off+2:off+2+2*length].decode('utf-16-le'))
    return result
def pool_build(strings):
    offsets=[];data=b''
    for s in strings:
        encoded=s.encode('utf-16-le');offsets.append(len(data))
        data+=struct.pack('<H',len(encoded)//2)+encoded+b'\0\0'
    data+=b'\0'*((-len(data))%4)
    start=28+4*len(strings)
    return struct.pack('<HH6I',1,28,start+len(data),len(strings),0,0,start,0)+b''.join(u32(n) for n in offsets)+data
def patch_manifest(data,code,version):
    parts=list(manifest_parts(data));assert parts[0][0]==1
    strings=pool_text(parts[0][3])
    pkg_i=strings.index(BASE_PACKAGE if BASE_PACKAGE in strings else PACKAGE)
    activity_i=strings.index('.Main' if '.Main' in strings else ACTIVITY)
    label_i=next(i for i,s in enumerate(strings) if s in ('Coroas de Ferro',LABEL))
    ver_i=next(i for i,s in enumerate(strings) if s.startswith('0.') and s.count('.')==2)
    strings[pkg_i]=PACKAGE;strings[activity_i]=ACTIVITY;strings[label_i]=LABEL;strings[ver_i]=version
    out=bytearray(pool_build(strings));changed=0
    for typ,hdr,pos,chunk in parts[1:]:
        chunk=bytearray(chunk)
        if typ==0x102 and strings[n32(chunk,20)]=='manifest':
            start,size,count=struct.unpack_from('<3H',chunk,24)
            for i in range(count):
                p=16+start+i*size
                if strings[n32(chunk,p+4)]=='versionCode':
                    struct.pack_into('<I',chunk,p+16,code);changed+=1
        out.extend(chunk)
    if changed!=1:raise ValueError('Missing version code')
    return struct.pack('<HHI',3,8,len(out)+8)+out
def manifest_info(data):
    parts=list(manifest_parts(data));strings=pool_text(parts[0][3]);result={}
    for typ,hdr,pos,chunk in parts:
        if typ!=0x102:continue
        name=strings[n32(chunk,20)]
        start,size,count=struct.unpack_from('<3H',chunk,24)
        attrs={}
        for i in range(count):
            p=16+start+i*size
            value=n32(chunk,p+16);kind=chunk[p+15]
            attrs[strings[n32(chunk,p+4)]]=strings[value] if kind==3 else value
        if name in ('manifest','application','activity','uses-sdk'):result[name]=attrs
    return result
def patch_resources(data):
    typ,header,total=struct.unpack_from('<HHI',data)
    if typ!=2 or total!=len(data):raise ValueError('Invalid resource table')
    out=bytearray(data);pos=header;found=0
    while pos<len(out):
        typ,hdr,size=struct.unpack_from('<HHI',out,pos)
        if size<hdr or pos+size>len(out):raise ValueError('Invalid resource chunk')
        if typ==0x200:
            old=out[pos+12:pos+268].decode('utf-16-le').split('\0')[0]
            if old not in (BASE_PACKAGE,PACKAGE):raise ValueError('Unexpected resource package')
            out[pos+12:pos+268]=PACKAGE.encode('utf-16-le').ljust(256,b'\0');found+=1
        pos+=size
    if found!=1:raise ValueError('Expected one resource package')
    return bytes(out)
def add_aligned(z,name,data,stored=False):
    info=zipfile.ZipInfo(name,(2026,1,1,0,0,0));info.compress_type=zipfile.ZIP_STORED if stored else zipfile.ZIP_DEFLATED
    if stored:
        pos=z.fp.tell()+30+len(name.encode())
        pad=(-pos-6)%4
        info.extra=struct.pack('<HHH',0xd935,pad+2,4)+b'\0'*pad
    z.writestr(info,data,compresslevel=9)
def generate(keyfile,passfile):
    if keyfile.exists() or passfile.exists():raise FileExistsError('Do not overwrite existing signing identity')
    password=secrets.token_urlsafe(32).encode()
    key=rsa.generate_private_key(public_exponent=65537,key_size=3072)
    name=x509.Name([x509.NameAttribute(NameOID.COMMON_NAME,'Coroas de Ferro - Valedouro')])
    now=datetime.now(timezone.utc)
    cert=(x509.CertificateBuilder().subject_name(name).issuer_name(name).public_key(key.public_key()).serial_number(x509.random_serial_number()).not_valid_before(now-timedelta(days=365)).not_valid_after(now+timedelta(days=365*35)).sign(key,hashes.SHA256()))
    keyfile.write_bytes(pkcs12.serialize_key_and_certificates(b'coroas',key,cert,None,serialization.BestAvailableEncryption(password)))
    passfile.write_bytes(password+b'\n')
    os.chmod(keyfile,0o600);os.chmod(passfile,0o600)
    print('New encrypted signing identity:',cert.fingerprint(hashes.SHA256()).hex())
def standalone(html):
    page=html.read_bytes()
    if b'/*PACOTE:' in page:
        import subprocess
        tool=Path(__file__).resolve().parent.parent/'pacote.cjs'
        return subprocess.check_output(['node',str(tool),'--stdout',str(html.resolve())])
    return page

def build(template,html,keyfile,passfile,out,code,version):
    page=standalone(html)
    key,cert,other=pkcs12.load_key_and_certificates(keyfile.read_bytes(),passfile.read_bytes().strip())
    if key is None or cert is None:raise ValueError('Incomplete signing identity')
    buf=io.BytesIO()
    with zipfile.ZipFile(template) as src,zipfile.ZipFile(buf,'w') as z:
        add_aligned(z,'AndroidManifest.xml',patch_manifest(src.read('AndroidManifest.xml'),code,version),True)
        add_aligned(z,'resources.arsc',patch_resources(src.read('resources.arsc')),True)
        # Ícone adaptativo: imagens já comprimidas vão sem compressão; os XML, comprimidos.
        for nome in sorted(n for n in src.namelist() if n.startswith('res/')):add_aligned(z,nome,src.read(nome),nome.endswith('.webp'))
        add_aligned(z,'classes.dex',src.read('classes.dex'),True)
        add_aligned(z,'assets/index.html',page)
    signed=sign(buf.getvalue(),key,cert);verify(signed)
    out.write_bytes(signed)
    with zipfile.ZipFile(out) as z:
        info=manifest_info(z.read('AndroidManifest.xml'))
        assert info['manifest']['package']==PACKAGE and info['manifest']['versionCode']==code and info['manifest']['versionName']==version
        assert info['activity']['name']==ACTIVITY and info['uses-sdk']['minSdkVersion']==26
        assert z.read('assets/index.html')==page
        assert z.read('classes.dex')[:4]==b'dex\n' and b'Lbr/com/valedouro/coroas/Main;' in z.read('classes.dex')
        for entry in z.infolist():
            if entry.compress_type==0:
                n,e=struct.unpack_from('<HH',signed,entry.header_offset+26);assert (entry.header_offset+30+n+e)%4==0
    print('APK manifest/ZIP/alignment/DEX identity/payload/signatures OK:',info['manifest']['versionName'])
def main():
    p=argparse.ArgumentParser();sub=p.add_subparsers(dest='cmd',required=True)
    g=sub.add_parser('generate');g.add_argument('key',type=Path);g.add_argument('password',type=Path)
    b=sub.add_parser('build')
    for k in ('template','html','key','password','output'):b.add_argument(k,type=Path)
    b.add_argument('--code',type=int,required=True);b.add_argument('--version',required=True)
    v=sub.add_parser('verify');v.add_argument('apk',type=Path)
    args=p.parse_args()
    if args.cmd=='generate':generate(args.key,args.password)
    elif args.cmd=='build':build(args.template,args.html,args.key,args.password,args.output,args.code,args.version)
    else:print('Verified v2 certificate SHA-256:',*verify(args.apk.read_bytes()))
if __name__=='__main__':main()
