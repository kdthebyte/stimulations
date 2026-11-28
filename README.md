# Simulation

See how things work: visual simulations, comparisons and simple theories for everyone. Organised by subject. The first subject is computers, the internet and cyber security. The human body, physics and biology are ready to be added.

- **Visual story: How the internet works**. An animated picture story of a web page travelling as packets.
- **10 interactive simulations**: brain vs CPU, the OS as an office manager, IP and DNS as home address and phonebook, the TCP handshake as a phone call, a firewall as a security guard, encryption as a locked box, passwords as a combination lock, phishing as a con artist, malware as a virus in town, and the SOC as an emergency room.
- **Comparison tables**: human body vs computer, a city vs a network, home safety vs cyber security, your tools as people (with search).
- **Theory**: CIA triad, OSI model, AAA, defense in depth, least privilege, risk, incident response, kill chain, hashing, logs.
- Calm universe look: slow stars, nebula clouds, a pixel-outline cursor trail (mouse only, off for reduced motion). Fonts: Oranienbaum (headings) and Imbue (text).
- Light and dark themes (button at top right). Progress is saved in your browser only.

## Put it online (GitHub Pages)

1. On GitHub (account kdthebyte) click **New repository**, name it `simulation`, make it **Public**, then **Create repository**.
2. Unzip `simulation-site.zip` on your computer. Open the `simulation` folder.
3. In the new repo click **uploading an existing file**. Drag in **everything inside** the folder: `index.html`, `README.md`, `.nojekyll`, and the `css` and `js` folders. Click **Commit changes**.
   - `.nojekyll` is hidden on Windows/Mac. If you can't see it, turn on "show hidden files", or skip it (the site still works without it).
4. Go to **Settings → Pages**. Under *Branch* choose `main` and `/ (root)`, then **Save**.
5. Wait 1–2 minutes, then open **https://kdthebyte.github.io/simulation/**

To update later: upload the changed files again, commit, then press **Ctrl+F5** on the site.

No build step, no server code. It is plain HTML, CSS and JavaScript.

## Adding a new subject later (body, physics, biology…)

1. In `js/content.js`, find `SUBJECTS` and set `ready: true` on the subject (or add a new one).
2. Add simulations to `SIMS` with `subject: '<that id>'`, plus a matching `SIM_MOUNT.<id>` function in `js/sims.js` (or its own file, like `js/story-internet.js`).
3. Add comparison tables to `COMPARE` and theory cards to `THEORY` with the same `subject`.
