# Dreadgraft

Quick three-lane duels with monsters you graft together yourself. Lay your cards, hit the big button, break the core. (It was called Claymash until build 7: same rules, another world.)

**Play it on Android:** open [the newest version](https://github.com/alegandrotah-alt/Dreadgraft/releases/latest) on your phone and tap the `.apk`. An update goes over the app you have, and your progress stays.

The sun has been a black hole in the sky for nine hundred years. You wake up in a grave without a name, with a cracked core in your chest, and somebody is digging towards you. A duel takes about two minutes: both sides lay cards on three altars, the rival's under black shells that only show how big something is and which bloodline it has. Then you slam: the shells break, skills go off lane by lane, the bigger creature crushes the smaller one, and the difference hits the core.

- **Graft anything.** Any two creatures become one new one: power adds up, both skills stay (four at most) and all of them go off again. Two bloodlines also set off one of 28 reactions. Whatever you make is forged on your phone in under a second, in six poses: a flesh-hulk with a hellhound's head on its shoulder, a coffin with a shark's jaws and an owl's halo.
- **Engines:** every deck can work on one of fourteen. It stands beside your core, dark, and lights up while you play the way it asks for: keep creatures standing, burn the core, graft, win lanes. At the end of the round in which it's finished it wakes: a hellmouth erupts, a deluge sweeps their side of the arena, an idol of flesh doubles everything you have. Bosses work on theirs too, and hand them over when they lose.
- **75 creatures in seven bloodlines**, each with its own way to win: Blight keeps growing, Inferno goes for the core, the Abyss withers what stands opposite, Storm sends power along the lanes, the Void steals and comes back, Flesh loves being grafted, Iron guards and takes no wounds. Five or nine cards of one bloodline switch on its bonus. 18 relics on top.
- **The crucible:** forge something you made and it becomes a card of your own, with the name you gave it, in what you took off your rivals. Send a portrait of it.
- **Nothing hidden:** every kind of card has a frame and a sign of its own, your deck counts how many relics, forged creatures and apexes still fit, and a card that doesn't fit says why and offers a swap. A rule book with pictures and your own numbers is one tap away, also in a duel, and after every slam you can read what happened, lane by lane, and why.
- **Twelve places, each with a light of its own.** The table goes through the phone's graphics chip: fires light whoever stands near and throw their shadows, wet floors mirror every move, fog takes the colour of what burns in it, sparks bounce, hot air shimmers, and the black sun burns behind it all. Tilt the phone and towers slide past each other. Spores, embers, ash, rain, snow and fog, one kind for each place. Settings turn it down (Effects: Full, Rich, Some, Plain), and a phone that can't keep up does so by itself.
- **Cards you can turn:** on its page a card is a small window. The creature stands before its frame and breathes, and metal and foil answer your finger.
- **The road** runs through twelve painted regions, one after the other, and you walk it: 31 rivals from the Rotwood to the Black Throne, nine bosses that bend the rules, and an ending.
- **Beside the road** there's more. *Hunts:* 36 beasts, nine ways to fight that no duel has. One flees from lane to lane, one charges your strongest, one lays what you laid a round ago, one is a mouth in the floor that wants to be fed. They hide nothing, and what you beat serves you; then its alpha comes. *Lairs:* twelve apexes, one in every region, that fight three different ways. There is one of each, and a deck bears only one. *Vaults:* twelve locks that open to a single slam, with an old horror behind each.
- **Seven old gates** stand off the road, where something beats and no path leads. Each opens to one bloodline and what it does best: roots that only burn, a machine that wants lightning on its contacts, skin that has to be fed. The first ones you see belong to blood you find much later. Behind each lies a heart: with twelve cards of its bloodline in a deck it beats, and that isn't a bigger number but a rule of its own.
- **The last city:** past the throne the wall has fallen. Sixteen more rivals in four arenas that each do something of their own: things lie about for whoever wins the lane, a war train comes through, lanterns favour one bloodline after the other, a belt moves everybody along. Their bosses change the rules again when their core cracks. Fourteen new creatures live out there, and the second ending.
- **Oaths:** every rival you beat has three, over one, two and three flames. Each bends the duel: nobody grafts, a broken altar in the middle, their deck in your hands, Abyss blood in every creature. 28 rules in all, over 47 rivals, and each asks for another deck (the game can fill one for you). Flames open up more: a stronger start to the long night, one more forged creature in your deck.
- **Hunters:** every night three of them find you, the same three for everyone. Each plays by a rule of its own and leaves you a creature you can't find anywhere else. Beat all three and one of them serves you, name, trophies and all.
- **Apexes in chains:** the twelve rulers of the lairs fight bound. Each wants something else before its chains break: to toll once, to be slain, to stand through two slams, to see four creatures die. Then it gets a second body, more power and a stronger skill until the duel is over, and if it lies in your pile at that moment, it comes to your hand.
- **The long night:** ten duels until dawn with a deck you build on the way, one core for the whole night, 18 brands. An apex you own can lead it: the packs suit it, eight more brands are for it alone, it earns three scars that stay, and once it has seen the dawn, darker nights open to it. Doors say what comes after them, and behind a third one something breathes. Once a day there's a shared night that is the same for everyone, its leader too. With every duel you carry more, and lose it with your core: at any door you can walk home, keep it, and bring one creature with you that you made that night.
- **One slam:** 60 executions, each to be done in a single slam. No luck.
- **The titan of the week:** three creatures in one, with a core far too big for one duel. What you break stays broken until Sunday. Hit it where it's cracked, and mind its fist. Break all of it and a bigger one wakes up.
- **By letter:** duel a friend, each on your own phone, whenever it suits you, through any app that can send text. Every message is an answer and an opening; there is no server, and both phones play out exactly the same duel.
- **A friend:** or two players on one phone, or send a code and let them duel your deck.
- **Feats:** 65 things worth doing once.
- **Your progress stays.** The Android app keeps a copy of your game outside the page and in Documents, and every build is signed with the same key, so an update goes over the old app and nothing is lost. A copy can also be saved by hand and loaded anywhere (Settings, Keep my progress).
- Plays upright or sideways, from the smallest phones to a computer screen, without a connection.

## Building
```
node tools/build.js            # assemble www/index.html from src/ (--page: a version without app links, in dist/)
node tools/rules-check.js      # sets up a small arena for every skill, relic, reaction, bonus, altar, brand, boss rule and oath and compares it with its text
node tools/fuzz.js 9000         # thousands of random duels with random rules, engines and brands: does anything throw or never end
node tools/browser-check.js    # first duel, resume, a duel by letter between two phones, oaths, hunters, executions, friend codes, two players, back button (needs playwright)
node tools/tour.js 390 844 out rest|story|town|night|wild|turn [--letters 1.3]   # plays by itself, photographs every kind of screen, reports what lies on what
node tools/monkey.js --w 390 --h 844 --secs 120 --from fresh|mid|full   # taps and drags at random, turns the phone, types, closes the app at bad moments: what should no player ever see
node tools/story.js --runs 20 --lv 2     # a player goes through the whole story: win rate per rival (lv n = a beginner)
node tools/tune.js --only pip,twig       # which core gives a rival the win rate it should have
node tools/night.js --runs 60 [--lead all --sc 3 --dk 2]   # how far do long nights get, with or without a leader
node tools/flames.js                     # how hard are every rival's three oaths (tools/dares.js: one oath against many rivals)
node tools/worth.js                        # what every creature is worth in a deck; --blood: how often each bloodline wins
node tools/apexes.js --n 160               # what a deck built around an apex is worth, and how often its chains break
node tools/feel.js --duels 4                # do hit, number and sound belong together? plays duels with a clock of its own
node tools/wonders.js --n 200 --fit      # what each engine adds to a deck made for it, and how often it gets finished
node tools/giant.js                      # how much of a titan one try breaks
node tools/hunts.js --runs 16 [--alpha] [--lairs] [--lv 0]   # how hard the hunts are; lv 0 lays one card on every altar without looking
node tools/gates.js --runs 30             # what opens the seven old gates: none, five, nine and twelve cards of the right bloodline
node tools/hearts.js --n 300             # what each heart adds to a deck of its bloodline
node tools/visitors.js --show            # which hunters come; without --show: how hard they are after each arena
node tools/sim.js --mode cards|levels|family   # which cards, how sharp opponents, which bloodlines win
node tools/puzzles.js 60 7               # invents the executions again (vaults 8: the locks of the vaults)
tools/memory_test.sh apks new-large      # on an Android emulator: starts apks/new.apk six times (with large letters) and says how much memory it takes and whether it gives it back
node tools/perf.js ../old/www www        # how long a frame and a new graft take, here and in another version
node tools/bake.js creatures|me|rivals|gates|tools|things|pots|props|wonders|letters|logo|ui|thumbs   # forges the pictures in www/gfx (minutes)
node tools/horizon.js 1100         # forges the towers, furnaces and ruins of the skylines for arenas.py (into /tmp/horizon)
tools/blender/all.sh [figure]      # models, dresses and renders the thirteen bosses with Blender (art/BLENDER.md says how to set it up; a quarter of an hour each)
python3 tools/arenas.py [arena] [--only p,l,v] [--k .5 --to /tmp/try]   # paints the arenas and the maps of their floors (floors in C, skies in Python; needs opencv and pillow; half an hour for all)
python3 tools/wastes.py [region]         # paints the landscapes of the road from the same numbers that place its stops
python3 tools/music.py                   # composes and renders the music in www/music
node tools/icon.js                       # the app icon and start picture
tools/build-forge.sh                     # compiles the forge (needs: pip install ziglang)
```
Inside the code many things still carry the names of the clay world (pots, plates, tricks, wonders, visitors): `art/LOOK.md` has the list of old and new words, `art/WASTES.md` the design of the road, `art/LIGHT.md` how the light is made. Those names are in people's saves, codes and letters, so they stay.

Every push to `main` runs the checks, builds a signed Android APK, installs it over the released one in an emulator to see whether the player's game is still there, and only then puts it on Releases. It also puts the web version on GitHub Pages, once that is switched on (Settings, Pages, Source: GitHub Actions).

The signing key lives in a private draft release called "Signing key of the app", locked with a password. Never publish or delete that draft: without the key no update fits over the app people have. The password belongs in the Actions secret `ANDROID_KEYSTORE_PASSWORD` (Settings, Secrets and variables, Actions); until it's there, builds read it from password.txt in the same draft. "Check the signing key" under Actions says whether the secret works, without building or releasing anything. A secret can't be read again on GitHub, so keep a copy of both files somewhere else before password.txt goes.

## Credits
Everything here was made for this game: rules, creatures, pictures, sounds and music come out of the code in this repository. Lettering: Grenze Gotisch and Chakra Petch, both under the SIL Open Font License (see `src/assets/fonts`).
