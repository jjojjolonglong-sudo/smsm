# 파이썬 3.7 .pyc 부트스트랩 만들기: 모듈 원본(.py)을 문자열로 품고 게임 안에서 compile+exec
import struct,sys
def w_i32(v):return struct.pack('<i',v)
def w_str(s):b=s.encode('utf-8','surrogatepass');return b'u'+w_i32(len(b))+b
def w_bytes(b):return b's'+w_i32(len(b))+b
def w_tuple(items):
    out=b'('+w_i32(len(items))
    for it in items:out+=it
    return out
def make(src,filename):
    LOAD_CONST,LOAD_NAME,CALL_FUNCTION,POP_TOP,RETURN_VALUE=100,101,131,1,83
    code=bytes([LOAD_NAME,0, LOAD_NAME,1, LOAD_CONST,0, LOAD_CONST,1, LOAD_CONST,2, CALL_FUNCTION,3, CALL_FUNCTION,1, POP_TOP,0, LOAD_CONST,3, RETURN_VALUE,0])
    consts=w_tuple([w_str(src),w_str(filename),w_str('exec'),b'N'])
    names=w_tuple([w_str('exec'),w_str('compile')])
    co=(b'c'+w_i32(0)+w_i32(0)+w_i32(0)+w_i32(6)+w_i32(0x40)+w_bytes(code)+consts+names
        +w_tuple([])+w_tuple([])+w_tuple([])+w_str(filename)+w_str('<module>')+w_i32(1)+w_bytes(b''))
    return bytes.fromhex('420d0d0a')+w_i32(0)+w_i32(0)+w_i32(len(src))+co
if __name__=='__main__':
    src=open(sys.argv[1],encoding='utf-8').read();out=sys.argv[2];fn=sys.argv[3]
    open(out,'wb').write(make(src,fn))
