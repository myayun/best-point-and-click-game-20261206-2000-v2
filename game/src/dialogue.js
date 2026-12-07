// dialogue.js — every spoken line, and how the three people of Tallowmere
// remember what Wren has already done. Dialogue is a queue of {speaker,
// text}; the engine shows one line at a time and remembers the flags.

export function say(speaker, text) {
  return { speaker, text };
}

// Mrs. Heddle, the postmaster. She remembers the stamp, and she remembers
// whether Wren has taken the letter yet.
export function heddleLines(state) {
  const f = state.flags;
  if (f.stampReturned && !f.tokenGiven) {
    return [
      say('Mrs. Heddle', 'My stamp! Oh, you clever girl. I thought the clock had eaten it for good.'),
      say('Mrs. Heddle', 'Here — the ferry token. Bram will row you across, no questions asked.'),
      say('Mrs. Heddle', 'One more thing: the path to the light is black as ink tonight. Fill your lamp at the oil barrel, and light it at the brazier.'),
    ];
  }
  if (f.stampReturned) {
    return [
      say('Mrs. Heddle', 'Off you go, dear. Ada Voss is waiting, and the tide waits for no one.'),
      say('Mrs. Heddle', 'And mind the lamp — a dark path and a lit lamp are two very different walks.'),
    ];
  }
  if (f.letterTaken) {
    return [
      say('Mrs. Heddle', 'That letter again? Third time it has come back to me. Ada Voss never collects her post.'),
      say('Mrs. Heddle', 'If you are taking it to her, do an old woman a favour first: my brass stamp has gone missing. It was behind the wall clock last time I saw it.'),
    ];
  }
  return [
    say('Mrs. Heddle', 'Evening, Wren. The last post is sorted, but one letter keeps coming back to me.'),
    say('Mrs. Heddle', 'It is for Ada Voss, up at the lighthouse. Take it from the pigeonholes, if you have the nerve for the night road.'),
  ];
}

// Bram, the ferryman. He remembers being asked before the token arrived.
export function bramLines(state) {
  const f = state.flags;
  if (f.ferried) {
    return [say('Bram', 'The light is that way, Wren. Give Ada my regards — and tell her the sea is calm tonight.')];
  }
  if (f.tokenGiven && !f.lampLit) {
    return [
      say('Bram', 'Token, is it? Good. But look at that sky — you will not see the path without a lit lamp.'),
      say('Bram', 'Fill it at the barrel, light it at the brazier, then come back and I will row you over.'),
    ];
  }
  if (f.tokenGiven && f.lampLit) {
    return [
      say('Bram', 'Lamp lit, token in hand. That is a proper crossing. Climb in, Wren.'),
    ];
  }
  return [
    say('Bram', 'No token, no crossing. The ferry is not a charity, and the tide is turning.'),
    say('Bram', 'Mrs. Heddle holds the tokens. She is in the post office, same as always.'),
  ];
}

// Ada Voss, the lighthouse keeper. She remembers being woken, and she
// remembers the letter once it is in her hands.
export function adaLines(state) {
  const f = state.flags;
  if (f.letterGiven) {
    return [
      say('Ada Voss', '...It is from my sister. After all these years. She writes that the orchard is in bloom.'),
      say('Ada Voss', 'Thank you, Wren. You walked a dark road for a stranger\'s letter. The light will remember that.'),
    ];
  }
  if (f.adaAwake) {
    return [
      say('Ada Voss', 'Wren? From the post office? At this hour? You had better have a good reason, child.'),
      say('Ada Voss', 'A letter, you say. Then give it here — my hands are cold and my eyes are worse.'),
    ];
  }
  return [
    say('Wren', 'Ada Voss? She is asleep in her chair... the whole lighthouse asleep with her.'),
    say('Wren', 'I should wake her gently. The bell on her desk, perhaps — or just give her the letter.'),
  ];
}

