# Norma Narrandi

A personal book rating app. This repository is the website itself: whatever is on the `main` branch is what Vercel serves.

- Author pages: also `series.js`.
- Series pages: `series.js` puts a series in order; `later.js` lists newer volumes the catalogue is missing. Add a line there when a new one comes out.
- Grading guide, the long version: `guide.js`. Rating quiz questions: `quiz.js`.
- Screens: `src/app.jsx`. Daily mixes, reader types, facts, stamps, recaps and the drawn jackets: `fun.js`. Category wording: `rubric.js`. Suggestions: `engine.js`. Book lookup and covers: `lookup.js`.
- After any change, run `node tools/build.js` and commit everything. It rebuilds `app.js` and gives `sw.js` a new version, which is how phones know to update.
- No reading data is stored here. Each person's library stays on their own device.

Fonts: Caprasimo and Figtree, both under the SIL Open Font License (see `fonts/`).

Book data: goodbooks-10k by Zygmunt Zajac (CC BY-SA 4.0) and its extended edition by malcolmosh; Best Books Ever dataset by Lorena Casanova Lozano and Sergio Costa Planells (CC BY-NC 4.0, non-commercial). Search and some covers come from Open Library.
