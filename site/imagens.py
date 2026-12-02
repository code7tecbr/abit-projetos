"""Prepara as imagens do site novo da ABIT a partir das que já estão em public/ (roda na publicação, no GitHub).

  python3 site/imagens.py <pasta public> <pasta content> <pasta de saída>

1. Logos dos clientes (content/clients.json): cada logo vira uma versão em uma cor só (branco quente, fundo
   transparente), para ficarem todos iguais sobre o fundo preto. Logo novo no clients.json entra sozinho.
2. Projetos (content/projetos.json):
   "pairs"   -> imagens com a foto em cima e o modelo estrutural embaixo: separa a foto e o modelo;
   "gallery" -> fotos da galeria (se a imagem tiver o modelo embaixo, fica só a foto).
Grava também manifest.json, com os caminhos e os tamanhos, que o site/gerar.mjs usa para montar a página.
"""
import json, math, os, re, sys, unicodedata
import numpy as np
from PIL import Image

PUB, CONT, SAI = sys.argv[1], sys.argv[2], sys.argv[3]
WEB = '/novo/img'           # endereço da pasta de saída no site
TINTA = (243, 238, 226)     # branco quente dos textos do site


def slug(s):
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-') or 'x'


def ler(nome):
    with open(os.path.join(CONT, nome), encoding='utf-8') as f:
        return json.load(f)


def aviso(*a):
    print('AVISO:', *a)


