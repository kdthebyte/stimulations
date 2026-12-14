/* Simulation · Botany: simulations, a comparison table and theories.
   The simulations are in js/sims-life.js. */
(function () {
  window.SIMS.push(
    {
      id: 'leaf', subject: 'botany', human: '🍃', computer: '🫁', join: 'and', topic: 'life',
      title: 'How a leaf breathes',
      blurb: 'Zoom inside a leaf. Change the sunlight and the water in the soil, and watch tiny mouths open and close as the leaf takes in carbon dioxide, gives out oxygen and "sweats" water.',
      metaphor: [['Stomata on the leaf', 'Your nose and mouth'], ['Air spaces in the spongy layer', 'The tiny air sacs in your lungs'], ['Photosynthesis', 'A kitchen powered by sunlight, making sugar'], ['Respiration', 'Burning that sugar for energy, just as you do'], ['Guard cells closing in a drought', 'Holding your breath to save water'], ['Veins', 'Pipes: water in, sugar out']],
      takeaways: ['Plants breathe too. They respire all the time, day and night, using oxygen and giving out carbon dioxide (CO₂), like you.', 'In daylight, photosynthesis runs much faster than respiration, so overall a leaf gives out oxygen.', 'Gases go in and out through stomata, tiny mouths mostly on the underside of leaves. Two guard cells open and close each one.', 'In dry soil the stomata close to save water, and the plant stops making sugar. Cactuses and pineapples open theirs at night instead, when it is cooler.'],
      security: 'Stomata work like ports on a firewall. Opening them lets useful traffic in (CO₂) but also lets something valuable out (water). Under stress the plant closes them and accepts slower growth to survive. Network defenders make the same trade during an attack: close everything that is not needed, even if work slows down for a while.',
      noteTitle: '🛡️ The same idea in security',
      quiz: { q: 'At night, what does a leaf take in from the air?', opts: ['Carbon dioxide', 'Oxygen', 'Nothing at all'], a: 1, why: 'With no light there is no photosynthesis, but respiration never stops: the leaf uses oxygen and gives out carbon dioxide, just like you.' }
    },
    {
      id: 'alarm', subject: 'botany', human: '🌿', computer: '📢', join: 'and', topic: 'talk',
      title: 'Alarm in the air: plants that warn each other',
      blurb: 'A caterpillar starts eating a plant. Watch the plant send out an invisible alarm scent on the wind, see its neighbours get ready, and watch tiny wasp bodyguards arrive. Then change the wind.',
      metaphor: [['The alarm scent', 'An alert broadcast across a network'], ['Neighbours downwind', 'The devices that receive the alert'], ['Getting defences ready early', 'Patching before the attacker arrives'], ['Wasps following the scent', 'A response team called in by the alert'], ['The direction of the wind', 'Which part of the network the message reaches']],
      takeaways: ['Plants cannot run away, so they defend themselves with chemistry.', 'A plant being eaten gives off a mix of airborne chemicals. The smell of freshly cut grass is one of them.', 'Neighbours that catch the scent switch on their defences early. Scientists call it priming.', 'The same scent attracts the enemies of the attacker, like parasitic wasps. Plants were calling for help long before anyone noticed.'],
      security: 'This is how threat-intelligence sharing works. When one company is attacked, it shares the signs of the attack, called indicators of compromise (IOCs), such as bad web addresses and the fingerprints of harmful files, so that others can block them before the attacker reaches them. One victim\'s alarm protects the whole neighbourhood.',
      noteTitle: '🛡️ The same idea in security',
      quiz: { q: 'Which plants get their defences ready first?', opts: ['The ones upwind', 'The ones downwind, where the scent drifts', 'Every plant in the field at once'], a: 1, why: 'The alarm is a scent, so it only reaches the plants the wind carries it to.' }
    },
    {
      id: 'wwweb', subject: 'botany', human: '🌳', computer: '🌐', join: 'and', topic: 'talk',
      title: 'The wood wide web: a forest\'s underground network',
      blurb: 'Under a forest, fine fungal threads wrap the roots of the trees. Watch sugar flow down and water and minerals flow up, tap each tree to see its trade, and test the big claim: do big trees feed their seedlings?',
      metaphor: [['Fungal threads', 'Network cables'], ['A tree joined to the fungus', 'A device plugged into the network'], ['Sugar paid to the fungus', 'Paying your internet provider'], ['Water and minerals sent back', 'The service you pay for'], ['One fungus touching many trees', 'A router joining many devices'], ['The "mother tree" story', 'A viral claim that needs checking']],
      takeaways: ['About 80% of plant species live in partnership with fungi in the soil, called mycorrhizae (Greek for "fungus roots").', 'The trees pay the fungus with sugar. The fungus pays back with water and minerals from far more soil than roots could reach.', 'One fungus can link several trees, so a forest floor really is a kind of network.', 'Whether trees use it to share food or warnings with each other is still debated. Good science says "we are not sure yet" when that is true.'],
      security: 'The "wood wide web" story spread fast because it is beautiful, and a 2023 review found that many popular claims went further than the evidence. Checking first is a core security habit too: before you share an exciting claim, a link or an urgent warning, find the original source.',
      noteTitle: '🛡️ The same idea in security',
      quiz: { q: 'What does a tree give the fungus in return for water and minerals?', opts: ['Sugar it makes from sunlight', 'Its seeds', 'Nothing: the fungus is a thief'], a: 0, why: 'The tree pays with sugar from photosynthesis, up to about a fifth of all it makes.' }
    },
    {
      id: 'flytrap', subject: 'botany', human: '🪤', computer: '🔢', join: 'and', topic: 'move',
      title: 'The Venus flytrap that counts',
      blurb: 'A plant that catches insects, and counts before it acts. Tap its trigger hairs, send in an ant or a tiny gnat, or let raindrops fall, and watch the trap decide: ignore, snap, seal or digest.',
      metaphor: [['A trigger hair', 'A sensor that records an event'], ['Two touches within 20 seconds', 'An alert rule: so many events within a time window'], ['Ignoring a single raindrop', 'No alarm for one mistyped password'], ['Counting to five before digesting', 'Raising the alarm level step by step as evidence grows'], ['Letting a tiny gnat escape', 'Not wasting effort on a low-value alert'], ['Two raindrops fooling it', 'A false alarm (a "false positive")']],
      takeaways: ['The Venus flytrap grows wild only in a small boggy area of North and South Carolina in the USA. The soil there is poor, so it catches insects for the nitrogen it lacks.', 'Each half of the trap (a lobe) has three trigger hairs. One touch is remembered for about 20 seconds. A second touch within that time snaps the trap shut in about a tenth of a second.', 'It keeps counting. As the prey struggles, more touches seal the trap tight, and after about five the glands inside start making digestive juices. Digestion takes about 10 days.', 'Tiny prey can squeeze out between the teeth on the edge, and the trap reopens within about 12 hours: a meal that small is not worth the energy.'],
      security: 'This is how a security team writes an alert rule. One failed login is normal: people mistype passwords. Five failed logins on one account within five minutes looks like someone guessing, so the SIEM (security information and event management: the tool that collects records from every computer and raises alerts) sounds an alarm. Like the flytrap\'s 20-second window, the rule counts events inside a time window, so one-off "raindrops" do not cause alarms. Attackers know this too: guessing very slowly, say one password an hour (called "low and slow"), can slip under a window that is too short.',
      noteTitle: '🛡️ The same idea in security',
      quiz: { q: 'A single raindrop hits one trigger hair. What does the trap do?', opts: ['It snaps shut at once', 'Nothing, unless a second touch comes within about 20 seconds', 'It starts digesting the raindrop'], a: 1, why: 'One touch is only remembered. The trap needs a second touch within about 20 seconds before it snaps, which saves it from wasting energy on rain and dust.' }
    },
    {
      id: 'mimosa', subject: 'botany', human: '🌿', computer: '🔕', join: 'and', topic: 'move',
      title: 'The touch-me-not that learns',
      blurb: 'Touch a mimosa leaf and it folds up. But drop the pot again and again, harmlessly, and it learns to stay open. Is it really learning, or just tired? Test it the way scientists did in 2014.',
      metaphor: [['Folding when touched', 'An alert going off'], ['Learning to ignore a harmless drop', 'Tuning out a known false alarm'], ['Still folding when shaken', 'Still alerting on anything new'], ['Remembering for a month', 'A saved rule that quietly closes a known harmless alert'], ['Folding costs sunlight (food)', 'Every alert costs an analyst\'s time']],
      takeaways: ['Mimosa pudica is the touch-me-not or sensitive plant: thottavadi (തൊട്ടാവാടി) in Malayalam, thottalvadi in Tamil, chhui-mui in Hindi and lajjalu in Sanskrit.', 'Touch it and its leaflets fold in pairs within seconds, as an electrical signal runs along the leaf. Small joints called pulvini let water out of their cells, so the leaflets go limp. They open again a few minutes later.', 'In 2014 Monica Gagliano dropped potted mimosas about 15 cm onto foam, 60 times in a row. The plants soon stopped folding. Shaken by hand, they still folded at once, so they were not tired: they had learned the drop was harmless.', 'They still remembered 28 days later. This kind of learning, getting used to something that does not matter, is called habituation.'],
      security: 'Security teams fight "alert fatigue": an analyst who sees the same harmless alert 50 times a day learns to ignore it, just like the mimosa. That saves time, but attackers use it too. In an MFA fatigue attack (MFA, multi-factor authentication, is the "approve this sign-in?" message on your phone), the attacker sends request after request until the tired user taps Approve. The safe habit is the mimosa\'s: ignore only what you know is harmless, and still react to anything new.',
      noteTitle: '🛡️ The same idea in security',
      quiz: { q: 'After many harmless drops, the mimosa stops folding. Then you shake it. What happens?', opts: ['It folds at once', 'Nothing: it is worn out', 'It drops all its leaves'], a: 0, why: 'It folds straight away, which shows it was not tired. It learned that one thing, the drop, was harmless, and it still reacts to anything new.' }
    },
    {
      id: 'suntrack', subject: 'botany', human: '🌻', computer: '⏰', join: 'and', topic: 'move',
      title: 'Sunflowers that follow the sun',
      blurb: 'Young sunflowers turn from east to west with the sun, then swing back in the dark, ready for dawn. Play a day, move the plant indoors under a lamp that never moves, and find out why grown-up flowers face east.',
      metaphor: [['The east side of the stem growing by day', 'A job scheduled for the daytime'], ['The west side growing at night', 'A night-time job that resets things for tomorrow'], ['Swinging under a lamp that never moves', 'A clock that keeps time on its own'], ['Grown-up flowers fixed facing east', 'A setting locked in once it works'], ['Warm faces get more bees', 'Faster websites get more visitors']],
      takeaways: ['Young sunflowers follow the sun: the east side of the stem grows faster by day, bending the bud west. At night the west side grows faster, swinging it back east before dawn.', 'They run on an inner clock. Under a steady indoor light they kept swinging for a few days, and they could follow a fake sun only if its "day" lasted close to 24 hours.', 'Grown-up sunflowers stop growing, so they stop turning, and they face east.', 'East-facing heads warm up faster in the morning and got about five times more bee visits than heads turned to face west. Warming the west-facing heads with a heater brought the bees back (Atamian and colleagues, Science, 2016).'],
      security: 'Clocks matter in security too. When investigating an attack, analysts line up logs (records of events) from many computers by their timestamps to rebuild the story. If one computer\'s clock is a few minutes off, events appear in the wrong order and the story falls apart. That is why networks keep every clock in step with NTP (the network time protocol, the internet\'s way of agreeing on the time).',
      noteTitle: '🛡️ The same idea in security',
      quiz: { q: 'Why does a young sunflower already face east at dawn, before the sun is up?', opts: ['The moon pulls it round', 'During the night the west side of its stem grows faster, timed by an inner clock', 'The morning wind blows it east'], a: 1, why: 'Its inner clock makes the west side of the stem grow faster at night, so the bud is facing east and ready when the sun rises.' }
    }
  );

  window.COMPARE.push({
    id: 'plantnet', subject: 'botany', topic: 'talk', title: 'Plants vs computer networks',
    cols: ['In plants', 'In computer networks', 'Why they match'],
    rows: [
      ['👄 Stomata opening and closing', 'Ports on a firewall', 'Let useful traffic in, and close up when under attack.'],
      ['💨 An alarm scent on the wind', 'A broadcast alert', 'One sender, and every neighbour in range hears it.'],
      ['🛡️ Neighbours getting their defences ready', 'Patching after a warning', 'Get ready before the attacker reaches you.'],
      ['🐝 Wasps called in by the scent', 'An incident response team', 'The alert brings in help to deal with the attacker.'],
      ['🍄 Fungal threads between roots', 'Cables and routers', 'Join many members into one network.'],
      ['🍬 Sugar traded for minerals', 'Paying for a service', 'A fair trade keeps the partnership going.'],
      ['🌧️ Veins carrying water and sugar', 'Data flowing through pipes', 'Supplies have to reach every part.'],
      ['🔊 A thirsty plant clicking', 'A server fan getting loud', 'Stress makes signals you can measure.'],
      ['🌵 A cactus opening its stomata at night', 'Running heavy jobs at night', 'Do the costly work when it costs least.']
    ]
  });

  window.COMPARE.push({
    id: 'plantsoc', subject: 'botany', topic: 'move', title: 'Plant senses vs a security team',
    cols: ['In plants', 'In a security operations centre (SOC)', 'Why they match'],
    rows: [
      ['🪤 Flytrap: two touches within 20 seconds', 'An alert rule: five failed logins within five minutes', 'Count events inside a time window, so one-offs do not cause alarms.'],
      ['💧 Ignoring a single raindrop', 'No alarm for one mistyped password', 'One event alone is usually harmless.'],
      ['🔢 Digesting only after five touches', 'Raising an alert to a senior analyst only when the evidence grows', 'Spend the big effort only when you are sure.'],
      ['🦟 Letting a tiny gnat go', 'Closing low-value alerts quickly', 'Not every catch is worth the cost.'],
      ['🌧️ Two raindrops fooling the trap', 'A false alarm (a "false positive")', 'Every rule makes some mistakes; tune it, do not trust it blindly.'],
      ['🌿 Mimosa ignoring harmless drops', 'Tuning out a known false alarm', 'Saves energy, or an analyst\'s time.'],
      ['🤚 Mimosa still folding when shaken', 'Still alerting on anything new', 'Learn what is harmless, never ignore everything.'],
      ['🌻 The sunflower\'s inner clock', 'Every computer\'s clock kept in step (with NTP, the network time protocol)', 'Events only make sense in the right order.'],
      ['🌱 Roots following damp soil', 'An attacker following clues from computer to computer (lateral movement)', 'Small signals lead towards the prize.'],
      ['🌸 A flower that hears a bee', 'A microphone that picks up typing', 'Sensors catch more than they were built for.']
    ]
  });

  window.THEORY.push(
    {
      id: 'photosyn', subject: 'botany', topic: 'life', icon: '☀️', title: 'Photosynthesis in one line', wide: true,
      tl: 'A leaf is a kitchen powered by sunlight. It takes carbon dioxide from the air and water from the soil, and uses the energy of light to turn them into sugar, giving out oxygen as waste.',
      pic: '<b>The recipe:</b> 6 CO₂ + 6 H₂O + light → C₆H₁₂O₆ (sugar) + 6 O₂. Six molecules of carbon dioxide and six of water make one molecule of sugar and six of oxygen.',
      layers: [
        ['In', 'carbon dioxide (CO₂)', 'From the air, through the stomata.'],
        ['In', 'water (H₂O)', 'From the soil, up through the veins.'],
        ['Power', 'sunlight', 'Caught by green chlorophyll in the chloroplasts.'],
        ['Out', 'sugar', 'Food for the plant, and for every animal that eats plants.'],
        ['Out', 'oxygen (O₂)', 'The oxygen you are breathing right now.']
      ],
      moreTitle: 'Why leaves are green',
      more: 'Chlorophyll soaks up red and blue light to power the kitchen and bounces back the green, so green is the colour we see. In autumn, some trees break down their chlorophyll, and the yellows and oranges that were hiding underneath show through.',
      source: { text: '"Photosynthesis", Wikipedia', url: 'https://en.wikipedia.org/wiki/Photosynthesis' }
    },
    {
      id: 'clicks', subject: 'botany', topic: 'talk', icon: '🔊', title: 'Thirsty plants click',
      tl: 'In 2023, scientists at Tel Aviv University recorded tomato and tobacco plants making tiny popping sounds when they were thirsty or cut. The pops are ultrasound: too high for people to hear.',
      points: [
        '<b>How often:</b> stressed plants made about 30 to 50 pops an hour. Healthy, watered plants were mostly quiet.',
        '<b>How far:</b> microphones picked the pops up from several metres away.',
        '<b>Telling them apart:</b> a machine-learning program could tell a thirsty plant from a cut one just from its sounds.',
        '<b>Who might listen:</b> moths and some other animals can hear ultrasound. Whether any of them use these sounds is still being studied.'
      ],
      source: { text: '"Plants emit ultrasonic popping sounds when stressed", Natural History Museum (2023)', url: 'https://www.nhm.ac.uk/discover/news/2023/april/plants-emit-ultrasonic-popping-sounds-when-stressed.html' }
    },
    {
      id: 'counting', subject: 'botany', topic: 'move', icon: '🪤', title: 'Plants that count and remember',
      tl: 'Plants have no brain, yet some can count touches and remember what happened to them.',
      points: [
        '<b>The Venus flytrap counts.</b> One touch on its trigger hairs does nothing: it might be a raindrop. Two touches close together snap the trap shut, and five touches start the digestive juices (Böhm and colleagues, 2016).',
        '<b>The touch-me-not plant learns.</b> Mimosa pudica folds its leaves when touched. In 2014, Monica Gagliano dropped potted mimosas again and again. They soon stopped folding, because the drop did them no harm, and still "remembered" a month later.',
        '<b>How, without a brain?</b> With electrical signals and chemical changes in their cells: slower than nerves, but not so different.'
      ],
      source: { text: '"To catch a meal, a Venus flytrap counts to five", Science News (2016)', url: 'https://www.sciencenews.org/blog/wild-things/catch-meal-venus-flytrap-counts-five' }
    },
    {
      id: 'roots', subject: 'botany', topic: 'move', icon: '🌱', title: 'Roots that find water', widget: 'roots', wide: true,
      tl: 'Roots can sense which way the soil is wetter and bend towards it. Scientists call this hydrotropism: "hydro" means water, and "tropism" means turning towards something.',
      points: [
        '<b>The tip does the sensing.</b> The root cap, a little cap on the very tip of the root, senses moisture and tells the growing part just behind it which way to bend. In 1880 Charles Darwin found that roots with their tips burned off stopped turning.',
        '<b>Gravity usually wins.</b> Most of the time roots simply grow down. They only bend towards water that is close by: a few millimetres away, not metres.',
        '<b>The pipe myth.</b> Roots cannot sense water inside an unbroken pipe. They get into drains through cracks and leaky joints, where damp air escapes.',
        '<b>In security:</b> like a root following damp soil, an attacker who gets into one computer follows small clues, such as saved passwords and open shared folders, from machine to machine towards the valuable data. This is called <b>lateral movement</b>, and sealing the "cracks" stops it spreading.'
      ],
      source: { text: '"Hydrotropism", Wikipedia', url: 'https://en.wikipedia.org/wiki/Hydrotropism' }
    },
    {
      id: 'hearbees', subject: 'botany', topic: 'move', icon: '🌸', title: 'Flowers that hear bees', widget: 'buzz', wide: true,
      tl: 'Play a bee\'s buzz to a beach evening primrose, and within three minutes its nectar gets about 20% sweeter. Its bowl-shaped petals shake with the sound, working like an ear.',
      points: [
        '<b>Only the right sounds.</b> A recorded bee and low hums (from 50 to 1,000 vibrations a second, or hertz) worked. Very high sounds (35,000 and 160,000 hertz) did nothing.',
        '<b>The petals are the ear.</b> Flowers with petals removed, or sealed under a sound-proof glass jar, did not change.',
        '<b>Why bother?</b> Sweeter nectar just when a pollinator is near may make it stay longer or come back, which helps the flower get pollinated.',
        '<b>In security:</b> devices can "hear" more than they were built for. Researchers have worked out what someone typed just from the sound of their keyboard. This is an <b>acoustic side-channel attack</b> (a side channel is information leaking out by an unexpected route, like sound, heat or power use).'
      ],
      source: { text: '"Flowers respond to pollinator sound within minutes by increasing nectar sugar concentration", Ecology Letters (2019)', url: 'https://pubmed.ncbi.nlm.nih.gov/31286633/' }
    }
  );
})();
