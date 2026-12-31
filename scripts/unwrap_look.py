"""Gives every inner page the home page's "Unwrap it" look: satin over a photo, header, footer and lettering.

Run from the repo root: python3 scripts/unwrap_look.py
Safe to run again: pages that already have the look are skipped, and new blog posts get it automatically
(see .github/workflows/product-carousel.yml). Article text, product links, search tags and page addresses stay as they are.
The footer is copied from index.html. Styles: assets/unwrap/unwrap.css and unwrap-pages.css. Script: unwrap-pages.js.

A page opens with its own photo when it has one. For the others, edit PAGES or TOPICS below: page -> name in PHOTOS.
"""
import html
import pathlib
import re

V = "1"
MARK = "unwrap-pages.css"
home = pathlib.Path("index.html").read_text(encoding="utf-8")
PHOTOS = {m[1]: m[2] for m in re.finditer(r'<section class="box b-(\w+)".*?<div class="lid">(<img.*?>)', home, re.S)}
PHOTOS["top"] = re.search(r'<div class="stage">(<img.*?>)', home, re.S).group(1)
PAGES = {"about": "dresses", "contact": "comfort", "author/shaheen-arif": "gifts", "blog": "hair", "404": "top", "unice-human-hair-wigs": "hair",
         "fall-beauty-self-care-uzari": "skin", "everleakproof-leakproof-underwear-review": "comfort"}
# the first word group found in the address picks the photo
TOPICS = ((r"hair|wig|curl|lace-front|keratin|bundle|extension", "hair"), (r"skin|beauty|serum|toothbrush|face", "skin"), (r"gift|birthday", "gifts"),
          (r"jewel|ring|necklace|earring|pearl|nose", "jewelry"), (r"underwear|shapewear|bra\b|bras\b|leakproof|sleep|pajama", "comfort"))
SKIP = {"index", "curated4her-newsletter-connected"}
FOOTER = re.search(r'<footer class="site-footer">.*?</footer>', home, re.S).group(0)
NAV = re.search(r'<nav class="nav"[^>]*>(.*?)</nav>', home, re.S).group(1)
MENU = re.search(r'<details class="menu">(.*?)</details>', home, re.S).group(1)
ICON = re.search(r'aria-controls="finder"[^>]*>(<svg.*?</svg>)', home, re.S).group(1)


def rooted(s):
    """Links and pictures from the home page, written so that they work from any folder."""
    return re.sub(r'(href|src)="(?!https?:|mailto:|tel:|/)(?:\./)?([^"]*)"', r'\1="/\2"', s)


HEADER = rooted('<header class="top"><a class="logo" href="./"><img src="logo.svg" width="176" height="30" alt="Curated4Her"></a><nav class="nav" aria-label="Shop">%s</nav>'
                '<a class="find" href="#search" aria-label="Search products">%s<span>Search</span></a><details class="menu">%s</details></header>' % (NAV, ICON, MENU))
FOOTER = rooted(FOOTER)
NEWS = ('<section class="news" aria-labelledby="n-h"><h2 id="n-h">One email a week</h2><p>New trends, restocks and the best offers. No spam, and you can unsubscribe anytime.</p>'
        '<div class="signup"></div></section>')


def take(pattern, s):
    m = re.search(pattern, s, re.S)
    return (m.group(0), s.replace(m.group(0), "", 1)) if m else ("", s)


def clean(img):
    img = re.sub(r'\s(?:style|loading|fetchpriority|class|decoding)="?[^"\s>]*(?:"|(?=[\s>]))', "", re.sub(r'\sstyle="[^"]*"|\sclass="[^"]*"', "", img))
    img = img.replace('src="https://curated4her.com/images/', 'src="/images/').replace("w=1400&amp;h=700", "w=1600&amp;h=1200")
    return img.replace("<img", '<img fetchpriority="high" decoding="async"', 1)


