// Who says what, and why any of it matters. Lines are [who, text, shot]. `who` is a hero, 'friend', 'boss', or null for the narrator.

/** Played by src/stage.js in the trench, before the first dive and after the last. `after` is set in the kelp. */
export const TALES = {
  start: [
    [null, 'Long ago, the deepest trench in the sea had a moon of its own. The crabs who lived there called it the lamp, and nobody was ever afraid of the dark.', 'lamp'],
    [null, 'Then Anglermaw came. It already had a light, but it wanted a bigger one. So it swallowed the lamp whole.', 'swallow'],
    [null, 'The lamp was too bright to keep down. It cracked, and splinters broke off and floated up into other waters. Whoever a splinter found began to grow, and to forget.', 'splinters'],
    [null, 'Skadi was the smallest crab in the trench. She followed the light up, one ledge at a time. Now she is big enough to go and get it back.', 'skadi'],
  ],
  end: [
    [null, 'All those splinters, and one lamp. They fitted together as if they had never been apart.', 'whole'],
    [null, 'In the deepest trench in the sea, two sisters and a crowd of very small crabs looked up. Nobody was afraid of the dark.', 'home'],
  ],
  after: [[null, 'And up above, the monsters woke up small, and a little embarrassed. The baron has gone back to gardening. Tove says that he’s doing quite well.', 'small']],
};

