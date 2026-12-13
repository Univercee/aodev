import base64, glob, pathlib
root = pathlib.Path(__file__).parent
font = [f for f in glob.glob(str(root.parent / 'site/node_modules/@fontsource-variable/geologica/files/*latin-wght-normal.woff2'))]
cyr = [f for f in glob.glob(str(root.parent / 'site/node_modules/@fontsource-variable/geologica/files/*cyrillic-wght-normal.woff2')) if 'ext' not in f]
b64 = lambda f: base64.b64encode(open(f, 'rb').read()).decode()
lat = [f for f in font if 'ext' not in f][0]

# Знаки на сетке 32: c — основной цвет, o — акцент
MARK = {
 1: '<circle cx="14" cy="16" r="7.5" fill="none" stroke="{c}" stroke-width="5"/><path fill="{o}" d="M20 6h5v20h-5z"/>',
 2: '<path fill="none" stroke="{c}" stroke-width="5" stroke-linejoin="miter" d="M6.5 26 16 8.5 25.500 26"/><path fill="{o}" d="M12.800 22h6.400v4.200h-6.400z"/>',
 3: '<path fill="none" stroke="{c}" stroke-width="3.500" d="M11.500 6.750H10A4.250 4.250 0 0 0 5.750 11v10A4.250 4.250 0 0 0 10 25.250h1.500M20.500 6.750H22A4.250 4.250 0 0 1 26.250 11v10A4.250 4.250 0 0 1 22 25.250h-1.500"/><path fill="none" stroke="{o}" stroke-width="3.800" d="M11.300 21.500 16 11.800l4.700 9.700"/>',
}
def icon(n, size, bg='#1c3fb4', c='#fff', o='#ff7a1f'):
    r = f'<rect width="32" height="32" rx="7" fill="{bg}"/>' if bg else ''
    return f'<svg width="{size}" height="{size}" viewBox="0 0 32 32">{r}{MARK[n].format(c=c, o=o)}</svg>'

# Надпись первого варианта целиком нарисована из тех же колец
def word1(h, c, o):
    s = f'fill="none" stroke="{c}" stroke-width="6"'
    return (f'<svg height="{h}" viewBox="0 0 163 44" role="img" aria-label="aodev">'
      f'<circle cx="14" cy="28" r="11" {s}/><path fill="{o}" d="M23.500 14h6v28h-6z"/>'
      f'<circle cx="49" cy="28" r="11" {s}/>'
      f'<circle cx="83" cy="28" r="11" {s}/><path fill="{c}" d="M92 1h6v41h-6z"/>'
      f'<path {s} d="M106 28h22A11 11 0 1 0 124.800 35.800"/>'
      f'<path fill="{c}" d="M133.500 14h6.500l7.500 20.500 7.500-20.500h6.500l-10.800 28h-6.400z"/></svg>')
def logo(n, c, o, k=1.0):
    if n == 1: return word1(44 * k, c, o)
    return f'<span class="lg" style="font-size:{38*k}px;color:{c}">{icon(n, 46*k, None, c, o)}aodev</span>'

INFO = {
 1: ('Курсор', 'Строчная «a» — это кольцо и оранжевый текстовый курсор. Следом такое же кольцо «o», и вся надпись собрана из одной формы.'),
 2: ('Командная строка', 'Приглашение терминала «&gt;_», повёрнутое вверх, становится буквой «А». Перекладина — оранжевое подчёркивание.'),
 3: ('Скобки', 'Квадратные скобки из кода складываются в «О», внутри стоит «А». Оба инициала в одном знаке.'),
}
def block(n):
    t, d = INFO[n]
    sizes = ''.join(icon(n, s) for s in (120, 64, 32, 16))
    return f'''<section><div class="head"><h2>{n}. {t}</h2><p>{d}</p></div>
<div class="row"><div class="cell sizes">{sizes}</div>
<div class="cell light">{logo(n, '#111a33', '#f2650f', 1.35)}</div>
<div class="cell dark">{logo(n, '#ffffff', '#ff7a1f', 1.35)}</div></div>
<div class="row two"><div class="tabs"><span class="tab">{icon(n,16)}Калькуляторы и каталоги…</span></div>
<div class="tabs night"><span class="tab">{icon(n,16)}Калькуляторы и каталоги…</span></div></div>
<div class="site">{logo(n, '#111a33', '#f2650f', .62)}<nav><span>Работы</span><span>Услуги и цены</span><span>Как идёт работа</span><span>Обо мне</span><b>Написать в Telegram</b></nav></div></section>'''

html = f'''<!doctype html><html lang="ru"><meta charset="utf-8"><title>Логотип aodev: варианты</title><style>
@font-face{{font-family:G;src:url(data:font/woff2;base64,{b64(lat)});font-weight:100 900;unicode-range:U+0000-00FF,U+2000-206F}}
@font-face{{font-family:G;src:url(data:font/woff2;base64,{b64(cyr[0])});font-weight:100 900;unicode-range:U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116}}
*{{box-sizing:border-box;margin:0}}body{{font:400 16px/1.5 G,sans-serif;color:#111a33;background:#fff;max-width:1180px;margin:auto;padding:32px}}
h2{{font-size:24px;font-weight:650}}.head p{{color:#566079;max-width:46rem}}section{{margin-bottom:52px}}svg{{display:block}}
.row{{display:grid;grid-template-columns:1.15fr 1fr 1fr;gap:12px;margin-top:16px}}.two{{grid-template-columns:1fr 1fr}}
.cell{{height:170px;display:flex;align-items:center;justify-content:center;gap:18px;border-radius:6px}}.sizes{{border:1px solid #d3dae6}}.light{{background:#e6eaf1}}.dark{{background:#111a33}}
.lg{{display:inline-flex;align-items:center;gap:.22em;font-weight:650;letter-spacing:-.03em;line-height:1}}
.tabs{{background:#dfe1e5;padding:8px 8px 0;border-radius:6px}}.tab{{display:inline-flex;align-items:center;gap:8px;background:#fff;border-radius:8px 8px 0 0;padding:8px 40px 8px 12px;font:13px system-ui}}
.night{{background:#202124}}.night .tab{{background:#35363a;color:#fff}}
.site{{margin-top:12px;background:#e6eaf1;border-radius:6px;padding:18px 24px;display:flex;align-items:center;justify-content:space-between}}nav{{display:flex;gap:26px;font-size:15px}}nav b{{color:#1c3fb4;font-weight:600}}
</style>{''.join(block(n) for n in (1,2,3))}</html>'''
(root / 'logo.html').write_text(html, encoding='utf8')
