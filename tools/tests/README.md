# Tests

Browser and server checks used while building the app. They are not run by Vercel.

They expect this layout, which `setup.sh` makes:

- the repository at `/home/claude/norma-narrandi`
- these scripts copied to `/home/claude` (and `dev.js`, `t.js` to `/home/claude/srv`)
- Python Playwright with Chromium, `redis-server`, `ffmpeg`, Node 18+

```
bash tools/tests/setup.sh
```

## What each one checks

| Script | Checks |
| --- | --- |
| `sample.js` | Builds `/home/claude/sample.json`, a made-up library of 28 books. Run first. `sam.js` builds a second one for a friend. |
| `shot.py main,small,empty,story [width]` | Every screen with full, two-book and empty libraries, and the year recap. Screenshots in `/home/claude/shots`. |
| `rate.py 393` | Quiz, Versus, Mixer and the grading guide. |
| `ser.py 393`, `aut.py 393` | Series pages, author pages, removing and moving books. Open Library answers are faked. |
| `pull.py`, `flick.py` | Pulling a panel down to close it, the page behind staying still, swiping messages away. |
| `ord.js`, `ord.py 393` | Reading orders. The first checks the data in `orders.js`; the second taps through the screens. |
| `solo.py` | Goal, timer, streak, own shelves, rereads, barcode scanner (fake camera showing `bar.png`). |
| `t.js` | The friends server against a real Redis: accounts, privacy, sync, recommendations, buddy reads, deleting an account. |
| `fr.py` | Four phones at once: joining, invites, comparing, recommending, buddy reads, a second phone, signing out. |
| `shop.js`, `new.py` | New and upcoming books: reading Apple's answers on the server, then search, release dates, the Coming soon section and saving on a phone. Apple's and Open Library's answers are faked. |
| `q.js`, `s2.js`, `s3.js` | Quiz question sets for every book; series ordering and gaps across the catalogue. |

## Running

Static pages only: `cd norma-narrandi && python3 -m http.server 8123`.

With the friends server (needed for `t.js`, `fr.py`, `solo.py`):

```
redis-server --port 6399 --save "" --daemonize yes
cd /home/claude/srv && node dev.js &     # site and /api/nn on :8123
node t.js && python3 ../fr.py
```

`dev.js` pretends to be Upstash in front of the local Redis. Run it with `OFF=1` to see the app as it is before a database is connected.
