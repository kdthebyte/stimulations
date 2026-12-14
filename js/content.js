/* Simulation · all written content (subjects, simulation info, comparisons, theory) */

/* Subjects. To add a new subject later: add it here with ready: true and its topics, then give its
   simulations, comparisons and theory cards the same `subject` id and one of its `topic` ids. */
window.SUBJECTS = [
  {
    id: 'computers', icon: '💻', name: 'Computers', long: 'Computers, networks & security', short: 'Computers',
    desc: 'How a computer thinks, how the internet carries messages around the world, and how we keep it all safe.', ready: true,
    topics: [
      { id: 'basics', icon: '🧠', name: 'How computers work' },
      { id: 'networks', icon: '🌐', name: 'Networks' },
      { id: 'security', icon: '🛡️', name: 'Security' }
    ]
  },
  {
    id: 'mind', icon: '🧠', name: 'Mind & psychology', long: 'Mind & psychology', short: 'Mind',
    desc: 'Why your brain notices what it notices, the little tricks it plays on you, and kinder ways to see everyday mishaps.', ready: true,
    topics: [{ id: 'attention', icon: '👁️', name: 'Attention & perception' }, { id: 'social', icon: '👥', name: 'People & social life' }, { id: 'mindset', icon: '🌤️', name: 'Mindset & coping' }]
  },
  {
    id: 'communication', icon: '💬', name: 'Communication', long: 'Communication & people skills', short: 'Communication',
    desc: 'Why a message changes on its way, why a text loses your tone, and how good listeners make people open up. Every idea has a twin in computer networks.', ready: true,
    topics: [{ id: 'basics', icon: '📡', name: 'How messages travel' }, { id: 'skills', icon: '🤝', name: 'Listening & speaking' }]
  },
  {
    id: 'literature', icon: '📜', name: 'Literature', long: 'Literature, plays & poets', short: 'Literature', skin: 'old', peopleWord: 'poets',
    metaHead: ['In the story', 'In today\'s world'],
    desc: 'Famous plays and epics you can step into, from The Merchant of Venice to Silappatikaram, and the poets behind great books, with their lives and works.', ready: true,
    topics: [{ id: 'plays', icon: '🎭', name: 'Plays & epics' }, { id: 'poets', icon: '🪶', name: 'Poets & their books' }, { id: 'craft', icon: '🧭', name: 'How stories work' }]
  },
  {
    id: 'art', icon: '🎨', name: 'Art', long: 'Art & artists', short: 'Art', skin: 'old', peopleWord: 'artists',
    metaHead: ['In the painting', 'In computers'],
    desc: 'Great painters, their famous works and the letters and notebooks they left, plus the tricks they used: depth, dots of colour and opposite colours.', ready: true,
    topics: [{ id: 'artists', icon: '🖌️', name: 'Artists & their works' }, { id: 'craft', icon: '🔍', name: 'How art works' }]
  },
  {
    id: 'body', icon: '🫀', name: 'The human body', long: 'The human body', short: 'Human body',
    metaHead: ['In your body', 'In a computer'],
    desc: 'A see-through 3D body you can turn all the way round: blood flowing through the heart and lungs, and how your eyes, ears, nose, tongue and skin send signals to the brain.', ready: true,
    topics: [{ id: 'explore', icon: '🧍', name: 'Your body in 3D' }, { id: 'senses', icon: '👁️', name: 'The senses' }, { id: 'blood', icon: '🩸', name: 'Heart & blood' }]
  },
  {
    id: 'physics', icon: '🪐', name: 'Physics & the universe', long: 'Physics & the universe', short: 'Physics',
    metaHead: ['In nature', 'In everyday tech'],
    desc: 'Why the Moon does not fall down, why the sky is blue and sunsets are red, and the simple laws behind them, through things you can launch and shine.', ready: true,
    topics: [{ id: 'motion', icon: '🚀', name: 'Gravity & motion' }, { id: 'light', icon: '🌈', name: 'Light & colour' }]
  },
  {
    id: 'maths', icon: '🔢', name: 'Maths', long: 'Maths you can play with', short: 'Maths',
    metaHead: ['The maths', 'In computers and life'],
    desc: 'A puzzle that fools almost everyone, the hidden spirals in a sunflower, and why doubling gets huge so fast, with links to passwords and hacking.', ready: true,
    topics: [{ id: 'chance', icon: '🎲', name: 'Chance & probability' }, { id: 'patterns', icon: '🌻', name: 'Patterns & growth' }]
  },
  {
    id: 'botany', icon: '🌿', name: 'Botany: plants', long: 'Botany: the secret life of plants', short: 'Botany',
    metaHead: ['In a plant', 'In you or a computer'],
    desc: 'How a leaf breathes through thousands of tiny mouths, how plants warn each other and trade food with fungi underground, and plants that count, learn and follow the sun.', ready: true,
    topics: [{ id: 'life', icon: '🍃', name: 'How plants live' }, { id: 'talk', icon: '📡', name: 'Plants that talk' }, { id: 'move', icon: '🪤', name: 'Plants that sense & move' }]
  },
  {
    id: 'zoology', icon: '🦋', name: 'Zoology: animals', long: 'Zoology: animal super-powers', short: 'Zoology',
    metaHead: ['In the animal', 'In technology'],
    desc: 'Bats that see with sound, bees that dance a map, and starlings that fly as one cloud with no leader. Each one has a twin in technology.', ready: true,
    topics: [{ id: 'senses', icon: '🦇', name: 'Animal super-senses' }, { id: 'groups', icon: '🐝', name: 'Talking & teamwork' }]
  }
];

