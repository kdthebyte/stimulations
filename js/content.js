/* Simulation · all written content (subjects, simulation info, comparisons, theory) */

/* Subjects. To add a new subject later: add it here with ready: true, then give its simulations,
   comparisons and theory cards the same `subject` id. */
window.SUBJECTS = [
  { id: 'tech', icon: '💻', name: 'Computers, internet & cyber security', short: 'Tech & cyber', desc: 'How computers think, how the internet moves things around, and how we keep it all safe.', ready: true },
  { id: 'body', icon: '🫀', name: 'The human body', short: 'Human body', desc: 'Your heart, brain and immune system, shown as pumps, networks and security teams.', ready: false },
  { id: 'physics', icon: '🪐', name: 'Physics', short: 'Physics', desc: 'Gravity, light, sound and energy, through things you can push, drop and play with.', ready: false },
  { id: 'biology', icon: '🌱', name: 'Biology', short: 'Biology', desc: 'Cells, DNA and how living things grow, explained as cities, recipes and factories.', ready: false }
];


window.SIMS = [
  {
    id: 'brain', subject: 'tech', human: '🧠', computer: '💻', level: 'Computer basics',
    title: 'Your brain vs the CPU',
    blurb: 'Watch how a thought travels from long-term memory to your attention, just like data goes from the disk to RAM to the CPU.',
    metaphor: [['Brain doing the thinking', 'CPU (processor)'], ['What you hold in mind right now', 'RAM (memory)'], ['Long-term memory / a notebook', 'Storage (SSD or hard disk)'], ['Forgetting when you fall asleep', 'RAM is wiped when power goes off']],
    takeaways: ['The CPU only works on what is in RAM, never directly on the disk.', 'RAM is fast but small and temporary. Storage is big and permanent but slower.', 'A "slow computer" often means RAM is full, so it keeps going back to the slow disk.'],
    security: 'Some malware hides only in RAM ("fileless malware"), so it leaves no file on the disk. That is why SOC tools like Wazuh also watch running processes, not just files.',
    quiz: { q: 'You restart your laptop. What gets wiped?', opts: ['Files on the SSD', 'Everything in RAM', 'Your installed apps'], a: 1, why: 'RAM is like short-term memory: it needs power. Storage keeps your files after a restart.' }
  },
  {
    id: 'manager', subject: 'tech', human: '👩‍💼', computer: '⚙️', level: 'Computer basics',
    title: 'The OS is an office manager',
    blurb: 'Jobs pile up and the manager hands them to workers. That is how the operating system shares CPU cores between apps.',
    metaphor: [['Office manager', 'Operating system (Windows, Linux)'], ['Workers at desks', 'CPU cores'], ['Jobs waiting in a tray', 'Processes in the run queue'], ['"Drop that, this is urgent!"', 'Priority and interrupts']],
    takeaways: ['A computer seems to do many things at once because the OS switches between jobs very fast.', 'More cores = more workers who can truly work at the same time.', 'Each running program is a "process". Task Manager or `ps` on Linux shows them.'],
    security: 'An attacker\'s program is also just a process. SOC analysts look for odd ones, like Word starting PowerShell. That parent-child pattern is a classic alert.',
    quiz: { q: 'What does a CPU core most closely match in the office?', opts: ['The manager', 'One worker at a desk', 'The filing cabinet'], a: 1, why: 'Each core is a worker. The OS (manager) decides who works on what.' }
  },
  {
    id: 'internet', subject: 'tech', human: '✉️', computer: '🌍', level: 'Networking', visual: true,
    title: 'How the internet works',
    blurb: 'A picture story. Watch a web page get cut into packets, fly across the world by different roads, and click back together on your screen.',
    metaphor: [['Asking a library for a book', 'Requesting a web page'], ['Cutting a letter into numbered postcards', 'Packets'], ['Phonebook', 'DNS'], ['Post offices passing letters on', 'Routers'], ['Roads and sea routes', 'Cables and undersea cables'], ['A jigsaw with numbered pieces', 'Reassembling packets']],
    takeaways: ['Everything online travels as small numbered packets.', 'Packets can take different paths and still arrive at the same place.', 'DNS turns names into numbers before anything is sent.', 'The whole trip usually takes less than a second.'],
    security: 'Every hop is a place where traffic can be watched. That is why HTTPS encrypts packets, and why tools like Wireshark (which reads packets) are so useful to analysts.',
    quiz: { q: 'Why are web pages split into packets?', opts: ['To make them prettier', 'So small pieces can travel separately and be rebuilt', 'Because routers are small'], a: 1, why: 'Small numbered pieces can take any free road, be re-sent if lost, and be rebuilt in order.' }
  },
  {
    id: 'address', subject: 'tech', human: '🏠', computer: '🌐', level: 'Networking',
    title: 'IP address & DNS: home address & phonebook',
    blurb: 'Type a website name and follow it as it is looked up in the "phonebook" (DNS) and delivered to the right "house" (IP address).',
    metaphor: [['Your home address', 'IP address (203.0.113.10)'], ['A person\'s name', 'Domain name (example.com)'], ['Phonebook / contacts app', 'DNS server'], ['Post office sorting letters', 'Router'], ['Flat number inside the building', 'Port number (443, 80, 22)']],
    takeaways: ['People remember names, computers need numbers. DNS turns one into the other.', 'Routers pass packets hop by hop, like post offices passing a letter along.', 'A port picks which "flat" (service) in the building gets the packet.'],
    security: 'If an attacker poisons the phonebook (DNS spoofing), your browser goes to the wrong house. Odd DNS lookups are also a sign of malware calling home.',
    quiz: { q: 'What is DNS most like?', opts: ['A phonebook', 'A locked box', 'A security guard'], a: 0, why: 'DNS looks up a name and gives back a number (IP address), like a phonebook.' }
  },
  {
    id: 'handshake', subject: 'tech', human: '📞', computer: '🤝', level: 'Networking',
    title: 'TCP handshake: a phone call',
    blurb: 'TCP starts with "Hello? / Hi, can you hear me? / Yes!" UDP just shouts across the room. Compare them and drop some packets.',
    metaphor: [['"Hello, can you hear me?"', 'SYN'], ['"Yes, I can. Can you hear me?"', 'SYN-ACK'], ['"Yes! Let\'s talk."', 'ACK'], ['"Sorry, say that again?"', 'Retransmission'], ['Shouting announcements', 'UDP (no handshake)']],
    takeaways: ['TCP is careful: it checks the other side is there and re-sends lost pieces.', 'UDP is quick: no checks, used for video calls, games and DNS.', 'Wireshark shows the SYN, SYN-ACK, ACK at the start of every TCP chat.'],
    security: 'Nmap\'s "SYN scan" says hello to many ports and hangs up early, to see who answers. Lots of SYNs with no ACK is a sign of a scan or a SYN flood attack.',
    quiz: { q: 'Which one checks that every message arrived?', opts: ['UDP', 'TCP', 'Both equally'], a: 1, why: 'TCP is the careful phone call. UDP shouts and hopes for the best.' }
  },
  {
    id: 'firewall', subject: 'tech', human: '💂', computer: '🧱', level: 'Security',
    title: 'Firewall: the security guard',
    blurb: 'You write the guard\'s rule list. Visitors (packets) arrive at the gate and the guard lets them in or turns them away.',
    metaphor: [['Security guard at the gate', 'Firewall'], ['Guest list', 'Firewall rules (allow / deny)'], ['Which door the visitor wants', 'Port (80 web, 22 SSH, 3389 RDP)'], ['"Nobody gets in unless listed"', 'Default deny'], ['Visitor log book', 'Firewall logs']],
    takeaways: ['Good firewalls start from "deny everything" and only open what is needed.', 'Leaving risky doors open (Telnet 23, RDP 3389, SMB 445) invites attackers.', 'Logs of blocked traffic are gold for a SOC analyst.'],
    security: 'A firewall cannot stop a visitor who looks legitimate. Phishing emails walk straight in through the allowed email door, which is why we need layers.',
    quiz: { q: 'What is "default deny"?', opts: ['Block only known bad visitors', 'Block everyone unless a rule allows them', 'Allow everyone'], a: 1, why: 'Like a guard with a guest list: if your name is not on it, you don\'t get in.' }
  },
  {
    id: 'lockbox', subject: 'tech', human: '📦', computer: '🔐', level: 'Security',
    title: 'Encryption: the locked box',
    blurb: 'Scramble a secret message with a shifting-letter code, then see how a padlock anyone can close (public key) but only you can open (private key) works.',
    metaphor: [['Message in a locked box', 'Encrypted data (ciphertext)'], ['The key to the box', 'Encryption key'], ['An open padlock you hand out', 'Public key'], ['The only key that opens it', 'Private key'], ['A wax seal on a letter', 'Digital signature']],
    takeaways: ['Encryption keeps data secret even if someone steals it on the way.', 'Symmetric = one shared key. Asymmetric = public key locks, private key unlocks.', 'HTTPS uses both: asymmetric to agree a key, then fast symmetric for the chat.'],
    security: 'Ransomware uses the same locked-box idea against you: it encrypts your files and keeps the key. Backups are the cure.',
    quiz: { q: 'Your friend wants to send you a secret. What do you give them?', opts: ['Your private key', 'Your public key (open padlock)', 'Your password'], a: 1, why: 'Anyone can snap your open padlock shut, but only your private key opens it.' }
  },
  {
    id: 'password', subject: 'tech', human: '🔢', computer: '🔑', level: 'Security',
    title: 'Passwords: the combination lock',
    blurb: 'Type a password and see how long a thief would take to try every combination. Each extra character adds more dials to the lock.',
    metaphor: [['Combination lock', 'Password'], ['Number of dials', 'Password length'], ['Digits on each dial', 'Character types (a-z, A-Z, 0-9, !@#)'], ['Trying every combo', 'Brute force attack'], ['Trying "1234" first', 'Dictionary attack']],
    takeaways: ['Length matters most. A long passphrase beats a short complex one.', 'Common words and patterns get guessed first.', 'Turn on 2FA: even with the combination, the thief needs your phone too.'],
    security: 'Many failed logins in a short time is a brute force alert in Wazuh (rule groups like authentication_failures). You\'ll triage these as a SOC L1.',
    quiz: { q: 'Which is usually the strongest?', opts: ['P@ss1!', 'correct-horse-battery-staple', 'qwerty123'], a: 1, why: 'Length adds the most dials. Four random words are long and easy to remember.' }
  },
  {
    id: 'conartist', subject: 'tech', human: '🎭', computer: '🎣', level: 'Security',
    title: 'Phishing: the con artist',
    blurb: 'A con artist sent you an email. Click every suspicious part you can find before you trust it.',
    metaphor: [['Con artist in a fake uniform', 'Spoofed sender address'], ['"Act now or else!"', 'Urgency and fear'], ['A door that looks like the bank', 'Look-alike link / fake login page'], ['"Just sign here"', 'Malicious attachment or macro']],
    takeaways: ['Check the real sender address, not just the display name.', 'Hover over links before clicking. The text and the real address can differ.', 'Urgency, threats and prizes are tricks to stop you thinking.'],
    security: 'Phishing is the #1 way attackers get in. As a SOC L1 you\'ll check headers, links and attachments of reported emails every day.',
    quiz: { q: 'The email says "PayPal" but is from paypa1-support.co. This is…', opts: ['Fine, the name says PayPal', 'A look-alike domain, a red flag', 'A DNS server'], a: 1, why: 'The display name is easy to fake. The "1" instead of "l" is a classic trick.' }
  },
  {
    id: 'outbreak', subject: 'tech', human: '🦠', computer: '🐛', level: 'Security',
    title: 'Malware: a virus in town',
    blurb: 'Release a worm into a town of computers. Change how many are patched (vaccinated) and watch how fast it spreads.',
    metaphor: [['A virus spreading person to person', 'Worm spreading machine to machine'], ['Vaccination', 'Patching / updates'], ['Immune system', 'Antivirus / EDR'], ['Quarantine', 'Isolating an infected host'], ['Patient zero', 'First infected machine']],
    takeaways: ['Unpatched machines are the easy targets, like unvaccinated people.', 'Isolating infected machines fast stops the spread.', 'WannaCry (2017) spread like this through unpatched Windows SMB.'],
    security: 'Incident response follows the same steps as a doctor: detect, contain (isolate), remove, recover and learn.',
    quiz: { q: 'What is patching most like?', opts: ['Vaccination', 'A phonebook', 'A con artist'], a: 0, why: 'A patch closes the hole before the virus arrives, like a vaccine.' }
  },
  {
    id: 'triage', subject: 'tech', human: '🏥', computer: '🛡️', level: 'SOC',
    title: 'SOC: the emergency room',
    blurb: 'You are the triage nurse. Alerts arrive like patients. Decide which are emergencies, which can wait and which are false alarms.',
    metaphor: [['Emergency room', 'Security Operations Centre (SOC)'], ['Triage nurse', 'SOC L1 analyst'], ['Patient symptoms', 'Alerts and logs (Wazuh, SIEM)'], ['Specialist doctor', 'L2 / incident responder'], ['Patient chart', 'Ticket / case notes']],
    takeaways: ['Not every alert is an attack. Most are false positives.', 'Severity + context decide what you escalate.', 'Always write notes: what you saw, what you checked, what you decided.'],
    security: 'This is the real day-to-day job of a SOC L1. Practising the "is this normal?" question is the most useful skill you can build.',
    quiz: { q: 'A SOC L1 analyst is most like…', opts: ['The surgeon', 'The triage nurse', 'The hospital architect'], a: 1, why: 'L1 sorts and checks alerts, then escalates real emergencies to specialists.' }
  }
];

