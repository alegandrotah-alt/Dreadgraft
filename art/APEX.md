# Apexes: chains, scars, darkness

Decisions of 29 December 2026. The owner asked for "a role" for the apexes and named the levelled champions of a big digital card game as an example, and its adventure mode. Only the
idea was taken (a condition of its own for each, a better self once it is met; a leader who grows from run to run). Names, conditions, texts, figures and pictures are ours, and stay ours.

## Why chains
You are a binder. What you bring home from a lair has not chosen to serve you, so it fights in the chains you put on it. That explains everything at once: why it is weaker than it was in
its lair, why it wants something, why it changes in the middle of a duel. The picture for it (a ring of links round its sign) needs no words, and it works at 20 px.

## Rules (`01c-chains.js`, end of `slam()` in `02-duel.js`)
- One condition each, no two alike. `it:1` counts only what the apex does itself, without it everything of yours counts, wherever the card lies: in the hand, the pile, the grave.
- It breaks at the end of a round, once a duel, and stays broken: +300, the unbound skill, the other body. It also counts for the rival's.
- If it isn't in the arena, it comes to the hand and one more card is drawn. So an apex at the bottom of the pile is never a wasted card, and a condition is worth chasing from round one.
- The bound skill is the one it had before. Nobody's deck got worse.
- An apex inside a graft or a forged card counts and breaks free the same way.

| apex | what it wants | and then |
|---|---|---|
| elder | your creatures gain 2,500 power | the others gain 150 a slam, and it gains all they gain |
| bell | toll once | it tolls every second round, 300 for each it sends back |
| hydra | be slain once | heads of 500 on all free altars, and it comes back |
| slag | 1,000 of their core burnt | half of its power burns the core every round |
| orb | ten cards laid | a bolt of 200 for each card, every slam |
| axe | two rival creatures slain | all of its power goes through, and it takes no wound |
| mono | stand through two slams | only the rival's skills fall silent |
| tyrant | reach 1,400 power | takes 150 from everybody, on both sides |
| strider | hit the core once | finds the free lane every slam, hits twice as hard |
| lamp | 2,000 taken off rival creatures | everything of theirs that wakes loses 200 |
| pede | four creatures slain | takes the skills and half the power of what it slays |
| proto | two copies risen | copies just as big as itself |

## Numbers (`node tools/apexes.js --n 100`, noise +-14 points for one apex, +-4 for all together)
- A deck built around an apex wins 63% (60% before there were chains), the same apex put into an ordinary deck 52% (50 to 54% before), no apex 50%.
- How often the chains break in a deck built for it: elder 78, orb 64, pede 63, lamp 60, bell 49, axe 49, strider 46, tyrant and slag 44, proto 35, mono 27, hydra 25%.
  The axe and the strider were measured once more after their conditions had changed (160 duels each, +-11): their decks win 57 and 65%, with the chains gone 77%.
  In the first draft it went from 94% (elder, 1,500 power) to 6% (axe, two creatures slain by itself). The bot doesn't chase a condition much; somebody who does breaks more.
- The first set of numbers was fine for the win rate and bad for the play: the win rate says nothing about whether the big moment ever comes. Measure both.

## What it looks like (`13e-chains.js`, `src/forge/02j-chains.js`)
- Two bodies each, both forged: chains, a lock and leashes on the bound one; torn chain ends, open cracks and something it has only when it is free (eyes on every branch, a crown of fire, six arms).
- The ring: steel is a link that holds, embers one that is gone. A condition of 1 has one link, one of a thousand up to five. The last link never goes before the moment itself.
- The moment has the stage to itself: four chains from beyond the screen, three pulls, each breaks one, the fourth takes the lock. While the new body is still being forged (a graft) it goes on
  pulling, so nobody sees a gap. The text stays 2.3 s the first time, 1.4 s until the third, 0.8 s after that.
- The free sign is a coin in flames, all of them rising. The first draft had eight rays round it: an eight-pointed star, which is on the list of signs we keep away from.
- The monolith passes its chains on: whoever can't use its skills wears one across the chest.
- Turned down on the way: petal flowers and leaves (whimsical), a rayed ring behind the lamp's head (a saint), six white wings (an angel).

## The night (`06b-leader.js`, `15b2-leader.js`)
- A leader is in the deck once and can't be cloned or burnt. Packs: its own blood and one more; the first partner is the one measured best.
- Scars at 6, 18 and 40 duels won with it leading (lost nights count too, by how far they got). First: always in the first hand. Second: a brand it brings along. Third: once a night it throws
  itself before the core, which then holds 3,000. They only count at night, so the road keeps its difficulty.
- Eight brands only a leader can bear; one of three offers is always one of them.
- Darkness, five steps, each with everything before it. The dawn of one opens the next, for that apex alone: twelve apexes, five steps.
- The shared night has the same leader for everybody, without scars, owned or not. It's also how somebody meets an apex for the first time.
- Doors say which quiet places come after them. Behind a third door, before the third and the seventh duel, waits a beast (seven of the nine hunts; the quarry can run away, which a night has no
  answer to, and the siege can't be lost). Two of its kind join, of a blood the deck already has.
- The needle teaches one creature one more skill (`x` on a card of the night).
- Measured (`tools/night.js`, a bot of level 2, 90 to 120 nights each): nobody leads 3.9 duels and dawn in 8%; a leader without scars 4.4 and 10%; one scar 5.6 and 22%; three scars 7.5 and
  47%; three scars in the black hour 5.1 and 17%. Always the third door 5.2 and 20%, never 5.6 and 22%: it's a choice, not the answer. Beasts are beaten in 91%.

## From "The Last 20%" (nimblefox.ai), what was taken over
- One apex finished to the end first (rules, both bodies, ring, scene, sound, texts), then the other eleven on the same system.
- `tools/feel.js`: does the sound come with the number? It does, for every one of them, to the frame. The tool stays, for the next effect.
- Forgiveness: a finger that touches a card while the cards are still being dealt, or the place where one is about to lie, gets that card (`early()`, `cardAt()`).
- Not possible from here, and still the best advice in it: watch somebody play who has never heard of the game.