def logo_mono(caminho):
    """Devolve o logo em uma cor só (RGBA), recortado, ou None se não der."""
    im = Image.open(caminho).convert('RGBA')
    a = np.asarray(im).astype(np.float32) / 255
    rgb, alfa = a[..., :3], a[..., 3]
    lum = 0.2126 * rgb[..., 0] + 0.7152 * rgb[..., 1] + 0.0722 * rgb[..., 2]
    if (alfa < 0.05).mean() > 0.08:
        # arte sobre fundo transparente
        op = alfa > 0.5
        media = float(lum[op].mean()) if op.any() else 0
        if media > 0.72:   # arte clara (logo branco): mantém, mais forte onde é mais claro
            na = alfa * np.clip(0.35 + 0.65 * lum, 0, 1)
        else:              # arte escura ou colorida: silhueta; as partes claras ficam mais leves e o desenho interno aparece
            na = alfa * np.clip(1.0 - 0.62 * np.clip((lum - 0.35) / 0.65, 0, 1), 0, 1)
    else:
        # fundo opaco: a cor do fundo sai pelos cantos
        c = np.concatenate([lum[:6, :6].ravel(), lum[:6, -6:].ravel(), lum[-6:, :6].ravel(), lum[-6:, -6:].ravel()])
        fundo = float(np.median(c))
        if fundo > 0.6:    # fundo claro: o que é escuro vira tinta
            na = np.clip((fundo - lum) / max(fundo - 0.05, 0.01), 0, 1) * alfa
        else:              # fundo escuro: o que é claro vira tinta
            na = np.clip((lum - fundo) / max(0.95 - fundo, 0.01), 0, 1) * alfa
    na = np.clip(na, 0, 1)
    ys, xs = np.where(na > 0.06)
    if len(xs) == 0:
        return None
    na = na[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    res = np.zeros(na.shape + (4,), dtype=np.uint8)
    res[..., 0], res[..., 1], res[..., 2] = TINTA
    res[..., 3] = (na * 255).astype(np.uint8)
    return Image.fromarray(res, 'RGBA')


def tamanho_logo(larg, alt):
    """Tamanho na tela (px) para os logos terem peso parecido: área constante, com limites."""
    asp = larg / alt
    h = max(30.0, min(74.0, math.sqrt(150 * 44 / asp)))
    w = asp * h
    if w > 178:
        w = 178.0
        h = w / asp
    return round(w), round(h)


def brancas(im):
    """Fração de pixels quase brancos em cada linha e em cada coluna."""
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    b = a.min(axis=2) > 236
    return b.mean(axis=1), b.mean(axis=0)


def separar(im):
    """Imagem com a foto em cima e o modelo (fundo branco) embaixo -> (foto, modelo). Sem modelo, (imagem, None)."""
    im = im.convert('RGB')
    lin, _ = brancas(im)
    # a divisa é a primeira faixa de pelo menos 6 linhas inteiras brancas, com a parte de baixo quase toda branca
    # (uma parede branca no meio de uma foto não chega a isso e a foto fica inteira)
    y, seguidas = None, 0
    for k, v in enumerate(lin):
        seguidas = seguidas + 1 if v > 0.97 else 0
        if seguidas >= 6:
            y = k - 5
            break
    if y is None or y > im.height * 0.86 or lin[y:].mean() < 0.5:
        return im, None                     # é só a foto
    if y < 60:
        return None, None                   # a imagem começa em branco: não é foto
    foto = im.crop((0, 0, im.width, max(40, y - 3)))
    lin2, col2 = brancas(foto)
    x0 = 0
    while x0 < foto.width and col2[x0] > 0.5:
        x0 += 1
    x1 = foto.width
    while x1 > x0 and col2[x1 - 1] > 0.5:
        x1 -= 1
    y0 = 0
    while y0 < foto.height and lin2[y0] > 0.5:
        y0 += 1
    foto = foto.crop((x0, y0, x1, foto.height))
    mod = im.crop((0, y + 2, im.width, im.height))
    tinta = np.asarray(mod).astype(np.float32).min(axis=2) < 228
    ys, xs = np.where(tinta)
    if len(xs) < 200:
        return foto, None
    mod = mod.crop((max(0, xs.min() - 14), max(0, ys.min() - 14), min(mod.width, xs.max() + 14), min(mod.height, ys.max() + 14)))
    return foto, mod


def arquivo(url):
    return os.path.join(PUB, url.lstrip('/'))


def gravar_jpg(im, pasta, nome):
    os.makedirs(os.path.join(SAI, pasta), exist_ok=True)
    im.save(os.path.join(SAI, pasta, nome + '.jpg'), quality=90, optimize=True)
    return {'src': f'{WEB}/{pasta}/{nome}.jpg', 'w': im.width, 'h': im.height}


man = {'logos': [], 'pairs': [], 'gallery': []}

# ---------- logos ----------
os.makedirs(os.path.join(SAI, 'logos'), exist_ok=True)
usados = set()
for l in ler('clients.json').get('logos', []):
    nome, url = l.get('name', ''), l.get('image', '')
    item = {'name': nome, 'url': l.get('url', '')}
    try:
        if url.lower().endswith('.svg'):
            item.update(src=url, w=128, h=0, cor=True)          # SVG: o site clareia com um filtro
        else:
            mono = logo_mono(arquivo(url))
            if mono is None:
                raise ValueError('logo vazio')
            w, h = tamanho_logo(mono.width, mono.height)
            s = slug(nome)
            while s in usados:
                s += '-2'
            usados.add(s)
            mono.resize((w * 2, h * 2), Image.LANCZOS).save(os.path.join(SAI, 'logos', s + '.webp'), quality=80, alpha_quality=88, method=6)
            item.update(src=f'{WEB}/logos/{s}.webp', w=w, h=h)
        man['logos'].append(item)
    except Exception as e:      # um logo com problema não derruba a publicação: ele só fica de fora
        aviso('logo', nome, url, e)

# ---------- projetos ----------
proj = ler('projetos.json')
for url in proj.get('pairs', []):
    try:
        foto, mod = separar(Image.open(arquivo(url)))
        if foto is None or mod is None:
            raise ValueError('não achei a foto em cima e o modelo embaixo')
        n = slug(os.path.splitext(os.path.basename(url))[0])
        man['pairs'].append({'foto': gravar_jpg(foto, 'fotos', n), 'modelo': gravar_jpg(mod, 'modelos', n)})
    except Exception as e:
        aviso('par', url, e)
for url in proj.get('gallery', []):
    try:
        foto, _ = separar(Image.open(arquivo(url)))
        if foto is None:
            raise ValueError('imagem sem foto')
        man['gallery'].append(gravar_jpg(foto, 'fotos', slug(os.path.splitext(os.path.basename(url))[0])))
    except Exception as e:
        aviso('galeria', url, e)

# ---------- imagem de compartilhamento (a que aparece quando o link do site é enviado no WhatsApp) ----------
# O site.json aponta para ela em "ogImage". Se o arquivo não existir em public/, é montado aqui: a logo sobre o preto do site.
try:
    site = ler('site.json')
    destino = site.get('ogImage') or ''
    if destino and not os.path.exists(arquivo(destino)):
        from PIL import ImageDraw
        LARG, ALT = 1200, 630
        tela = Image.new('RGB', (LARG, ALT), (10, 10, 9))
        d = ImageDraw.Draw(tela)
        for x in (90, 430, 770, 1110):                      # os quatro eixos da prancha, bem discretos
            d.line([(x, 0), (x, ALT)], fill=(40, 34, 17), width=1)
        d.line([(90, 70), (1110, 70)], fill=(86, 71, 31), width=1)
        d.line([(90, ALT - 70), (1110, ALT - 70)], fill=(86, 71, 31), width=1)
        logo = Image.open(arquivo(site.get('logoImage') or '/logo.png')).convert('RGBA')
        h = 340
        w = round(logo.width * h / logo.height)
        logo = logo.resize((w, h), Image.LANCZOS)
        fundo = Image.new('RGB', (w + 80, h + 60), (10, 10, 9))    # os eixos não passam por trás da logo
        tela.paste(fundo, ((LARG - w) // 2 - 40, (ALT - h) // 2 - 30))
        tela.paste(logo, ((LARG - w) // 2, (ALT - h) // 2), logo)
        saida = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(SAI))), destino.lstrip('/'))   # SAI é <public>/novo/img
        os.makedirs(os.path.dirname(saida), exist_ok=True)
        tela.save(saida, quality=88, optimize=True)
        print('imagem de compartilhamento:', destino)
except Exception as e:
    aviso('imagem de compartilhamento', e)

with open(os.path.join(SAI, 'manifest.json'), 'w', encoding='utf-8') as f:
    json.dump(man, f, ensure_ascii=False, indent=1)
print(f"imagens: {len(man['logos'])} logos, {len(man['pairs'])} pares, {len(man['gallery'])} fotos na galeria")
