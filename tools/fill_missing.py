#!/usr/bin/env python3
"""Resolve Wikipedia articles for games missing platform/release data and fill the CSV.

Only fills EMPTY cells (platforms, first_release_date, first_release_platforms,
platform_sources); existing values are never overwritten.
Reuses the fetching/parsing machinery from scrape_releases.py.
"""
import csv, difflib, json, re, sys, time, unicodedata, urllib.parse
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import scrape_releases as sr

CSV_PATH = sr.CSV_PATH
RELEASES = Path(__file__).resolve().parent / 'releases.json'
RESOLVED = Path(__file__).resolve().parent / 'resolved_urls.json'
WIKI = 'https://en.wikipedia.org/wiki/'

# Names that are not games and have no resolvable Wikipedia game article.
# (Esports teams, people, publications and film/TV adaptations live in their
# own data/geoff-keighley-awards-*.csv files and are never resolved here.)
SKIP = {
    'Star Wars Droid Tycoon',  # Fortnite user-created island, no article
}

# Explicit article titles for ambiguous or franchise names (trusted: checks bypassed).
MANUAL = {
    'Call of Duty': 'Call of Duty (video game)',
    'God of War': 'God of War (2005 video game)',
    'Super Mario': 'Super Mario Bros.',
    'Mario': 'Super Mario Bros.',
    'The Legend of Zelda': 'The Legend of Zelda (video game)',
    'Fallout': 'Fallout (video game)',
    'Sonic the Hedgehog': 'Sonic the Hedgehog (1991 video game)',
    'Castlevania': 'Castlevania (1986 video game)',
    'Mortal Kombat': 'Mortal Kombat (1992 video game)',
    'Like a Dragon': 'Yakuza (video game)',
    "Tom Clancy's Splinter Cell": "Tom Clancy's Splinter Cell (video game)",
    'Twisted Metal': 'Twisted Metal (1995 video game)',
    'Gran Turismo': 'Gran Turismo (1997 video game)',
    'Uncharted': "Uncharted: Drake's Fortune",
    'Resident Evil': 'Resident Evil (1996 video game)',
    'Devil May Cry': 'Devil May Cry (video game)',
    'Pokémon': 'Pokémon Red and Blue',
    'Street Fighter': 'Street Fighter 6',
    'Overwatch': 'Overwatch (2016 video game)',
    'StarCraft II': 'StarCraft II: Wings of Liberty',
    'Leisure Suit Larry: Magda Cum Laude': 'Leisure Suit Larry: Magna Cum Laude',
    'James Bond 007: From Russia With Love': 'From Russia with Love (video game)',
    'James Bond 007: From Russia with Love': 'From Russia with Love (video game)',
    'Punch-Out!!': 'Punch-Out!! (Wii)',
    'Ninja Gaiden': 'Ninja Gaiden (2004 video game)',
    'Prey': 'Prey (2006 video game)',
    'Animal Crossing': 'Animal Crossing (video game)',
    'Guitar Hero': 'Guitar Hero (video game)',
    'Rock Band': 'Rock Band (video game)',
    'Dead Space': 'Dead Space (2008 video game)',
    'Mass Effect': 'Mass Effect (video game)',
    "Assassin's Creed": "Assassin's Creed (video game)",
    'Far Cry': 'Far Cry (video game)',
    'Star Wars: Battlefront': 'Star Wars: Battlefront (2004 video game)',
    'Saints Row': 'Saints Row (2006 video game)',
    'Dead Rising': 'Dead Rising (video game)',
    'Tomb Raider': 'Tomb Raider (2013 video game)',
    'Need for Speed: Most Wanted': 'Need for Speed: Most Wanted (2005 video game)',
    'Metal Gear Solid': 'Metal Gear Solid (1998 video game)',
    'Guild Wars': 'Guild Wars (video game)',
    "Borderlands 2: Tiny Tina's Assault on Dragon Keep": "Tiny Tina's Assault on Dragon Keep",
    "Mark Eckō's Getting Up: Contents Under Pressure":
        "Marc Ecko's Getting Up: Contents Under Pressure",
    '.Hack Part 1 Infection': '.hack//Infection',
    'Pride FC': 'Pride FC: Fighting Championships',
    'Starcraft: Ghost': 'StarCraft: Ghost',
    'Plants vs. Zombies': 'Plants vs. Zombies (video game)',
    'WET': 'Wet (video game)',
    'No More Heroes': 'No More Heroes (video game)',
    'Afro Samurai': 'Afro Samurai (video game)',
    'Goldeneye: Rogue Agent': 'GoldenEye: Rogue Agent',
    'inFAMOUS': 'Infamous (video game)',
}

