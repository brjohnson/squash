import json, urllib.request, math, os
from datetime import datetime
from zoneinfo import ZoneInfo
from pathlib import Path
p = Path(__file__).parent / 'public' / 'ratings.json'
d = datetime.now(ZoneInfo('America/New_York')).date().isoformat()
a = {x['date']: x for x in json.loads(p.read_text())}
if os.getenv('SKIP_IF_RECORDED') == '1' and d in a and a[d].get('updatedAt'):
    print(f'Rating already recorded for {d}; skipping scheduled backup.')
    raise SystemExit(0)
with urllib.request.urlopen('https://api.ussquash.com/resources/res/user/584195/ratings', timeout=30) as r:
    rows = json.load(r)
v = next(x['rating'] for x in rows if x['playerId'] == 584195 and x['ratingTypeId'] == 1 and x['sportId'] == 3)
assert isinstance(v, (int, float)) and math.isfinite(v)
now = datetime.now(ZoneInfo('America/New_York'))
d = now.date().isoformat()
a[d] = {'date': d, 'rating': v, 'updatedAt': now.isoformat(timespec='seconds')}
p.write_text(json.dumps([a[k] for k in sorted(a)], indent=2) + '\n')
