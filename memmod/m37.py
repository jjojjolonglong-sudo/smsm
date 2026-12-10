# Python 3.7 marshal reader -> nested dict code objects (names/consts only)
import struct
class Code:
    __slots__=('argc','kwc','nloc','flags','code','consts','names','varnames','freevars','cellvars','filename','name','line')
    def __repr__(s):return f'<code {s.name}>'
class R:
    def __init__(s,b):s.b=b;s.i=0;s.refs=[]
    def u8(s):v=s.b[s.i];s.i+=1;return v
    def i32(s):v=struct.unpack_from('<i',s.b,s.i)[0];s.i+=4;return v
    def r(s):
        c=s.u8();flag=c&0x80;t=chr(c&0x7f);idx=None
        if flag:idx=len(s.refs);s.refs.append(None)
        v=s._r(t)
        if flag:s.refs[idx]=v
        return v
    def _r(s,t):
        if t=='0':return None
        if t=='N':return None
        if t=='F':return False
        if t=='T':return True
        if t=='S':return StopIteration
        if t=='.':return Ellipsis
        if t=='i':return s.i32()
        if t=='l':
            n=s.i32();neg=n<0;n=abs(n);v=0
            for k in range(n):d=struct.unpack_from('<H',s.b,s.i)[0];s.i+=2;v|=d<<(15*k)
            return -v if neg else v
        if t=='g':v=struct.unpack_from('<d',s.b,s.i)[0];s.i+=8;return v
        if t=='y':v=struct.unpack_from('<2d',s.b,s.i);s.i+=16;return complex(*v)
        if t in 's':n=s.i32();v=s.b[s.i:s.i+n];s.i+=n;return v
        if t in 'tuaA':n=s.i32();v=s.b[s.i:s.i+n].decode('utf8','surrogatepass');s.i+=n;return v
        if t in 'zZ':n=s.u8();v=s.b[s.i:s.i+n].decode('latin1');s.i+=n;return v
        if t==')':n=s.u8();return tuple(s.r() for _ in range(n))
        if t in '([':n=s.i32();return tuple(s.r() for _ in range(n))
        if t in '<>':n=s.i32();return frozenset(s.r() for _ in range(n))
        if t=='{':
            d={}
            while True:
                k=s.r()
                if k is None and s.b[s.i-1]==ord('0'):break
                d[k]=s.r()
            return d
        if t=='r':return s.refs[s.i32()]
        if t=='c':
            c=Code();c.argc=s.i32();c.kwc=s.i32();c.nloc=s.i32();s.i32();c.flags=s.i32()
            c.code=s.r();c.consts=s.r();c.names=s.r();c.varnames=s.r();c.freevars=s.r();c.cellvars=s.r()
            c.filename=s.r();c.name=s.r();c.line=s.i32();s.r();return c
        raise ValueError('type %r at %d'%(t,s.i))
def load(pyc):return R(pyc[16:]).r()
def walk(c,depth=0,path=''):
    yield path+c.name,c
    for k in c.consts or ():
        if isinstance(k,Code):yield from walk(k,depth+1,path+c.name+'.')