# Hand-curated data for games whose Wikipedia coverage can't be parsed reliably
# (franchise/animanga articles or infoboxes without release info).
DATA_OVERRIDES = {
    'Umamusume: Pretty Derby': {
        'url': WIKI + 'Umamusume:_Pretty_Derby', 'title': 'Umamusume: Pretty Derby',
        'date': '2021-02-24', 'first_platforms': 'iOS, Android',
        'all_platforms': 'iOS, Android, Windows',
    },
    'Draw Something': {
        'url': WIKI + 'Draw_Something', 'title': 'Draw Something',
        'date': '2012-02', 'first_platforms': 'iOS, Android',
        'all_platforms': 'iOS, Android, Windows Phone',
    },
}


def simplify(s):
    s = unicodedata.normalize('NFKD', s)
    s = ''.join(c for c in s if not unicodedata.combining(c))
    return re.sub(r'[^a-z0-9]+', ' ', s.lower()).strip()


def name_matches(name, title):
    base = simplify(re.sub(r'\s*\([^)]*\)\s*$', '', title))
    n = simplify(name)
    return (base == n or base.startswith(n + ' ') or n.startswith(base + ' ')
            or difflib.SequenceMatcher(None, base, n).ratio() >= 0.85)


def is_game_article(wt):
    # accept "Infobox video game(s)" / "Video game infobox" but not "... series" etc.
    return bool(wt) and re.search(
        r'\{\{\s*(Infobox video games?|Video game infobox)\s*[\n|]', wt, re.I)


def earliest_year(wt):
    released = sr.extract_param(wt, ['released', 'release', 'first release date', 'releases'])
    if not released:
        return None
    ds = sr.parse_dates(sr.strip_markup(released))
    return min(ds, key=sr.date_key)[0] if ds else None


def search_titles(name):
    data = sr.api_get({'action': 'query', 'list': 'search', 'srlimit': '8',
                       'srsearch': f'{name} video game', 'format': 'json',
                       'formatversion': '2'})
    return [h['title'] for h in (data.get('query', {}).get('search') or [])]


def resolve(names_years):
    """Map game name -> article title (or None). Cached in resolved_urls.json."""
    resolved = json.loads(RESOLVED.read_text()) if RESOLVED.exists() else {}
    candidates = {}  # name -> ordered candidate titles
    for name, year in sorted(names_years.items()):
        if name in resolved:
            continue
        if name in SKIP:
            resolved[name] = None
            continue
        if name in MANUAL:
            candidates[name] = [MANUAL[name]]
            continue
        cands = [name, f'{name} (video game)', f'{name} ({year} video game)']
        cands += search_titles(name)
        time.sleep(0.3)
        candidates[name] = list(dict.fromkeys(cands))
    all_titles = sorted({t for cs in candidates.values() for t in cs})
    cache = sr.fetch_all(all_titles)
    for name, cands in candidates.items():
        year = names_years[name]
        best = None  # (score, order, title)
        manual = name in MANUAL
        for i, t in enumerate(cands):
            wt = cache.get(t)
            if not wt:
                continue
            if not manual and not is_game_article(wt):
                continue
            if not manual and not name_matches(name, t):
                continue
            y = earliest_year(wt)
            if y and y > year + 3:
                continue
            score = abs(y - year) if y else 6
            if best is None or (score, i) < best[:2]:
                best = (score, i, t)
        resolved[name] = best[2] if best else None
    RESOLVED.write_text(json.dumps(resolved, indent=1, ensure_ascii=False))
    return resolved


def title_to_url(title):
    return WIKI + urllib.parse.quote(title.replace(' ', '_'), safe="!$&'()*+,-./:;=@_~")


def propagate_from_filled(rows, names, incomplete):
    """Reuse data for a game from rows where it is already filled in."""
    out = {}
    for r in rows:
        if incomplete(r):
            continue
        games = [g.strip() for g in r['associated_games'].split(';') if g.strip()]
        for name in names:
            if name not in games or name in out:
                continue

            def seg(col):
                for part in r[col].split(' | '):
                    if part.startswith(f'{name}: '):
                        return part[len(name) + 2:].strip()
                return None

            d = {'all_platforms': seg('platforms'), 'date': seg('first_release_date'),
                 'first_platforms': seg('first_release_platforms')}
            if d['date'] and d['all_platforms'] and d['first_platforms']:
                urls = [u.strip() for u in r['platform_sources'].split('|') if u.strip()]
                d['url'] = urls[0] if len(games) == 1 and len(urls) == 1 else None
                out[name] = d
    return out


