/* Simulation · Physics: simulations, a comparison table and theories.
   The simulations are in js/sims-physics.js; the theory widget (drop) is in js/widgets-science.js. */
(function () {
  window.SIMS.push(
    {
      id: 'cannon', subject: 'physics', human: '🍎', computer: '🛰️', join: 'and', topic: 'motion',
      title: 'Newton\'s cannon: why satellites don\'t fall down',
      blurb: 'Fire a cannonball from a mountain so high it pokes out above the air. Slow balls fall back to Earth. Fire fast enough and the ball keeps falling but never lands: it is in orbit. Faster still, and it escapes.',
      metaphor: [['A cannonball falling round the Earth', 'A satellite in orbit'], ['7.7 km a second, 300 km up', 'About the speed of the International Space Station'], ['A faster ball, a bigger loop', 'Higher orbits, like GPS satellites'], ['Escape speed', 'Rockets leaving for the Moon or Mars'], ['Gravity pulling the ball down', 'The same pull that drops an apple']],
      takeaways: ['An orbit is falling without ever landing: you move sideways so fast that the Earth curves away beneath you.', 'Near the Earth that takes about 7.7 kilometres a second, roughly 28,000 km an hour.', 'Astronauts float not because there is no gravity up there (it is still about 90% as strong) but because they and their station fall together.', 'Isaac Newton drew this very cannon in a book published in 1728, the year after he died.'],
      security: 'GPS satellites orbit about 20,000 km up and broadcast timing signals that your phone uses to find where it is. The signals are weak and, for ordinary users, not signed, so they can be faked from the ground (GPS spoofing). It has misled ships and drones, which is why important systems double-check GPS with other sources.',
      noteTitle: '🛡️ The same idea in security',
      quiz: { q: 'Why don\'t astronauts on the Space Station fall to Earth?', opts: ['There is no gravity in space', 'They are falling, but moving sideways so fast that they keep missing the Earth', 'The station\'s engines hold it up'], a: 1, why: 'Gravity up there is still about 90% as strong as on the ground. They fall all the time, but their sideways speed carries them round the curve of the Earth.' }
    },
    {
      id: 'sky', subject: 'physics', human: '🌅', computer: '📶', join: 'and', topic: 'light',
      title: 'Why the sky is blue and sunsets are red',
      blurb: 'Send sunlight through the air and watch tiny air molecules bounce the blue light all over the sky. Lower the sun to sunset, then take the air away completely, as on the Moon.',
      metaphor: [['Sunlight, a mix of colours', 'A signal made of many frequencies'], ['Blue scattering more than red', 'Short waves blocked more than long ones'], ['The long path at sunset', 'A long cable, or many walls, weakening a signal'], ['Red light getting through', '2.4 GHz Wi-Fi reaching further than 5 GHz'], ['No air on the Moon', 'Nothing in the way, so nothing scatters']],
      takeaways: ['Sunlight contains every colour. Air molecules scatter short waves (blue, violet) far more than long ones (red): about 5 times more for blue than for red.', 'That scattered blue reaches you from every direction, so the whole sky looks blue.', 'At sunset the light crosses far more air and loses its blue on the way, so the Sun and the clouds glow orange and red.', 'Why not a violet sky? Sunlight has less violet, some is soaked up high in the air, and our eyes are less sensitive to it.'],
      security: 'Radio waves follow similar rules: higher frequencies are stopped more by walls, so 5 GHz Wi-Fi is faster but reaches less far than 2.4 GHz. Still, an attacker with a good antenna can listen to Wi-Fi from outside a building, so always use strong encryption, WPA2 or WPA3 (Wi-Fi Protected Access), instead of trusting distance.',
      noteTitle: '🛡️ The same idea in security',
      quiz: { q: 'Why does the setting sun look orange or red?', opts: ['The Sun cools down in the evening', 'Its light crosses so much air that most of the blue is scattered away', 'Clouds paint it red'], a: 1, why: 'At sunset the light takes a long, low path through the air, and the blue is scattered out on the way. Orange and red are what is left.' }
    }
  );

  window.COMPARE.push({
    id: 'phonephys', subject: 'physics', topic: 'motion', title: 'The physics inside your phone',
    cols: ['Physics idea', 'In your phone', 'What it does'],
    rows: [
      ['🍎 Gravity', 'Accelerometer', 'Feels which way is down, so the screen turns when you turn the phone.'],
      ['🌀 Spinning', 'Gyroscope', 'Senses turning, for games, maps and steady videos.'],
      ['🧲 Magnetism', 'Compass (magnetometer)', 'Finds north from the Earth\'s magnetic field.'],
      ['🛰️ Orbits', 'GPS', 'Times signals from satellites about 20,000 km up to work out where you are.'],
      ['⏱️ Einstein\'s relativity', 'GPS clock corrections', 'Satellite clocks run fast by about 38 millionths of a second a day, and are corrected.'],
      ['🔍 Lenses and light', 'Camera', 'A lens bends light onto a sensor.'],
      ['📶 Radio waves', 'Wi-Fi, 4G and 5G, Bluetooth', 'Invisible light that carries your data.'],
      ['🔊 Sound waves', 'Speaker and microphone', 'Vibrations turned into electricity and back.'],
      ['⚡ Electricity', 'Battery and chips', 'Billions of tiny switches, powered by moving electrons.']
    ]
  });

  window.THEORY.push(
    {
      id: 'newton3', subject: 'physics', topic: 'motion', icon: '🍎', title: 'Newton\'s three laws of motion', wide: true,
      tl: 'Three short rules, published by Isaac Newton in 1687, explain almost everything that moves, from a football to a rocket.',
      layers: [
        ['1 · Keep going', 'things keep doing what they are doing', 'A puck slides on across smooth ice until friction or a stick stops it.'],
        ['2 · Force = mass × acceleration', 'a push speeds things up', 'The same push moves an empty trolley far faster than a full one.'],
        ['3 · Push back', 'every push gets an equal push back', 'A rocket pushes hot gas down, and the gas pushes the rocket up.']
      ],
      moreTitle: 'Still flying spacecraft',
      more: 'Newton\'s laws still steer spacecraft today. They only need correcting for things moving near the speed of light or very close to huge masses, where Einstein\'s relativity takes over. GPS satellites correct their clocks for it, by about 38 millionths of a second every day.',
      source: { text: '"Newton\'s laws of motion", Wikipedia', url: 'https://en.wikipedia.org/wiki/Newton%27s_laws_of_motion' }
    },
    {
      id: 'freefall', subject: 'physics', topic: 'motion', icon: '🪶', title: 'Heavy and light things fall together', widget: 'drop', wide: true,
      tl: 'Drop a hammer and a feather and the hammer wins. But that is the air slowing the feather, not gravity. With no air, everything falls at exactly the same rate.',
      moreTitle: 'Tested on the Moon',
      more: 'Galileo argued this around 1590. In 1971, Apollo 15 astronaut David Scott tested it on the Moon, live on television, with a hammer and a falcon feather. They hit the ground together.',
      source: { text: '"Apollo 15", Wikipedia', url: 'https://en.wikipedia.org/wiki/Apollo_15' }
    },
    {
      id: 'lighttime', subject: 'physics', topic: 'light', icon: '💡', title: 'Light takes time',
      tl: 'Light is the fastest thing there is, but it is not instant. Everything you see, you see slightly in the past.',
      points: [
        '<b>About 300,000 km every second:</b> fast enough to go round the Earth more than 7 times in one second.',
        '<b>Moonlight is 1.3 seconds old</b> when it reaches your eyes.',
        '<b>Sunlight is about 8 minutes 20 seconds old.</b> If the Sun vanished, you would not know for 8 minutes.',
        '<b>Starlight can be thousands of years old.</b> You see stars as they were, not as they are.',
        '<b>Even the internet waits for light.</b> In glass fibre, light moves at about two-thirds of its top speed, so a message to the other side of the world needs at least a tenth of a second each way.'
      ],
      source: { text: '"Speed of light", Wikipedia', url: 'https://en.wikipedia.org/wiki/Speed_of_light' }
    }
  );
})();
