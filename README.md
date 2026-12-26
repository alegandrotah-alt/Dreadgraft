# Claymash

Quick three-lane duels with living clay. Mash any two creatures together, hit the big button, break the pot.

A lump of clay wakes up at night in a pottery studio. On the windowsill something says hello, and wants to play. A duel takes about two minutes: both sides lay cards on three plates, the rival's under cloths that only show how big something is and which clay it's made of. Then you slam: the cloths come off, tricks go off lane by lane, the bigger creature squashes the smaller one, and the difference hits the pot.

- **Mash anything.** Any two creatures become one new one: power adds up, both tricks stay (four at most) and all of them go off again. Two kinds of clay also set off one of 28 mixes. Whatever you make is sculpted on your phone, in a second or two, with six poses: a snail with bat wings, a brick gorilla with a pig's snout and a cherry on top.
- **Wonders:** every deck can work on one of fourteen. It stands beside your pot in raw clay and gets its colours while you play the way it asks for: keep creatures standing, burn the pot, mash, win lanes. At the end of the round in which it's finished it steps out and goes off: a volcano erupts, a wave sweeps their side of the table, a wedding cake doubles everything you have. Bosses work on theirs too, and hand them over when they lose.
- **63 creatures in seven kinds of clay**, each clay with its own way to win: Moss keeps growing, Ember goes for the pot, Tide shrinks what stands opposite, Volt sends power along the lanes, Gloom steals and comes back, Sugar loves being mashed, Stone guards and won't dent. Five or nine cards of one clay switch on its bonus. 18 tools on top.
- **The kiln:** fire something you made and it becomes a card of your own, with your name on it, dressed up in what you won. Send a postcard of it.
- **The studio:** 31 rivals in eight rooms, eight bosses that bend the rules, and an ending.
- **Into town:** and then the window opens. Sixteen more rivals at four tables that each do something of their own: things lie about for whoever wins the lane, a tram comes through, lanterns favour one clay after the other, a belt moves everybody along. Their bosses change the rules again when their pot cracks. Fourteen new creatures live out there, and the second ending.
- **Dares:** every rival you beat has three, over one, two and three flames. Each bends the duel: nobody mashes, broken plates in the middle, their deck in your hands, a bit of Tide in every creature, a pot of eggshell. 28 rules in all, over 47 rivals, and each asks for another deck (the game can fill one for you). Flames open up more: a stronger start to the long night, a fourth creature in the kiln.
- **Visitors:** every night three strangers knock on the window, the same three for everyone. Each plays by a rule of its own and leaves you a creature you can't find in the studio. Beat all three and one of them stays, name, hat and all.
- **The long night:** ten duels until morning with a deck you build on the way, one pot for the whole night, 18 glazes. Once a day there's a shared night that is the same for everyone.
- **One slam:** 60 tables to break in a single slam. No luck.
- **The giant of the week:** three creatures in one, with a pot far too big for one duel. What you break stays broken until Sunday. Hit it where it's cracked, and mind its fist. Break all of it and a bigger one wakes up.
- **By post:** duel a friend, each on your own phone, whenever it suits you, through any app that can send text. Every message is an answer and an opening; there is no server, and both phones play out exactly the same duel.
- **A friend:** or two players on one phone, or send a code and let them duel your deck.
- **Feats:** 45 things worth doing once.
- **Your progress stays.** The Android app keeps a copy of your game outside the page and in Documents, and every build is signed with the same key, so an update goes over the old app and nothing is lost. A copy can also be saved by hand and loaded anywhere (Settings, Keep my progress).
- Plays upright or sideways, from the smallest phones to a computer screen, without a connection.

## Building
```
node tools/build.js            # assemble www/index.html from src/ (--page: a version without app links, in dist/)
node tools/rules-check.js      # sets up a small table for every trick, tool, mix, bonus, plate, glaze, boss rule and dare and compares it with its text
node tools/fuzz.js 9000         # thousands of random duels with random rules, wonders and glazes: does anything throw or never end
node tools/browser-check.js    # first duel, resume, a duel by post between two phones, dares, visitors, puzzles, friend codes, two players, back button (needs playwright)
node tools/tour.js 390 844 out rest|story|town|night   # plays by itself, photographs every kind of screen, reports what lies on what
node tools/story.js --runs 20 --lv 2     # a player goes through the whole story: win rate per rival (lv n = a beginner)
node tools/tune.js --only pip,twig       # which pot size gives a rival the win rate it should have
node tools/night.js --runs 60            # how far do long nights get
node tools/flames.js                     # how hard are every rival's three dares (tools/dares.js: one dare against many rivals)
node tools/wonders.js --n 200 --fit      # what each wonder adds to a deck made for it, and how often it gets finished
node tools/giant.js                      # how much of a giant one try breaks
node tools/visitors.js --show            # who comes by; without --show: how hard they are after each room
node tools/sim.js --mode cards|levels|family   # which cards, how sharp opponents, which clays win
node tools/puzzles.js 60 7               # invents the one-slam tables again
node tools/bake.js creatures|rivals|tools|things|pots|props|wonders|letters|ui|thumbs|me   # sculpts the pictures in www/gfx (minutes)
python3 tools/music.py                   # composes and renders the music in www/music
node tools/icon.js                       # the app icon and start picture
tools/build-clay.sh                      # compiles the sculptor (needs: pip install ziglang)
```
Every push to `main` runs the checks, builds a signed Android APK, installs it over the released one in an emulator to see whether the player's game is still there, and only then puts it on Releases. It also puts the web version on GitHub Pages, once that is switched on (Settings, Pages, Source: GitHub Actions).

The signing key lives in a private draft release called "Signing key of the app", locked with a password. Never publish or delete that draft: without the key no update fits over the app people have. The password belongs in the Actions secret `ANDROID_KEYSTORE_PASSWORD` (Settings, Secrets and variables, Actions); until it's there, builds read it from password.txt in the same draft. "Check the signing key" under Actions says whether the secret works, without building or releasing anything. A secret can't be read again on GitHub, so keep a copy of both files somewhere else before password.txt goes.

## Credits
Everything here was made for this game: rules, creatures, pictures, sounds and music come out of the code in this repository. Lettering: Bagel Fat One and Rubik, both under the SIL Open Font License (see `src/assets/fonts`).