/** Per dive: `intro` on the way in, `taunt` under the boss's name, `outro` once it is beaten, `lore` for the logbook. */
export const SCENES = {
  geode: {
    intro: [[null, 'A mile under the ice, the mountain is hollow. Listen.', 'fly'], ['crab', 'One, two… Shouldn’t there be a third note?'], ['cuttle', 'I think somebody just swallowed it.']],
    taunt: 'Keep time or get swept away!', small: 'Carillon',
    outro: [['boss', 'I can hear the little bells again.', 'light'], ['crab', 'You were playing so loud you drowned them out.'], ['boss', 'Could you stay and count me in?']],
    lore: 'Every winter the ice shifts and the crystals change pitch. Carillon spends the long night tuning the mountain.',
  },
  kelp: {
    intro: [[null, 'The Kelp Forest. It used to be so thick that you could not see the sun from down here.', 'fly'], [null, 'Then a splinter came down, right beside the gardener.', 'baron'], ['cuttle', 'Something shiny came down in there. I notice shiny things. It’s a gift.'], ['crab', 'That’s a splinter of the lamp. Somebody has found it, and by the look of this forest, they’re hungry.']],
    taunt: 'My garden. My forest. Mine!', small: 'The Baron',
    outro: [['boss', 'Oh. Oh dear. Was that me? I used to look after this forest.', 'light'], ['crab', 'It was the splinter. It makes you big, and it makes you forget.'], ['mantis', 'He locked me up for punching his crown. I’d like to punch something that deserves it. Can I come?']],
    lore: 'The Urchin Baron was the forest’s gardener. A splinter made him forget which end of the kelp to look after.',
  },
  shore: {
    intro: [[null, 'The Tideline. Everything the land loses ends up here, and somebody has been collecting it.', 'fly'], ['mantis', 'Is that a castle? Made of buckets?'], ['crab', 'There’s air up there. Sepia, you’ll have to wait in the water for some of this.'], ['cuttle', 'I’ll hold your pearls. All of them.']],
    taunt: 'All that washes up belongs to me!', small: 'The Bucket King',
    outro: [['boss', 'I only wanted a shell that fitted. And then a better one. And then all of them.', 'light'], ['mantis', 'One is usually enough, you know.'], ['crab', 'Keep the red bucket. It suits you.']],
    lore: 'The Bucket King was a hermit crab between shells. The splinter told him that he should never have to choose.',
  },
  mangrove: {
    intro: [[null, 'The Mangrove Roots. Warm mud, green light, and a log that was not there yesterday.', 'fly'], ['mantis', 'That log is breathing.'], ['cuttle', 'Logs don’t breathe.'], ['mantis', 'That’s what I’m saying.']],
    taunt: 'Come closer. I am only a log.', small: 'Mudjaw',
    outro: [['boss', 'I dreamed I was a river, and that everything swam into me.', 'light'], ['puffer', 'Hello! I’ve been in his mouth since Tuesday. I puffed up so he couldn’t swallow.'], ['crab', 'That’s the bravest thing I ever heard.'], ['puffer', 'Is it? I thought I was hiding.']],
    lore: 'Mudjaw used to ferry small animals across the swamp. With a splinter in him, he stopped letting them off.',
  },
  river: {
    intro: [[null, 'The Drowned Forest. Every year the river climbs into the trees. This year it has not gone back down.', 'fly'], ['puffer', 'My spines are tingling. Is that normal?'], ['crab', 'There’s lightning in the water. Something is holding the flood here.']],
    taunt: 'The river rises when I say so.', small: 'Poraquê',
    outro: [['boss', 'I kept the lights on for everyone. Then I could not switch them off.', 'light'], ['puffer', 'It’s all right. I can’t always deflate, either.'], ['crab', 'Look, the water is turning. The birds will get their trees back.'], ['cuttle', 'It’s turning a lot. Where is it all going?']],
    lore: 'Poraquê lit the river at night so that nobody got lost. The splinter gave her more light than she could hold.',
  },
  mekong: {
    intro: [[null, 'The Mekong Caves. Somebody built a temple here, with towers like lotus buds. Then the river moved in.', 'fly'], ['mantis', 'The stone ladies on the walls are dancing!'], ['cuttle', 'It’s dark, it drips, and there are red lights. I vote we go round.'], ['crab', 'There’s no round. Watch the ceiling, and if the hill starts to shake, run.']],
    taunt: 'Who walks on my bed?', small: 'The Queen',
    outro: [['boss', 'I was asleep under the sand. Everyone stepped so softly, once.', 'light'], ['crab', 'We’ll step softly on the way out.'], ['puffer', 'I always do. I float.']],
    lore: 'The Riverbed Queen slept so quietly that fishermen used to thank her for it. The splinter would not let her close her eyes.',
  },
  reef: {
    intro: [[null, 'Lantern Reef. A thousand neighbours, and all of them talk at once.', 'fly'], ['cuttle', 'Finally, somewhere with colours. I could live here.'], ['mantis', 'It’s very quiet for a reef.'], ['cuttle', 'Yes. They’re hiding from someone who is better dressed than they are.']],
    taunt: 'Bow. Do mind the spines.', small: 'Volitans',
    outro: [['boss', 'They used to come and dance with me. Then they only came to bow.', 'light'], ['cuttle', 'The fins are lovely. It was the venom that people minded.'], ['crab', 'Listen. The reef is talking again.']],
    lore: 'Queen Volitans was the best dancer on the reef. With a splinter in her, nobody dared to be her partner.',
  },
  lake: {
    intro: [[null, 'Mirror Lake. Rain on top, old sea underneath, and a line between them that nothing crosses.', 'fly'], ['cuttle', 'There’s another me down there. She’s very good looking.'], ['crab', 'Below the line you’ll weigh less. Jump late, and jump far.']],
    taunt: 'Which of me will you hit?', small: 'Old Silver',
    outro: [['boss', 'I looked into the mirror, and three of me looked back. I couldn’t remember which one I was.', 'light'], ['cuttle', 'The one on the left. He had the kindest face.'], ['crab', 'Get some rest, old fish.']],
    lore: 'Old Silver was alone in the lake for sixty years. The splinter gave him company, but only his own.',
  },
  hole: {
    intro: [[null, 'The Blue Hole. Once it was a dry cave, and then the sea came in through the roof.', 'fly'], ['mantis', 'How deep is it?'], ['cuttle', 'I dropped a pearl to find out. I’m still listening.'], ['puffer', 'It’s breathing. Holes don’t breathe, do they?'], ['crab', 'Something down there does. Tuck your legs in. We’re not going to walk this one.']],
    taunt: 'In comes the tide. In come you.', small: 'Lusca',
    outro: [['boss', 'Ah. I have been holding my breath since spring.', 'light'], ['puffer', 'I know the feeling!'], ['boss', 'They used to set their clocks by me. In, and out, twice a day. Then something sharp went down the wrong way.'], ['crab', 'Slowly, then. In.'], [null, 'All over the reef, the tide turns. It is exactly on time.', 'light'], ['mantis', 'And how do we get up again?'], ['boss', 'Hold on to your shells. Out.']],
    lore: 'Lusca breathed the tide in and out of the hole, twice a day, for longer than there have been clocks. The splinter gave her hiccups.',
  },
  rig: {
    intro: [[null, 'Deepwater Nine. The divers went home, and somebody forgot to tell the machines.', 'fly'], ['mantis', 'What are they pumping?'], ['crab', 'Nothing. Not for years. But there’s a light down at the bottom, and it isn’t electric.']],
    taunt: 'Nobody goes home before the whistle.', small: 'The Old Roughneck',
    outro: [['boss', 'I kept it running. In case they came back. They never said that they weren’t coming back.', 'light'], ['crab', 'You did a good job. You can stop now.'], ['puffer', 'I’ll blow the whistle. Fweeee!']],
    lore: 'The Old Roughneck learned every valve by watching the divers. When they left, he took all the shifts himself.',
  },
  fjord: {
    intro: [[null, 'Storfossen. High in the north the snow melts, and all of it is in a hurry to get to the sea.', 'fly'], ['cuttle', 'It’s very fast, and it’s very cold.'], ['mantis', 'And it only goes one way.'], ['puffer', 'What’s that roaring, further down?'], ['crab', 'Hold on to something. No, not to me.']],
    taunt: 'I have bitten stone for a hundred years. You look softer.', small: 'Old Steinbit',
    outro: [['boss', 'It got stuck between two teeth. I have been in such a bad mood.', 'light'], ['crab', 'You bit through a cliff.'], ['boss', 'It was a very bad mood.'], ['puffer', 'Can we go down the waterfall again?']],
    lore: 'Old Steinbit kept the fjord tidy, one shell at a time. Then a splinter lodged between its teeth, and it could not stop biting.',
  },
  trawler: {
    intro: [[null, 'Off the coast. Something has been dragging lines across the sea floor, and nothing is left between them.', 'fly'], ['mantis', 'That’s a trawler. Gudrun, it says on the side.'], ['cuttle', 'Where’s the crew?'], ['crab', 'They took the lifeboat a week ago. She wouldn’t stop fishing.'], ['puffer', 'Is that a net?']],
    taunt: 'HAUL. SORT. PACK. HAUL.', small: 'Gudrun',
    outro: [['boss', 'Is the hold full? They said that we would go home when the hold was full.', 'light'], ['crab', 'It’s full, Gudrun. It has been full for days.'], ['boss', 'Oh. Then would somebody open the gates, please.'], [null, 'Forty tons of fish go home at the same time. It sounds like applause.', 'light'], ['puffer', 'Now can we jump off the boat?']],
    lore: 'Gudrun fished the banks for thirty years and always knew when to turn back. The splinter in her winch told her that there was room for one more haul.',
  },
  tarn: {
    intro: [[null, 'Näckrossjön, a lake in a Swedish forest. The water is brown as tea, and it doesn’t taste of salt at all.', 'fly'], ['cuttle', 'This is fresh water. We’re sea animals. We should be swelling up by now.'], ['puffer', 'I am swelling up!'], ['cuttle', 'You always do that.'], ['crab', 'Nobody think about it, and we’ll be fine.']],
    taunt: 'I was old when the oldest boat was a tree.', small: 'Gammelgäddan',
    outro: [['boss', 'I took everything they threw at me. Hooks, spoons, a boot. The shiny one was only the last of them.', 'light'], ['mantis', 'Does it hurt?'], ['boss', 'Only when I laugh. That’s why I never do.'], ['cuttle', 'I’ll hold still if you will. This blue one is lovely.'], ['crab', 'She’s smiling. I think that’s a smile.']],
    lore: 'Gammelgäddan, the old pike, minded her own business for ninety years. She took the splinter for one more fishing spoon and swallowed it out of habit.',
  },
  delta: {
    intro: [[null, 'The Okavango. The river comes all this way to find the sea, and never does. It spreads out over the grass instead, once a year.', 'fly'], ['puffer', 'So this is a field?'], ['crab', 'With a lid of water on it, yes.'], ['mantis', 'And what’s that rumbling?'], ['cuttle', 'I count forty legs. I’m used to eight.']],
    taunt: 'I have not had supper in ninety nights.', small: 'Mma Kubu',
    outro: [['boss', 'We graze when it is dark. Then this thing lit up my river, and it was never dark again.', 'light'], ['crab', 'You’ve been standing here hungry the whole time?'], ['boss', 'And everybody said how cheerful it looked.'], ['puffer', 'It’s going out now. Look, there are stars.'], [null, 'Mma Kubu goes up the bank without a word. For an hour, all you can hear is chewing.', 'light']],
    lore: 'Mma Kubu, the hippo, only eats at night. The splinter shone in her channel, so night never came, and nobody is at their best on an empty stomach.',
  },
  arctic: {
    intro: [[null, 'The far north. The sea has a lid on it, and the light comes through in pieces.', 'fly'], ['crab', 'Now this is proper water. Breathe in! It hurts!'], ['cuttle', 'I can’t feel my arms. I can’t feel eight of them.'], ['mantis', 'Were those penguins? Penguins live at the other end of the world.'], ['puffer', 'Maybe nobody told them.']],
    taunt: 'I have followed my dinner across the whole world.', small: 'Leonora',
    outro: [['boss', 'Twenty thousand kilometres. And when I got here, I couldn’t remember what I was hungry for.', 'light'], ['crab', 'What did you do before?'], ['boss', 'I sang. For hours, upside down. People used to swim past just to listen.'], ['mantis', 'You could sing now.'], [null, 'She sings. The penguins listen from a sensible distance.', 'light']],
    lore: 'Leonora is a leopard seal from the far south, and a singer. The splinter told her that she was hungry, so she followed a flock of lost penguins to the wrong end of the world.',
  },
  trench: {
    intro: [[null, 'The Cold Trench. All the splinters are humming, and all of them point down.', 'fly'], ['crab', 'I was hatched on that ledge. It looked bigger.'], ['puffer', 'It’s very dark. I’m not scared. I’m just round.'], ['mantis', 'We go in together, and we come out together.'], ['crab', 'Then let’s go and turn the light back on.']],
    taunt: 'Little crab. Did you come back to look at my light?', small: 'Anglermaw',
    outro: [['boss', 'It was so bright. I only wanted to see what was down here with me.', 'light'], ['crab', 'We were. We always were. You could have asked.'], [null, 'The lamp rolls out onto the sand, cracked all over. Skadi has a piece for every crack.', 'light']],
    lore: 'Anglermaw had never once seen its own home. It swallowed the lamp to find out who else was there.',
  },
};

