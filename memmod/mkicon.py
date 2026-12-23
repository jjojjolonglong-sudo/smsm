"""수첩 '추억' 섹션 아이콘 그리기 — 겹친 즉석 사진 두 장. python3 mkicon.py → 추억아이콘.png(128) · 추억아이콘_큰.png(512)"""
import math, cairocffi as C

INK = (0.20, 0.13, 0.20)

def rr(c, x, y, w, h, r):
    c.new_sub_path()
    for a, b, k in ((x + w - r, y + r, -90), (x + w - r, y + h - r, 0), (x + r, y + h - r, 90), (x + r, y + r, 180)):
        c.arc(a, b, r, math.radians(k), math.radians(k + 90))
    c.close_path()

def heart(c, x, y, s):
    c.move_to(x, y + s * .92)
    c.curve_to(x - s * 1.35, y + s * .05, x - s * .85, y - s * .95, x, y - s * .28)
    c.curve_to(x + s * .85, y - s * .95, x + s * 1.35, y + s * .05, x, y + s * .92)
    c.close_path()

def lin(x0, y0, x1, y1, *st):
    g = C.LinearGradient(x0, y0, x1, y1)
    for p, col in st:
        g.add_color_stop_rgba(p, *(col if len(col) == 4 else col + (1,)))
    return g

def photo(c, cx, cy, ang, sky, front):
    c.save(); c.translate(cx, cy); c.rotate(math.radians(ang))
    w, h = 60, 72
    rr(c, -w / 2, -h / 2, w, h, 5)
    c.set_source(lin(-w / 2, -h / 2, w / 2, h / 2, (0, (1, 1, .98)), (1, (.86, .82, .80)))); c.fill_preserve()
    c.set_source_rgb(*INK); c.set_line_width(4); c.stroke()
    x, y, a, b = -w / 2 + 7, -h / 2 + 7, w - 14, h - 26
    c.save(); rr(c, x, y, a, b, 2.5); c.clip()
    c.set_source(lin(0, y, 0, y + b, *sky)); c.paint()
    if front:
        heart(c, 0, y + b * .47, 16.5)
        c.set_source(lin(-12, y, 14, y + b, (0, (1, .55, .62)), (.5, (.92, .22, .36)), (1, (.70, .08, .26)))); c.fill_preserve()
        c.set_source_rgb(.45, .05, .18); c.set_line_width(2.4); c.stroke()
        c.save(); c.translate(-7.4, y + b * .36); c.rotate(-.7); c.scale(4.4, 2.3); c.arc(0, 0, 1, 0, 7); c.restore()
        c.set_source_rgba(1, 1, 1, .8); c.fill()
    else:
        c.arc(x + 12, y + 13, 6.5, 0, 7); c.set_source_rgb(1, .93, .55); c.fill()
        c.move_to(x, y + b); c.line_to(x, y + b * .72); c.curve_to(x + a * .3, y + b * .5, x + a * .6, y + b * .85, x + a, y + b * .6)
        c.line_to(x + a, y + b); c.close_path(); c.set_source_rgb(.36, .66, .33); c.fill()
    c.move_to(x, y); c.line_to(x + a * .55, y); c.line_to(x, y + b * .8); c.close_path(); c.set_source_rgba(1, 1, 1, .16); c.fill()
    c.restore()
    rr(c, x, y, a, b, 2.5); c.set_source_rgba(*INK, .75); c.set_line_width(1.8); c.stroke()
    c.restore()

def draw(size, out):
    s = C.ImageSurface(C.FORMAT_ARGB32, size, size); c = C.Context(s); c.scale(size / 128, size / 128)
    c.set_line_join(C.LINE_JOIN_ROUND)
    photo(c, 43, 57, -14, ((0, (.38, .70, .95)), (1, (.80, .93, 1))), False)
    photo(c, 80, 70, 10, ((0, (1, .90, .66)), (1, (1, .76, .62))), True)
    s.write_to_png(out)

def tab(size, out):
    """'최근' 탭 — 고르지 않은 탭은 게임이 그림자(투명도)만 회색으로 칠하므로 사진 창을 뚫어 모양이 보이게"""
    s = C.ImageSurface(C.FORMAT_ARGB32, size, size); c = C.Context(s); c.scale(size / 128, size / 128)
    c.translate(64, 64); c.rotate(math.radians(8))
    rr(c, -44, -52, 88, 104, 9); rr(c, -32, -40, 64, 62, 4)
    c.set_fill_rule(C.FILL_RULE_EVEN_ODD); c.set_source_rgb(.13, .33, .66); c.fill()
    heart(c, 0, -9, 21); c.set_source_rgb(.90, .22, .36); c.fill()
    s.write_to_png(out)

if __name__ == '__main__':
    draw(256, '추억아이콘.png'); draw(512, '추억아이콘_큰.png'); tab(256, '추억아이콘_탭.png')
