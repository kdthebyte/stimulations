# Simulation

See how things work: visual simulations, comparisons and simple theories for everyone, organised by subject.

## What's inside

- **Opening scene (home page)**: a 3D opening made entirely of tiny particles. It starts with one tiny glowing nucleus (a ball of swirling specks, with three electrons leaving trails of dust). Scroll (or swipe, tap or press a key) and it grows. Two human hands made of particles gather out of drifting dust and reach in, like Michelangelo's "Creation of Adam": the fingers curl and stretch, one finger points, and they touch it. It bursts like a big bang, the hands blow apart into star dust and the line **"Know the unknowns"** appears. Then 5 particle scenes flow into each other: a laptop that comes apart and clicks back together, a spiral galaxy, Earth with city lights, clouds and data racing between cities, a DNA double helix (a twisted ladder) built atom by atom, and a nerve cell (dendrites, cell body, axon, myelin, terminals) passing signals. Every scene has small labels that name its parts. It plays once per browser session. "Skip intro" jumps straight in, and "Replay the big bang" plays it again. The dots under the caption jump to any scene.
- **One background from top to bottom**: the opening is see-through, so the same moving background runs behind the opening and the rest of the page. In dark mode the particles are points of light; in light mode they turn into fine ink dots.
- **Background**: a slowly changing gradient with soft radial glows and a waving shimmer of tiny lights (deep space in dark mode, pastel in light mode).
- **Subjects**: Computers (How computers work, Networks and Security), Mind & psychology (Attention & perception, People & social life, Mindset & coping), Communication (How messages travel, Listening & speaking), Literature (Plays & epics, Poets & their books, How stories work) and Art (Artists & their works, How art works). The human body, Physics & the universe and Biology are ready to be filled in.
- **Old-paper look for Literature and Art**: parchment pages in light mode and dark leather with gold in dark mode, old-book fonts, wax-seal initials and drop capitals.
- **Visual story: How the internet works**: an animated picture story of a web page travelling as packets.
- **18 interactive simulations**: brain vs CPU, the OS as an office manager, IP and DNS as a home address and phonebook, the TCP handshake as a phone call, a firewall as a security guard, encryption as a locked box, passwords as a combination lock, phishing as a con artist, malware as a virus in town, and the SOC as an emergency room.
  - **Communication**: the whisper chain (noise and "repeat it back", like TCP), pick the right channel (face, video, phone, voice note, chat, email), and active listening (a friend opens up, or shuts down, depending on your replies).
  - **Literature, as stories you play**: The Merchant of Venice (choose a casket, then save Antonio in court), Silappatikaram (you are the king of Madurai: punish now, or ask for proof?), and Shakuntala (prove who she is when the king's memory is gone).
  - **Art**: drag the vanishing point of a hallway (one-point perspective, like The Last Supper), and Seurat's dots of pure colour next to a screen's red, green and blue pixels.
- **Poets and artists**: a page each for Thiruvalluvar, Avvaiyar, Kalidasa, Subramania Bharati, Rabindranath Tagore, William Shakespeare, Leonardo da Vinci, Michelangelo, Vincent van Gogh, Hokusai, Raja Ravi Varma and Amrita Sher-Gil: their life, famous works, the books and letters they wrote, a famous line and a "did you know".
- **Comparison tables**: human body vs computer, a city vs a network, home safety vs cyber security, your tools as people, talking vs networking, old stories and their modern twins, a painter's studio vs a computer (with search).
- **Theories**, grouped by subject and topic: binary, client and server, the OSI model, CIA triad, AAA, defense in depth, least privilege, risk, incident response, kill chain, hashing, logs, the **Red Car Theory** (with a playable road) and the **Burnt Toast Theory** (with a toaster and two timelines: the one you live and the one you never see). New in this round, each with something to try: the white bear (try not to think of it), unfinished tasks (the Zeigarnik effect), the spotlight effect, the pratfall effect, the Ben Franklin effect, big rocks first (the jar), Dunning-Kruger, the Shannon-Weaver model, words vs tone vs face (the 7-38-55 myth), the Johari window, the nine moods of Indian drama (navarasa), the hero's journey, Chekhov's gun, the colour wheel and art through time.
- **Look and feel**: fonts Instrument Serif (titles) and Urbanist (text), plus Cormorant Garamond, EB Garamond and Noto Serif Tamil on the Literature and Art pages, a small glowing dot cursor (mouse only), light and dark themes with the button at top right (the opening follows the theme too).
- People who turn on "reduce motion" in their system settings get still pictures instead of animations. Phones get a lighter version of the opening. Browsers without WebGL 2 get the older, simpler opening.
- Progress is saved in your browser only.

## Credits

- Red Car Theory is based on ["Red Car Theory" by Marcus Dickinson](https://medium.com/@marcus_78785/red-car-theory-8dde1136086e) (Medium, 3 Oct 2023).
- Burnt Toast Theory is based on ["What Is the Burnt Toast Theory?" by Heather Hobbs, medically reviewed by Tiffany Taft, PsyD](https://www.healthline.com/health/burnt-toast-theory#if-you-need-help) (Healthline, 15 July 2025).
- Earth textures: [Solar System Scope](https://www.solarsystemscope.com/textures/), licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) (see `assets/earth/CREDITS.txt`).
- Hand models: WebXR Input Profiles "generic hand" models, MIT License, © 2019 Amazon (see `assets/hands/LICENSE.txt`).
- 3D engine: [three.js](https://threejs.org) r170, MIT License (see `js/vendor/three/LICENSE.txt`).
- Smoothing of the hands: three-subdivide by Stephens Nunnally, MIT License (see `js/vendor/three/addons/three-subdivide/LICENSE.txt`).
- The hand particles take their shape from the hand models, and the Earth particles take their colours from the Earth textures.
- Facts on the poet, artist and theory cards were checked against the Wikipedia articles (and the studies) linked at the bottom of each card or page.

## Put it online (GitHub Pages)

1. On GitHub (account kdthebyte) click **New repository**, name it `simulation`, make it **Public**, then **Create repository**.
2. Unzip `simulation-site.zip` on your computer. Open the `simulation` folder.
3. In the new repo click **uploading an existing file**. Drag in **everything inside** the folder: `index.html`, `README.md`, `.nojekyll`, and the `assets`, `css` and `js` folders (drag the folders themselves, so the folders inside them come along). Click **Commit changes**.
   - `.nojekyll` is hidden on Windows/Mac. If you can't see it, turn on "show hidden files", or skip it (the site still works without it).
4. Go to **Settings → Pages**. Under *Branch* choose `main` and `/ (root)`, then **Save**.
5. Wait 1–2 minutes, then open **https://kdthebyte.github.io/simulation/**

**To update later:** upload `index.html`, `README.md` and the whole `assets`, `css` and `js` folders again, commit, then press **Ctrl+F5** on the site. The opening needs all three folders `assets`, `js/intro3d` and `js/vendor`. The site has 40 files, which is under GitHub's limit of 100 files per upload. A few older files are no longer used (`js/intro3d/space.js` and the `postprocessing`, `shaders` and `environments` folders inside `js/vendor/three/addons`); if they are still in your repo they do no harm, and you can delete them.

No build step, no server code. It is plain HTML, CSS and JavaScript.

## Adding more later

All the text lives in the content files: `js/content.js` (Computers and Mind), `js/content-communication.js`, `js/content-literature.js` and `js/content-art.js`.

- **A new subject** (body, physics, biology…): find `SUBJECTS`, set `ready: true` and add its `topics` (each topic has an `id`, an `icon` and a `name`).
- **A simulation**: add an entry to `SIMS` with `subject` and `topic`, plus a matching `SIM_MOUNT.<id>` function in `js/sims.js` or `js/sims-people.js` (or its own file, like `js/story-internet.js`). Stories told in scenes (like the anklet and the ring) use the small `story()` helper in `js/sims-people.js`.
- **A play or epic**: add it to `SIMS` in `js/content-literature.js` with `topic: 'plays'` and write its scenes with `story()`. Good next ones: Kamba Ramayanam, Manimekalai, Romeo and Juliet, Hamlet, Mricchakatika (The Little Clay Cart), Kumaran Asan's poems and Chemmeen.
- **A poet or an artist**: add an entry to `PEOPLE` (in `js/content-literature.js` or `js/content-art.js`) with `life`, `works`, optional `books`, `quote` and `fact`. The page at `#/person/<id>` is built from it.
- **A theory**: add an entry to `THEORY` with `subject` and `topic`. Add `source: { text, url }` to show a credit link. Add `widget: '<name>'` to show one of the small hands-on pictures in `js/widgets.js`, and `wide: true` for a full-width card.
- **A comparison table**: add an entry to `COMPARE` with `subject` and `topic`.
- **An opening scene**: each 3D scene is its own file in `js/intro3d/` (for example `dna.js`), listed in `scenes` and `META` (captions) in `js/intro3d/main.js`. A scene builds its particles with the `Cloud` helper in `js/intro3d/pcloud.js` (positions, colours, and how each particle is lit), and gives `samples()` so the particle swarm can fly into it. The older 2D opening in `js/intro.js` is only a backup for browsers without WebGL 2.