window.COMPARE = [
  {
    id: 'body', subject: 'tech', title: 'Human body vs computer',
    cols: ['Human', 'Computer', 'Why they match'],
    rows: [
      ['🧠 Brain', 'CPU', 'Does the thinking and makes decisions.'],
      ['💭 Short-term memory', 'RAM', 'Holds what you are working on now. Gone when you sleep / power off.'],
      ['📓 Long-term memory', 'SSD / hard disk', 'Keeps things for years. Slower to recall.'],
      ['👀 Eyes and ears', 'Input devices (keyboard, mic, camera)', 'Bring information in.'],
      ['🗣️ Mouth and hands', 'Output devices (screen, speaker, printer)', 'Send results out.'],
      ['🫀 Heart', 'Power supply', 'Keeps everything alive with a steady flow.'],
      ['🧬 Nerves', 'Motherboard buses / cables', 'Carry signals between the parts.'],
      ['🧘 Reflexes', 'BIOS / firmware', 'Built-in actions before you even "think" (start-up).'],
      ['🛡️ Immune system', 'Antivirus / EDR', 'Detects and fights infections.'],
      ['😴 Sleep', 'Restart', 'Clears short-term memory and fixes many small problems.']
    ]
  },
  {
    id: 'city', subject: 'tech', title: 'A city vs a network',
    cols: ['Everyday life', 'Networking', 'Why they match'],
    rows: [
      ['🏠 Home address', 'IP address', 'Tells others where to send things.'],
      ['🚪 Flat number', 'Port', 'Picks the right service in the building.'],
      ['📒 Phonebook', 'DNS', 'Turns names into addresses.'],
      ['🏤 Post office', 'Router', 'Sends packets on toward their destination.'],
      ['🏘️ Your street', 'Local network (LAN)', 'Homes that can reach each other directly.'],
      ['🌍 Roads between cities', 'Internet (WAN)', 'Connects all the streets together.'],
      ['✉️ Letter', 'Packet', 'Small piece of a message with a from and to address.'],
      ['📞 Phone call', 'TCP', 'Checks the other side is there, confirms each part.'],
      ['📢 Loudspeaker', 'UDP', 'Fast, no check that anyone heard.'],
      ['🪪 Your ID card', 'MAC address', 'Fixed identity of the device itself.'],
      ['🏨 Hotel reception giving room numbers', 'DHCP', 'Hands out addresses to newcomers.'],
      ['🗣️ Speaking the same language', 'Protocol (HTTP, SMTP)', 'Agreed rules so both sides understand.']
    ]
  },
  {
    id: 'home', subject: 'tech', title: 'Home safety vs cyber security',
    cols: ['Home & body', 'Cyber security', 'Why they match'],
    rows: [
      ['💂 Security guard', 'Firewall', 'Lets the right visitors in and blocks the rest.'],
      ['🚨 Burglar alarm', 'IDS (Snort, Suricata)', 'Shouts when it sees an intruder.'],
      ['👮 Guard who also tackles', 'IPS', 'Detects and stops the intruder.'],
      ['📹 CCTV room', 'SIEM (Wazuh, Splunk)', 'Collects all cameras (logs) in one place.'],
      ['🔑 House key', 'Password', 'Proves you are allowed in.'],
      ['🔑+📱 Key and a code sent to your phone', 'MFA / 2FA', 'Two proofs are harder to steal than one.'],
      ['📦 Locked box', 'Encryption', 'Even if stolen, nobody can read it.'],
      ['💉 Vaccination', 'Patching', 'Closes the weakness before the attack.'],
      ['🦠 Virus', 'Malware', 'Gets in, spreads and causes harm.'],
      ['🎭 Con artist', 'Phishing / social engineering', 'Tricks you into opening the door yourself.'],
      ['🔒 Ransom note', 'Ransomware', 'Your things are locked until you pay.'],
      ['🕵️ Home inspector checking locks', 'Vulnerability scan (OpenVAS, Nessus)', 'Lists weak spots without breaking in.'],
      ['🦹 Hired burglar testing your house', 'Penetration test (VAPT)', 'Breaks in with permission to prove the risk.'],
      ['🏰 Castle walls, moat, guards', 'Defense in depth', 'Many layers, so one failure is not the end.'],
      ['🏨 Hotel key card for one room', 'Least privilege', 'Access only to what you need.']
    ]
  },
  {
    id: 'tools', subject: 'tech', title: 'Your tools as people',
    cols: ['Person', 'Tool', 'What it does for you'],
    rows: [
      ['🗺️ Surveyor knocking on every door', 'Nmap', 'Finds which hosts are up and which ports are open.'],
      ['👂 Eavesdropper with a notebook', 'Wireshark', 'Records and shows every packet on the wire.'],
      ['📹 CCTV control room', 'Wazuh', 'Collects logs from many machines and raises alerts.'],
      ['🏚️ Building inspector', 'OpenVAS / Nessus', 'Checks for known weaknesses and missing patches.'],
      ['📮 Postman who opens and edits your letters', 'Burp Suite', 'Sits between browser and website so you can read and change requests.'],
      ['🚨 Alarm system with a rule book', 'Snort / Suricata', 'Matches traffic against attack signatures.'],
      ['🧰 Locksmith\'s toolkit', 'Metasploit', 'Ready-made ways to test if a lock (vulnerability) really opens.']
    ]
  }
];

