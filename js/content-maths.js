/* Simulation · Maths: simulations, a comparison table and theories.
   The simulations are in js/sims-physics.js; the theory widgets (birthday, chess) are in js/widgets-science.js. */
(function () {
  window.SIMS.push(
    {
      id: 'monty', subject: 'maths', human: '🚪', computer: '🎲', join: 'and', topic: 'chance',
      title: 'The Monty Hall puzzle: stick or switch?',
      blurb: 'A car is behind one door and goats are behind the others. You pick a door, the host opens another to show a goat, and offers you a switch. Most people get this wrong. Play it, then try it with 100 doors.',
      metaphor: [['Your first pick', 'A guess made with little information'], ['The host opening a goat door', 'New evidence arriving'], ['Switching', 'Updating your belief with the evidence'], ['The host knows where the car is', 'The evidence is not random: it leaks information'], ['Trying 100 doors', 'Exaggerating a problem to see it clearly']],
      takeaways: ['Your first pick wins only 1 time in 3, and nothing the host does changes that.', 'The host always opens a goat door, so the 2 in 3 chance that the car is elsewhere all lands on the one door he leaves shut.', 'Switching wins 2 times out of 3. With 100 doors, it wins 99 times out of 100.', 'When a magazine explained this in 1990, about 10,000 readers wrote in to say it was wrong, nearly 1,000 of them with PhDs. The readers were the ones who were wrong.'],
      security: 'The host gives away information by which door he does not open. Computer systems leak information the same way. A login page that says "no such user" for one name but "wrong password" for another tells an attacker which accounts exist (this is called user enumeration). Well-built systems give the same answer either way.',
      noteTitle: '🛡️ The same idea in security',
      quiz: { q: 'With 3 doors, how often does switching win?', opts: ['1 time in 2: it is 50-50', '2 times out of 3', '1 time in 3'], a: 1, why: 'Your first pick is right only 1 time in 3. The other 2 times, the host has to leave the car behind the door you switch to.' }
    },
    {
      id: 'sunflower', subject: 'maths', human: '🌻', computer: '#️⃣', join: 'and', topic: 'patterns',
      title: 'The sunflower\'s secret angle',
      blurb: 'A sunflower places each new seed at the same turn from the last one. Change that turn and watch the head fill with gaps, or pack perfectly at the golden angle of 137.5°. Then count the hidden spirals.',
      metaphor: [['Each seed turning 137.5°', 'A step that never repeats a pattern'], ['Seeds packed with no gaps', 'Data spread evenly across storage'], ['Spokes and gaps at simple angles', 'Clumps of clashing data (collisions)'], ['21, 34 and 55 spirals', 'Fibonacci numbers'], ['The golden ratio', 'Fibonacci hashing in computer science']],
      takeaways: ['Each new seed turns about 137.5°, the golden angle, from the one before.', 'The golden angle is the fraction of a turn that is hardest to write as a simple fraction, so seeds never line up and the head packs evenly with no wasted space.', 'Count the spirals and you get Fibonacci numbers (1, 1, 2, 3, 5, 8, 13, 21, 34, 55…), where each number is the sum of the two before it.', 'Pine cones, pineapples and many succulents show the same spirals.'],
      security: 'Computers have the sunflower\'s problem too: spreading things out evenly. A hash table (a fast lookup list) must spread data across its slots without clumps, and one classic trick, Fibonacci hashing, multiplies by the golden ratio for exactly the sunflower\'s reason. Hash functions are also at the heart of stored passwords and digital signatures.',
      noteTitle: '🛡️ The same idea in security',
      quiz: { q: 'What happens to the seeds at a simple angle like 90° (a quarter turn)?', opts: ['They pack even more tightly', 'They line up in straight spokes with gaps between', 'Nothing changes'], a: 1, why: 'Every fourth seed lands in the same direction, so the seeds form four straight spokes with wasted space between them.' }
    }
  );

  window.COMPARE.push({
    id: 'mathcomp', subject: 'maths', topic: 'chance', title: 'The maths inside your computer',
    cols: ['Maths idea', 'In computers', 'Why it matters'],
    rows: [
      ['0️⃣ Binary (counting in twos)', 'Everything stored as 0s and 1s', 'A switch is either off or on.'],
      ['🔢 Prime numbers', 'RSA encryption keys', 'Multiplying two huge primes is easy; splitting the answer back apart is practically impossible.'],
      ['🕒 Clock maths (modular arithmetic)', 'Encryption and checksums', 'Numbers that wrap round, like the hours on a clock.'],
      ['🎲 Probability', 'Spam filters', 'Words like "winner" make an email more likely to be spam.'],
      ['📈 Doubling (powers)', 'Password strength', 'Each extra character multiplies the guesses an attacker needs.'],
      ['🎂 The birthday puzzle', 'Hash collisions', 'Matches turn up sooner than you expect, so fingerprints must be long.'],
      ['🌻 The golden ratio', 'Fibonacci hashing', 'Spreads data evenly, like seeds in a sunflower.'],
      ['🕸️ Graphs (dots joined by lines)', 'Networks, maps and social media', 'Finding the shortest route between two points.'],
      ['📊 Statistics', 'Spotting unusual logins', 'A 3 am login from a new country stands out from what is normal.']
    ]
  });

  window.THEORY.push(
    {
      id: 'birthday', subject: 'maths', topic: 'chance', icon: '🎂', title: 'The birthday puzzle', widget: 'birthday', wide: true,
      tl: 'How many people do you need in a room for a 50% chance that two share a birthday? Not 183. Just 23.',
      pic: '<b>Why so few?</b> You are not looking for someone who shares <i>your</i> birthday. With 23 people there are 253 different pairs, and any pair can match.',
      moreTitle: 'The birthday attack',
      more: 'Hackers use this. A hash is a short fingerprint of a file or a password. If the fingerprints are too short, an attacker can find two different files with the same fingerprint (a collision) far sooner than you would guess, just as birthdays match sooner than expected. That is why old hashes like MD5 and SHA-1 were retired, and why modern ones are long.',
      source: { text: '"Birthday problem", Wikipedia', url: 'https://en.wikipedia.org/wiki/Birthday_problem' }
    },
    {
      id: 'doubling', subject: 'maths', topic: 'patterns', icon: '♟️', title: 'Rice on a chessboard: the power of doubling', widget: 'chess', wide: true,
      tl: 'An old story from India says the inventor of chess asked the king for one grain of rice on the first square, two on the second, four on the third, doubling every time. The king laughed. He should not have.',
      moreTitle: 'Why long passwords win',
      more: 'Password guessing grows the same way. Each extra character multiplies the number of possible passwords: with 26 small letters, each new letter makes guessing 26 times harder. A 12-letter password has about 95 quadrillion (26<sup>12</sup>) possibilities. Length beats clever tricks.',
      source: { text: '"Wheat and chessboard problem", Wikipedia', url: 'https://en.wikipedia.org/wiki/Wheat_and_chessboard_problem' }
    },
    {
      id: 'gambler', subject: 'maths', topic: 'chance', icon: '🪙', title: 'Coins have no memory (the gambler\'s fallacy)',
      tl: 'After five heads in a row, tails feels "due". It is not. The coin has no memory, and the next toss is still 50-50.',
      points: [
        '<b>The famous case:</b> at the Monte Carlo Casino in 1913, the roulette ball landed on black 26 times in a row. Gamblers lost millions betting that red was "due".',
        '<b>Streaks are normal:</b> in 100 tosses of a fair coin, a streak of 5 or more of the same side is almost certain.',
        '<b>The opposite mistake:</b> believing a "hot streak" will continue. Independent events do not care what happened before.',
        '<b>In security:</b> "I have clicked dodgy links before and nothing happened" is the same mistake. Past luck does not make the next click safe.'
      ],
      source: { text: '"Gambler\'s fallacy", Wikipedia', url: 'https://en.wikipedia.org/wiki/Gambler%27s_fallacy' }
    }
  );
})();