def restyle(s, slug):
    i = s.index("<body")
    head, body = s[:i], s[i:]
    head = re.sub(r"\s*<style\b.*?</style>", "", head, flags=re.S)
    head = re.sub(r'<link[^>]*fonts\.(?:googleapis|gstatic)\.com[^>]*>|<link rel="stylesheet"[^>]*style\.css[^>]*>|<meta[^>]*name="theme-color"[^>]*>', "", head)
    head = head.replace("</head>", '<meta name="theme-color" content="#3a1826"><link rel="preconnect" href="https://images.unsplash.com">'
                        '<link rel="preload" href="/assets/fonts/italiana.woff2" as="font" type="font/woff2" crossorigin>'
                        '<link rel="stylesheet" href="/assets/unwrap/unwrap.css?v=2"><link rel="stylesheet" href="/assets/unwrap/%s?v=%s"></head>' % (MARK, V), 1)
    data = "".join(re.findall(r'<script type="application/ld\+json">.*?</script>', body, re.S))
    # everything between the old menu bars and the old footer is the page
    body = re.sub(r"^<body[^>]*>|</body>.*", "", body, flags=re.S)
    body = re.sub(r"<footer\b.*?</footer>", "", body, flags=re.S)
    body = re.sub(r'<div id="c4h-bar".*?</nav>\s*</div>\s*</div>|<a class="skip(?:-link)?".*?</a>|<header class="(?:site-header|bb-header)[^"]*">.*?</header>', "", body, flags=re.S)
    body = re.sub(r'<div class="ticker"[^>]*>.*?</div>\s*</div>', "", body, flags=re.S)
    body = re.sub(r'<header>\s*<div class="nav">.*?</header>', "", body, flags=re.S)
    widget, body = take(r'<script async src="https://chambelli\.getservices\.ai/widget\.js"[^>]*></script>', body)
    body = re.sub(r"<script\b.*?</script>|<style\b.*?</style>|</?main\b[^>]*>|<!--.*?-->", "", body, flags=re.S)
    body = re.sub(r'<div class="gs-powered-by".*?</a></div>|<div class="chambelli-store"[^>]*>\s*</div>', "", body, flags=re.S)
    body = re.sub(r'<p class="fs-back-row[^"]*">.*?</p>|<p(?: class="back")?>\s*<a [^>]*>\s*← Back to [^<]*</a>\s*</p>', "", body, flags=re.S)
    body = re.sub(r'<(p|div|span) class="(?:kicker[^"]*|eyebrow)">(?:(?!</\1>).)*</\1>', "", body, flags=re.S)
    body = body.replace("← More guides", "More guides")
    body = re.sub(r"\s*(?:<span aria-hidden=\"true\">\s*[→↗]\s*</span>|[→↗])\s*</(a|span|em)>", r"</\1>", body)
    body = re.sub(r"(<table\b.*?</table>)", r'<div class="scroll" tabindex="0" role="region" aria-label="Table, scroll sideways">\1</div>', body, flags=re.S)
    crumbs, body = take(r'<nav[^>]*class="(?:crumbs|breadcrumb)"[^>]*>.*?</nav>', body)
    title, body = take(r"<h1\b.*?</h1>", body)
    lead, body = take(r'<p class="(?:lead|lede)">.*?</p>', body)
    photo = ""
    own = re.search(r'<figure[^>]*class="[^"]*(?:hero-image|xg-fig)[^"]*"[^>]*>.*?</figure>|<img class="art-cover"[^>]*>|(?<=</div>)<img [^>]*fetchpriority="high"[^>]*>', body, re.S)
    if own:
        img = re.search(r"<img[^>]*>", own.group(0))
        if img and (re.search(r'src="https://(?:images\.unsplash\.com|images\.pexels\.com|curated4her\.com/images)/', img.group(0)) or "jw-hero" in body):
            photo, body = clean(img.group(0)), body.replace(own.group(0), "", 1)
    legal = slug in ("privacy", "terms")
    if not photo and not legal:
        name = PAGES.get(slug) or next((n for words, n in TOPICS if re.search(words, slug)), "dresses")
        photo = clean(PHOTOS[name]) if slug not in PAGES else re.sub(r' loading="?lazy"?', "", PHOTOS[name])
    body = re.sub(r'(class="(?:cm-picks|aff-note|pick-desc|pick-cta)") style="[^"]*"', r"\1", body)
    top = ('<div class="half%s">%s<div class="fold"><i class="satin" aria-hidden="true"></i></div><div class="told">%s%s%s</div></div>' % (" bare" if legal else "", photo, crumbs, title, lead))
    end = '<div class="after">%s%s</div>' % ("" if slug == "404" else NEWS, '<div class="chamb">%s</div>' % widget if widget else "")
    kind = "post" if "/" in slug or slug == "blog" or "<article" in body else "page"
    return (head + '<body class="in %s"><a class="skip" href="#main">Skip to content</a>%s<main id="main">%s<div class="sheet">%s</div></main>%s%s%s'
            % (kind, HEADER, top, body.strip(), end, FOOTER, data)
            + '<script src="/assets/unwrap/unwrap-pages.js?v=%s" defer></script><script src="/assets/unwrap/signup.js?v=1" defer></script></body></html>\n' % V)


if __name__ == "__main__":
    n = 0
    for p in sorted(pathlib.Path(".").rglob("*.html")):
        slug = re.sub(r"/index$", "", p.as_posix()[:-5])
        if any(x.startswith(".") or x == "node_modules" for x in p.parts) or slug in SKIP or slug.startswith("google"):
            continue
        s = p.read_text(encoding="utf-8")
        if MARK in s or "<h1" not in s or "<body" not in s or 'http-equiv="refresh"' in s:
            continue
        p.write_text(restyle(s, slug), encoding="utf-8")
        n += 1
    print("pages given the look:", n)
