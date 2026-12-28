#!/usr/bin/env python3
"""Write one page per project, plus sitemap.xml, from the cards in index.html.

Google can only rank a page that exists, so each project gets its own address.
Run it after changing a card:  python3 tools/build-projects.py
"""
import html, json, re, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = 'https://benjamin-ghajiga.vercel.app'
ME = {'@type': 'Person', '@id': f'{SITE}/#benjamin', 'name': 'Benjamin Ghajiga', 'url': f'{SITE}/'}

# card id: (address, words people search for, schema.org type)
PAGES = {
    'p-dorm': ('dorm', 'student accommodation marketplace in Nigeria', 'WebApplication'),
    'p-zion': ('new-zion-branding', 'branding and printing company website', 'WebSite'),
    'p-sandlip': ('sandlip-oasis-hub-promo', 'promotional video', 'VideoObject'),
    'p-govforge-film': ('govforge-launch-film', 'motion design video', 'VideoObject'),
    'p-supabase': ('supabase-launch-film', 'unofficial motion design video', 'VideoObject'),
    'p-moniepoint': ('moniepoint-launch-film', 'unofficial motion design video', 'VideoObject'),
    'p-techx': ('techx-event-badge', 'animated event promo', 'VideoObject'),
    'p-showcase': ('new-zion-website-showcase', 'website showcase video', 'VideoObject'),
    'p-fillo': ('fillo', 'agricultural marketplace for Nigerian farmers', 'SoftwareApplication'),
    'p-hatch': ('hatch', 'peer learning and mentorship for Nigerian students', 'SoftwareApplication'),
    'p-teruah': ('teruah-studio', 'church presentation software', 'SoftwareApplication'),
    'p-voting': ('voting-system', 'Ethereum voting smart contract in Solidity', 'SoftwareSourceCode'),
}


def first(pattern, text, default=None):
    m = re.search(pattern, text, re.S)
    return m.group(1) if m else default


def film_dates():
    """When each film was first committed, which is when it went on the site."""
    out = {}
    for f in (ROOT / 'assets').glob('*.mp4'):
        r = subprocess.run(['git', 'log', '--diff-filter=A', '--format=%aI', '--', str(f)], cwd=ROOT, capture_output=True, text=True)
        if r.stdout.strip():
            out[f'assets/{f.name}'] = r.stdout.split()[-1]
    return out


def read_cards():
    src = (ROOT / 'index.html').read_text()
    cards = {}
    for cid, body in re.findall(r'<article class="card[^"]*" id="([^"]+)"[^>]*>(.*?)</article>', src, re.S):
        cards[cid] = {
            'name': re.sub(r'<[^>]+>', '', first(r'<h3>(.*?)</h3>', body)),
            'state': first(r'<span class="state">(.*?)</span>', body),
            'text': first(r'<p>(.*?)</p>', body),
            'stack': re.findall(r'<li>(.*?)</li>', body),
            'video': first(r'<video (.*?)>', body),
            'image': first(r'<img src="([^"]+)"', body),
            'link': re.search(r'<a class="more" href="([^"]+)"[^>]*>(.*?) <span', body),
        }
    assert set(cards) == set(PAGES), f'cards and PAGES differ: {set(cards) ^ set(PAGES)}'
    return cards


def attr(name, tag):
    return first(rf'\b{name}="([^"]*)"', tag)


