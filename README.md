# Simulation

See how things work: visual simulations, comparisons and simple theories for everyone, organised by subject.

## What's inside

- **Opening scene (home page)**: a dark page with one tiny glowing nucleus. Scroll, tap or press a key and a hand made of particles reaches out and touches it. It bursts like a big bang, and the particles become 5 animations: a computer that comes apart and goes back together, the internet as a globe with travelling packets, a spiral galaxy, a DNA helix and a beating heart. It plays once per browser session. "Skip intro" jumps straight in, and "Replay the big bang" plays it again.
- **Subjects**: Computers (split into How computers work, Networks and Security) and Mind & psychology. The human body, Physics & the universe and Biology are ready to be filled in.
- **Visual story: How the internet works**: an animated picture story of a web page travelling as packets.
- **10 interactive simulations**: brain vs CPU, the OS as an office manager, IP and DNS as a home address and phonebook, the TCP handshake as a phone call, a firewall as a security guard, encryption as a locked box, passwords as a combination lock, phishing as a con artist, malware as a virus in town, and the SOC as an emergency room.
- **Comparison tables**: human body vs computer, a city vs a network, home safety vs cyber security, your tools as people (with search).
- **Theories**, grouped by subject and topic: binary, client and server, the OSI model, CIA triad, AAA, defense in depth, least privilege, risk, incident response, kill chain, hashing, logs, and the **Red Car Theory** (Mind & psychology, with a playable road).
- **Look and feel**: a slowly changing nebula gradient with soft grain (deep space in dark mode, cloud white in light mode), a small glowing dot cursor with a few micro particles (mouse only), fonts Instrument Serif (titles) and Urbanist (text). Light and dark themes with the button at top right.
- People who turn on "reduce motion" in their system settings get still pictures instead of animations. Phones get a lighter version of the opening scene.
- Progress is saved in your browser only.

## Credits

- Red Car Theory is based on ["Red Car Theory" by Marcus Dickinson](https://medium.com/@marcus_78785/red-car-theory-8dde1136086e) (Medium, 3 Oct 2023). The site links to the article from the theory card.

## Put it online (GitHub Pages)

1. On GitHub (account kdthebyte) click **New repository**, name it `simulation`, make it **Public**, then **Create repository**.
2. Unzip `simulation-site.zip` on your computer. Open the `simulation` folder.
3. In the new repo click **uploading an existing file**. Drag in **everything inside** the folder: `index.html`, `README.md`, `.nojekyll`, and the `css` and `js` folders. Click **Commit changes**.
   - `.nojekyll` is hidden on Windows/Mac. If you can't see it, turn on "show hidden files", or skip it (the site still works without it).
4. Go to **Settings → Pages**. Under *Branch* choose `main` and `/ (root)`, then **Save**.
5. Wait 1–2 minutes, then open **https://kdthebyte.github.io/simulation/**

**To update later:** upload `index.html`, `README.md` and the whole `css` and `js` folders again (this version adds the new file `js/intro.js`), commit, then press **Ctrl+F5** on the site.

No build step, no server code. It is plain HTML, CSS and JavaScript.

## Adding more later

All the text lives in `js/content.js`.

- **A new subject** (body, physics, biology…): find `SUBJECTS`, set `ready: true` and add its `topics` (each topic has an `id`, an `icon` and a `name`).
- **A simulation**: add an entry to `SIMS` with `subject` and `topic`, plus a matching `SIM_MOUNT.<id>` function in `js/sims.js` (or its own file, like `js/story-internet.js`).
- **A theory**: add an entry to `THEORY` with `subject` and `topic`. Add `source: { text, url }` to show a credit link.
- **A comparison table**: add an entry to `COMPARE` with `subject` and `topic`.
- **An opening animation**: the 5 scenes are in `SCENES` in `js/intro.js`.
