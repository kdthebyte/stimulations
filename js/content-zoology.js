/* Simulation · Zoology: simulations, a comparison table and theories.
   The simulations are in js/sims-life.js. */
(function () {
  window.SIMS.push(
    {
      id: 'bat', subject: 'zoology', human: '🦇', computer: '📡', topic: 'senses',
      title: 'Seeing with sound: how a bat hunts in the dark',
      blurb: 'A bat sends out chirps and listens for the echoes. Drag a moth around and watch how long each echo takes to come back, then switch the lights off and see the world the way the bat does.',
      metaphor: [['A bat\'s chirp', 'A sonar ping, or the "ping" command on a computer'], ['Waiting for the echo', 'Measuring the round-trip time'], ['Echo time → distance', 'Ping time → how far away a server is'], ['Chirping faster when close', 'Checking more often when it matters'], ['Moths jamming the sonar', 'Jamming a signal (radio or Wi-Fi jamming)']],
      takeaways: ['A bat measures distance by timing echoes: distance = speed of sound × time ÷ 2, because the sound goes there and back.', 'Most bat calls are ultrasound, far too high for people to hear.', 'As it closes in, the bat chirps faster and faster (a "feeding buzz") to track every twist of its prey.', 'Bats are not blind. Echolocation adds a sound picture that works in total darkness.'],
      security: 'The <code>ping</code> command was named after the sound of sonar. It sends a tiny message to a computer and times the reply, exactly like a bat timing an echo. Defenders use it to check that machines are up, and attackers use "ping sweeps" to find which machines exist on a network, which is why many firewalls do not answer pings from outside.',
      noteTitle: '🛡️ The same idea in security',
      quiz: { q: 'An echo comes back twice as late as before. What happened to the moth?', opts: ['It is twice as far away', 'It is half as far away', 'It got bigger'], a: 0, why: 'Echo time grows with distance: twice the time means twice the distance, there and back.' }
    },
    {
      id: 'bee', subject: 'zoology', human: '🐝', computer: '🧭', topic: 'groups',
      title: 'The waggle dance: a map in a dance',
      blurb: 'A honeybee finds flowers and dances on the comb to tell her sisters where they are. Move the flowers and change the time of day to see how the dance changes, then read a dance yourself and find the flowers.',
      metaphor: [['The angle of the waggle run', 'A compass bearing'], ['Straight up on the comb', 'North on a map (for bees, it is the sun)'], ['How long she waggles', 'The distance field in a message'], ['Sisters following the dancer', 'Devices reading the same message format'], ['Adjusting as the sun moves', 'A clock correcting for time']],
      takeaways: ['The angle of the waggle run from straight up equals the angle between the sun and the food.', 'The longer the waggle, the further the food: very roughly one second for every kilometre (it varies between hives).', 'Bees keep track of the sun as it moves, so the same flowers give a different dance at a different time of day.', 'Karl von Frisch worked out the dance and shared the 1973 Nobel Prize for it.'],
      security: 'The waggle dance is a protocol: a fixed format (angle, then length) that every bee in the hive understands. Computer messages work the same way, with fields in a fixed order. Attackers who learn a protocol can forge messages in it, which is why important protocols add a way to prove who sent the message (authentication).',
      noteTitle: '🛡️ The same idea in security',
      quiz: { q: 'A bee waggles straight UP the comb. Where is the food?', opts: ['Straight towards the sun', 'Directly away from the sun', 'Right next to the hive'], a: 0, why: 'Up on the comb stands for the direction of the sun, so a straight-up waggle means "fly towards the sun".' }
    },
    {
      id: 'flock', subject: 'zoology', human: '🐦', computer: '🤖', topic: 'groups',
      title: 'A flock with no leader',
      blurb: 'Thousands of starlings twist across the sky like one living cloud, but nobody is in charge. Each bird follows three simple rules using only its nearest neighbours. Change the rules, and send in a falcon.',
      metaphor: [['Each bird watching 7 neighbours', 'Each computer talking only to nearby peers'], ['No leader bird', 'No central server'], ['The flock rippling away from a falcon', 'A network rerouting around a failure'], ['Simple rules, complex flock', 'Simple code, complex behaviour (emergence)'], ['Starling murmurations', 'Swarm robots and peer-to-peer networks']],
      takeaways: ['Three rules make a flock: keep apart, match direction, stay together.', 'Real starlings each track about 7 nearest neighbours, however big the flock is.', 'Complex group behaviour can "emerge" from simple local rules, with no plan and no leader.', 'Computer graphics use the same rules (called "boids", made by Craig Reynolds in 1986) to animate flocks and crowds in films.'],
      security: 'Some botnets, the networks of hacked computers that criminals control, work like a flock: with no central server, each infected machine talks only to a few others (peer to peer). Knocking out one machine does not stop them, just as catching one bird does not stop the flock. That makes them much harder to take down.',
      noteTitle: '🛡️ The same idea in security',
      quiz: { q: 'Who decides where a starling flock turns?', opts: ['The oldest bird at the front', 'No one: each bird reacts to its nearest neighbours', 'The bird in the middle'], a: 1, why: 'There is no leader. A turn starts wherever a few birds react, and it ripples through the flock neighbour by neighbour.' }
    }
  );

  window.COMPARE.push({
    id: 'biomimic', subject: 'zoology', topic: 'groups', title: 'Nature that inspired technology',
    cols: ['In nature', 'In technology', 'How it helps'],
    rows: [
      ['🦇 Bat echolocation', 'Sonar, ultrasound scans, parking sensors', 'Measure distance by timing an echo.'],
      ['🐬 Dolphin clicks', 'Ship sonar', 'Sound travels far underwater, where light does not.'],
      ['🐝 The waggle dance', 'Map directions (bearing + distance)', 'A short code that says exactly where to go.'],
      ['🐦 Starling flocks', 'Swarm robots, peer-to-peer networks', 'Simple local rules, no leader, no single point of failure.'],
      ['🐜 Ant trails', 'Ant colony optimisation for routing', 'Good paths get reinforced, bad ones fade away.'],
      ['🐦 A kingfisher\'s beak', 'The nose of Japan\'s 500 Series bullet train', 'Slips quietly into tunnels, as the bird slips into water.'],
      ['🦉 Owl feathers', 'Quieter fans and train parts', 'Jagged edges break up noisy swirls of air.'],
      ['🌿 Burdock burrs', 'Velcro', 'Tiny hooks catch on loops. Inspired by burrs stuck to a dog in the 1940s.'],
      ['🦎 Gecko feet', 'Gecko tape (glue-free grip)', 'Millions of tiny hairs grip by sheer closeness.'],
      ['🦠 Your immune system', 'Antivirus and intrusion detection', 'Learn what normal looks like, and attack what does not fit.']
    ]
  });

  window.THEORY.push(
    {
      id: 'supersenses', subject: 'zoology', topic: 'senses', icon: '🦈', title: 'Animal super-senses',
      tl: 'Many animals sense things we cannot, and our gadgets often copy them.',
      points: [
        '<b>Pit vipers see heat.</b> Pits on their faces sense the warmth (infrared) of a mouse in the dark, like a thermal camera.',
        '<b>Sharks feel electricity.</b> Tiny jelly-filled pores on their snouts pick up the faint electric field of a hidden fish\'s muscles.',
        '<b>Robins sense Earth\'s magnetic field</b> and use it as a compass when they migrate.',
        '<b>Mantis shrimp have 12 kinds of colour sensors</b> (you have 3). Oddly, tests suggest they are not better at telling colours apart: they may just read colour faster.',
        '<b>Dogs smell in layers:</b> their noses have many times more smell receptors than ours, which is why they can sniff out drugs, explosives and even some illnesses.'
      ],
      source: { text: '"Sense", Wikipedia', url: 'https://en.wikipedia.org/wiki/Sense' }
    },
    {
      id: 'mimicry', subject: 'zoology', topic: 'senses', icon: '🎭', title: 'Fakes in nature (and in your inbox)',
      tl: 'Some animals survive by pretending to be something else. Phishing works on exactly the same trick: look like something trusted.',
      points: [
        '<b>Hoverflies</b> are harmless, but their yellow-and-black stripes make birds think they are wasps.',
        '<b>Cuckoos</b> lay their eggs in other birds\' nests, often with eggs that look like the owner\'s. The cuckoo chick then pushes the real eggs out.',
        '<b>Anglerfish</b> dangle a glowing lure in the dark sea. Small fish swim up to the light, and get eaten.',
        '<b>In your inbox:</b> a phishing email copies a bank\'s logo (the hoverfly), malware hides behind a fake PDF icon (the cuckoo\'s egg), and "You won a prize!" is the glowing lure.'
      ],
      moreTitle: 'How to spot a fake',
      more: 'Birds learn to check more than the colours, and so can you. Look at the real sender address, hover over links before clicking, and be suspicious of urgency and rewards. Attackers count on you reacting to the stripes, not checking the insect.',
      source: { text: '"Mimicry", Wikipedia', url: 'https://en.wikipedia.org/wiki/Mimicry' }
    },
    {
      id: 'antpath', subject: 'zoology', topic: 'groups', icon: '🐜', title: 'How ants find the shortest path',
      tl: 'No ant knows the map, yet the colony finds the shortest way to food. The trick is a smell that fades.',
      layers: [
        ['1', 'Ants wander', 'Each one leaves a scent trail (a pheromone) behind it.'],
        ['2', 'Short paths finish first', 'Ants on the short route get back sooner, so their trail is walked and topped up more often.'],
        ['3', 'Others follow the strongest smell', 'So the short route gets even stronger.'],
        ['4', 'Old trails fade', 'Long, unused routes evaporate and are forgotten.']
      ],
      moreTitle: 'Computers copy it',
      more: 'In 1992 Marco Dorigo turned this into "ant colony optimisation", a way for computers to find good routes through networks, plan deliveries and schedule work. The fading is the clever part: it stops the colony getting stuck on a route that used to be good.',
      source: { text: '"Ant colony optimization algorithms", Wikipedia', url: 'https://en.wikipedia.org/wiki/Ant_colony_optimization_algorithms' }
    }
  );
})();