// One-off narration lines for looking, taking and using.
export const NARRATION = {
  pigeonholesEmpty: [
    say('Wren', 'Pigeonholes, row on row. Bills, birthdays, and one letter that keeps coming home.'),
  ],
  pigeonholesLetter: [
    say('Wren', 'There it is — "Ada Voss, Gull Rock Light". The wax seal is cracked from the journey.'),
    say('Wren', 'Letter taken. One last delivery, then.'),
  ],
  clockNoStamp: [
    say('Wren', 'The wall clock ticks like a heartbeat. Something glints behind it...'),
  ],
  clockStamp: [
    say('Wren', 'The brass stamp! It must have slipped behind the clock months ago.'),
    say('Wren', 'Stamp taken. Mrs. Heddle will be glad to see this again.'),
  ],
  lampTaken: [
    say('Wren', 'The oil lamp. Cold and empty — it needs oil, and a flame, before it is any use.'),
  ],
  lampAlready: [
    say('Wren', 'The lamp is in my satchel already. It needs oil first.'),
  ],
  barrelFill: [
    say('Wren', 'The barrel sloshes. I tip the lamp and fill it to the brim — the smell of oil, sharp and clean.'),
  ],
  barrelEmpty: [
    say('Wren', 'The barrel is nearly dry, but there is enough for one lamp.'),
  ],
  brazierLight: [
    say('Wren', 'I hold the lamp to the brazier. The wick catches — warm gold light, spilling over my hands.'),
  ],
  brazierNoLamp: [
    say('Wren', 'The brazier burns steady. A fine flame, if I had a lamp to carry it in.'),
  ],
  ferryNoToken: [
    say('Wren', 'The ferry bobs on the black water. Bram will not row without a token.'),
  ],
  ferryReady: [
    say('Bram', 'Lamp lit, token in hand. That is a proper crossing. Climb in, Wren.'),
    say('Wren', 'The boat rocks. The lighthouse grows out of the dark, its beam sweeping the sea.'),
  ],
  well: [
    say('Wren', 'The old well. The bucket is gone, and the water below is black as ink. Best not to lean in.'),
  ],
  doorLocked: [
    say('Wren', 'Locked. Ada always locks up at dusk. There must be a key somewhere close.'),
  ],
  doorNoLamp: [
    say('Wren', 'It is too dark to fiddle with a lock. I need my lamp lit first.'),
  ],
  doormatKey: [
    say('Wren', 'Under the doormat — of course. Ada hides her key where everyone looks, and no one ever does.'),
    say('Wren', 'Brass key taken.'),
  ],
  doorOpen: [
    say('Wren', 'The key turns. Warm air, and the smell of tea gone cold. Ada is inside.'),
  ],
  tower: [
    say('Wren', 'The lighthouse stands over the cliff, its beam sweeping the sea like a slow, patient eye.'),
  ],
  sign: [
    say('Wren', '"Gull Rock Light". Someone has scratched a little gull into the wood beneath the words.'),
  ],
  sea: [
    say('Wren', 'The sea breathes below the cliff. Somewhere out there, the ferry is already on its way back.'),
  ],
  logbook: [
    say('Wren', '"Wind north-east. Lamp trimmed. Ada Voss, keeper." The same line, night after night, in a careful hand.'),
  ],
  bell: [
    say('Wren', 'I ring the brass bell. Ada stirs — her eyes open, slow as sunrise.'),
  ],
  window: [
    say('Wren', 'Through the round window the moon lays a silver road across the water.'),
  ],
  stairs: [
    say('Wren', 'The stairs wind up to the lamp room. Not tonight — the letter is the job, not the view.'),
  ],
  stampGiven: [
    say('Wren', 'I hold out the brass stamp. Mrs. Heddle gasps, then laughs like a girl.'),
  ],
  tokenTaken: [
    say('Wren', 'Ferry token taken. One brass disc, stamped with a little gull.'),
  ],
  wrongItem: [
    say('Wren', 'That will not help here.'),
  ],
  nothingHere: [
    say('Wren', 'Nothing more to find here.'),
  ],
};
