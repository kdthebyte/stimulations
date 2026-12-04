/* Simulation · Literature: plays and epics to step into, poets and their books, and how stories work.
   The plays are interactive (js/sims-people.js); poets are profile pages (window.PEOPLE). */
(function () {
  window.SIMS.push(
    {
      id: 'caskets', subject: 'literature', human: '🎭', computer: '🎣', topic: 'plays',
      title: 'The Merchant of Venice: gold, silver or lead?',
      blurb: 'Shakespeare\'s play in two scenes you play yourself. Pick a casket to win Portia\'s hand, then save Antonio in court from a deadly contract.',
      metaphor: [['The shiny gold casket with an empty promise', 'Clickbait and phishing: "You have won a prize!"'], ['"All that glisters is not gold"', 'Check the link before you trust the look'], ['The plain lead casket that holds the prize', 'The boring, correct choice: updates, backups, strong passwords'], ['A bond that says "a pound of flesh"', 'Terms and conditions, contracts and code: they do exactly what the words say'], ['Portia\'s loophole: flesh, but no blood', 'A bug in the rules that someone can use']],
      takeaways: ['Do not judge by the outside: the gold casket held a skull.', 'Words in a contract (or in code) mean exactly what they say, nothing more. Read them carefully.', 'Mercy and justice are different things. Portia asks for mercy first, and only uses the law when mercy is refused.', 'The play is also about prejudice. Shylock\'s speech "Hath not a Jew eyes?" asks the audience to see him as a full human being.'],
      security: 'Phishing is the gold casket: a shiny promise ("Your parcel is waiting", "Claim your reward") with something nasty inside. And Portia\'s trick is how many attacks work: a rule says one thing, forgets a case, and someone squeezes through the gap. Reading rules exactly is a security skill.',
      quiz: { q: 'Which casket held Portia\'s portrait?', opts: ['Gold: "what many men desire"', 'Silver: "as much as he deserves"', 'Lead: "must give and hazard all he hath"'], a: 2, why: 'Bassanio distrusted fancy outsides and chose plain lead, which held Portia\'s portrait.' }
    },
    {
      id: 'anklet', subject: 'literature', human: '⚖️', computer: '🔍', topic: 'plays',
      title: 'Silappatikaram: the tale of the anklet',
      blurb: 'The great Tamil epic as a court case. A goldsmith accuses Kovalan of stealing the queen\'s anklet. You are the king of Madurai. Do you punish him at once, or ask for proof?',
      metaphor: [['The goldsmith who stole the anklet and blamed a stranger', 'An insider threat who covers their tracks'], ['The king who believed one man\'s word', 'Closing an alert without checking the logs'], ['Breaking the anklets open', 'Opening the evidence: forensic analysis'], ['Rubies inside, not pearls', 'The detail that proves what really happened'], ['Kannagi standing up in court', 'Someone reporting a wrong and demanding a fair look']],
      takeaways: ['Evidence before verdict: the whole tragedy happens because the king did not ask for proof.', 'The person shouting "thief!" may be the thief.', 'The epic has three books named after three cities: Puhar, Madurai and Vanji.', 'Its prologue gives three lessons: a ruler who breaks justice is destroyed by justice itself; the great honour a woman of true virtue; and our past deeds come back to us.'],
      security: 'This is the first rule of investigation in a SOC: never close a case on one person\'s word. Collect the evidence (logs, files, timestamps), check it, and only then decide. The goldsmith is also a reminder that some attackers are insiders who already have trusted access.',
      quiz: { q: 'What proved Kannagi\'s anklet was not the queen\'s?', opts: ['Its weight', 'The gems inside: rubies, not pearls', 'The goldsmith\'s word'], a: 1, why: 'When she broke it open in court, rubies spilled out. The queen\'s anklet held pearls.' }
    },
    {
      id: 'ring', subject: 'literature', human: '💍', computer: '🔑', topic: 'plays',
      title: 'Shakuntala and the lost ring',
      blurb: 'Kalidasa\'s Sanskrit play. A curse wipes the king\'s memory, and only the ring he gave Shakuntala can bring it back. Help her prove who she is.',
      metaphor: [['The king\'s signet ring', 'A security key or ID card: "something you have"'], ['Shakuntala telling him their story', 'A password or secret question: "something you know"'], ['The curse that wipes his memory', 'A server losing your account or session'], ['The hermits who vouch for her', 'Someone vouching for you, like a referee or a certificate'], ['A fisherman finds the ring in a fish', 'Account recovery with a backup key']],
      takeaways: ['The play\'s Sanskrit name, Abhijnanashakuntalam, means "the recognition of Shakuntala". Recognition is its whole point.', 'A small object planted early (the ring) pays off later. Writers call this "plant and pay off".', 'Kalidasa is often placed in the 4th–5th century CE. In 1789 William Jones translated the play into English and it amazed readers in Europe.', 'Their son Bharata is the king after whom, by tradition, India takes its name "Bharat".'],
      security: 'Proving who you are is called authentication. Shakuntala tried "something you know" (her story) and "someone who vouches" (the hermits), and both failed because the king\'s memory was gone. Only "something you have" (the ring) worked. Modern logins combine these factors, and keep backup codes in case a key is lost in a river.',
      quiz: { q: 'In login terms, the king\'s ring is…', opts: ['Something you know', 'Something you have', 'Something you are'], a: 1, why: 'The ring is a physical token, like a security key. A password would be something you know, a fingerprint something you are.' }
    }
  );

  window.COMPARE.push({
    id: 'stories', subject: 'literature', topic: 'plays', title: 'Old stories, modern twins',
    cols: ['In the story', 'Today', 'Why they match'],
    rows: [
      ['💍 Shakuntala\'s ring', 'An ID card or a security key', 'An object that proves who you are when memory fails.'],
      ['🔔 Kannagi\'s anklet full of rubies', 'Forensic evidence', 'What is inside proves the truth, not who shouts loudest.'],
      ['🪙 The gold casket', 'Clickbait and phishing', 'A shiny promise outside, nothing good inside.'],
      ['📜 The "pound of flesh" bond', 'Terms and conditions', 'The exact words decide everything, so read the small print.'],
      ['🧑‍⚖️ Portia\'s loophole', 'A bug in the rules', 'Rules that forget a case can be turned against their writer.'],
      ['☁️ Kalidasa\'s Cloud Messenger', 'A message sent "through the cloud"', 'A message travels across the sky to someone far away.'],
      ['🧾 Thirukkural couplets', 'A team\'s short code of conduct', 'Short enough to remember, useful every day.'],
      ['🌿 Palm-leaf manuscripts copied by hand', 'Backups', 'Old books survive only because someone kept making copies.'],
      ['🎭 The narrator or chorus', 'A news anchor or a podcast host', 'Someone outside the story explains what is happening.'],
      ['🏛️ The Globe Theatre', 'A cinema or a streaming app', 'Where ordinary people paid a little to enjoy a story.'],
      ['🥁 Travelling storytellers', 'YouTubers and podcasters', 'Stories told aloud to whoever gathers round.'],
      ['🗣️ A tale that changes with each telling', 'Rumours and fake news online', 'Every retelling can twist the message.']
    ]
  });

  window.THEORY.push(
    {
      id: 'navarasa', subject: 'literature', topic: 'craft', icon: '🎭', title: 'Navarasa: the nine moods', widget: 'navarasa', wide: true,
      tl: 'Classical Indian drama says a story should leave you tasting a mood, a "rasa". There are nine, from love to peace. Tap each one to see it in the stories on this site.',
      pic: '<b>Like flavours in food:</b> "rasa" means juice or taste. A good play mixes moods the way a cook mixes spices, but one main flavour should stay with you after you leave.',
      points: [
        '<b>From the Natya Shastra:</b> an ancient Sanskrit book on theatre, music and dance, credited to the sage Bharata, describes eight rasas.',
        '<b>The ninth:</b> later thinkers, especially Abhinavagupta (around 1000 CE), argued for a ninth, shanta (peace).',
        '<b>Still alive today:</b> Bharatanatyam, Kathakali and Kuchipudi dancers train to show all nine with the face and eyes alone.'
      ],
      moreTitle: 'Try it yourself',
      more: 'Next time you watch a film, ask which rasa it is serving you right now. Thrillers live on fear, comedies on laughter, and many love stories mix love with a little sorrow.',
      source: { text: '"Rasa (aesthetics)", Wikipedia', url: 'https://en.wikipedia.org/wiki/Rasa_(aesthetics)' }
    },
    {
      id: 'journey', subject: 'literature', topic: 'craft', icon: '🧭', title: 'The Hero\'s Journey', widget: 'journey', wide: true,
      tl: 'Many of the world\'s stories follow one circle: an ordinary person is called to an adventure, meets a mentor, faces trials, wins something and comes home changed.',
      pic: '<b>One shape, a thousand faces:</b> Joseph Campbell, who studied myths from all over the world, described this pattern in 1949 in "The Hero with a Thousand Faces". Later, Hollywood story writers turned it into a 12-step checklist. Tap the steps below, and switch between an epic and a real-life career change.',
      points: [
        '<b>Departure:</b> the ordinary world, the call, refusing it, meeting a mentor, crossing the threshold.',
        '<b>Initiation:</b> tests, allies and enemies, the biggest ordeal, the reward.',
        '<b>Return:</b> the road back, the final test, coming home with something to share.',
        '<b>Not a law:</b> many great stories break the pattern. It is a lens, not a formula.'
      ],
      moreTitle: 'Why it helps you',
      more: 'Changing careers feels exactly like the middle of this circle: lots of tests and no reward yet. Knowing the shape of the story makes the hard middle part easier to keep walking through.',
      source: { text: '"Hero\'s journey", Wikipedia', url: 'https://en.wikipedia.org/wiki/Hero%27s_journey' }
    },
    {
      id: 'chekhov', subject: 'literature', topic: 'craft', icon: '🔫', title: 'Chekhov\'s gun (plant and pay off)',
      tl: 'If a story shows you something important early on, it should matter later. If it never matters, it should not be there.',
      pic: '<b>The rule:</b> the Russian writer Anton Chekhov advised that if a gun hangs on the wall in the first act, it must be fired by the last. <b>On this site:</b> Shakuntala\'s ring appears early and comes back inside a fish. Kannagi\'s second anklet waits quietly until the court scene.',
      points: [
        '<b>Plant and pay off:</b> writers "plant" a detail, then "pay it off" later. Spotting the plants is half the fun of a good story.',
        '<b>Red herrings:</b> mystery writers sometimes break the rule on purpose to fool you.',
        '<b>For any writing:</b> in an email or a report, cut the details that lead nowhere.'
      ],
      moreTitle: 'In security reports',
      more: 'A good incident report is a story too. Every detail in the timeline (a login, a file, an IP address) should connect to the conclusion. If it does not, move it to an appendix.',
      source: { text: '"Chekhov\'s gun", Wikipedia', url: 'https://en.wikipedia.org/wiki/Chekhov%27s_gun' }
    }
  );

  window.PEOPLE = (window.PEOPLE || []).concat([
    {
      id: 'valluvar', subject: 'literature', topic: 'poets', name: 'Thiruvalluvar', native: 'திருவள்ளுவர்', lang: 'ta', mark: 'வ',
      years: 'Dates unknown (somewhere between 300 BCE and 500 CE)', place: 'Tamil country', role: 'Tamil poet and thinker',
      tl: 'Author of the Thirukkural: 1,330 two-line verses on how to live well, how to run a country and how to love. Almost nothing is known about his life, yet his couplets are quoted every day.',
      life: [
        ['Unknown', 'No reliable record of his life survives. The stories about him were written down many centuries later.'],
        ['The book', 'He composed the <i>Thirukkural</i>: 133 chapters of 10 couplets each, in three parts on virtue (<i>aram</i>), wealth and rule (<i>porul</i>) and love (<i>inbam</i>).'],
        ['1886', 'G. U. Pope publishes an English translation, and the Kural becomes known around the world.'],
        ['2000', 'A 133-foot statue of Valluvar is unveiled at Kanyakumari: one foot for each chapter.']
      ],
      worksTitle: 'His work',
      works: [['Thirukkural', '', '1,330 couplets (kurals) in 133 chapters and three books']],
      quote: { orig: 'இனிய உளவாக இன்னாத கூறல்\nகனிஇருப்பக் காய்கவர்ந் தற்று.', lang: 'ta', text: '"To say harsh words when kind ones are at hand is like eating unripe fruit when ripe fruit is there."', by: 'Kural 100, from the chapter on speaking kindly' },
      fact: 'The Thirukkural is one of the most translated books ever written in India, read in dozens of languages. Kural 100 above is a perfect one-line lesson in communication.',
      link: ['💬 See the Communication subject', '#/subject/communication'],
      source: { text: '"Valluvar", Wikipedia', url: 'https://en.wikipedia.org/wiki/Valluvar' }
    },
    {
      id: 'avvaiyar', subject: 'literature', topic: 'poets', name: 'Avvaiyar', native: 'ஔவையார்', lang: 'ta', mark: 'ஔ',
      years: 'More than one poet shared this name, across many centuries', place: 'Tamil country', role: 'Tamil poet (a title shared by several women poets)',
      tl: '"Avvaiyar" means "the respected old woman". Tamil tradition remembers more than one poet by this name: an early poet whose verses sit in the ancient Sangam anthologies, and a later one whose short sayings every Tamil child still learns.',
      life: [
        ['Sangam age', 'An early Avvaiyar wrote poems now kept in the <i>Purananuru</i> and other ancient anthologies. She is remembered as a friend of the chieftain Athiyaman, who, the story goes, gave her a rare gooseberry that granted long life.'],
        ['Medieval period', 'A later Avvaiyar wrote short books of advice in simple Tamil for children.'],
        ['Today', 'Her one-line sayings are taught in schools across Tamil Nadu.']
      ],
      worksTitle: 'Works linked to the name',
      works: [['Aathichoodi', '', '109 one-line sayings in the order of the Tamil alphabet'], ['Kondrai Vendhan', '', 'more short sayings'], ['Moothurai', '', 'short poems of wisdom'], ['Nalvazhi', '', 'verses on the good path']],
      quote: { orig: 'அறம் செய விரும்பு', lang: 'ta', text: '"Long to do good."', by: 'Aathichoodi, line 1' },
      fact: 'Aathichoodi works like an alphabet song: each saying begins with the next letter of the Tamil alphabet, which makes it easy for young children to remember.',
      source: { text: '"Avvaiyar", Wikipedia', url: 'https://en.wikipedia.org/wiki/Avvaiyar' }
    },
    {
      id: 'kalidasa', subject: 'literature', topic: 'poets', name: 'Kalidasa', native: 'कालिदास', lang: 'sa', mark: 'का',
      years: 'Often placed in the 4th–5th century CE', place: 'Ancient India (tradition links him with Ujjain)', role: 'Sanskrit poet and playwright',
      tl: 'The most celebrated poet of classical Sanskrit. He wrote plays, long poems and "The Cloud Messenger". Very little is known about his life, so legends fill the gaps.',
      life: [
        ['4th–5th c. CE', 'Most scholars place him in the Gupta period. Tradition links him to the court of a king named Vikramaditya at Ujjain.'],
        ['Legend', 'A popular story says he began as a simple, unlearned man and became a great poet through the blessing of the goddess Kali. His name means "servant of Kali".'],
        ['1789', 'William Jones translates <i>Shakuntala</i> into English, and readers across Europe fall in love with it.'],
        ['1791', 'The German poet Goethe publishes a short poem about Shakuntala.']
      ],
      works: [['Abhijnanashakuntalam', '', 'The Recognition of Shakuntala, a play in seven acts'], ['Meghaduta', '', 'The Cloud Messenger, a long poem'], ['Raghuvamsha', '', 'an epic poem about the family line of Rama'], ['Kumarasambhava', '', 'The Birth of Kumara, an epic poem'], ['Malavikagnimitram', '', 'a play, probably his first'], ['Vikramorvashiyam', '', 'a play about King Pururavas and the nymph Urvashi']],
      fact: 'In <i>Meghaduta</i>, an exiled yaksha asks a passing monsoon cloud to carry a message to his wife far away in the Himalayas, and describes the whole journey the cloud will fly. Perhaps the oldest "message through the cloud" in literature.',
      link: ['🎮 Play: Shakuntala and the lost ring', '#/sim/ring'],
      source: { text: '"Kālidāsa", Wikipedia', url: 'https://en.wikipedia.org/wiki/K%C4%81lid%C4%81sa' }
    },
    {
      id: 'bharati', subject: 'literature', topic: 'poets', name: 'Subramania Bharati', native: 'சுப்பிரமணிய பாரதி', lang: 'ta', mark: 'பா',
      years: '1882 – 1921', place: 'Ettayapuram, Tamil Nadu', role: 'Tamil poet, journalist and freedom fighter',
      tl: 'Known as Mahakavi ("great poet") Bharathiyar. He wrote fiery songs for India\'s freedom, for women\'s rights and against caste, in a simple Tamil that ordinary people could sing.',
      life: [
        ['1882', 'Born on 11 December in Ettayapuram. As a boy he is given the title "Bharati" for his poetry.'],
        ['1904–1908', 'Works as a journalist in Madras, with the newspaper <i>Swadesamitran</i> and the weekly <i>India</i>.'],
        ['1908–1918', 'To escape arrest by the British, he lives in Pondicherry, then a French territory, where he writes many of his greatest poems.'],
        ['1921', 'Dies in Madras on 11 September, aged 38.']
      ],
      works: [['Panchali Sabatham', '1912', 'Panchali\'s Vow, retelling a scene from the Mahabharata'], ['Kuyil Pattu', '', 'The Song of the Koel'], ['Kannan Pattu', '', 'songs to Krishna as friend, mother, servant, lover and more'], ['Desiya Geethangal', '', 'patriotic songs']],
      quote: { orig: 'யாமறிந்த மொழிகளிலே தமிழ்மொழி போல்\nஇனிதாவது எங்கும் காணோம்', lang: 'ta', text: '"Of all the languages we know, we have found none as sweet as Tamil."', by: 'From his song on Tamil' },
      fact: 'Bharati knew several languages, including Tamil, Sanskrit, Hindi, English and French, and translated between them. His songs are still sung in films, schools and on Independence Day.',
      source: { text: '"Subramania Bharati", Wikipedia', url: 'https://en.wikipedia.org/wiki/Subramania_Bharati' }
    },
    {
      id: 'tagore', subject: 'literature', topic: 'poets', name: 'Rabindranath Tagore', native: 'রবীন্দ্রনাথ ঠাকুর', lang: 'bn', mark: 'র',
      years: '1861 – 1941', place: 'Calcutta (Kolkata), Bengal', role: 'Bengali poet, writer, composer and painter',
      tl: 'The first non-European to win the Nobel Prize in Literature, in 1913. He wrote poems, songs, stories, novels and plays, founded a university, and took up painting in his sixties.',
      life: [
        ['1861', 'Born on 7 May in Calcutta, the youngest of 13 surviving children.'],
        ['1901', 'Starts a school at Santiniketan, which grows into Visva-Bharati University in 1921.'],
        ['1913', 'Wins the Nobel Prize in Literature, largely for <i>Gitanjali</i> (Song Offerings).'],
        ['1919', 'Gives up his British knighthood in protest after the Jallianwala Bagh massacre.'],
        ['1920s–1930s', 'In his sixties he starts to draw and paint. His first exhibition is held in Paris in 1930.'],
        ['1941', 'Dies on 7 August in Calcutta.']
      ],
      works: [['Gitanjali', '1910 (Bengali), 1912 (English)', 'Song Offerings, poems'], ['Jana Gana Mana', '1911', 'a song later chosen as India\'s national anthem'], ['Gora', '1910', 'novel'], ['Dak Ghar', '1912', 'The Post Office, a play'], ['Ghare Baire', '1916', 'The Home and the World, a novel'], ['Kabuliwala', '1892', 'short story']],
      quote: { text: '"Where the mind is without fear and the head is held high, where knowledge is free…"', by: 'Gitanjali, poem 35' },
      fact: 'He wrote the national anthems of two countries: "Jana Gana Mana" for India and "Amar Shonar Bangla" for Bangladesh.',
      link: ['🎨 He painted too: see the Art subject', '#/subject/art'],
      source: { text: '"Rabindranath Tagore", Wikipedia', url: 'https://en.wikipedia.org/wiki/Rabindranath_Tagore' }
    },
    {
      id: 'shakespeare', subject: 'literature', topic: 'poets', name: 'William Shakespeare', mark: 'WS',
      years: '1564 – 1616', place: 'Stratford-upon-Avon and London, England', role: 'English playwright and poet',
      tl: 'The most famous writer in the English language. He wrote about 39 plays and 154 sonnets, acted in his own theatre company, and coined or spread many phrases we still use.',
      life: [
        ['1564', 'Baptised on 26 April in Stratford-upon-Avon.'],
        ['1582', 'Marries Anne Hathaway. They have three children.'],
        ['About 1590–1613', 'Writes his plays in London, many for the Globe Theatre, built in 1599.'],
        ['1609', 'His 154 sonnets are published.'],
        ['1616', 'Dies on 23 April in Stratford.'],
        ['1623', 'Two fellow actors publish 36 of his plays as the "First Folio". Without it, about half of them might have been lost.']
      ],
      works: [['Romeo and Juliet', 'about 1595'], ['The Merchant of Venice', 'about 1596–1598'], ['Hamlet', 'about 1600'], ['Othello', 'about 1603'], ['King Lear', 'about 1605'], ['Macbeth', 'about 1606'], ['The Tempest', 'about 1610–1611']],
      booksTitle: 'Poems & books',
      books: [['Sonnets', '1609', '154 poems, including "Shall I compare thee to a summer\'s day?"'], ['Venus and Adonis', '1593', 'a long poem, his first printed work'], ['First Folio', '1623', 'his collected plays, published after his death']],
      quote: { text: '"All that glisters is not gold."', by: 'The Merchant of Venice, Act 2, Scene 7' },
      fact: 'He coined or made popular many everyday phrases, such as "wild-goose chase", "break the ice" and "heart of gold".',
      link: ['🎮 Play: The Merchant of Venice', '#/sim/caskets'],
      source: { text: '"William Shakespeare", Wikipedia', url: 'https://en.wikipedia.org/wiki/William_Shakespeare' }
    }
  ]);
})();