def page(cid, card, cards, dates):
    slug, words, kind = PAGES[cid]
    url, name = f'{SITE}/projects/{slug}/', card['name']
    plain = html.unescape(card['text'])
    short = plain if len(plain) <= 158 else plain[:157].rsplit(' ', 1)[0].rstrip(',;:') + '…'
    title = f'{html.unescape(name)}: {words} | Benjamin Ghajiga'
    media, image = '', 'assets/og.jpg'
    data = {'@type': kind, 'name': html.unescape(name), 'description': plain, 'url': url}
    if card['video']:
        v = card['video']
        file, poster, w, h = (attr(a, v) for a in ('src', 'poster', 'width', 'height'))
        image = poster
        secs = int(first(r'(\d+) seconds', attr('aria-label', v)))
        media = (f'<video src="../../{file}" poster="../../{poster}" width="{w}" height="{h}" '
                 f'preload="none" playsinline controls aria-label="{attr("aria-label", v)}"></video>')
        data |= {'thumbnailUrl': f'{SITE}/{poster}', 'contentUrl': f'{SITE}/{file}', 'duration': f'PT{secs}S', 'creator': ME}
        if file in dates:
            data['uploadDate'] = dates[file]
    else:
        if card['image']:
            image = card['image']
            media = f'<img src="../../{image}" width="1440" height="900" alt="{name} home page">'
            data['image'] = f'{SITE}/{image}'
        data['creator'] = ME
        if kind.endswith('Application'):
            data['applicationCategory'] = {'p-dorm': 'LifestyleApplication', 'p-fillo': 'BusinessApplication', 'p-hatch': 'EducationalApplication'}.get(cid, 'MultimediaApplication')
        if card['link']:
            data['codeRepository' if kind == 'SoftwareSourceCode' else 'sameAs'] = card['link'][1]
    crumbs = {'@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': 1, 'name': 'Benjamin Ghajiga', 'item': f'{SITE}/'},
        {'@type': 'ListItem', 'position': 2, 'name': html.unescape(name), 'item': url}]}
    ld = json.dumps({'@context': 'https://schema.org', '@graph': [data, crumbs]}, ensure_ascii=False, indent=1).replace('<', '\\u003c')
    e = lambda s: html.escape(s, quote=True)
    visit = f'<a class="btn solid lg" href="{card["link"][1]}" target="_blank" rel="noopener">{card["link"][2]}</a>' if card['link'] else ''
    others = ''.join(f'<li><a href="../{PAGES[c][0]}/">{cards[c]["name"]}</a></li>' for c in PAGES if c != cid)
    stack = ''.join(f'<li>{s}</li>' for s in card['stack'])
    return f'''<!DOCTYPE html>
<!-- Written by tools/build-projects.py from the card in index.html. Edit the card, not this file. -->
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(short)}">
<link rel="canonical" href="{url}">
<meta property="og:site_name" content="Benjamin Ghajiga">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(short)}">
<meta property="og:type" content="website">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}/{image}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#000000">
<link rel="icon" href="../../assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="../../style.css">
<script>try {{ if (localStorage.getItem('theme') === 'light') document.documentElement.dataset.theme = 'light'; }} catch (e) {{}}</script>
<script type="application/ld+json">
{ld}
</script>
<script>window.va = window.va || function () {{ (window.vaq = window.vaq || []).push(arguments); }};</script>
<script defer src="/_vercel/insights/script.js"></script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<main class="project" id="main">
  <a class="more" href="../../">Benjamin Ghajiga</a>
  <h1>{name}</h1>
  <span class="state">{card['state']}</span>
  <p class="about-it">{card['text']}</p>
  {media}
  <h2>Made with</h2>
  <ul class="stack">{stack}</ul>
  <div class="go">{visit}<a class="btn ghost lg" href="../../#contact">Contact me</a></div>
  <h2>More projects</h2>
  <ul class="others">{others}</ul>
</main>
</body>
</html>
'''


def main():
    cards, dates = read_cards(), film_dates()
    urls = [f'{SITE}/']
    for cid, (slug, *_ ) in PAGES.items():
        out = ROOT / 'projects' / slug / 'index.html'
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(page(cid, cards[cid], cards, dates))
        urls.append(f'{SITE}/projects/{slug}/')
    locs = ''.join(f'  <url><loc>{u}</loc></url>\n' for u in urls)
    (ROOT / 'sitemap.xml').write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{locs}</urlset>\n')
    print(f'{len(urls)} addresses written')


if __name__ == '__main__':
    main()
