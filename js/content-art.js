/* Simulation · Art: artists and their works, two painter's tricks to play with, and how art works.
   The simulations are in js/sims-people.js; artists are profile pages (window.PEOPLE). */
(function () {
  window.SIMS.push(
    {
      id: 'perspective', subject: 'art', human: '🖼️', computer: '🎮', topic: 'craft',
      title: 'Draw depth with one point (perspective)',
      blurb: 'Drag the vanishing point and watch a whole hallway redraw itself. The same rule painters found 600 years ago now draws every 3D game.',
      metaphor: [['The vanishing point', 'The centre of the virtual camera'], ['Far things look smaller', 'Dividing by distance (the "perspective divide")'], ['The horizon line', 'The camera\'s eye height'], ['A tiled floor painted in depth', 'A 3D mesh drawn on a flat screen'], ['The painter\'s eye', 'The camera in a game or a film effect']],
      takeaways: ['Lines that run straight away from you seem to meet at one point on the horizon.', 'The architect Filippo Brunelleschi showed how this works in Florence in the early 1400s, and painters have used it ever since.', 'In <i>The Last Supper</i>, Leonardo placed the vanishing point right behind Jesus\' head, so every line in the room leads your eye to him.', 'Every 3D game does the same maths millions of times a second.'],
      noteTitle: '🔍 Why it matters in security',
      security: 'Image forensics uses this rule. In a real photo, the lines of floors and buildings meet at consistent vanishing points and the shadows agree. In a badly faked or AI-made image, they often do not. Analysts check these lines when they decide whether a picture can be trusted.',
      quiz: { q: 'In one-point perspective, where do the edges of a long straight hallway meet?', opts: ['At the bottom of the picture', 'At the vanishing point on the horizon', 'They never get closer'], a: 1, why: 'Parallel lines going away from you meet at the vanishing point, which sits on the horizon at your eye level.' }
    },
    {
      id: 'dots', subject: 'art', human: '🎨', computer: '🖥️', topic: 'craft',
      title: 'Seurat\'s dots and your screen\'s pixels',
      blurb: 'Paint a picture with tiny dots of pure colour, like Georges Seurat did in the 1880s. Make the dots smaller and your eye mixes them. Then switch to the red, green and blue lights of a screen.',
      metaphor: [['A dot of pure paint', 'A pixel'], ['The eye mixing dots from far away', 'Red, green and blue lights blending into any colour'], ['Bigger dots, rougher picture', 'Lower resolution'], ['Standing back from the painting', 'Holding your phone at arm\'s length'], ['Seurat\'s limited box of colours', 'A colour palette with a fixed number of colours']],
      takeaways: ['Seurat\'s style is called pointillism. His most famous dot painting is <i>A Sunday Afternoon on the Island of La Grande Jatte</i> (1884–1886).', 'Your eye blends small dots that sit close together. That is called optical mixing.', 'A screen does the same with only three colours of light: red, green and blue.', 'Look at a screen through a magnifying glass or a drop of water and you can see them.'],
      noteTitle: '🔍 Why it matters in security',
      security: 'Because the eye cannot see tiny colour differences between neighbouring pixels, data can be hidden inside them. This is called steganography: a photo can carry a secret message, or even malware, in the last bit of each colour, and it looks exactly the same.',
      quiz: { q: 'Which three colours of light does a screen use to make every colour?', opts: ['Red, yellow and blue', 'Red, green and blue', 'Cyan, magenta and yellow'], a: 1, why: 'Screens mix red, green and blue light. Painters mix pigments, and printers use cyan, magenta, yellow and black.' }
    }
  );

  window.COMPARE.push({
    id: 'studio', subject: 'art', topic: 'craft', title: 'A painter\'s studio vs a computer',
    cols: ['Painter', 'Computer', 'Why they match'],
    rows: [
      ['🎨 Palette of paints', 'Colour palette (RGB values)', 'The colours you can choose from.'],
      ['🖌️ Brush', 'Mouse, stylus or brush tool', 'What puts colour where you want it.'],
      ['🖼️ Canvas', 'Screen and its memory (frame buffer)', 'The surface that holds the picture.'],
      ['🔴 Mixing paints', 'Mixing red, green and blue light', 'A few basic colours make all the others.'],
      ['🟡 Seurat\'s dots', 'Pixels', 'Tiny pieces the eye blends into a picture.'],
      ['📐 Vanishing point', '3D camera projection', 'The rule that makes a flat picture look deep.'],
      ['✏️ The sketch under the paint', 'Layers and wireframes', 'Hidden structure under the final picture.'],
      ['🧽 Scraping off a mistake', 'Undo (Ctrl+Z)', 'Going back a step.'],
      ['🖨️ Raja Ravi Varma\'s printing press', 'Copying and sharing online', 'One picture reaches thousands of homes.'],
      ['🔬 A restorer\'s X-ray of a painting', 'Forensics: metadata and hidden layers', 'Looking under the surface for the real story.'],
      ['✍️ The signature in the corner', 'A digital signature or watermark', 'Proves who made it.'],
      ['🧑‍🎨 A forged painting', 'A deepfake', 'A copy made to fool you into trusting it.']
    ]
  });

  window.THEORY.push(
    {
      id: 'wheel', subject: 'art', topic: 'craft', icon: '🎡', title: 'Opposite colours (the colour wheel)', widget: 'wheel', wide: true,
      tl: 'Colours opposite each other on the colour wheel, like blue and orange, make each other look brighter when they sit side by side. Painters use these pairs to make a picture glow.',
      pic: '<b>Van Gogh\'s café at night:</b> in <i>Café Terrace at Night</i> (1888) he set a glowing yellow café against a deep blue night sky. Each colour makes the other look stronger. Tap a colour on the wheel to find its opposite.',
      points: [
        '<b>Opposite pairs on the painter\'s wheel:</b> red and green, blue and orange, yellow and violet.',
        '<b>Side by side</b> they make each other look more vivid. <b>Mixed together</b> they turn grey or brown.',
        '<b>Two kinds of wheel:</b> painters mix pigments (red, yellow, blue) and screens mix light (red, green, blue), so the opposite pairs shift a little between them.',
        '<b>All around you:</b> film posters love orange faces against teal backgrounds for the same reason.'
      ],
      moreTitle: 'Light vs paint',
      more: 'Mix red, green and blue light and you get white: that is how your screen works. Mix many paints and you get a muddy brown, because each pigment swallows some of the light. Printers use cyan, magenta, yellow and black for the same reason.',
      source: { text: '"Complementary colors", Wikipedia', url: 'https://en.wikipedia.org/wiki/Complementary_colors' }
    },
    {
      id: 'arttime', subject: 'art', topic: 'craft', icon: '⏳', title: 'Art through time (on one page)', wide: true,
      tl: 'People have made pictures for tens of thousands of years. Each age found a new trick: colour on cave walls, stories on temple walls, depth, light, dots of colour, and now pixels.',
      layers: [
        ['About 40,000 years ago', 'Cave art', 'Hand stencils and animals painted in caves, from Indonesia to Spain and France.'],
        ['Thousands of years ago', 'Bhimbetka rock shelters', 'Hunters, animals and dancers painted on rock in Madhya Pradesh, some of the oldest art in India.'],
        ['2nd century BCE – 5th century CE', 'Ajanta caves', 'Buddhist stories painted on cave walls in Maharashtra.'],
        ['1400s – 1500s', 'The Renaissance', 'Leonardo and Michelangelo; painters master perspective and the human body.'],
        ['1500s – 1800s', 'Mughal and Rajput miniatures', 'Small, richly detailed paintings for books and albums.'],
        ['1870s – 1880s', 'Impressionism', 'Painting light and quick moments outdoors, with visible brushstrokes.'],
        ['1880s', 'Pointillism', 'Seurat builds whole pictures from dots of pure colour.'],
        ['Late 1800s', 'Raja Ravi Varma', 'Indian stories in oil paint, printed for ordinary homes.'],
        ['1900s', 'Modern art', 'Cubism and abstract art; in India, Amrita Sher-Gil and the Bengal School.'],
        ['Today', 'Digital art', 'Pixels, 3D graphics, AI images, and the particle pictures on this site.']
      ],
      moreTitle: 'Why it matters',
      more: 'Every new tool changed art: oil paint, the printing press, the camera and now computers. Artists who learned the new tool early often shaped what came next.',
      source: { text: '"History of art", Wikipedia', url: 'https://en.wikipedia.org/wiki/History_of_art' }
    }
  );

  window.PEOPLE = (window.PEOPLE || []).concat([
    {
      id: 'leonardo', subject: 'art', topic: 'artists', name: 'Leonardo da Vinci', mark: 'L',
      years: '1452 – 1519', place: 'Vinci and Florence, Milan, and Amboise in France', role: 'Italian painter, inventor and scientist',
      tl: 'A Renaissance painter who was also an engineer, an anatomist and an inventor. Fewer than 25 paintings are firmly his, but his notebooks are full of flying machines, human bodies, water and light.',
      life: [
        ['1452', 'Born on 15 April near the town of Vinci, in Tuscany.'],
        ['About 1466', 'Becomes an apprentice in the Florence workshop of the artist Andrea del Verrocchio.'],
        ['1482 – 1499', 'Works for the Duke of Milan and paints <i>The Last Supper</i> on a monastery wall.'],
        ['About 1503', 'Begins the <i>Mona Lisa</i>, and keeps working on it for many years.'],
        ['1516', 'Moves to France at the invitation of King Francis I.'],
        ['1519', 'Dies on 2 May at Amboise, France.']
      ],
      works: [['Mona Lisa', 'about 1503 – 1519', 'Louvre, Paris'], ['The Last Supper', 'about 1495 – 1498', 'a wall painting in Milan'], ['Vitruvian Man', 'about 1490', 'a drawing of the proportions of the human body'], ['Lady with an Ermine', 'about 1489 – 1491']],
      books: [['Notebooks', '', 'thousands of pages of notes and drawings, many written in mirror writing, from right to left'], ['Treatise on Painting', 'printed 1651', 'his notes on painting, gathered by his pupil Francesco Melzi and printed long after his death']],
      fact: 'He wrote most of his notes backwards, in mirror writing. He was left-handed, and one idea is that writing right-to-left kept his hand from smudging the ink.',
      link: ['🎮 Try his trick: perspective', '#/sim/perspective'],
      source: { text: '"Leonardo da Vinci", Wikipedia', url: 'https://en.wikipedia.org/wiki/Leonardo_da_Vinci' }
    },
    {
      id: 'michelangelo', subject: 'art', topic: 'artists', name: 'Michelangelo', mark: 'M',
      years: '1475 – 1564', place: 'Caprese, Florence and Rome, Italy', role: 'Italian sculptor, painter, architect and poet',
      tl: 'He saw himself first as a sculptor, yet he painted the most famous ceiling in the world. He also wrote around 300 poems.',
      life: [
        ['1475', 'Born on 6 March in Caprese, Tuscany.'],
        ['1498 – 1499', 'Carves the <i>Pietà</i> in Rome, aged about 24.'],
        ['1501 – 1504', 'Carves <i>David</i> from a single block of marble in Florence.'],
        ['1508 – 1512', 'Paints the ceiling of the Sistine Chapel in Rome.'],
        ['1536 – 1541', 'Paints <i>The Last Judgment</i> on the chapel\'s altar wall.'],
        ['1564', 'Dies on 18 February in Rome, aged 88.']
      ],
      works: [['David', '1501 – 1504', 'marble statue, Florence'], ['Pietà', '1498 – 1499', 'St Peter\'s Basilica, Rome'], ['Sistine Chapel ceiling', '1508 – 1512', 'including <i>The Creation of Adam</i>'], ['The Last Judgment', '1536 – 1541'], ['Dome of St Peter\'s Basilica', 'designed from 1546', 'finished after his death']],
      books: [['Poems (Rime)', 'printed 1623', 'about 300 sonnets and madrigals, first printed by his grandnephew']],
      fact: 'He did not paint the Sistine ceiling lying on his back. He stood on scaffolding and bent backwards for hours, and wrote a funny poem complaining about his aching neck and back.',
      source: { text: '"Michelangelo", Wikipedia', url: 'https://en.wikipedia.org/wiki/Michelangelo' }
    },
    {
      id: 'vangogh', subject: 'art', topic: 'artists', name: 'Vincent van Gogh', mark: 'V',
      years: '1853 – 1890', place: 'Zundert (Netherlands), Paris, Arles and Auvers (France)', role: 'Dutch painter',
      tl: 'He painted for only about ten years and sold very little while he was alive, yet he made about 2,100 artworks, most of them in his last two years. Today he is one of the best-loved painters in history.',
      life: [
        ['1853', 'Born on 30 March in Zundert, in the Netherlands.'],
        ['1880', 'After working as an art dealer, a teacher and a preacher, he decides at 27 to become an artist.'],
        ['1886', 'Moves to Paris, meets the Impressionists, and his colours turn bright.'],
        ['1888', 'Moves to Arles in the south of France and paints <i>Sunflowers</i> and <i>Café Terrace at Night</i>.'],
        ['1889', 'In a hospital at Saint-Rémy he paints <i>The Starry Night</i>.'],
        ['1890', 'Dies on 29 July in Auvers-sur-Oise, aged 37.']
      ],
      works: [['The Starry Night', '1889'], ['Sunflowers', '1888', 'a series of paintings'], ['Café Terrace at Night', '1888'], ['The Bedroom', '1888'], ['The Potato Eaters', '1885']],
      books: [['Letters to his brother Theo', 'published 1914', 'more than 600 letters to Theo survive, full of his thoughts on colour, work and life. They read like a diary.']],
      fact: 'Theo\'s widow, Jo van Gogh-Bonger, kept his paintings, published his letters and worked for years to show his art to the world. Much of his fame is thanks to her.',
      link: ['🎨 See his yellow-and-blue trick', '#/theory/art/craft'],
      source: { text: '"Vincent van Gogh", Wikipedia', url: 'https://en.wikipedia.org/wiki/Vincent_van_Gogh' }
    },
    {
      id: 'hokusai', subject: 'art', topic: 'artists', name: 'Katsushika Hokusai', native: '葛飾北斎', lang: 'ja', mark: '北',
      years: '1760 – 1849', place: 'Edo (today\'s Tokyo), Japan', role: 'Japanese painter and printmaker',
      tl: 'The artist behind The Great Wave off Kanagawa, perhaps the most famous picture ever made in Asia. He worked for about 70 years and used at least thirty different names.',
      life: [
        ['1760', 'Born in Edo, today\'s Tokyo.'],
        ['About 1779', 'Trains with the print artist Katsukawa Shunshō and takes his first art name, Shunrō.'],
        ['1814', 'Publishes the first volume of the <i>Hokusai Manga</i>, sketchbooks of everyday life.'],
        ['Early 1830s', 'Makes the print series <i>Thirty-six Views of Mount Fuji</i>, including <i>The Great Wave</i>.'],
        ['1849', 'Dies in Edo, aged 88.']
      ],
      works: [['The Great Wave off Kanagawa', 'early 1830s', 'a woodblock print'], ['Thirty-six Views of Mount Fuji', 'early 1830s', 'a series of prints'], ['Fine Wind, Clear Morning ("Red Fuji")', 'early 1830s']],
      books: [['Hokusai Manga', '1814 – 1878', '15 volumes of sketches of people, animals and daily life (the last three printed after his death)'], ['One Hundred Views of Mount Fuji', 'from 1834', 'picture books of Mount Fuji']],
      quote: { text: '"When I am a hundred and ten, every dot and every line I draw will be alive."', by: 'Hokusai, afterword to One Hundred Views of Mount Fuji (1834), in translation' },
      fact: 'He changed his art name again and again, more than thirty names in his life, and sometimes passed an old name on to a student, a little like handing over a brand.',
      source: { text: '"Hokusai", Wikipedia', url: 'https://en.wikipedia.org/wiki/Hokusai' }
    },
    {
      id: 'ravivarma', subject: 'art', topic: 'artists', name: 'Raja Ravi Varma', native: 'രാജാ രവിവർമ്മ', lang: 'ml', mark: 'ര',
      years: '1848 – 1906', place: 'Kilimanoor, Travancore (Kerala)', role: 'Indian painter',
      tl: 'A painter from Kerala who joined European oil painting with Indian stories. He painted scenes from the Ramayana, the Mahabharata and Kalidasa, and printed cheap copies so ordinary families could hang art at home.',
      life: [
        ['1848', 'Born on 29 April in Kilimanoor, in the kingdom of Travancore, now part of Kerala.'],
        ['1873', 'Wins a prize at an art exhibition in Vienna, and his fame begins to spread.'],
        ['1894', 'Opens a lithographic printing press in Ghatkopar, Mumbai. In 1899 it moves to Malavli.'],
        ['1906', 'Dies on 2 October in Attingal, Travancore, aged 58.']
      ],
      works: [['Shakuntala', '', 'Shakuntala pretends to pull a thorn from her foot so she can look back at Dushyanta'], ['There Comes Papa', '1893'], ['Hamsa Damayanti', '1899', 'Damayanti listens to a swan carrying a message of love'], ['Lady in the Moonlight', '1889']],
      booksTitle: 'Prints & legacy',
      books: [['Prints from his press', 'from 1894', 'colour prints of gods, heroes and heroines, sold cheaply across India']],
      fact: 'Many faces of gods and goddesses in Indian calendar art and posters go back to his paintings and the prints from his press. India has declared his works "National Art Treasures".',
      link: ['🎮 Play: Shakuntala and the lost ring', '#/sim/ring'],
      source: { text: '"Raja Ravi Varma", Wikipedia', url: 'https://en.wikipedia.org/wiki/Raja_Ravi_Varma' }
    },
    {
      id: 'shergil', subject: 'art', topic: 'artists', name: 'Amrita Sher-Gil', mark: 'A',
      years: '1913 – 1941', place: 'Budapest, Paris, Shimla and Lahore', role: 'Hungarian-Indian painter',
      tl: 'One of the pioneers of modern Indian art. Trained in Paris, she moved to India at 21 and painted the quiet lives of Indian women in rich, earthy colours. She died at only 28.',
      life: [
        ['1913', 'Born on 30 January in Budapest, to a Sikh father and a Hungarian mother.'],
        ['1930 – 1934', 'Studies painting in Paris, including at the École des Beaux-Arts.'],
        ['1934', 'Returns to India, determined to paint Indian life.'],
        ['1937', 'Travels in South India. The Ajanta caves and the old murals of Kerala change her style.'],
        ['1941', 'Dies on 5 December in Lahore, aged 28.']
      ],
      works: [['Three Girls', '1935'], ['Bride\'s Toilet', '1937'], ['Brahmacharis', '1937'], ['South Indian Villagers Going to Market', '1937'], ['Village Scene', '1938']],
      books: [['Letters and writings', 'collected 2010', '"Amrita Sher-Gil: A Self-Portrait in Letters and Writings", edited by her nephew, the artist Vivan Sundaram']],
      fact: 'India has declared her works "National Art Treasures", so most of them may not leave the country.',
      source: { text: '"Amrita Sher-Gil", Wikipedia', url: 'https://en.wikipedia.org/wiki/Amrita_Sher-Gil' }
    }
  ]);
})();