window.SIMS = [
  {
    id: 'brain', subject: 'computers', human: '🧠', computer: '💻', topic: 'basics',
    title: 'Your brain vs the CPU',
    blurb: 'Watch how a thought travels from long-term memory to your attention, just like data goes from the disk to RAM to the CPU.',
    metaphor: [['Brain doing the thinking', 'CPU (processor)'], ['What you hold in mind right now', 'RAM (memory)'], ['Long-term memory / a notebook', 'Storage (SSD or hard disk)'], ['Forgetting when you fall asleep', 'RAM is wiped when power goes off']],
    takeaways: ['The CPU only works on what is in RAM, never directly on the disk.', 'RAM is fast but small and temporary. Storage is big and permanent but slower.', 'A "slow computer" often means RAM is full, so it keeps going back to the slow disk.'],
    security: 'Some malware hides only in RAM ("fileless malware"), so it leaves no file on the disk. That is why SOC tools like Wazuh also watch running processes, not just files.',
    quiz: { q: 'You restart your laptop. What gets wiped?', opts: ['Files on the SSD', 'Everything in RAM', 'Your installed apps'], a: 1, why: 'RAM is like short-term memory: it needs power. Storage keeps your files after a restart.' }
  },
  {
    id: 'manager', subject: 'computers', human: '👩‍💼', computer: '⚙️', topic: 'basics',
    title: 'The OS is an office manager',
    blurb: 'Jobs pile up and the manager hands them to workers. That is how the operating system shares CPU cores between apps.',
    metaphor: [['Office manager', 'Operating system (Windows, Linux)'], ['Workers at desks', 'CPU cores'], ['Jobs waiting in a tray', 'Processes in the run queue'], ['"Drop that, this is urgent!"', 'Priority and interrupts']],
    takeaways: ['A computer seems to do many things at once because the OS switches between jobs very fast.', 'More cores = more workers who can truly work at the same time.', 'Each running program is a "process". Task Manager or `ps` on Linux shows them.'],
    security: 'An attacker\'s program is also just a process. SOC analysts look for odd ones, like Word starting PowerShell. That parent-child pattern is a classic alert.',
    quiz: { q: 'What does a CPU core most closely match in the office?', opts: ['The manager', 'One worker at a desk', 'The filing cabinet'], a: 1, why: 'Each core is a worker. The OS (manager) decides who works on what.' }
  },
  {
    id: 'internet', subject: 'computers', human: '✉️', computer: '🌍', topic: 'networks', visual: true,
    title: 'How the internet works',
    blurb: 'A picture story. Watch a web page get cut into packets, fly across the world by different roads, and click back together on your screen.',
    metaphor: [['Asking a library for a book', 'Requesting a web page'], ['Cutting a letter into numbered postcards', 'Packets'], ['Phonebook', 'DNS'], ['Post offices passing letters on', 'Routers'], ['Roads and sea routes', 'Cables and undersea cables'], ['A jigsaw with numbered pieces', 'Reassembling packets']],
    takeaways: ['Everything online travels as small numbered packets.', 'Packets can take different paths and still arrive at the same place.', 'DNS turns names into numbers before anything is sent.', 'The whole trip usually takes less than a second.'],
    security: 'Every hop is a place where traffic can be watched. That is why HTTPS encrypts packets, and why tools like Wireshark (which reads packets) are so useful to analysts.',
    quiz: { q: 'Why are web pages split into packets?', opts: ['To make them prettier', 'So small pieces can travel separately and be rebuilt', 'Because routers are small'], a: 1, why: 'Small numbered pieces can take any free road, be re-sent if lost, and be rebuilt in order.' }
  },
  {
    id: 'address', subject: 'computers', human: '🏠', computer: '🌐', topic: 'networks',
    title: 'IP address & DNS: home address & phonebook',
    blurb: 'Type a website name and follow it as it is looked up in the "phonebook" (DNS) and delivered to the right "house" (IP address).',
    metaphor: [['Your home address', 'IP address (203.0.113.10)'], ['A person\'s name', 'Domain name (example.com)'], ['Phonebook / contacts app', 'DNS server'], ['Post office sorting letters', 'Router'], ['Flat number inside the building', 'Port number (443, 80, 22)']],
    takeaways: ['People remember names, computers need numbers. DNS turns one into the other.', 'Routers pass packets hop by hop, like post offices passing a letter along.', 'A port picks which "flat" (service) in the building gets the packet.'],
    security: 'If an attacker poisons the phonebook (DNS spoofing), your browser goes to the wrong house. Odd DNS lookups are also a sign of malware calling home.',
    quiz: { q: 'What is DNS most like?', opts: ['A phonebook', 'A locked box', 'A security guard'], a: 0, why: 'DNS looks up a name and gives back a number (IP address), like a phonebook.' }
  },
  {
    id: 'handshake', subject: 'computers', human: '📞', computer: '🤝', topic: 'networks',
    title: 'TCP handshake: a phone call',
    blurb: 'TCP starts with "Hello? / Hi, can you hear me? / Yes!" UDP just shouts across the room. Compare them and drop some packets.',
    metaphor: [['"Hello, can you hear me?"', 'SYN'], ['"Yes, I can. Can you hear me?"', 'SYN-ACK'], ['"Yes! Let\'s talk."', 'ACK'], ['"Sorry, say that again?"', 'Retransmission'], ['Shouting announcements', 'UDP (no handshake)']],
    takeaways: ['TCP is careful: it checks the other side is there and re-sends lost pieces.', 'UDP is quick: no checks, used for video calls, games and DNS.', 'Wireshark shows the SYN, SYN-ACK, ACK at the start of every TCP chat.'],
    security: 'Nmap\'s "SYN scan" says hello to many ports and hangs up early, to see who answers. Lots of SYNs with no ACK is a sign of a scan or a SYN flood attack.',
    quiz: { q: 'Which one checks that every message arrived?', opts: ['UDP', 'TCP', 'Both equally'], a: 1, why: 'TCP is the careful phone call. UDP shouts and hopes for the best.' }
  },
  {
    id: 'firewall', subject: 'computers', human: '💂', computer: '🧱', topic: 'security',
    title: 'Firewall: the security guard',
    blurb: 'You write the guard\'s rule list. Visitors (packets) arrive at the gate and the guard lets them in or turns them away.',
    metaphor: [['Security guard at the gate', 'Firewall'], ['Guest list', 'Firewall rules (allow / deny)'], ['Which door the visitor wants', 'Port (80 web, 22 SSH, 3389 RDP)'], ['"Nobody gets in unless listed"', 'Default deny'], ['Visitor log book', 'Firewall logs']],
    takeaways: ['Good firewalls start from "deny everything" and only open what is needed.', 'Leaving risky doors open (Telnet 23, RDP 3389, SMB 445) invites attackers.', 'Logs of blocked traffic are gold for a SOC analyst.'],
    security: 'A firewall cannot stop a visitor who looks legitimate. Phishing emails walk straight in through the allowed email door, which is why we need layers.',
    quiz: { q: 'What is "default deny"?', opts: ['Block only known bad visitors', 'Block everyone unless a rule allows them', 'Allow everyone'], a: 1, why: 'Like a guard with a guest list: if your name is not on it, you don\'t get in.' }
  },
  {
    id: 'lockbox', subject: 'computers', human: '📦', computer: '🔐', topic: 'security',
    title: 'Encryption: the locked box',
    blurb: 'Scramble a secret message with a shifting-letter code, then see how a padlock anyone can close (public key) but only you can open (private key) works.',
    metaphor: [['Message in a locked box', 'Encrypted data (ciphertext)'], ['The key to the box', 'Encryption key'], ['An open padlock you hand out', 'Public key'], ['The only key that opens it', 'Private key'], ['A wax seal on a letter', 'Digital signature']],
    takeaways: ['Encryption keeps data secret even if someone steals it on the way.', 'Symmetric = one shared key. Asymmetric = public key locks, private key unlocks.', 'HTTPS uses both: asymmetric to agree a key, then fast symmetric for the chat.'],
    security: 'Ransomware uses the same locked-box idea against you: it encrypts your files and keeps the key. Backups are the cure.',
    quiz: { q: 'Your friend wants to send you a secret. What do you give them?', opts: ['Your private key', 'Your public key (open padlock)', 'Your password'], a: 1, why: 'Anyone can snap your open padlock shut, but only your private key opens it.' }
  },
  {
    id: 'password', subject: 'computers', human: '🔢', computer: '🔑', topic: 'security',
    title: 'Passwords: the combination lock',
    blurb: 'Type a password and see how long a thief would take to try every combination. Each extra character adds more dials to the lock.',
    metaphor: [['Combination lock', 'Password'], ['Number of dials', 'Password length'], ['Digits on each dial', 'Character types (a-z, A-Z, 0-9, !@#)'], ['Trying every combo', 'Brute force attack'], ['Trying "1234" first', 'Dictionary attack']],
    takeaways: ['Length matters most. A long passphrase beats a short complex one.', 'Common words and patterns get guessed first.', 'Turn on 2FA: even with the combination, the thief needs your phone too.'],
    security: 'Many failed logins in a short time is a brute force alert in Wazuh (rule groups like authentication_failures). You\'ll triage these as a SOC L1.',
    quiz: { q: 'Which is usually the strongest?', opts: ['P@ss1!', 'correct-horse-battery-staple', 'qwerty123'], a: 1, why: 'Length adds the most dials. Four random words are long and easy to remember.' }
  },
  {
    id: 'conartist', subject: 'computers', human: '🎭', computer: '🎣', topic: 'security',
    title: 'Phishing: the con artist',
    blurb: 'A con artist sent you an email. Click every suspicious part you can find before you trust it.',
    metaphor: [['Con artist in a fake uniform', 'Spoofed sender address'], ['"Act now or else!"', 'Urgency and fear'], ['A door that looks like the bank', 'Look-alike link / fake login page'], ['"Just sign here"', 'Malicious attachment or macro']],
    takeaways: ['Check the real sender address, not just the display name.', 'Hover over links before clicking. The text and the real address can differ.', 'Urgency, threats and prizes are tricks to stop you thinking.'],
    security: 'Phishing is the #1 way attackers get in. As a SOC L1 you\'ll check headers, links and attachments of reported emails every day.',
    quiz: { q: 'The email says "PayPal" but is from paypa1-support.co. This is…', opts: ['Fine, the name says PayPal', 'A look-alike domain, a red flag', 'A DNS server'], a: 1, why: 'The display name is easy to fake. The "1" instead of "l" is a classic trick.' }
  },
  {
    id: 'outbreak', subject: 'computers', human: '🦠', computer: '🐛', topic: 'security',
    title: 'Malware: a virus in town',
    blurb: 'Release a worm into a town of computers. Change how many are patched (vaccinated) and watch how fast it spreads.',
    metaphor: [['A virus spreading person to person', 'Worm spreading machine to machine'], ['Vaccination', 'Patching / updates'], ['Immune system', 'Antivirus / EDR'], ['Quarantine', 'Isolating an infected host'], ['Patient zero', 'First infected machine']],
    takeaways: ['Unpatched machines are the easy targets, like unvaccinated people.', 'Isolating infected machines fast stops the spread.', 'WannaCry (2017) spread like this through unpatched Windows SMB.'],
    security: 'Incident response follows the same steps as a doctor: detect, contain (isolate), remove, recover and learn.',
    quiz: { q: 'What is patching most like?', opts: ['Vaccination', 'A phonebook', 'A con artist'], a: 0, why: 'A patch closes the hole before the virus arrives, like a vaccine.' }
  },
  {
    id: 'triage', subject: 'computers', human: '🏥', computer: '🛡️', topic: 'security',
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
    id: 'body', subject: 'computers', topic: 'basics', title: 'Human body vs computer',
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
    id: 'city', subject: 'computers', topic: 'networks', title: 'A city vs a network',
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
    id: 'home', subject: 'computers', topic: 'security', title: 'Home safety vs cyber security',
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
    id: 'tools', subject: 'computers', topic: 'security', title: 'Your tools as people',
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
    id: 'binary', subject: 'computers', topic: 'basics', icon: '💡', title: 'Binary (a row of light switches)', widget: 'bits',
    tl: 'Deep down, a computer only knows two things: on and off. Everything else is built from rows of switches.',
    pic: '<b>Light switches:</b> one switch can say yes or no. Eight switches in a row (a <b>byte</b>) can make 256 different patterns, enough for every letter on your keyboard. Flip the switches below.',
    more: 'IP addresses, colours, passwords and files are all just long rows of 1s and 0s. When you see hex like 0x41 in Wireshark, that is the same byte written in a shorter way (0x41 = 65 = the letter A).'
  },
  {
    id: 'clientserver', subject: 'computers', topic: 'networks', icon: '🍽️', title: 'Client and server (a restaurant)',
    tl: 'Most of the internet is one side asking (the client) and the other side answering (the server).',
    pic: '<b>A restaurant:</b> you (the client) read the menu and order. The kitchen (the server) cooks and sends the dish back with the waiter (the network). Your browser is the customer, the website is the kitchen.',
    more: 'Attackers often pretend to be a normal customer and order something strange, like a SQL injection. Web server logs are the kitchen\'s order book, so analysts read them to spot odd orders.'
  },
  {
    id: 'cia', subject: 'computers', topic: 'security', icon: '🔺', title: 'The CIA triad',
    tl: 'Every security goal fits into three words: Confidentiality, Integrity and Availability.',
    pic: '<b>A bank vault:</b> only the right people see inside (confidentiality), nobody secretly changes the money (integrity), and you can get your money when you need it (availability).',
    more: 'Encryption protects confidentiality. Hashes and signatures protect integrity. Backups and DDoS protection protect availability. When you read an alert, ask: which of the three is under attack?'
  },
  {
    id: 'osi', subject: 'computers', topic: 'networks', icon: '🥞', title: 'The OSI model (sending a letter)',
    tl: 'Networking is split into 7 layers. Each one does one job, like the steps of sending a letter.',
    layers: [['7', 'Application', 'Writing the letter (HTTP, DNS)'], ['6', 'Presentation', 'Translating & sealing it (encryption)'], ['5', 'Session', 'Keeping the pen-pal chat going'], ['4', 'Transport', 'Numbered pages, tracked post (TCP / UDP)'], ['3', 'Network', 'City & street address (IP, routers)'], ['2', 'Data link', 'House to the local postbox (MAC, switch)'], ['1', 'Physical', 'The road, van and cables']],
    more: 'Memory trick from the bottom: "Please Do Not Throw Sausage Pizza Away". Firewalls mostly work at layers 3–4. Burp Suite works at layer 7.'
  },
  {
    id: 'aaa', subject: 'computers', topic: 'security', icon: '🪪', title: 'Authentication vs authorization',
    tl: 'Authentication = "Who are you?". Authorization = "What are you allowed to do?".',
    pic: '<b>At the airport:</b> showing your passport is authentication. Your boarding pass that only lets you onto one plane is authorization. CCTV recording where you went is accounting (logs).',
    more: 'Together they are called AAA. A lot of web bugs (like IDOR in your CTF practice) happen when a site checks who you are but forgets to check what you are allowed to see.'
  },
  {
    id: 'depth', subject: 'computers', topic: 'security', icon: '🏰', title: 'Defense in depth',
    tl: 'Never trust one lock. Stack many layers so one failure does not lose the castle.',
    pic: '<b>A castle:</b> moat (firewall), walls (network segmentation), gate guards (MFA), inner keep (encryption), watchtowers (SIEM), and soldiers inside (incident response).',
    more: 'Attackers only need one gap; defenders need layers so that a gap in one is covered by the next. This is why companies use a firewall AND antivirus AND a SIEM.'
  },
  {
    id: 'least', subject: 'computers', topic: 'security', icon: '🏨', title: 'Least privilege',
    tl: 'Give every person and program only the access it needs, and nothing more.',
    pic: '<b>A hotel key card:</b> it opens your room and the gym, not every room in the building. If you lose it, the damage is small.',
    more: 'If an attacker steals a normal user account, least privilege stops them from becoming the admin. "Privilege escalation" is the attacker trying to get a master key.'
  },
  {
    id: 'threat', subject: 'computers', topic: 'security', icon: '⚖️', title: 'Threat, vulnerability, risk',
    tl: 'Risk = a threat using a vulnerability, times how bad the damage would be.',
    pic: '<b>Your house:</b> a burglar is the <b>threat</b>, an open window is the <b>vulnerability</b>, and losing your laptop is the <b>impact</b>. Risk is how likely and how bad that is.',
    more: 'Vulnerability scanners like OpenVAS find open windows. They rank them by CVSS score (0–10), which is a quick way to say how bad an open window is.'
  },
  {
    id: 'ir', subject: 'computers', topic: 'security', icon: '🚑', title: 'Incident response',
    tl: 'When something goes wrong, follow the steps, just like paramedics do.',
    layers: [['1', 'Prepare', 'Train, have a plan and a first-aid kit'], ['2', 'Identify', 'Is the patient really sick? (alert triage)'], ['3', 'Contain', 'Stop the bleeding (isolate the host)'], ['4', 'Eradicate', 'Remove the cause (delete malware)'], ['5', 'Recover', 'Get back to normal (restore backups)'], ['6', 'Lessons', 'What do we change so it won\'t happen again?']],
    more: 'This is based on the NIST / SANS process. As a SOC L1 you mostly work on step 2 and hand over to step 3.'
  },
  {
    id: 'killchain', subject: 'computers', topic: 'security', icon: '🦹', title: 'The attack chain (a burglary)',
    tl: 'Attacks happen in steps. Spot any step and you can stop the whole thing.',
    layers: [['1', 'Recon', 'Watching the house (Nmap, OSINT)'], ['2', 'Weaponise', 'Making a fake key'], ['3', 'Deliver', 'Posting it through the door (phishing email)'], ['4', 'Exploit', 'The key turns (vulnerability used)'], ['5', 'Install', 'Hiding a spare key (malware, persistence)'], ['6', 'Command', 'Phoning the boss (C2 traffic)'], ['7', 'Act', 'Stealing the jewels (data theft)']],
    more: 'This is the Lockheed Martin Cyber Kill Chain. MITRE ATT&CK is a much bigger, more detailed list of the same idea, and Wazuh alerts are tagged with ATT&CK IDs.'
  },
  {
    id: 'hash', subject: 'computers', topic: 'security', icon: '🫆', title: 'Hashing (a fingerprint)',
    tl: 'A hash is a fingerprint of data. Same file = same fingerprint. Change one letter and it is totally different.',
    pic: '<b>A fingerprint:</b> it identifies you, but nobody can rebuild your whole body from it. Hashes work one way only.',
    more: 'Websites store password hashes, not passwords. Analysts look up file hashes (SHA-256) on VirusTotal to see if a file is known malware.'
  },
  {
    id: 'logs', subject: 'computers', topic: 'security', icon: '📔', title: 'Logs (the diary)',
    tl: 'Every system keeps a diary of what happened. Security is mostly reading diaries well.',
    pic: '<b>A building\'s visitor book:</b> who came, when, which door, and whether the guard said yes. Firewall, Windows and web server logs are the same.',
    more: 'A SIEM like Wazuh gathers all the diaries into one place and highlights strange entries. Attackers often try to delete logs, which itself is an alert.'
  },
  {
    id: 'redcar', subject: 'mind', topic: 'attention', icon: '🚗', title: 'Red Car Theory', widget: 'redcar',
    tl: 'You notice what you are looking for. The red cars were on the road all along. They only "appear" once your mind is told to look for them.',
    pic: '<b>The $100 game:</b> imagine someone pays you $100 for every red car you see today. Suddenly red cars are everywhere. The number of red cars did not change. Your attention did. Try it on the road below.',
    points: [
      '<b>Red cars are opportunities.</b> A chat that leads to an introduction, a hobby that becomes a career, an idea on a menu. They were there before, unnoticed.',
      '<b>Prime your scanner.</b> Tell your brain what to flag: write down your goals or say them out loud each morning.',
      '<b>Keep a tally.</b> Noting each "sighting" trains you to notice faster, like a game.',
      '<b>Stay open, not fixed.</b> Searching too narrowly or too anxiously makes you miss the surprises.',
      '<b>Its roots:</b> the article links it to Maslow\'s "law of the instrument": when all you have is a hammer, everything looks like a nail. What you seek shapes what you find.'
    ],
    moreTitle: 'In real life and in security work',
    more: 'The same brain trick cuts both ways. Once you learn what phishing looks like, you start spotting it everywhere, which is great. But after reading about a scary new attack, you may also "see" it in harmless logs. Psychologists call that side the frequency illusion (also known as the Baader-Meinhof phenomenon). So look on purpose, then check the evidence.',
    source: { text: '"Red Car Theory" by Marcus Dickinson, Medium, 3 Oct 2023', url: 'https://medium.com/@marcus_78785/red-car-theory-8dde1136086e' }
  },
  {
    id: 'burnttoast', subject: 'mind', topic: 'mindset', icon: '🍞', title: 'Burnt Toast Theory', widget: 'toast',
    tl: 'A small mishap, like burning your toast, might be quietly steering you away from something worse or toward something better. It is a way of finding the silver lining in little delays.',
    pic: '<b>Two timelines:</b> you burn your toast and lose a few minutes making another slice. Maybe that delay kept you away from a car accident. Maybe it made you cross paths with a new friend. You only ever live one timeline, so you can never know. Press the button below to see the idea.',
    points: [
      '<b>It is a metaphor, not science.</b> It seems to have started from a TikTok video. No research backs it, and it is impossible to know whether a mishap really helped you.',
      '<b>A cousin of chaos theory.</b> Like the butterfly effect, a tiny change early on can lead to a very different result later.',
      '<b>Everyday examples:</b> you miss out on a job and a better one comes along later. You take the wrong bus and meet an old friend. You forget your lunch and end up having a useful networking chat in the queue.',
      '<b>Why people like it:</b> it can help you reframe small annoyances, build resilience, stay optimistic, be more patient and cope with change.',
      '<b>Mindsets with more research behind them:</b> mindfulness (mindful breathing, a body scan, a walking meditation), positive self-talk (ask yourself how logical and how likely the worst case really is), and mantras such as "I can handle this" or "This will pass".'
    ],
    moreTitle: 'If you need help', moreOpen: true,
    more: 'Burnt Toast Theory is for small, everyday hiccups. If stress or anxiety feels heavy, it may not be enough, and that is okay. Talking to a licensed mental health professional can help. They may suggest an approach such as cognitive behavioural therapy (CBT), and therapy can happen in person or online.',
    source: { text: '"What Is the Burnt Toast Theory?" by Heather Hobbs, medically reviewed by Tiffany Taft, PsyD, Healthline, 15 July 2025', url: 'https://www.healthline.com/health/burnt-toast-theory#if-you-need-help' }
  },
  {
    id: 'whitebear', subject: 'mind', topic: 'attention', icon: '🐻‍❄️', title: 'The White Bear Problem', widget: 'whitebear', wide: true,
    tl: 'Try hard NOT to think of something, and it keeps coming back. Telling your brain "don\'t" makes it keep checking, and the checking brings the thought right back.',
    pic: '<b>Try it below:</b> for 20 seconds, do not think of a white bear. Every time one sneaks into your head, press the bear button. Then try again with a trick that really helps.',
    points: [
      '<b>The study:</b> in 1987 the psychologist Daniel Wegner asked people to talk through their thoughts for a few minutes without thinking of a white bear, and to ring a bell every time one came to mind. The bell kept ringing.',
      '<b>The rebound:</b> people who had pushed the bear away first thought about it even more once they were allowed to.',
      '<b>Why it happens:</b> one part of your mind looks for other things to think about, while a "monitor" keeps checking whether the bear is back. That checking keeps the bear alive. Wegner called it an ironic process.',
      '<b>What helps:</b> give your mind something else to hold. In a later experiment, people told to picture a red Volkswagen whenever the bear appeared had much less of a rebound.'
    ],
    moreTitle: 'In everyday life and at work',
    more: '"Don\'t be nervous", "don\'t look down" and "don\'t think about the exam" all backfire for the same reason. Say what TO do instead: "breathe slowly", "look at the next step". Good security training does this too: instead of "don\'t click bad links", it teaches "hover first and read the address".',
    source: { text: '"Ironic process theory", Wikipedia', url: 'https://en.wikipedia.org/wiki/Ironic_process_theory' }
  },
  {
    id: 'zeigarnik', subject: 'mind', topic: 'attention', icon: '🧾', title: 'The Zeigarnik Effect (open loops)', widget: 'loops', wide: true,
    tl: 'Unfinished jobs keep tugging at your mind, and finished ones let go. That is the famous idea. The research behind it is shakier than the story, so read the whole card.',
    pic: '<b>The waiter who forgot:</b> the psychologist Kurt Lewin noticed a waiter who remembered every unpaid order perfectly, then forgot each one as soon as it was paid. His student Bluma Zeigarnik tested the idea and published it in 1927. Tick the tasks below and watch your head clear.',
    points: [
      '<b>The classic claim:</b> people remember interrupted tasks better than finished ones.',
      '<b>The honest update:</b> later studies gave mixed results, and a 2025 review of many studies found no memory advantage for unfinished tasks. Treat it as a helpful picture, not a law.',
      '<b>What most people still recognise:</b> a half-done task keeps nagging you until you close it. TV series use this with cliffhangers.',
      '<b>Use it:</b> stuck? Start the hard task for just five minutes. Lying awake? Write your open loops on paper so your mind can let them go.'
    ],
    moreTitle: 'For studying',
    more: 'Stop a study session in the middle of a topic you enjoy, not neatly at the end of a chapter. Coming back the next day is easier when something is left open.',
    source: { text: '"Zeigarnik effect", Wikipedia', url: 'https://en.wikipedia.org/wiki/Zeigarnik_effect' }
  },
  {
    id: 'spotlight', subject: 'mind', topic: 'social', icon: '🔦', title: 'The Spotlight Effect', widget: 'spotlight', wide: true,
    tl: 'You feel as if everyone noticed your mistake, your hair or your outfit. Far fewer people did. Everyone else is busy starring in their own show.',
    pic: '<b>The embarrassing T-shirt:</b> in a study at Cornell University, published in 2000, students had to walk into a room wearing a T-shirt with the face of a singer they found embarrassing. They guessed that about half the room noticed. Only about a quarter did. Switch between "how it feels" and "how it is" below.',
    points: [
      '<b>Why it happens:</b> you live your whole day from the inside, so your own slip feels huge. Other people catch a second of it, if they look at all.',
      '<b>It works for good moments too:</b> people also notice your great moments less than you think.',
      '<b>Use it:</b> before a talk, an interview or a video call, remember that most people are thinking about themselves. A small stumble is usually forgotten in minutes.',
      '<b>Try this:</b> think of a classmate\'s mistake from last week. Can you even remember one? That is about how much they remember yours.'
    ],
    moreTitle: 'At work',
    more: 'New team members often stay silent in meetings so they do not "look stupid". Most people are not judging, they are busy. A clear question usually makes you look interested, not lost.',
    source: { text: 'Gilovich, Medvec and Savitsky (2000), "The spotlight effect in social judgment", Journal of Personality and Social Psychology, summary on PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/10707330/' }
  },
  {
    id: 'pratfall', subject: 'mind', topic: 'social', icon: '☕', title: 'The Pratfall Effect',
    tl: 'When someone who is clearly good at something makes a small, harmless slip, people often like them MORE. Perfect people feel distant. A little mistake makes them human.',
    pic: '<b>The spilled coffee:</b> in a 1966 experiment, people listened to a recording of a very capable quiz contestant. In one version, at the end, he clumsily spilled coffee all over himself. Listeners liked the capable man who spilled the coffee more than the one who did not.',
    points: [
      '<b>The catch:</b> it helps people who already seem competent. For someone who seems unsure, the same slip can make things worse.',
      '<b>Small, not serious:</b> a spilled drink or a mixed-up word, never a real failure that hurts someone.',
      '<b>Pairs with the spotlight effect:</b> people notice your slips less than you fear, and when they do, it may even help.',
      '<b>Be real:</b> a capable person saying "I don\'t know, let me check" builds more trust than pretending.'
    ],
    moreTitle: 'Where it comes from',
    more: 'Elliot Aronson and colleagues published the study in 1966. Later research found that it depends on who is watching and how competent the person seems, so treat it as a tendency, not a rule.',
    source: { text: '"Pratfall effect", Wikipedia', url: 'https://en.wikipedia.org/wiki/Pratfall_effect' }
  },
  {
    id: 'franklin', subject: 'mind', topic: 'social', icon: '📚', title: 'The Ben Franklin Effect',
    tl: 'Doing someone a favour can make you like them more. So, strangely, asking a small favour can warm up a cold colleague.',
    pic: '<b>The borrowed book:</b> Benjamin Franklin had a rival in the Pennsylvania legislature. Instead of flattering him, Franklin asked to borrow a rare book from his library. He returned it with a warm thank-you note, and the rival became his friend for life. Franklin tells the story in his autobiography.',
    points: [
      '<b>Why it might work:</b> our minds like to stay consistent. "I helped him, so I must like him" is easier to believe than "I helped someone I dislike".',
      '<b>Keep it small:</b> a book, a quick opinion, a piece of advice. A big favour feels like a burden.',
      '<b>Say thank you properly:</b> the note mattered as much as the book.',
      '<b>Be honest:</b> ask for things you really need, and help back. Used as a trick, it stops working.'
    ],
    moreTitle: 'At work',
    more: 'New in a team? Asking a senior colleague "Could you show me how you set up this tool?" is a small favour that often starts a good working relationship.',
    source: { text: '"Ben Franklin effect", Wikipedia', url: 'https://en.wikipedia.org/wiki/Ben_Franklin_effect' }
  },
  {
    id: 'bigrocks', subject: 'mind', topic: 'mindset', icon: '🪨', title: 'Big Rocks First (the jar)', widget: 'jar', wide: true,
    tl: 'Fill your day with small stuff first and the important things no longer fit. Put the big rocks in first, and the small things fill the gaps around them.',
    pic: '<b>The jar:</b> a teacher fills a jar with big rocks and asks "Is it full?" Then pebbles slide into the gaps, then sand. The lesson is not "you can always fit more". It is: if the big rocks do not go in first, they never fit at all. Try both ways below.',
    points: [
      '<b>Big rocks:</b> what really matters to you: health, family, learning for your career, one big project.',
      '<b>Pebbles:</b> things that matter less: errands, emails, small tasks.',
      '<b>Sand:</b> the small stuff that fills any gap: scrolling, notifications, busywork.',
      '<b>Use it:</b> each week, pick two or three big rocks and put them in your calendar first. Let everything else fit around them.'
    ],
    moreTitle: 'Where the story comes from',
    more: 'It is an old teaching story told in many versions. Stephen Covey made it famous in his book "First Things First" (1994). It is a picture to remember, not a research finding.',
    source: { text: '"Stephen Covey", Wikipedia', url: 'https://en.wikipedia.org/wiki/Stephen_Covey' }
  },
  {
    id: 'dunning', subject: 'mind', topic: 'mindset', icon: '⛰️', title: 'The Dunning–Kruger Effect',
    tl: 'When you know only a little about something, it is hard to see how much you are missing, so you can feel more expert than you are. As you learn more, you see the gaps, and confidence often dips before it grows again.',
    pic: '<b>The 1999 tests:</b> David Dunning and Justin Kruger gave students tests of logic, grammar and humour, then asked how well they thought they had done. The lowest scorers rated themselves far above their real results. The best scorers slightly underrated themselves.',
    points: [
      '<b>Why:</b> the skills you need to do something well are the same skills you need to spot your own mistakes. Beginners are short of both.',
      '<b>The famous curve is a cartoon:</b> the "Mount Stupid" drawing that goes around online is not from the paper. The real finding is simpler: beginners misjudge themselves the most.',
      '<b>Feeling lost can be a good sign:</b> when a subject suddenly seems huge (networking, Linux, security), it often means you have learned enough to see its size.',
      '<b>Use it:</b> test yourself with real tasks (labs, CTFs, practice exams) instead of trusting the feeling of "I get it".'
    ],
    moreTitle: 'Careful',
    more: 'Some researchers argue that part of the effect is a statistical artefact. Use it to check yourself, never to call other people stupid.',
    source: { text: '"Dunning–Kruger effect", Wikipedia', url: 'https://en.wikipedia.org/wiki/Dunning%E2%80%93Kruger_effect' }
  }
];