window.THEORY = [
  {
    id: 'cia', subject: 'tech', icon: '🔺', title: 'The CIA triad',
    tl: 'Every security goal fits into three words: Confidentiality, Integrity and Availability.',
    pic: '<b>A bank vault:</b> only the right people see inside (confidentiality), nobody secretly changes the money (integrity), and you can get your money when you need it (availability).',
    more: 'Encryption protects confidentiality. Hashes and signatures protect integrity. Backups and DDoS protection protect availability. When you read an alert, ask: which of the three is under attack?'
  },
  {
    id: 'osi', subject: 'tech', icon: '🥞', title: 'The OSI model (sending a letter)',
    tl: 'Networking is split into 7 layers. Each one does one job, like the steps of sending a letter.',
    layers: [['7', 'Application', 'Writing the letter (HTTP, DNS)'], ['6', 'Presentation', 'Translating & sealing it (encryption)'], ['5', 'Session', 'Keeping the pen-pal chat going'], ['4', 'Transport', 'Numbered pages, tracked post (TCP / UDP)'], ['3', 'Network', 'City & street address (IP, routers)'], ['2', 'Data link', 'House to the local postbox (MAC, switch)'], ['1', 'Physical', 'The road, van and cables']],
    more: 'Memory trick from the bottom: "Please Do Not Throw Sausage Pizza Away". Firewalls mostly work at layers 3–4. Burp Suite works at layer 7.'
  },
  {
    id: 'aaa', subject: 'tech', icon: '🪪', title: 'Authentication vs authorization',
    tl: 'Authentication = "Who are you?". Authorization = "What are you allowed to do?".',
    pic: '<b>At the airport:</b> showing your passport is authentication. Your boarding pass that only lets you onto one plane is authorization. CCTV recording where you went is accounting (logs).',
    more: 'Together they are called AAA. A lot of web bugs (like IDOR in your CTF practice) happen when a site checks who you are but forgets to check what you are allowed to see.'
  },
  {
    id: 'depth', subject: 'tech', icon: '🏰', title: 'Defense in depth',
    tl: 'Never trust one lock. Stack many layers so one failure does not lose the castle.',
    pic: '<b>A castle:</b> moat (firewall), walls (network segmentation), gate guards (MFA), inner keep (encryption), watchtowers (SIEM), and soldiers inside (incident response).',
    more: 'Attackers only need one gap; defenders need layers so that a gap in one is covered by the next. This is why companies use a firewall AND antivirus AND a SIEM.'
  },
  {
    id: 'least', subject: 'tech', icon: '🏨', title: 'Least privilege',
    tl: 'Give every person and program only the access it needs, and nothing more.',
    pic: '<b>A hotel key card:</b> it opens your room and the gym, not every room in the building. If you lose it, the damage is small.',
    more: 'If an attacker steals a normal user account, least privilege stops them from becoming the admin. "Privilege escalation" is the attacker trying to get a master key.'
  },
  {
    id: 'threat', subject: 'tech', icon: '⚖️', title: 'Threat, vulnerability, risk',
    tl: 'Risk = a threat using a vulnerability, times how bad the damage would be.',
    pic: '<b>Your house:</b> a burglar is the <b>threat</b>, an open window is the <b>vulnerability</b>, and losing your laptop is the <b>impact</b>. Risk is how likely and how bad that is.',
    more: 'Vulnerability scanners like OpenVAS find open windows. They rank them by CVSS score (0–10), which is a quick way to say how bad an open window is.'
  },
  {
    id: 'ir', subject: 'tech', icon: '🚑', title: 'Incident response',
    tl: 'When something goes wrong, follow the steps, just like paramedics do.',
    layers: [['1', 'Prepare', 'Train, have a plan and a first-aid kit'], ['2', 'Identify', 'Is the patient really sick? (alert triage)'], ['3', 'Contain', 'Stop the bleeding (isolate the host)'], ['4', 'Eradicate', 'Remove the cause (delete malware)'], ['5', 'Recover', 'Get back to normal (restore backups)'], ['6', 'Lessons', 'What do we change so it won\'t happen again?']],
    more: 'This is based on the NIST / SANS process. As a SOC L1 you mostly work on step 2 and hand over to step 3.'
  },
  {
    id: 'killchain', subject: 'tech', icon: '🦹', title: 'The attack chain (a burglary)',
    tl: 'Attacks happen in steps. Spot any step and you can stop the whole thing.',
    layers: [['1', 'Recon', 'Watching the house (Nmap, OSINT)'], ['2', 'Weaponise', 'Making a fake key'], ['3', 'Deliver', 'Posting it through the door (phishing email)'], ['4', 'Exploit', 'The key turns (vulnerability used)'], ['5', 'Install', 'Hiding a spare key (malware, persistence)'], ['6', 'Command', 'Phoning the boss (C2 traffic)'], ['7', 'Act', 'Stealing the jewels (data theft)']],
    more: 'This is the Lockheed Martin Cyber Kill Chain. MITRE ATT&CK is a much bigger, more detailed list of the same idea, and Wazuh alerts are tagged with ATT&CK IDs.'
  },
  {
    id: 'hash', subject: 'tech', icon: '🫆', title: 'Hashing (a fingerprint)',
    tl: 'A hash is a fingerprint of data. Same file = same fingerprint. Change one letter and it is totally different.',
    pic: '<b>A fingerprint:</b> it identifies you, but nobody can rebuild your whole body from it. Hashes work one way only.',
    more: 'Websites store password hashes, not passwords. Analysts look up file hashes (SHA-256) on VirusTotal to see if a file is known malware.'
  },
  {
    id: 'logs', subject: 'tech', icon: '📔', title: 'Logs (the diary)',
    tl: 'Every system keeps a diary of what happened. Security is mostly reading diaries well.',
    pic: '<b>A building\'s visitor book:</b> who came, when, which door, and whether the guard said yes. Firewall, Windows and web server logs are the same.',
    more: 'A SIEM like Wazuh gathers all the diaries into one place and highlights strange entries. Attackers often try to delete logs, which itself is an alert.'
  }
];
