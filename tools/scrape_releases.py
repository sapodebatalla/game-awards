#!/usr/bin/env python3
"""Fetch first-release date and platform(s) for games in the awards CSV from Wikipedia."""
import csv, json, re, sys, time, urllib.parse, urllib.request
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
CSV_PATH = REPO / 'data' / 'geoff-keighley-awards.csv'
CACHE = Path(__file__).resolve().parent / 'wikicache.json'
OUT = Path(__file__).resolve().parent / 'releases.json'
API = 'https://en.wikipedia.org/w/api.php'
UA = {'User-Agent': 'game-awards-dataset/1.0 (contact: local research script)'}

MONTHS = {m.lower(): i + 1 for i, m in enumerate(
    ['January', 'February', 'March', 'April', 'May', 'June', 'July',
     'August', 'September', 'October', 'November', 'December'])}
for m, i in list(MONTHS.items()):
    MONTHS[m[:3]] = i

# ---------- CSV -> game -> wikipedia title ----------

def url_to_title(url):
    m = re.match(r'https?://en\.wikipedia\.org/wiki/(.+)', url.strip())
    if not m:
        return None
    t = urllib.parse.unquote(m.group(1)).split('#')[0].replace('_', ' ').strip()
    return t or None

def load_rows_and_urls():
    rows = list(csv.DictReader(open(CSV_PATH, encoding='utf-8')))
    urls = set()
    for r in rows:
        urls.update(u.strip() for u in r['platform_sources'].split('|') if u.strip())
    return rows, sorted(urls)

# ---------- fetch wikitext (lead section incl. infobox) in batches ----------

def api_get(params):
    q = urllib.parse.urlencode(params)
    req = urllib.request.Request(f'{API}?{q}', headers=UA)
    for attempt in range(8):
        try:
            with urllib.request.urlopen(req, timeout=40) as resp:
                return json.loads(resp.read().decode())
        except urllib.error.HTTPError as e:
            if e.code == 429 and attempt < 7:
                retry_after = int(e.headers.get('Retry-After') or 0)
                time.sleep(max(retry_after, 15 * (attempt + 1)))
                continue
            raise
        except Exception:
            if attempt == 7:
                raise
            time.sleep(2 * (attempt + 1))

def fetch_all(titles):
    cache = json.loads(CACHE.read_text()) if CACHE.exists() else {}
    todo = [t for t in titles if t not in cache]
    for i in range(0, len(todo), 50):
        batch = todo[i:i + 50]
        data = api_get({
            'action': 'query', 'prop': 'revisions', 'rvprop': 'content',
            'rvslots': 'main', 'rvsection': '0', 'redirects': '1',
            'format': 'json', 'formatversion': '2', 'titles': '|'.join(batch)})
        q = data.get('query', {})
        mapping = {}  # requested title -> final title
        for t in batch:
            mapping[t] = t
        for n in q.get('normalized', []):
            for k, v in mapping.items():
                if v == n['from']:
                    mapping[k] = n['to']
        for rd in q.get('redirects', []):
            for k, v in mapping.items():
                if v == rd['from']:
                    mapping[k] = rd['to']
        pages = {p['title']: p for p in q.get('pages', [])}
        for t in batch:
            p = pages.get(mapping[t])
            if p and 'revisions' in p:
                cache[t] = p['revisions'][0]['slots']['main']['content']
            else:
                cache[t] = None
        CACHE.write_text(json.dumps(cache))
        print(f'fetched {min(i + 50, len(todo))}/{len(todo)}', file=sys.stderr)
        time.sleep(2)
    return cache

# ---------- wikitext parsing ----------

def extract_param(text, names):
    """Extract an infobox parameter value, brace/bracket-aware."""
    for name in names:
        for m in re.finditer(r'\|\s*' + name + r'\s*=', text):
            start = m.end()
            depth_brace = depth_brack = 0
            i = start
            while i < len(text):
                two = text[i:i + 2]
                if two == '{{':
                    depth_brace += 1; i += 2; continue
                if two == '}}':
                    if depth_brace == 0:
                        break
                    depth_brace -= 1; i += 2; continue
                if two == '[[':
                    depth_brack += 1; i += 2; continue
                if two == ']]':
                    depth_brack -= 1; i += 2; continue
                if text[i] == '|' and depth_brace == 0 and depth_brack == 0:
                    break
                i += 1
            val = text[start:i].strip()
            if val:
                return val
    return None

