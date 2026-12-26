# Norma Narrandi

A personal book rating app. This repository is the website itself: whatever is on the `main` branch is what Vercel serves.

- Author pages: also `series.js`.
- Series pages: `series.js` puts a series in order; `later.js` lists newer volumes the catalogue is missing. Add a line there when a new one comes out.
- Reading orders for shared worlds (Cosmere, Realm of the Elderlings and 25 more): `orders.js`. One line per book, then the recommended and chronological orders. After adding a book, run `node ord.js` from the tests, which checks every order.
- Grading guide, the long version: `guide.js`. Rating quiz questions: `quiz.js`.
- Screens: `src/app.jsx`. Daily mixes, reader types, facts, stamps, recaps and the drawn jackets: `fun.js`. Category wording: `rubric.js`. Suggestions: `engine.js`. Book lookup and covers: `lookup.js`.
- New and upcoming books: `api/books.js` asks Apple's store search (no key), `lookup.js` merges the answer with Open Library. Without it the app works as before. Books saved from there have ids starting with `i`.
- After any change, run `node tools/build.js` and commit everything. It rebuilds `app.js` and gives `sw.js` a new version, which is how phones know to update.
- Friends: `api/nn.js` is the server, a Vercel function storing its data in an Upstash Redis database connected to the Vercel project. `cloud.js` is the phone's side of it, `social.js` compares two readers. Accounts are invite-only: the first person to join needs no code, everyone else needs a friend's.
- No reading data is in this repository. A library lives on its owner's device, and in the Redis database if they joined Friends.
- The barcode scanner is ZXing (Apache 2.0), loaded only when used: `vendor/zxing.js`.

Fonts: Caprasimo and Figtree, both under the SIL Open Font License (see `fonts/`).

Book data: goodbooks-10k by Zygmunt Zajac (CC BY-SA 4.0) and its extended edition by malcolmosh; Best Books Ever dataset by Lorena Casanova Lozano and Sergio Costa Planells (CC BY-NC 4.0, non-commercial). Search and some covers come from Open Library. Release dates, descriptions and covers of new books come from Apple Books.
