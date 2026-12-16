"""Gera assets/print.png e assets/demo.gif (PIL) refletindo a UI verde/lima."""
import os

from PIL import Image, ImageDraw, ImageFont

RAIZ = os.path.join(os.path.dirname(__file__), "..", "assets")
FUNDO, VIDRO, NEON, TEXTO, SUAVE = (4, 21, 10), (5, 46, 22), (132, 204, 22), (240, 253, 244), (134, 239, 172)


def fonte(tamanho, negrito=False):
    caminho = "/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf" % ("-Bold" if negrito else "")
    return ImageFont.truetype(caminho, tamanho) if os.path.exists(caminho) else ImageFont.load_default()


def base():
    img = Image.new("RGB", (1200, 675), FUNDO)
    d = ImageDraw.Draw(img, "RGBA")
    d.ellipse([760, -260, 1420, 300], fill=(20, 83, 45, 170))
    d.ellipse([-220, 380, 340, 820], fill=(5, 46, 22, 170))
    return img, d


def cartao(d, caixa, raio=26):
    d.rounded_rectangle(caixa, raio, fill=VIDRO + (215,), outline=NEON + (110,), width=2)


def grade(d, x, y, linhas, destaque=5):
    larguras = [210, 170, 170]
    for li, linha in enumerate(linhas):
        cy = y + li * 56
        cx = x
        for ci, valor in enumerate(linha):
            formula = valor.startswith("=")
            d.rounded_rectangle([cx, cy, cx + larguras[ci], cy + 48], 13,
                                fill=(132, 204, 22, 60) if formula else (4, 21, 10, 200),
                                outline=NEON + (200 if formula else 90,), width=2)
            d.text((cx + 16, cy + 11), valor, font=fonte(23, formula),
                   fill=(217, 249, 157) if formula else TEXTO)
            cx += larguras[ci] + 10


LINHAS = [["Moradia", "1500", ""], ["Mercado", "820", ""], ["Transporte", "340", ""],
          ["Lazer", "260", ""], ["Total", "=SOMA(B1:B4)", "= 2920"],
          ["Média", "=MÉDIA(B1:B4)", "= 730"], ["Maior gasto", "=MAX(B1:B4)", "= 1500"]]


def print_png():
    img, d = base()
    for i, rotulo in enumerate(["ARA 161 · Planilhas Essenciais", "SOMA · MÉDIA · MAX · MIN", "127.0.0.1:1610"]):
        x = 48 + i * 360
        d.rounded_rectangle([x, 36, x + 332, 78], 21, fill=(132, 204, 22, 40), outline=NEON + (130,))
        d.text((x + 22, 47), rotulo, font=fonte(19, i == 0), fill=TEXTO)
    cartao(d, [48, 108, 470, 600])
    d.text((84, 140), "Planilha sem", font=fonte(46, True), fill=TEXTO)
    d.text((84, 194), "medo,", font=fonte(46, True), fill=NEON)
    d.text((84, 262), "TOTAL DO ORÇAMENTO", font=fonte(18, True), fill=SUAVE)
    d.text((84, 296), "2920", font=fonte(120, True), fill=(163, 230, 53))
    d.text((84, 452), "média 730 · maior 1500", font=fonte(27), fill=SUAVE)
    cartao(d, [498, 108, 1152, 600])
    grade(d, 532, 142, LINHAS)
    img.save(os.path.join(RAIZ, "print.png"))


def demo_gif():
    quadros = []
    totais = ["—", "1500", "2320", "2660", "2920", "2920"]
    for passo, total in enumerate(totais):
        img, d = base()
        cartao(d, [70, 60, 1130, 615])
        d.text((110, 96), "=SOMA(B1:B4) calculando ao vivo", font=fonte(38, True), fill=TEXTO)
        linhas = [list(l) for l in LINHAS]
        for i in range(4):
            if i >= passo:
                linhas[i][1] = ""
        linhas[4][2] = "= " + total
        grade(d, 130, 180, linhas)
        d.text((830, 230), total, font=fonte(96, True), fill=(163, 230, 53))
        d.text((830, 350), "total (B5)", font=fonte(28), fill=SUAVE)
        d.text((110, 570), "ARA 161 · Planilhas Essenciais · local e privado", font=fonte(24), fill=SUAVE)
        quadros.append(img)
    quadros[0].save(os.path.join(RAIZ, "demo.gif"), save_all=True,
                    append_images=quadros[1:], duration=650, loop=0)


if __name__ == "__main__":
    os.makedirs(RAIZ, exist_ok=True)
    print_png()
    demo_gif()
    print("assets gerados: print.png, demo.gif")