def strip_markup(s):
    s = re.sub(r'<!--.*?-->', '', s, flags=re.S)
    s = re.sub(r'<ref[^>/]*/\s*>', '', s)
    s = re.sub(r'<ref[^>]*>.*?</ref>', '', s, flags=re.S)
    s = re.sub(r'<br\s*/?>', '\n', s, flags=re.I)
    s = re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]+)\]\]', r'\1', s)
    return s

def parse_dates(s):
    """Return list of (y, m, d) tuples found in text; day/month may be 0."""
    out = []
    for m in re.finditer(r'\{\{\s*start date[^|{}]*\|\s*(\d{4})\s*(?:\|\s*(\d{1,2})\s*)?(?:\|\s*(\d{1,2})\s*)?', s, re.I):
        out.append((int(m.group(1)), int(m.group(2) or 0), int(m.group(3) or 0)))
    # remove numeric start-date templates (already captured), then flatten remaining template syntax
    plain = re.sub(r'\{\{\s*start date[^|{}]*\|\s*\d{4}[^{}]*\}\}', ' ', s, flags=re.I)
    plain = re.sub(r'[{}|=]', ' ', plain)
    mon = r'(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)'
    for m in re.finditer(mon + r'\.?\s+(\d{1,2}),?\s+(\d{4})', plain):
        out.append((int(m.group(3)), MONTHS[m.group(1).lower()[:3] if len(m.group(1)) > 3 else m.group(1).lower()], int(m.group(2))))
    for m in re.finditer(r'(\d{1,2})\s+' + mon + r'\.?,?\s+(\d{4})', plain):
        out.append((int(m.group(3)), MONTHS[m.group(2).lower()[:3] if len(m.group(2)) > 3 else m.group(2).lower()], int(m.group(1))))
    for m in re.finditer(mon + r'\.?\s+(\d{4})', plain):
        y, mo = int(m.group(2)), MONTHS[m.group(1).lower()[:3] if len(m.group(1)) > 3 else m.group(1).lower()]
        if not any(t[0] == y and t[1] == mo for t in out):
            out.append((y, mo, 0))
    for m in re.finditer(r'(?<!\d)(19[5-9]\d|20[0-4]\d)(?!\d)', plain):
        y = int(m.group(1))
        if not any(t[0] == y for t in out):
            out.append((y, 0, 0))
    return out

def date_key(t):
    y, m, d = t
    return (y, m or 13, d or 32)  # unknown month/day sorts after known ones in same year

def fmt_date(t):
    y, m, d = t
    # The app needs a sortable, precise date. Fill an unknown month/day with
    # January 1 or the first day of the known month.
    return f'{y:04d}-{m or 1:02d}-{d or 1:02d}'

def split_platform_groups(released):
    """Split a released field into [(platform_label or None, segment_text)].
    Consecutive bold labels separated only by punctuation (e.g. '''PS4''', '''Windows''')
    are coalesced into one combined label."""
    parts = re.split(r"'''(.+?)'''", released)
    groups = []
    if parts[0].strip():
        groups.append((None, parts[0]))
    pending = []
    for i in range(1, len(parts), 2):
        label = strip_markup(parts[i]).strip().rstrip(':').strip()
        seg = parts[i + 1] if i + 1 < len(parts) else ''
        pending.append(label)
        if re.fullmatch(r"[\s,;/&]*(and)?[\s,;/&]*", seg):
            continue  # separator only: next bold label belongs to the same group
        groups.append((', '.join(pending), seg))
        pending = []
    if pending:
        groups.append((', '.join(pending), ''))
    return groups

def clean_platform_list(platforms_raw):
    s = strip_markup(platforms_raw)
    s = re.sub(r'\{\{\s*(?:unbulleted list|ubl|plainlist|flatlist|collapsible list|cslist|hlist)\s*\|?', '', s, flags=re.I)
    s = re.sub(r'\{\{[^{}]*\}\}', '', s)
    s = s.replace('}}', '')
    items = [x.strip(" *\n\t'") for x in re.split(r'[|\n*,]', s)]
    items = [x for x in items if x and not x.startswith('title=') and '=' not in x and len(x) < 60]
    seen, out = set(), []
    for x in items:
        if x.lower() not in seen:
            seen.add(x.lower()); out.append(x)
    return out