/** One friend in every dive. They meet you near the start and wait for you at the last clam.
 *  find: pick up three things. free: break three cages. lead: find a little one, who then follows you. */
export const FRIENDS = {
  geode: { id: 'lyra', name: 'Lyra', kind: 'A sea slug with perfect pitch', type: 'find', thing: 'Chimes', one: 'Chime',
    hi: [['friend', 'The last tremor knocked three chimes off my back.'], ['friend', 'Will you bring them to the far end of the cave? I’m due on stage in ten minutes.']],
    wait: 'Three golden chimes. I can hear them ringing in the side aisles.', done: [['friend', 'There! I can play the high part again.'], ['crab', 'How do you play them?'], ['friend', 'I sneeze.']], after: 'Could you tickle my nose?' },
  kelp: { id: 'tove', name: 'Tove', kind: 'Old sea turtle', type: 'find', thing: 'Kelp seeds', one: 'Kelp seed',
    hi: [['friend', 'Slow down, small one. I’m three hundred years old, and I’ve never been late.'], ['friend', 'You’re after the splinter. Good. But when the Baron is gone, this forest will still be bare.'], ['friend', 'Three kelp seeds were hidden from him, off to the sides of the path. Bring them to me at the last clam, and I’ll plant them.']],
    wait: 'The seeds glow a little. Look to the sides, where nobody walks.', done: [['friend', 'All three! In a year this will be a thicket. In ten, a forest.'], ['crab', 'And in three hundred?'], ['friend', 'Then I’ll finally have some shade.']], after: 'Grow slowly. It’s the only way to do it well.' },
  shore: { id: 'knut', name: 'Knut', kind: 'Hermit crab in a bottle cap', type: 'free', thing: 'Cousins freed', one: 'Cousin freed',
    hi: [['friend', 'Don’t look! I’m between shells. This is only a bottle cap.'], ['friend', 'The King wanted our shells, so he put my cousins under buckets. Three of them! They can’t get out.'], ['friend', 'Would you hit the buckets? Hard? I’d do it myself, but I’m dressed as a cap.']],
    wait: 'Red buckets, upside down, with somebody knocking on the inside.', done: [['friend', 'They’re all home! Thank you! We’re having a party, and everyone has to swap shells at midnight.'], ['crab', 'And what are you coming as?'], ['friend', 'A bigger cap.']], after: 'Cousin Berit got a teacup. We’re all very jealous.' },
  mangrove: { id: 'bo', name: 'Bo', kind: 'Swamp frog', type: 'lead', thing: 'Bo’s tadpole', one: 'Dot is following you',
    hi: [['friend', 'I had two hundred and twelve tadpoles this morning. Now I have two hundred and eleven.'], ['friend', 'It’s Dot. It’s always Dot. She went to look at the big log.'], ['friend', 'If you find her, just swim on. She follows anything that looks like fun.']],
    wait: 'She’s small, she’s dark, and she’s somewhere she shouldn’t be.', done: [['friend', 'Dot! Two hundred and twelve! Did you say thank you?'], [null, 'Dot blows one very small bubble.'], ['friend', 'That’s a thank you.']], after: 'She wants to be a crab when she grows up. I haven’t told her.' },
  river: { id: 'rio', name: 'Rio', kind: 'Pink river dolphin', type: 'free', thing: 'Traps opened', one: 'Trap opened',
    hi: [['friend', 'Click, click. Oh, you’re solid! I thought you were an echo.'], ['friend', 'When the water rose, it carried old fish traps up into the trees. There are three of them, and there’s somebody in each one.'], ['friend', 'I have no hands. You have, what, eight? Break them open, please.']],
    wait: 'I can hear them. Three traps, and somebody singing very sadly.', done: [['friend', 'Listen! No sad singing. Only the ordinary, terrible kind.'], ['puffer', 'I like it.'], ['friend', 'Then you can sit next to them.']], after: 'Click, click. That means “friend”. It also means “fish”. It depends.' },
  mekong: { id: 'pla', name: 'Grandmother Pla', kind: 'Giant catfish', type: 'find', thing: 'River bells', one: 'River bell',
    hi: [['friend', 'Mind your feet. I’m the big one that you’re about to step on.'], ['friend', 'There was a temple on the bank. The flood took its three bells and rolled them into my caves.'], ['friend', 'I’m too wide for the narrow parts. I’d dearly like to hear those bells once more.']],
    wait: 'They ring by themselves when the water moves. Stand still and listen.', done: [['friend', 'Ah. That’s the one they rang for rain. And that’s the one for dinner.'], ['crab', 'What was the third one for?'], ['friend', 'For grandmothers.']], after: 'I ring for rain on Tuesdays. It has worked every time, since we’re under a river.' },
  reef: { id: 'hugo', name: 'Hugo', kind: 'Seahorse and father', type: 'lead', thing: 'Hugo’s foal', one: 'Pip is following you',
    hi: [['friend', 'Excuse me. Have you seen a very small seahorse? He holds on to things with his tail.'], ['friend', 'He held on to a barracuda. It left. He was still holding on.'], ['friend', 'His name is Pip. If you see him, he’ll hold on to you instead. I’m so sorry in advance.']],
    wait: 'Pip will be holding on to something. He’s very good at it.', done: [['friend', 'Pip! What did we say about barracudas?'], [null, 'Pip holds on to his father’s nose.'], ['friend', 'Yes. Well. I missed you, too.']], after: 'He’s asleep. Please whisper. No, that was too loud.' },
  lake: { id: 'dipa', name: 'Dipa', kind: 'Young stingray', type: 'lead', thing: 'Dipa’s brother', one: 'Kai is following you',
    hi: [['friend', 'My brother swam through the mirror! He said that there’s another lake on the other side.'], ['friend', 'I went after him, but the water down there pushes me up again. I’m too flat.'], ['friend', 'He’s called Kai. He looks just like me, but he’s wrong about everything.']],
    wait: 'Kai? He’ll be at the bottom of something. He always is.', done: [['friend', 'You were gone for hours! Was there another lake?'], [null, 'Kai draws a fish in the sand. Then he draws a much bigger fish.'], ['friend', 'He says it’s the same lake, but there’s more of it.']], after: 'We’re going through the mirror together tomorrow. I’ll hold on to his tail.' },
  hole: { id: 'nestor', name: 'Nestor', kind: 'Nautilus, who takes the stairs', type: 'find', thing: 'Line tags', one: 'Line tag',
    hi: [['friend', 'Going down? I go down every morning and come up every night. My family has done it for five hundred million years.'], ['friend', 'You see the line there? The divers left it. I read the tags, so that I know when to stop.'], ['friend', 'Three of them have come loose and landed on the ledges. Last night I missed my floor by eighty metres. Would you bring them to the last clam?']],
    wait: 'Sixty, a hundred and eighty, and three hundred and forty-six. Look for a yellow light, and slow down in time.', done: [['friend', 'All three! Now I can find my own bed again.'], ['cuttle', 'What’s at the bottom?'], ['friend', 'I’ve never asked. She snores.']], after: 'Going up? No? Then mind the last step. It’s fifty metres.' },
  rig: { id: 'otto', name: 'Otto', kind: 'Little octopus in a big helmet', type: 'find', thing: 'Brass keys', one: 'Brass key',
    hi: [['friend', 'Halt! Diver on duty! Ha, no, it’s only me. I found the helmet.'], ['friend', 'Grandpa runs the machines. He hasn’t slept since the divers left, and he won’t listen to me.'], ['friend', 'There are three brass keys that lock the pumps. If you find them, I can turn it all off, and he can go to bed.']],
    wait: 'Three keys. Grandpa hides them in corners, and then he forgets which corners.', done: [['friend', 'Click. Click. Click. Do you hear that?'], ['crab', 'I don’t hear anything.'], ['friend', 'I know! Isn’t it wonderful?']], after: 'Grandpa snores. It’s louder than the pumps were.' },
  fjord: { id: 'fia', name: 'Fia', kind: 'Dipper, a bird who walks under water', type: 'find', thing: 'Silver brooches', one: 'Silver brooch',
    hi: [['friend', 'Mind the edge! Well, there isn’t one. It’s edge all the way down.'], ['friend', 'The spring flood took my best silver off the line. Three brooches! And there’s dancing on the seventeenth of May.'], ['friend', 'They’ll be where the water is quiet. I’d fly down myself, but I’m holding on to this stone. I’ll meet you at the bottom.']],
    wait: 'Silver shines, even under a river. Look where the river stops for breath.', done: [['friend', 'All three! Listen to them jingle!'], ['mantis', 'Isn’t it hard to dance under water?'], ['friend', 'You go round slowly, and nobody hears you sing.']], after: 'Hipp, hipp! No, don’t shout hurra yet. You have to wait for the third hipp.' },
  trawler: { id: 'kare', name: 'Kåre', kind: 'Langoustine and shop steward', type: 'free', thing: 'Colleagues freed', one: 'Colleague freed',
    hi: [['friend', 'Mind the furrows. I had a hole here. A good one, with two doors.'], ['friend', 'Then she came by with the net. Three from my shift are up there now, in blue crates.'], ['friend', 'I’m going to get myself caught, and then I’m going to complain. If you get there first, break the crates.']],
    wait: 'Blue crates, with bars. You’ll hear them. They’re singing the strike song.', done: [['friend', 'All three! Is anybody hurt?'], [null, 'Somebody has lost a feeler. It will grow back.'], ['friend', 'I have written it all down. Forty-one breaches of the rules, and that’s only the canteen.']], after: 'We’ve voted. We’re going home, and we’re going to dig a hole with three doors.' },
  tarn: { id: 'sture', name: 'Doctor Sture', kind: 'Tench. The other fish say that he cures people', type: 'find', thing: 'Paper lanterns', one: 'Paper lantern',
    hi: [['friend', 'Good day. Rub against me if you’re poorly. Everybody does. It doesn’t help, but it’s nice.'], ['friend', 'Every August people sit up there on the jetty. They wear small hats, they sing, and they eat crayfish.'], ['friend', 'So the crayfish are holding a party of their own this year. No people. But three of our paper lanterns sank, and I can’t see a thing without them.']],
    wait: 'They’re round and yellow, and they’re smiling. The lanterns, that is. The crayfish aren’t.', done: [['friend', 'Three moons! Now it’s a party. There’s one rule: you have to wear a hat, and you have to sing.'], ['crab', 'That’s two rules.'], ['friend', 'You’ll fit in very well.']], after: 'Helan går! That’s all of the words I know. It’s all of the words anybody knows.' },
  delta: { id: 'pula', name: 'Pula', kind: 'Lungfish, not quite awake', type: 'find', thing: 'Lily bulbs', one: 'Lily bulb',
    hi: [['friend', 'Mmf. Is it raining?'], ['crab', 'You’re under water.'], ['friend', 'Oh, good. Then it worked. I go to sleep in the mud when the river leaves, and I get up when it comes back. This time it took four years.'], ['friend', 'But three lily bulbs have rolled out of my bed. We always sleep together, them and me. When I wake up, they flower. Would you look for them?']],
    wait: 'They’re round and brown with a bit of blue. If you step on somebody, say sorry. My whole family sleeps around here.', done: [['friend', 'All three! Now it can be as dry as it likes.'], ['mantis', 'Four years without breakfast?'], ['friend', 'You dream about it. It’s nearly as good.']], after: 'Wake me if it rains. Wake me if it doesn’t, too. I like to know.' },
  arctic: { id: 'pontus', name: 'Pontus', kind: 'Penguin, a long way from home', type: 'lead', thing: 'Pontus’s chick', one: 'Ebba is following you',
    hi: [['friend', 'Excuse me. This is the South Pole, isn’t it?'], ['crab', 'It’s the other one.'], ['friend', 'I said left at the Canary Islands. Nobody listens. And now I’ve lost my daughter, too.'], ['friend', 'Ebba is small, grey and fluffy, and she thinks that every cave is a slide. She went in under the ice.']],
    wait: 'Try the caves. She’ll be somewhere slippery.', done: [['friend', 'Ebba! We’re going home! It’s only twenty thousand kilometres.'], [null, 'Ebba has made friends with a seal. She would like to stay until Thursday.'], ['friend', 'Until Thursday, then.']], after: 'It’s nice here. It’s just like home, but everything is upside down.' },
  trench: { id: 'eira', name: 'Eira', kind: 'Skadi’s little sister', type: 'free', thing: 'Hatchlings freed', one: 'Hatchling freed',
    hi: [['friend', 'Skadi? You got big!'], ['crab', 'Eira! You stayed. All this time, in the dark.'], ['friend', 'Somebody had to look after the little ones. But three of them went towards the angler’s light, and now they’re in its cages.'], ['crab', 'Then we’ll start with them.']],
    wait: 'The cages have a pale light in them. That’s how it catches you.', done: [['friend', 'All three! They want to know if you’re the crab from the story.'], ['crab', 'Which story?'], ['friend', 'The one where somebody comes back.']], after: 'When the lamp is lit, I’m going to look at everything. Twice.' },
};
/** Pearls for helping one friend. Helping all of them is worth a heart. */
export const THANKS = 40;
