/* Simulation · Communication: simulations, a comparison table and theories.
   The simulations themselves are in js/sims-people.js; the theory widgets are in js/widgets.js. */
(function () {
  window.SIMS.push(
    {
      id: 'whisper', subject: 'communication', human: '🗣️', computer: '📶', topic: 'basics',
      title: 'The whisper chain',
      blurb: 'Pass one message down a line of six people. Turn up the noise, then switch on "repeat it back" and see which version arrives.',
      metaphor: [['Passing a whisper down a line', 'Data hopping through routers'], ['Mishearing one word', 'A bit flipped by noise on the line'], ['"Can you repeat that back?"', 'A checksum and an acknowledgement (TCP)'], ['Pilots reading back orders', 'Error-checking built into the protocol'], ['A rumour growing at each step', 'Errors adding up with every hop']],
      takeaways: ['Every hand-off is a chance for the message to change.', 'Asking the listener to repeat it back is the cheapest error check there is. Pilots, nurses and soldiers do it on purpose.', 'Checking costs time. Networks make the same trade: TCP checks everything and is a little slower, UDP is fast and does not check.', 'Short, clear messages with the key details first survive best.'],
      security: 'Attackers love long chains. "The boss said to pay this invoice today" passed through two people is how many payment frauds (business email compromise) work. Check urgent requests through a second channel you already trust, like a known phone number.',
      quiz: { q: 'What is the human version of a checksum?', opts: ['Saying it louder', 'Asking the listener to repeat it back', 'Adding more people to the chain'], a: 1, why: 'Repeating back lets the sender compare what arrived with what was sent, just as a checksum lets a computer check data.' }
    },
    {
      id: 'channel', subject: 'communication', human: '🧑‍🤝‍🧑', computer: '📡', topic: 'basics',
      title: 'Pick the right channel',
      blurb: 'Face to face, video, phone, voice note, chat or email? Each one carries different things: words, tone, face, quick replies, a record. Match the channel to the message.',
      metaphor: [['Talking face to face', 'A connection with every channel open'], ['A short text', 'Plain data with no extra information'], ['Tone of voice', 'An extra signal riding along with the words'], ['Misreading a text', 'A decoding error at the receiver'], ['Choosing a call or an email', 'Choosing the right protocol for the job']],
      takeaways: ['Feelings and bad news: use the richest channel you can (face to face, video, a call).', 'Exact details (numbers, addresses, steps): write them down so they can be read again.', 'Urgent: use a channel that interrupts right away, like a phone call.', 'Text strips out your tone, so readers fill the gap with their own mood. Add the warmth on purpose.'],
      security: 'Attackers pick channels too. Vishing (voice phishing) uses a calm, urgent voice on the phone, and smishing uses short texts with no context. Moving a request to a channel you already trust, like calling the person on a number you know, breaks the trick.',
      quiz: { q: 'You must tell a teammate their project was cancelled. Best channel?', opts: ['A one-line chat message', 'A face-to-face or video talk, then a short written follow-up', 'An email to the whole team'], a: 1, why: 'Bad news needs tone and a chance to ask questions (a rich channel). The written follow-up keeps the facts clear.' }
    },
    {
      id: 'listen', subject: 'communication', human: '👂', computer: '✅', topic: 'skills',
      title: 'Active listening: be the one people talk to',
      blurb: 'A friend tells you about a bad day. Pick your replies and watch two meters: how much they trust you and how much they open up.',
      metaphor: [['Nodding and saying "I see"', 'ACK: "your data arrived"'], ['"So what you mean is…"', 'A checksum: checking the data is right'], ['An open question', 'Asking for the next part of the message'], ['Scrolling your phone while they talk', 'Packets dropped on the floor'], ['Jumping in with your own story', 'A collision: two senders at once']],
      takeaways: ['Listening is an action: show you heard, then check you understood.', 'Open questions ("What happened?") invite more. Closed ones ("Was it bad?") end the talk.', 'Name the feeling you hear ("That sounds disappointing"). People relax when they feel understood.', 'Hold advice until they feel heard, or until they ask for it.'],
      security: 'Good listening is a real SOC skill. When a user reports "something weird happened", open questions (What were you doing just before? What did you click? What did the screen say?) give you the timeline you need for the ticket.',
      quiz: { q: 'Your friend says "I failed my driving test again." Which reply is active listening?', opts: ['"At least you have a bus pass."', '"That sounds really frustrating. What happened this time?"', '"I passed first time, it\'s easy."'], a: 1, why: 'It names the feeling and asks an open question. The others brush it off or turn the talk to you.' }
    }
  );

  window.COMPARE.push({
    id: 'talk', subject: 'communication', topic: 'basics', title: 'Talking vs networking',
    cols: ['People', 'Computer networks', 'Why they match'],
    rows: [
      ['🗣️ Speaking the same language', 'Protocol (HTTP, TCP)', 'Both sides must agree on the rules first.'],
      ['👋 "Can you hear me?" "Yes!"', 'TCP handshake', 'Check the line works before the real message.'],
      ['🙂 Nodding, "mm-hm"', 'ACK (acknowledgement)', 'Tells the sender each part arrived.'],
      ['🔁 "Sorry, say that again?"', 'Retransmission', 'Lost or garbled parts are sent again.'],
      ['🎉 Talking at a loud party', 'A noisy channel', 'Noise corrupts the signal, so slow down and repeat.'],
      ['✋ Two people talking at once', 'Collision', 'Both messages get lost. Take turns.'],
      ['🤫 Whispering a secret', 'Encryption', 'Only the intended listener can understand it.'],
      ['📣 Announcing to the whole room', 'Broadcast', 'One sender, everyone receives.'],
      ['📞 A phone call', 'A real-time (synchronous) link', 'Both sides present at the same moment.'],
      ['✉️ A letter or an email', 'An asynchronous message', 'Read later, and can be read again.'],
      ['🙄 Body language and tone', 'Metadata and headers', 'Extra information travelling around the words.'],
      ['🤔 A misunderstanding', 'A decoding error', 'The message arrived but was read wrongly.'],
      ['📝 "So, to sum up…"', 'Checksum', 'A short summary to check nothing changed.']
    ]
  });

  window.THEORY.push(
    {
      id: 'shannon', subject: 'communication', topic: 'basics', icon: '📡', title: 'The Shannon–Weaver model', wide: true,
      tl: 'Every message makes the same trip: an idea is turned into a signal, sent through a channel, bumped by noise, and turned back into an idea by someone else. Feedback tells you it worked.',
      pic: '<b>Talking at a loud party:</b> your idea becomes words, the words travel through the air, the music is noise, and your friend\'s ears and brain decode it. If they frown, that frown is feedback, so you say it again.',
      layers: [
        ['1 · Source', 'the idea in your head', 'You want to meet at four.'],
        ['2 · Encoder', 'turns the idea into a signal', 'You say the words.'],
        ['3 · Channel', 'carries the signal', 'Sound waves in the air, or a phone line.'],
        ['4 · Noise', 'anything that bends the signal', 'Music, a bad line, a tired listener.'],
        ['5 · Decoder', 'turns the signal back', 'Their ears and brain hear the words.'],
        ['6 · Destination', 'gets the meaning', 'Your friend knows when to meet.'],
        ['7 · Feedback', 'added by later thinkers', '"Four? Got it!" tells you it worked.']
      ],
      moreTitle: 'People and machines',
      more: 'Claude Shannon designed the model in 1948 at Bell Labs to improve telephone and radio systems, and Warren Weaver showed in 1949 that it fits human talk too. It is also the start of information theory, which is why people and networks share the same words: channel, noise, signal and bandwidth.',
      source: { text: '"Models of communication", Wikipedia', url: 'https://en.wikipedia.org/wiki/Models_of_communication' }
    },
    {
      id: 'mehrabian', subject: 'communication', topic: 'skills', icon: '🎭', title: 'Words, tone and face (the 7-38-55 myth)', widget: 'mixed', wide: true,
      tl: 'When your words, your tone and your face disagree about a feeling, people believe the tone and the face. That is what the famous 7-38-55 numbers measured. They do NOT mean that words are only 7% of every message.',
      pic: '<b>"I\'m fine," said with a sigh and folded arms:</b> nearly everyone believes the sigh, not the word "fine". Mix words, tone and face below and see what a listener would believe.',
      points: [
        '<b>The studies:</b> in 1967, Albert Mehrabian tested how people judge liking from single words said in different tones, and from photos of faces.',
        '<b>The numbers:</b> in those tests, liking came 7% from the words, 38% from the tone of voice and 55% from the face.',
        '<b>The myth:</b> posters claim "93% of communication is non-verbal". Mehrabian himself says the numbers do not apply unless someone is talking about their feelings or attitudes.',
        '<b>Use it well:</b> when you mean something kind, let your tone and face say it too. When you write, add the warmth your voice would have carried.'
      ],
      moreTitle: 'In writing',
      more: 'Chat and email carry only the words, the 7% part. That is why "OK." can read as angry. A greeting, a "thanks!" or one friendly line puts back some of the tone that text strips out.',
      source: { text: '"Albert Mehrabian", Wikipedia', url: 'https://en.wikipedia.org/wiki/Albert_Mehrabian' }
    },
    {
      id: 'johari', subject: 'communication', topic: 'skills', icon: '🪟', title: 'The Johari window', widget: 'johari', wide: true,
      tl: 'Picture yourself as a window with four panes: what everyone knows about you, what only others see, what you keep hidden, and what nobody knows yet. Asking for feedback and sharing about yourself both make the open pane bigger.',
      pic: '<b>The spinach in your teeth:</b> everyone at the table can see it except you. That is your blind spot. A friend who tells you is giving feedback. Move the two sliders below to see the window change.',
      points: [
        '<b>Open:</b> known to you and to others. Teams work best when this pane is large.',
        '<b>Blind spot:</b> others see it, you do not: habits, how you come across. Feedback shrinks it.',
        '<b>Hidden:</b> you know it, others do not: worries, ideas, mistakes. Sharing a little shrinks it and builds trust.',
        '<b>Unknown:</b> nobody knows yet: talents you have not tried. New challenges reveal it.'
      ],
      moreTitle: 'Where it comes from',
      more: 'Two psychologists, Joseph Luft and Harrington Ingham, created it in 1955. The name joins their first names: Joe and Harry. It is a simple tool for teams and friendships, not a scientific test.',
      source: { text: '"Johari window", Wikipedia', url: 'https://en.wikipedia.org/wiki/Johari_window' }
    }
  );
})();
