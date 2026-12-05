# C-Suite Business Coaching & Golf home (`/c-suite`): brief

> Updated 3 Dec 2026 for the section's rename (its OpenSpec change is under `openspec/changes/`): one name set as type, no logo, no price, and real event photographs. The gate in the first screen is the one generated image the owner kept. The direction below is unchanged.

**Authored under explicit creative delegation.** The user said "please start developing the frontend". The eight topics are answered from the user's brief file for the section's frontend (in `CRIMSUN_POOL/`, §5) and the Impeccable direction round, where the user re-rolled once and then chose "Pendopo". Quoted words are the user's; the rest is authored.

1. **Vibe:** a private club at golden hour: forest, gold, ivory; quiet money, warm welcome. References come from the deck images and the Javanese pendopo every Jakarta clubhouse borrows.
2. **Journey:** through the gate, into the club, up over the city (every course on the map), the value, the offer, the close.
3. **Energy:** still at the gate, rising through the pillars, **peak over the map**, low and warm for the value, decisive at the offer, settled at the close.
4. **Feeling:** see the feeling curve below. The one moment: the map of Jakarta draws itself and the courses light up.
5. **The thing no site does:** from the user, "heavily taking inspiration from Dynasty 8 in gta online … a cool jakarta interactive map that shows all the major Golf locations … each location opens a cool image of each".
6. **Distance from premium-minimal:** premium-editorial and photographic; the map is the one game-flavoured moment.
7. **One world or scenes:** distinct scenes inside one place (the pavilion), each entered through a threshold. Not a continuous flight.
8. **Assets:** at the build, 11 deck images (AI mockups) and a crest; since 3 Dec 2026, real golf and clubhouse frames from the supplied event set (`web/src/content/photos.ts`); since 4 Dec 2026 the value section's photographs are the owner's Korean courses, dissolving into the wall and opening from a golf shot (`web/src/content/c-suite-views.json`, `web/DESIGN.md`), the one kept deck image (the gate), and 5 CC-licensed course photos from Wikimedia Commons. No logo, no footage, no generation.

## Grammar: Procession (new)

A place visited in sequence, where moving between spaces is the story. Every act is entered through a threshold: a carved nameplate on a ruled line, stepped gold frames, a carved screen. Rooms alternate refuge and prospect.

- **Nav:** a lintel bar that never changes: the name as type, the links, and sign-in (with CCG's mark, since the account is CCG's).
- **Sequence:** gate (refuge) → club (prospect, lateral) → city (widest prospect: the peak) → value (refuge) → offer (refuge, decision) → close.
- **Ending:** the closing line beside a list of the next rooms (program, about, membership): you leave through doors, not a footer.
- **Bans:** counters, scroll cues, video scrub, a continuous gradient drift, centred copy in every act, any act without a threshold.

Why the other eight lost: **filmic one-shot** and **continuous world** hide the rooms this place is made of. **Typographic poster** throws away the photographs that sell the day. **Chaptered editorial** reads as an article, not a visit. **Live surface** is for software. **Gallery** fits the atlas only, not the whole page. **Split stage** has no two sides here. **Rhythmic cutlist** is the wrong energy for a private club.

## Feeling curve

| Act | Emotion | Caused by |
|---|---|---|
| 1 Gate | anticipation → invitation | the carved screens slide away and the stepped frames pass the camera; the board rises; the motto stands over the fairway |
| 2 Club | ease, recognition | three rooms (Learn, Connect, Play) glide past sideways, each a real scene from the day |
| 3 City (**peak**) | wonder: "all of it, laid out for me" | the coast, toll roads and Monas draw in; gold flags drop area by area; any pin opens its course |
| 4 Value | reassurance | an unhurried spread of four reasons and the club's own objects |
| 5 Offer | clarity, decision | one listing card wipes in: 48 places, who may join, sign up with a CCG account (no price) |
| 6 Close | resolve | "ONE DAY. LONG-TERM VALUE." and the doors onward |

**Peak sentence:** "It's the club site where you walk through carved doors onto the fairway, then rise over Jakarta and every golf course lights up on the map like a GTA property app." The peak is Act 3, which holds the most scroll room (3.2vh on desktop).

**Authored silence:** none. The tall spans of Acts 2 and 3 are pinned and always moving.

## Score

| Beat | Device | Why |
|---|---|---|
| Gate | `parallax` planes (screens, frames, plate, board, motto) | the hero must have depth; walking in is depth |
| Club | `pan` | lateral travel reads as "the rooms of the day" |
| City | `pin` + bespoke map draw (signature) | the peak holds still while the city assembles |
| Value | `flow` + `in` | quiet after the peak |
| Offer | `reveal` (clip wipe) | a change of state: from looking to deciding |
| Close | static | resolves and holds |

That is five device families, with no family twice in a row. **Signature move:** the Jakarta atlas. It is drawn from Lynch's five elements: the Java Sea coast is the edge, five toll roads are the paths, the areas are the districts, the airports are nodes and Monas is the landmark. It draws with scroll, drops gold tee-and-flag pins with halos area by area, and opens a docked Dynasty-8-style card whose image grows out of the pin.

**Engine:** a bespoke driver (`web/src/components/c-suite/CSuiteScroll.tsx`) writes `--p` per act, and all motion is CSS. The Scrollcraft engine was not loaded, because the section's layout promises no CCG stylesheet or motion and the engine's CSS is themed for CCG here. On phones the map act reads progress from the map rising into view, because the act does not pin there.

## Fingerprint gate (against `ccg-home`)

The plan differs on all six dimensions:

| Dimension | ccg-home | c-suite-home |
|---|---|---|
| Grammar | Typographic poster | Procession |
| Nav | black bar with 8 links | gold-ruled lintel with 4 links and sign-in |
| Hero device | pinned 3D emblem assembly | layered planes: screens slide away, frames pass the camera |
| Act shape | pin(10) > kinetic > in > reveal > static | parallax > pan > pin+map > in > reveal > static |
| Close | one underlined line | the motto line beside a ruled list of next rooms |
| Signature | rings drawn to their words | the Jakarta atlas lights up |

Clears 6 of 6.
