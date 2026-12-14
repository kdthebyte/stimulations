/* Simulation · The human body: simulations, a comparison table and theories.
   The simulations are in js/sims-body.js (the 3D body itself is js/body3d.js); the theory widgets are in js/widgets-science.js. */
(function () {
  window.SIMS.push(
    {
      id: 'body3d', subject: 'body', human: '🫀', computer: '💻', topic: 'explore',
      title: 'Your body in 3D: blood flow and the senses',
      blurb: 'Turn a see-through human body all the way round. Watch blood travel through the heart, the lungs and the body, then light up the eyes, ears, nose, tongue and skin and follow their signals to the brain.',
      metaphor: [['The heart', 'A pump, like the one that cools a gaming PC'], ['Arteries and veins', 'Cables carrying data out and back'], ['Capillaries', 'The last short cable to each device'], ['Lungs', 'A charging station: blood swaps waste gas for fresh oxygen'], ['Eyes, ears, nose, tongue, skin', 'Input devices: camera, microphone, sensors, touchscreen'], ['Nerves', 'Wires carrying signals to the processor'], ['Areas of the brain', 'Separate programs, each handling one kind of input']],
      takeaways: ['Blood makes two loops: heart → lungs → heart to pick up oxygen, then heart → body → heart to deliver it.', 'The right side of the heart pumps to the lungs. The left side, the strongest, pumps to the whole body.', 'Each sense turns something (light, sound, smells, tastes, touch) into tiny electrical signals in your nerves.', 'Every sense has its own area of the brain. Smell is the only one with a shortcut to memory and feelings.'],
      security: 'Your body runs two networks at once: blood delivers supplies, and nerves report what is happening everywhere. A company network is the same. Data flows to every device, and sensors (logs from firewalls, servers and laptops) report back to one central "brain" called a SIEM (Security Information and Event Management). Analysts in a SOC (Security Operations Centre) watch it. Like pain, an alert only helps if someone notices it and acts.',
      noteTitle: '🛡️ The same idea in security',
      quiz: { q: 'Which chamber of the heart pumps blood out to the whole body?', opts: ['The right atrium', 'The left ventricle', 'The right ventricle'], a: 1, why: 'The left ventricle has the thickest muscle wall, because it pushes blood all the way to your toes and back. The right ventricle only pumps to the lungs next door.' }
    },
    {
      id: 'eye', subject: 'body', human: '👁️', computer: '📷', topic: 'senses',
      title: 'How your eye focuses (and why people need glasses)',
      blurb: 'Move a flower near and far and watch the lens in the eye change shape to keep it sharp. Then try a short-sighted, a long-sighted and an older eye, and fix each one with the right glasses.',
      metaphor: [['Cornea and lens', 'The camera lens'], ['Lens getting rounder', 'Autofocus sliding the lens'], ['Iris and pupil', 'The aperture that lets in more or less light'], ['Retina', 'The image sensor'], ['Rods and cones', 'The pixels (cones see colour)'], ['Optic nerve', 'The cable to the computer'], ['Brain turning the picture upright', 'Software fixing the image']],
      takeaways: ['Light bends twice: first in the cornea (the clear front, which does most of the bending), then in the lens, which fine-tunes it.', 'Your eye focuses by changing the shape of its lens. A camera focuses by sliding its lens.', 'The picture on your retina is upside down. Your brain flips it.', 'Short sight: the eyeball is a little too long, so far things blur (fixed by a concave lens). Long sight: too short, so close things blur (fixed by a convex lens).'],
      security: 'Cameras are sensors, and sensors can be fooled. Researchers have tricked face-unlock with photos and 3D masks, and self-driving car cameras with stickers on road signs. That is why good face-unlock checks depth, and why important systems never trust one sensor alone.',
      noteTitle: '🛡️ The same idea in security',
      quiz: { q: 'How does your eye focus on something close, like your phone?', opts: ['It slides the lens forward', 'Tiny muscles make the lens rounder', 'The pupil gets bigger'], a: 1, why: 'Muscles around the lens squeeze and it gets rounder, so it bends light more. A camera slides its lens instead.' }
    },
    {
      id: 'ear', subject: 'body', human: '👂', computer: '🎙️', topic: 'senses',
      title: 'How your ear hears: notes along a snail',
      blurb: 'Send a sound into the ear and follow it: the eardrum shakes, three tiny bones push, and a ripple runs along the cochlea. High notes peak near its start, low notes deep inside. Then hear the notes for real.',
      metaphor: [['Eardrum', 'A microphone\'s membrane'], ['Three tiny bones', 'An amplifier making the push stronger'], ['Cochlea', 'An equaliser that splits a sound into its notes'], ['Hair cells', 'Thousands of tiny sensors, each tuned to one pitch'], ['Hearing nerve', 'The cable to the computer'], ['Losing high notes with age', 'A worn-out part that fails first']],
      takeaways: ['Sound is air being squeezed and stretched very fast. Pitch is how many times a second (hertz, Hz).', 'The three smallest bones in your body push about 20 times harder than the air pushed on the eardrum.', 'Your cochlea splits sound by place: each spot answers one pitch, like a piano keyboard in reverse.', 'Humans hear about 20 to 20,000 Hz. The top end drops as you age, so loud music today costs you high notes later.'],
      security: 'Your phone\'s microphone can hear more than you think. Researchers have shown that sounds people cannot hear (ultrasound) can send hidden commands to voice assistants ("DolphinAttack", 2017). Muting assistants you do not use is a simple defence.',
      noteTitle: '🛡️ The same idea in security',
      quiz: { q: 'Where in the cochlea are HIGH notes picked up?', opts: ['Near its start (the base)', 'Deep inside, near the tip', 'Everywhere equally'], a: 0, why: 'The start of the cochlea is narrow and stiff, so it answers high notes. The tip is wide and floppy and answers low ones.' }
    }
  );

  window.COMPARE.push({
    id: 'sensors', subject: 'body', topic: 'senses', title: 'Your senses vs your phone\'s sensors',
    cols: ['Your body', 'Your phone', 'What they share'],
    rows: [
      ['👁️ Eyes', 'Camera', 'A lens focuses light onto millions of light-sensitive spots (cells or pixels).'],
      ['👂 Ears', 'Microphone', 'A thin membrane shakes with sound and turns it into an electrical signal.'],
      ['👃 Nose', 'Smoke or gas detector', 'Catches chemicals floating in the air.'],
      ['👅 Tongue', 'Chemical test strip', 'Catches chemicals dissolved in liquid.'],
      ['✋ Skin', 'Touchscreen', 'Feels touch and pressure on the surface.'],
      ['🌀 Balance (inner ear)', 'Gyroscope and accelerometer', 'Know which way is up and when you turn. That is how a screen rotates.'],
      ['🌡️ Feeling hot and cold', 'Temperature sensor', 'Warns before things overheat.'],
      ['⚡ Nerves', 'Wires inside the phone', 'Carry signals to the processor.'],
      ['🧠 Brain', 'Processor (CPU)', 'Puts all the signals together into one picture of the world.'],
      ['🤕 Pain', 'An alarm or alert', 'Grabs attention fast so you act.'],
      ['😶 Not noticing a smell after a while', 'Alert fatigue', 'A signal that never stops gets ignored. Security teams fight the same problem when there are too many alerts.']
    ]
  });

  window.THEORY.push(
    {
      id: 'twoloops', subject: 'body', topic: 'blood', icon: '🔁', title: 'Two loops, one heart (double circulation)', wide: true,
      tl: 'Your heart is really two pumps side by side. The right side sends blood on a short loop through the lungs to pick up oxygen. The left side sends it on a long loop round the whole body to deliver it.',
      pic: '<b>A delivery van:</b> it goes back to the warehouse (the lungs) to load up, then drives round town (the body) dropping parcels (oxygen) at every house, and comes back empty to load up again.',
      layers: [
        ['1 · Right atrium', 'collects used blood', 'From the body, low in oxygen.'],
        ['2 · Right ventricle', 'pumps it to the lungs', 'A short trip, so a thinner wall.'],
        ['3 · Lungs', 'swap gases', 'Carbon dioxide out, oxygen in.'],
        ['4 · Left atrium', 'collects fresh blood', 'Bright red, full of oxygen.'],
        ['5 · Left ventricle', 'pumps it to the body', 'The strongest chamber of all.'],
        ['6 · Body', 'arteries → capillaries → veins', 'Oxygen out to the cells, then back to step 1.']
      ],
      moreTitle: 'Who worked it out',
      more: 'For centuries people believed blood was made in the liver and used up by the body. In 1628, the English doctor William Harvey showed that the same blood goes round and round, pumped by the heart. Valves in the heart and veins stop it flowing backwards: the "lub-dub" of your heartbeat is the sound of those valves closing.',
      source: { text: '"Circulatory system", Wikipedia', url: 'https://en.wikipedia.org/wiki/Circulatory_system' }
    },
    {
      id: 'heartnums', subject: 'body', topic: 'blood', icon: '💓', title: 'Your heart in numbers',
      tl: 'A fist-sized muscle that never takes a day off.',
      points: [
        '<b>About 100,000 beats a day.</b> At 70 beats a minute that is 70 × 60 × 24 = 100,800.',
        '<b>About 5 litres a minute</b> at rest: roughly 70 ml (a small glass) per beat.',
        '<b>An adult has about 5 litres of blood,</b> so on average all of it goes round about once a minute.',
        '<b>A red blood cell lives about 120 days,</b> and your body makes millions of new ones every second, in your bone marrow.',
        '<b>Running</b> can push the heart to more than double its resting speed, and each beat pushes out more blood too.'
      ],
      source: { text: '"Cardiac output", Wikipedia', url: 'https://en.wikipedia.org/wiki/Cardiac_output' }
    },
    {
      id: 'blindspot', subject: 'body', topic: 'senses', icon: '⚫', title: 'Find your blind spot', widget: 'blindspot', wide: true,
      tl: 'Each eye has a spot with no light sensors at all, where the optic nerve leaves the eye. You never notice the hole, because your brain quietly paints in what it guesses should be there.',
      pic: '<b>Try it:</b> cover your <b>left</b> eye. Look at the <b>✚</b> with your right eye and keep looking at it. Move your face slowly towards the screen (or away). At one distance (usually 15 to 50 cm, closer on a phone) the dot vanishes. Switch on the line: your brain fills the gap and the line looks unbroken.',
      moreTitle: 'Your brain fills in gaps (and attackers know it)',
      more: 'The brain fills missing information with a best guess, the way autocomplete finishes your words. Phishers rely on the same habit: in a link like <code>rnicrosoft.com</code>, your brain reads "r" + "n" as "m" and fills in the brand it expects. Slow down and read links letter by letter.',
      source: { text: '"Blind spot (vision)", Wikipedia', url: 'https://en.wikipedia.org/wiki/Blind_spot_(vision)' }
    },
    {
      id: 'senses5', subject: 'body', topic: 'senses', icon: '🧭', title: 'More than five senses',
      tl: 'Sight, hearing, smell, taste and touch are the famous five. Scientists now recognise many more, and still argue about the exact number, because it depends on how you split them.',
      points: [
        '<b>Balance:</b> fluid in three loops in your inner ear tells you which way is up and when you turn.',
        '<b>Body position (proprioception):</b> close your eyes and touch your nose. Sensors in your muscles and joints tell you where your hand is.',
        '<b>Temperature:</b> separate sensors feel warm and cold.',
        '<b>Pain:</b> its own sensors warn you of damage.',
        '<b>Inside senses (interoception):</b> hunger, thirst, a racing heart, a full bladder.'
      ],
      source: { text: '"Sense", Wikipedia', url: 'https://en.wikipedia.org/wiki/Sense' }
    }
  );
})();
