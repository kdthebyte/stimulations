# Simulation

See how things work: visual simulations, comparisons and simple theories for everyone, organised by subject.

## What's inside

- **Opening scene (home page)**: a realistic 3D opening. It starts with one tiny white glowing nucleus. Scroll (or swipe, tap or press a key) and it grows. Two human hands reach in, like Michelangelo's "Creation of Adam", and touch it. It bursts like a big bang into star dust and the line **"Know the unknowns"** appears. Then 5 realistic scenes flow into each other through particles: a laptop that comes apart (with labels for each part) and clicks back together, a spiral galaxy, Earth with data racing between cities, a DNA double helix built atom by atom, and living nerve cells passing signals. It plays once per browser session. "Skip intro" jumps straight in, and "Replay the big bang" plays it again. The dots under the caption jump to any scene.
- **Background**: a slowly changing gradient with soft radial glows and a waving shimmer of tiny lights (deep space in dark mode, pastel in light mode).
- **Subjects**: Computers (How computers work, Networks and Security) and Mind & psychology (Attention & perception, Mindset & coping). The human body, Physics & the universe and Biology are ready to be filled in.
- **Visual story: How the internet works**: an animated picture story of a web page travelling as packets.
- **10 interactive simulations**: brain vs CPU, the OS as an office manager, IP and DNS as a home address and phonebook, the TCP handshake as a phone call, a firewall as a security guard, encryption as a locked box, passwords as a combination lock, phishing as a con artist, malware as a virus in town, and the SOC as an emergency room.
- **Comparison tables**: human body vs computer, a city vs a network, home safety vs cyber security, your tools as people (with search).
- **Theories**, grouped by subject and topic: binary, client and server, the OSI model, CIA triad, AAA, defense in depth, least privilege, risk, incident response, kill chain, hashing, logs, the **Red Car Theory** (with a playable road) and the **Burnt Toast Theory** (with a toaster and two timelines: the one you live and the one you never see).
- **Look and feel**: fonts Instrument Serif (titles) and Urbanist (text), a small glowing dot cursor (mouse only), light and dark themes with the button at top right. The opening is always a dark "cinema" stage, even in light mode.
- People who turn on "reduce motion" in their system settings get still pictures instead of animations. Phones get a lighter version of the opening. Browsers without WebGL 2 get the older, simpler opening.
- Progress is saved in your browser only.

## Credits

- Red Car Theory is based on ["Red Car Theory" by Marcus Dickinson](https://medium.com/@marcus_78785/red-car-theory-8dde1136086e) (Medium, 3 Oct 2023).
- Burnt Toast Theory is based on ["What Is the Burnt Toast Theory?" by Heather Hobbs, medically reviewed by Tiffany Taft, PsyD](https://www.healthline.com/health/burnt-toast-theory#if-you-need-help) (Healthline, 15 July 2025).
- Earth textures: [Solar System Scope](https://www.solarsystemscope.com/textures/), licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) (see `assets/earth/CREDITS.txt`).
- Hand models: WebXR Input Profiles "generic hand" models, MIT License, © 2019 Amazon (see `assets/hands/LICENSE.txt`).
- 3D engine: [three.js](https://threejs.org) r170, MIT License (see `js/vendor/three/LICENSE.txt`).
- Smoothing of the hands: three-subdivide by Stephens Nunnally, MIT License (see `js/vendor/three/addons/three-subdivide/LICENSE.txt`).

## Put it online (GitHub Pages)

1. On GitHub (account kdthebyte) click **New repository**, name it `simulation`, make it **Public**, then **Create repository**.
2. Unzip `simulation-site.zip` on your computer. Open the `simulation` folder.
3. In the new repo click **uploading an existing file**. Drag in **everything inside** the folder: `index.html`, `README.md`, `.nojekyll`, and the `assets`, `css` and `js` folders (drag the folders themselves, so the folders inside them come along). Click **Commit changes**.
   - `.nojekyll` is hidden on Windows/Mac. If you can't see it, turn on "show hidden files", or skip it (the site still works without it).
4. Go to **Settings → Pages**. Under *Branch* choose `main` and `/ (root)`, then **Save**.
5. Wait 1–2 minutes, then open **https://kdthebyte.github.io/simulation/**

**To update later:** upload `index.html`, `README.md` and the whole `assets`, `css` and `js` folders again, commit, then press **Ctrl+F5** on the site. This version adds the new folders `assets`, `js/intro3d` and `js/vendor`, so the opening needs all three. The site has 46 files, which is under GitHub's limit of 100 files per upload.

No build step, no server code. It is plain HTML, CSS and JavaScript.

## Adding more later

All the text lives in `js/content.js`.

- **A new subject** (body, physics, biology…): find `SUBJECTS`, set `ready: true` and add its `topics` (each topic has an `id`, an `icon` and a `name`).
- **A simulation**: add an entry to `SIMS` with `subject` and `topic`, plus a matching `SIM_MOUNT.<id>` function in `js/sims.js` (or its own file, like `js/story-internet.js`).
- **A theory**: add an entry to `THEORY` with `subject` and `topic`. Add `source: { text, url }` to show a credit link.
- **A comparison table**: add an entry to `COMPARE` with `subject` and `topic`.
- **An opening scene**: each 3D scene is its own file in `js/intro3d/` (for example `galaxy.js`), listed in `scenes` and `META` (captions) in `js/intro3d/main.js`. The older 2D opening in `js/intro.js` is only a backup for browsers without WebGL 2.
