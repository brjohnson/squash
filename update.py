import json, urllib.request, math
from datetime import datetime
from zoneinfo import ZoneInfo
from pathlib import Path
p = Path(__file__).parent / 'public' / 'ratings.json'
with urllib.request.urlopen('https://api.ussquash.com/resources/res/user/584195/ratings', timeout=30) as r:
    rows = json.load(r)
v = next(x['rating'] for x in rows if x['playerId'] == 584195 and x['ratingTypeId'] == 1 and x['sportId'] == 3)
assert isinstance(v, (int, float)) and math.isfinite(v)
d = datetime.now(ZoneInfo('America/New_York')).date().isoformat()
a = {x['date']: x['rating'] for x in json.loads(p.read_text())}
a[d] = v
p.write_text(json.dumps([{'date': k, 'rating': a[k]} for k in sorted(a)], indent=2) + '\n')