PLATFORM_ALIASES = {
    'ps': 'playstation', 'ps2': 'playstation 2', 'ps3': 'playstation 3',
    'ps4': 'playstation 4', 'ps5': 'playstation 5', 'psp': 'playstation portable',
    'ps vita': 'playstation vita', 'vita': 'playstation vita',
    'xbsx/s': 'xbox series x/s', 'series x/s': 'xbox series x/s',
    'xbox series x and series s': 'xbox series x/s', 'xb1': 'xbox one',
    'snes': 'super nintendo entertainment system',
    'super nes': 'super nintendo entertainment system',
    'nes': 'nintendo entertainment system', 'n64': 'nintendo 64',
    'gba': 'game boy advance', 'gcn': 'gamecube', 'ngc': 'gamecube',
    '3ds': 'nintendo 3ds', 'ds': 'nintendo ds', 'switch': 'nintendo switch',
    'switch 2': 'nintendo switch 2', 'win': 'windows', 'pc': 'windows',
    'microsoft windows': 'windows', 'mac': 'macos', 'mac os': 'macos',
    'mac os x': 'macos', 'os x': 'macos', 'stadia': 'google stadia',
    'xsx': 'xbox series x/s', 'ms-dos': 'dos',
}

def norm_platform(p):
    p = p.strip().lower()
    return PLATFORM_ALIASES.get(p, p)

def split_label(label):
    return [x for x in re.split(r'\s*(?:,|;|/(?= )|\band\b|&)\s*', label) if x]

def first_release(wikitext, title):
    if not wikitext:
        return None, None
    released = extract_param(wikitext, ['released', 'release', 'first release date', 'releases'])
    platforms_raw = extract_param(wikitext, ['platforms', 'platform'])
    if not released:
        return None, None
    released = strip_markup(released)
    groups = split_platform_groups(released)
    best = None  # (datekey, datetuple, platform_label)
    labeled = [g for g in groups if g[0]]
    for label, seg in groups:
        for t in parse_dates(seg):
            k = date_key(t)
            if best is None or k < best[0]:
                best = (k, t, label)
    if best is None:
        return None, None
    _, t, label = best
    date = fmt_date(t)
    all_platforms = clean_platform_list(platforms_raw) if platforms_raw else []
    if labeled:
        # collect all labeled groups whose earliest date equals the overall earliest
        plats = []
        for label2, seg in labeled:
            ds = parse_dates(seg)
            if ds and fmt_date(min(ds, key=date_key)) == date:
                for p in split_label(label2):
                    if p not in plats:
                        plats.append(p)
        if plats:
            platform = plats
        else:
            # earliest date is in the unlabeled leading group: the original release.
            # Approximate its platforms as the full list minus later-labeled platforms.
            later = {norm_platform(p) for lbl, _ in labeled for p in split_label(lbl)}
            platform = [p for p in all_platforms if norm_platform(p) not in later] or None
    else:
        platform = all_platforms or None
    return date, platform

def load_display_map(rows):
    """Map canonical platform names to the display form used in the CSV platforms column."""
    from collections import Counter
    counts = {}
    for r in rows:
        for part in r['platforms'].split(' | '):
            _, _, plist = part.partition(': ')
            for p in plist.split(', '):
                p = p.strip()
                if p:
                    counts.setdefault(norm_platform(p), Counter())[p] += 1
    return {k: c.most_common(1)[0][0] for k, c in counts.items()}

def main():
    rows, urls = load_rows_and_urls()
    display = load_display_map(rows)
    titles = {u: url_to_title(u) for u in urls}
    titles = {u: t for u, t in titles.items() if t}
    print(f'{len(urls)} source urls, {len(titles)} resolvable titles', file=sys.stderr)
    cache = fetch_all(sorted(set(titles.values())))
    results = {}
    missing = []
    for u, t in titles.items():
        date, platform = first_release(cache.get(t), t)
        if platform:
            platform = ', '.join(dict.fromkeys(display.get(norm_platform(p), p) for p in platform))
        results[u] = {'title': t, 'date': date, 'platform': platform}
        if not date:
            missing.append((u, t))
    OUT.write_text(json.dumps(results, indent=1, ensure_ascii=False))
    print(f'{sum(1 for r in results.values() if r["date"])} dates, '
          f'{sum(1 for r in results.values() if r["platform"])} platforms, '
          f'{len(missing)} missing dates', file=sys.stderr)
    for u, t in missing[:30]:
        print('  MISSING', t, '<-', u, file=sys.stderr)

if __name__ == '__main__':
    main()