def main():
    rows = list(csv.DictReader(open(CSV_PATH, encoding='utf-8')))
    fields = list(rows[0].keys())
    display = sr.load_display_map(rows)

    def disp(platforms):
        return ', '.join(dict.fromkeys(display.get(sr.norm_platform(p), p) for p in platforms))

    def incomplete(r):
        return (r['associated_games'].strip()
                and (not r['platforms'].strip() or not r['first_release_date'].strip()
                     or not r['first_release_platforms'].strip()))

    names_years = {}
    for r in rows:
        if not incomplete(r):
            continue
        for g in r['associated_games'].split(';'):
            g = g.strip()
            if g:
                y = int(r['year'])
                names_years[g] = min(names_years.get(g, y), y)
    print(f'{len(names_years)} distinct games to resolve', file=sys.stderr)

    data = propagate_from_filled(rows, set(names_years), incomplete)
    data.update(DATA_OVERRIDES)
    for name in list(names_years):
        if name in data:
            del names_years[name]
    print(f'{len(data)} games satisfied by propagation/overrides', file=sys.stderr)

    resolved = resolve(names_years)
    titles = sorted({t for t in resolved.values() if t})
    cache = sr.fetch_all(titles)

    for name, title in resolved.items():
        if name in data:
            continue
        wt = cache.get(title) if title else None
        if not wt:
            continue
        date, first_plats = sr.first_release(wt, title)
        plats_raw = sr.extract_param(wt, ['platforms', 'platform'])
        all_plats = sr.clean_platform_list(plats_raw) if plats_raw else []
        if len(all_plats) == 1:
            first_plats = all_plats  # single-platform game: avoid mis-parsed labels
        data[name] = {
            'url': title_to_url(title), 'title': title, 'date': date,
            'first_platforms': disp(first_plats) if first_plats else None,
            'all_platforms': disp(all_plats) if all_plats else None,
        }

    filled = 0
    for r in rows:
        if not incomplete(r):
            continue
        games = [g.strip() for g in r['associated_games'].split(';') if g.strip()]
        plats, dates, firsts, urls = [], [], [], []
        for g in games:
            d = data.get(g)
            if not d:
                continue
            if d.get('url'):
                urls.append(d['url'])
            if d['all_platforms']:
                plats.append(f'{g}: {d["all_platforms"]}')
            if d['date']:
                dates.append(f'{g}: {d["date"]}')
            if d['first_platforms']:
                firsts.append(f'{g}: {d["first_platforms"]}')
        changed = False
        if not r['platforms'].strip() and plats:
            r['platforms'] = ' | '.join(plats); changed = True
        if not r['first_release_date'].strip() and dates:
            r['first_release_date'] = ' | '.join(dates); changed = True
        if not r['first_release_platforms'].strip() and firsts:
            r['first_release_platforms'] = ' | '.join(firsts); changed = True
        if not r['platform_sources'].strip() and urls:
            r['platform_sources'] = ' | '.join(dict.fromkeys(urls)); changed = True
        filled += changed

    with open(CSV_PATH, 'w', encoding='utf-8', newline='') as f:
        w = csv.DictWriter(f, fieldnames=fields, lineterminator='\n')
        w.writeheader()
        w.writerows(rows)

    # keep releases.json in sync for the existing pipeline
    releases = json.loads(RELEASES.read_text()) if RELEASES.exists() else {}
    for d in data.values():
        if d.get('url') and d.get('title'):
            releases.setdefault(d['url'], {'title': d['title'], 'date': d['date'],
                                           'platform': d['first_platforms']})
    RELEASES.write_text(json.dumps(releases, indent=1, ensure_ascii=False))

    unresolved = sorted(n for n, t in resolved.items() if not t and n not in SKIP)
    print(f'filled {filled} rows; {len(data)} games resolved; '
          f'{len(unresolved)} unresolved', file=sys.stderr)
    for n in unresolved:
        print('  UNRESOLVED', n, file=sys.stderr)


if __name__ == '__main__':
    main()
