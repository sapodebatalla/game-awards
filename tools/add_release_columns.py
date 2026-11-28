#!/usr/bin/env python3
"""Merge first-release data (from scrape_releases.py output) into the awards CSV.

Adds two columns after `platforms`:
  - first_release_date:      "Game: YYYY-MM-DD | Game2: ..."
  - first_release_platforms: "Game: Platform, Platform | Game2: ..."
Run scrape_releases.py first to produce releases.json.
"""
import csv, json, re
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
CSV_PATH = REPO / 'data' / 'geoff-keighley-awards.csv'
RELEASES = Path(__file__).resolve().parent / 'releases.json'

def title_of(url):
    m = re.match(r'https?://en\.wikipedia\.org/wiki/(.+)', url)
    if not m:
        return ''
    import urllib.parse
    return urllib.parse.unquote(m.group(1)).split('#')[0].replace('_', ' ').strip()

def base_title(title):
    """Strip Wikipedia disambiguation suffix, e.g. 'Doom (1993 video game)' -> 'doom'."""
    return re.sub(r'\s*\([^)]*\)\s*$', '', title).strip().lower()

def norm_game(g):
    return g.strip().rstrip(':').strip().lower()

def normalize_release_date(date):
    match = re.fullmatch(r'(\d{4})(?:-(\d{1,2}))?(?:-(\d{1,2}))?', date or '')
    if not match:
        return None
    year, month, day = match.groups()
    return f'{int(year):04d}-{int(month or 1):02d}-{int(day or 1):02d}'

def match_games_to_urls(games, urls):
    """Pair each game with its source URL."""
    if len(games) == 1 and len(urls) == 1:
        return {games[0]: urls[0]}
    if len(games) == len(urls):
        return dict(zip(games, urls))
    pairs = {}
    for g in games:
        for u in urls:
            if base_title(title_of(u)) == norm_game(g):
                pairs[g] = u
                break
    if not pairs and len(urls) == 1:
        # e.g. article "Pokémon X and Y" for game "Pokémon X"
        for g in games:
            if base_title(title_of(urls[0])).startswith(norm_game(g)) and len(norm_game(g)) > 2:
                pairs[g] = urls[0]
                break
    return pairs

def main():
    releases = json.loads(RELEASES.read_text())
    rows = list(csv.DictReader(open(CSV_PATH, encoding='utf-8')))
    fields = list(rows[0].keys())
    if 'first_release_date' not in fields:
        at = fields.index('platforms') + 1
        fields[at:at] = ['first_release_date', 'first_release_platforms']
    filled = 0
    for r in rows:
        games = [g.strip() for g in r['associated_games'].split(';') if g.strip()]
        urls = [u.strip() for u in r['platform_sources'].split('|') if u.strip()]
        dates, plats = [], []
        for g, u in match_games_to_urls(games, urls).items():
            rel = releases.get(u)
            if not rel:
                continue
            date = normalize_release_date(rel['date'])
            if date:
                dates.append(f'{g}: {date}')
            if rel['platform']:
                plats.append(f'{g}: {rel["platform"]}')
        r['first_release_date'] = ' | '.join(dates)
        r['first_release_platforms'] = ' | '.join(plats)
        if dates:
            filled += 1
    with open(CSV_PATH, 'w', encoding='utf-8', newline='') as f:
        w = csv.DictWriter(f, fieldnames=fields, lineterminator='\n')
        w.writeheader()
        w.writerows(rows)
    print(f'{filled}/{len(rows)} rows got a first_release_date')

if __name__ == '__main__':
    main()
