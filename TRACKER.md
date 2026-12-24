# Wedding invite site — tracker

## Role record
| Role | Agent | Model |
|---|---|---|
| Manager | main session | main model |
| Senior Engineer | `senior-engineer` | Sonnet |

Flow: Fast flow (owner order 2026-12-21). Security check and design check: "Moved to the pre-launch check" / "Moved to the phase end".

## Request log
| ID | Date | Owner's words | Type | Priority | Status |
|---|---|---|---|---|---|
| REQ-001 | 2026-12-22 | "https://eeshtaradesignssa.my.canva.site/shahid-aafreen-wedding-invite My cousin is getting married I need your assistance - I want you to develop the same site for me in a claude code. Develop the same site for me. I want the elvelope opening up and revealing the 4 cards and the envent details. The problem now is it scrolls to the next page and reveals the cards. Also each of the 4 functions Haldi Sangeet, I want scratchable for Mobile." | Feature | High (wedding date 23 Jan 2027) | In progress |
| REQ-002 | 2026-12-22 | "https://canva.link/8pyt6ql8av1u3yu this link is edutable from my own account" | Decision (the owner owns the design) | Normal | Analysed |
| REQ-003 | 2026-12-22 | "https://siwedding.canwhartweb.in/wedding.html This is where the inspiration was taken from. See the animation. This is what we need. In terms of the animation and the scratch pads." | Change (envelope animation and scratch cards follow this site) | High | In progress |
| REQ-004 | 2026-12-22 | "https://github.com/merchanthasan2/ShahidAafreen Git for you to update, and I will share the netlify project too with you" | Decision (Git project for the site; Netlify for hosting, link to come) | High | In progress |
| REQ-005 | 2026-12-22 | "The images have watermarks from Gemini remove them after you have pushed to Git" | Fix | Normal | Waiting for owner (review) |
| REQ-006 | 2026-12-22 | "Remember do not auto push to Netlify unless I have explicitly told you to do so" | Instruction | High | Done (rule saved in memory) |
| REQ-007 | 2026-12-22 | "Start this project's dev server from .claude/launch.json." | Instruction | Normal | Done |
| REQ-008 | 2026-12-22 | "The card needs to have a 4 side opening and this needs to be the the card revfeal from within. but the 4 leaves need to come in clearly." | Change | High | Waiting for owner (review) |
| REQ-009 | 2026-12-23 | "The name of the bridge and groom and the date of the marriage needs to be updated to the colour from the canva site i gave you. The colour i understand is brown. The marriage date is 24th January 2027 change it across the site." | Change | High | Waiting for owner (review) |
| REQ-010 | 2026-12-23 | "The envelope Seal does not have the logo and the Tap to open needs to come around the seal both on top and down. The seal and the Taop to open ensure the contract is good enough" | Change | High | Waiting for owner (review) |
| REQ-011 | 2026-12-23 | "once completed, stage and commit, I will take this up on a different laptop" | Instruction | High | Done (handover: `docs/HANDOVER-2026-12-23-A.md`) |

Finding for REQ-003: on the inspiration site the envelope opening is a 4.8 second video file, and the main picture is a 10 second video on repeat. The scratch cards are 3 gold foil plaques in 1 row. Our build: 4 plaques in 1 row, same scratch behaviour, and an envelope opening made in code, ready to take a video later.

## Tasks
| ID | Task | Current stage | Assigned to | Plan | Build | Verify | Security | Design validation | Beta | Accept | Evidence and next action |
|---|---|---|---|---|---|---|---|---|---|---|---|
| T-001 | Rebuild the invite as one page: envelope opens in place, shows the main picture and 4 scratch cards, then the event details | Waiting for owner (page review) | Manager | The reference site is the design. The owner's words give the 2 behaviour changes | Done 2026-12-22 (Senior Engineer; Manager corrected flap, main picture text, plaque cards) | Manager check done at 375 x 812: envelope, opening, main picture, scratch by touch events, reveal all, countdown, 4 events, venues, RSVP. No console errors. Not checked: a real phone, wide screens, back-to-envelope | Moved to the pre-launch check | Moved to the phase end | Not applicable yet (no test site) | Pending | `index.html`, pictures in `preview/`. Next: owner reviews the pages |
| T-002 | Remove the Gemini star marks from 5 pictures (REQ-005) | Waiting for owner (review) | Manager | No screen change in layout | Done 2026-12-23 (Manager; the mark is un-blended from the picture) | Before and after compared for all 5 pictures; page shows 9 pictures, 0 broken | Moved to the pre-launch check | Moved to the phase end | Not applicable yet | Pending | `preview/12-marks-before-after.jpg` |
| T-003 | Four-leaf envelope opening, the card comes from inside (REQ-008) | Waiting for owner (review) | Manager | Owner's words | Done 2026-12-22 (Manager) | Checked at 375 x 812: 4 leaves open in turn, card grows to the main picture, no console errors. Not checked: a real phone | Moved to the pre-launch check | Moved to the phase end | Not applicable yet | Pending | `preview/10-four-leaf-opening.jpg` |
| T-004 | Names and date in brown `#95552D` (the colour on the owner's Canva site); main date 24 January 2027; countdown ends 24 January 2027 11:00 AM, the Nikah time (REQ-009) | Waiting for owner (review) | Manager | Owner's words | Done 2026-12-23 (Manager) | Checked at 375 x 812; code check passed; no console errors. Haldi and Sangeet stay on 23 January, as on the Canva site: owner to confirm | Moved to the pre-launch check | Moved to the phase end | Not applicable yet | Pending | `preview/11-brown-names-24-january.png` |
| T-005 | SA logo on the gold seal; "TAP TO OPEN" curved above and below the seal in dark brown `#5E3A0E` with a light edge; old tap text at the bottom removed (REQ-010) | Waiting for owner (review) | Manager | Owner's words | Done 2026-12-23 (Manager) | Checked at 375 x 812: seal, opening, back to envelope; code check passed; no console errors. Not checked: a real phone | Moved to the pre-launch check | Moved to the phase end | Not applicable yet | Pending | `preview/13-seal-logo-tap-to-open.jpg` (on the first laptop only) |

## Proposed, not approved
- Done 2026-12-22: the 10 pictures are in `assets/` (made smaller for phones, 3.6 MB total). The page no longer loads anything from the Canva site.
- A phone link: waiting for the owner's Netlify project.
- An envelope opening video made from Shahid & Aafreen's envelope picture (the inspiration site uses a video for this).

## 23 December 2026 — Round 1 fixes (owner: "commence the fix", up to 1 Haiku agent)
Defect list: `docs/Defect-Tracker-Shahid-Aafreen.xlsx` (50 items: D = Canva design gaps, A = animations, M = music).
- Done (40): colours, weights and wording (Haiku agent, checked by Manager); all font rows (free lookalikes of the Canva fonts, listed in the tracker's Font key and in the `--names`, `--amp`... CSS variables); RSVP card redesign; smoother envelope opening with the seal lifting away; petals over every section and the Haldi turmeric splash (`assets/motion.css`, `assets/motion.js`).
- Checked at 375 x 812: opening sequence, full page, splash, RSVP; no page errors. Not checked: a real phone.
- Waiting for owner: D-06 heading wording, D-07 plaque content, D-31 Sangeet address spelling, D-39/M-01 how the song plays (YouTube or own file), A-05 to A-08 suggested extra animations.
- Not started: D-12 countdown look (low).
- Owner's dev preview: private Claude artifact (not Netlify), updated after this round.

## 23 December 2026 — Round 2 (owner answered the 9 questions one at a time)
- Owner's choices: music through YouTube's player (same song, Saiyaara Reprise – Female); keep "Scratch the foil to reveal"; keep date + name + time under the foil; copy Canva's Sangeet address exactly; yes to Sangeet glitter, Nikah glow + petals, Reception twinkling lights, rolling countdown; keep our countdown look.
- New owner request: after the reveal, bounce the page to show the next section with "Scroll down to see the functions" (tracker A-10).
- Built: `assets/music.js` (music + button), more effects in `assets/motion.js` / `motion.css`, countdown digit roll and scroll hint in `index.html`.
- Checked at 375 x 812 with a stand-in YouTube player (YouTube is blocked in the build workspace): button starts, pauses and resumes; no page errors. Not checked: the real song, a real phone (iPhones may need a tap on the music button).
- The dev preview cannot play YouTube (the preview host blocks other sites), so the music button does not show there.
- Tracker: all 51 items Done.

## Round 3 (23 Dec)
- A-04 Haldi: full-screen turmeric throw from the centre of the screen towards the guest, covers the page, then clears (~3 s).
- A-11 "Tap to open" is now written around the seal by a sparkling fairy wand; letters shimmer, dissolve and repeat until the guest taps.
- A-12 Every animation plays again each time the guest scrolls back to a section (Haldi throw, Sangeet glitter, fade-ins); petals, lights and countdown run whenever on screen.
- Fonts: free Canva fonts used exactly (incl. Cardo and Now); paid-font words are exact pictures made in the owner's Canva.
- First page: bigger, easier-to-read text; sharper, larger SA logo with a soft glow; white glow removed from names/date to match Canva; exact Canva colours (#95552D names, #95562D date, #C59439 Bismillah/Qur'an/Nikah names).
- Envelope: full screen from the start; four leaves open one by one straight onto the first page (no shrink/zoom).
- Sangeet: party spotlights + falling sequins (replaces glitter). Reception: warm floating lights + sparks + golden sheen (replaces twinkle). Nikah petals: 18 (was 12).
- Scratch cards: tapping a revealed card now always scrolls to that function (jumps if a phone ignores smooth scrolling).

## Round 4 (23 Dec) – design review fixes (64 of 70 done; see docs/Design-Review-Shahid-Aafreen.xlsx)
- Root cause of "tap does nothing": the scratch stroke was semi-transparent, so the foil never cleared. Fixed; a single swipe now opens a card, a tap on a started card opens it and goes to the function, and a tap during the opening still goes there.
- New assets/design.css: readable inks (#8C651F small gold text, #A47624 large gold text, #6B6458 grey), bigger small print, lining numbers, 44px+ tap targets, even spacing, RSVP line dark brown 14px with tappable number.
- Motion: petals behind the cards and paused over Nikah; Haldi full-screen on first visit then inside the picture; Sangeet fairy lights + title shimmer; Bismillah inks in; Reception lighter; countdown digits roll cleanly.
- Nikah: the Bismillah writes in from left to right, then each part of the card slides in from the right, one at a time (waits for the guest to scroll to each part); replays on every return.
- Effects no longer fire for sections the guest only scrolls past (e.g. tapping the Nikah card no longer sets off the Haldi throw on the way).
- RSVP number set to +91 77210 44555 (tap to call).
- Sangeet: thick gold sheen every 6 s + golden music notes drifting in the sky above the couples (replaces the fairy-light glints; backup branch backup-2026-12-23-site keeps the old version). Architect-checked: sheen softened so faces stay clear; notes sharp on phones.
- Nikah: Bismillah now writes in right to left (reading order), slower (2.8 s); parts already scrolled past show at once; guests landing lower on the card still get the sequence.
- Names: Imperial Script (client's choice, option B) on the opening page (clamp 38-42px) and in the Nikah card (56px); "&" pictures resized to match.
- Bismillah: written right to left over 5.6 s with a glowing gold pen tip riding the writing edge and a soft glow that settles to plain gold (architect-confirmed values).
- Function titles: Pinyon Script copperplate (client's choice) as live text in gold foil, with a small Bodoni Moda label between gold hairlines above each title; architect-confirmed foil colours. Old Canva title pictures kept in assets/type/ as a fallback.
- Scrolling: tapping "Scroll down to see the functions" (or the arrow) glides to the scratch cards; any swipe on the opening page lands exactly on the next section; elsewhere the page settles onto a section start when the guest stops near one (assets/snap.js). Not yet checked by the design architect.
- Opening-page names: deeper brown #6B3A1E with 1px stroke, 34–38px, and an auto-fit that keeps the line inside the arch (≤62% of the picture width) even with larger phone text; "&" resized to match. Page-by-page scrolling switched off when the phone asks for less motion. Architect-confirmed.
- Locations: each function card has its own venue + address + "Get directions" (Apple Maps on iPhone/iPad/Mac, Google Maps elsewhere); the separate "Finding Us" venue cards are removed. Back-to-envelope seal now carries the SA logo. Architect-confirmed.
- RSVP backend (Firebase, number match): personal links ?i=CODE show only the invited functions; guests confirm their mobile number, answer Yes/No + guest count per function (capped at max), edit until 1 Jan 2027. Private admin page admin/ for the families (guest list, add/bulk paste, WhatsApp share, dashboard, Excel). Rules in docs/firestore.rules (admin emails still to fill in). Architect-reviewed; fixes applied.
- Polish: logo glow is now a fading light layer (smooth on older phones); one-line picture descriptions for screen readers; music hint pulses 3 times then stops. Admin: owner-managed Family accounts (up to 4) with email confirmation. Architect-confirmed.

## 23 Dec 2026 — Family accounts by invitation only
- Removed "Create my account" from /admin. Accounts are made only from the Family tab: the new person gets an email link to choose their password.
- Owner can tick "They can also add family members" (for Shahid). Such a person can add or remove ordinary family members but can't give that power to anyone.
- Rules updated (docs/firestore.rules) — must be published again in Firebase.

## 24 Dec 2026 — Guests choose their own number
- Host asked not to set a guest count. Removed "Most guests allowed" from the admin page, guest cards, bulk paste (old sheets with a number column still paste) and the Excel export.
- Guest form: "How many guests?" starts at 1, guests can go up to 50 (a safety limit only).
- Dashboard: guests coming per function, plus invitations said yes / waiting / said no.
- Rules updated (fnOk no longer uses maxPax) — must be published again.

## 24 Dec 2026 — Wording, hashtags, Nikah title font (architect-confirmed)
- Countdown: "Counting Down" / "To Our Forever" / timer / "Until Shahid & Aafreen Say Qubool Hai" (kerning off so QUBOOL reads plainly). Hashtag removed from countdown.
- Hashtags at the foot of cards: #AAFlatoonSHAadi (Haldi, Sangeet), #AAFIciallySHAHID’s (Nikah, Reception).
- Nikah sentence: "Request the honour of your presence as they embark on their sacred journey of marriage." 12px, #6B6458.
- RSVP: two new lines (600 weight, .12em).
- Nikah title in Imperial Script (names font), clamp(48px,14.5vw,56px); the Q alone in Cormorant Garamond italic so it reads as a Q.

## 24 Dec 2026 — Flicks stop at each section (architect-confirmed)
- Phone flicks no longer glide past the scratch cards or countdown: the glide is caught 140px (max 18% of screen) before the next section top and eases in over 320ms (cubic-bezier(.22,.61,.36,1)). Instant stop under reduced motion. Scratching never arms it; a new touch cancels the ease.

## 24 Dec 2026 — RSVP form on every link
- Plain link now shows the RSVP form too: the guest types their number, it's looked up in a new number index (phones/{hash} → code), and they see only their own functions.
- Admin writes/removes the index with each guest; guests saved before today are indexed automatically the next time a family member opens /admin.
- The couple's RSVP wording now stays above the form on personal links too. Rules: new phones/{hash} block — must be published again.

## 24 Dec 2026 — Scratch cards + countdown as one page card (architect-confirmed)
- #cards and #countdown wrapped in #intro: same card look as the functions, at least one screen tall (not on screens under 700px tall), divider between, "Until… Qubool Hai" balanced on two lines.
- Snap points: hero, #intro (16px margin showing), each function, RSVP. Computer: a wheel/trackpad swipe now stops at the next section and eases in; the rest of the swipe is held back. Settle never pulls the page backwards.

## 24 Dec 2026 — Open items cleared (architect-confirmed)
- Bismillah corrected to the full phrase (اللَّهِ added), kept on one line on narrow phones (32px → 25px at 320px; /9.6 tried on paper — would overflow at 320px, kept /10).
- Hero date fitted to 70% of the hero width on large-text phones, one line.
- Haldi throw waits until 80% of the picture is on screen.

## 24 Dec 2026 — Trying a new song (client's choice)
- Music: "Jahaan" by Lost Stories (YouTube I_FOdK8C8dE), 0:29 to 1:02 on a loop with a 0.8s fade at each turn. If YouTube won't allow it on other sites, it falls back to the earlier song (ETtWBMu7x08). To go back for good: swap the two entries in SONGS in assets/music.js.

## 25 Dec 2026 — Feed-style page snapping on phones; gentle music start (architect-confirmed)
- Phones/tablets: browser's own snapping (mandatory) on an invisible stop rail: each page 12px from the top (stop-always), in-between stops every 0.8 screen on long cards, end stop. Off on the envelope and while filling in the RSVP. Computers keep the wheel/trackpad catching. Old JS stays as the fallback for phones before iOS 16.
- Music: starts at 0:27 rising over 2.5s (1.2s after a pause), loop 0:29–1:02 with 1.2s fades.

## 25 Dec 2026 — Bismillah on the envelope (architect's values)
- "Bismillahir / Rahmanir Raheem" in Imperial Script, two lines inside the top flap above the SA monogram: min(8.4cqw,40px), #5E3A0E, pressed-in highlight. Fades in 0.3s after load, then the "Tap to open" wand starts (1.2s); fades out with the monogram on tap.

## 25 Dec 2026 — Styled envelope Bismillah; readable names (architect)
- Envelope Bismillah: framed cream label with fine gold border and keyline, diamond ornament on top, two lines of Pinyon Script in dark-edged gold foil, staged entrance (panel, ornament, line 1, line 2) then one gleam; SA monogram scales and sits lower to stay clear.
- Names: Imperial Script kept, but the S and A capitals now come from Great Vibes (Imperial's A read as "H"); deeper brown #4A2612 with a 1px stroke; clamp(36px,10.4vw,42px); fit limit 70% with multi-pass fit. Same capitals on the Nikah card names.

## 25 Dec 2026 — Smaller Bismillah label, no overlaps (architect)
- Label font 6.4cqw (never under 22px), padding .46em .62em .34em, radius 14px, top 6.5%: fully inside the top flap's V with room to spare on 320–1280px screens, clear gap above the SA logo.

## 25 Dec 2026 — Envelope Bismillah writes in gold and glows (architect)
- Line 1 wipes in left to right 0.45–1.55s, line 2 1.65–3.05s, with a glowing gold pen tip; then a warm gold glow blooms and breathes slowly while waiting. Wand waits 3.1s (and for data-writing). Back to envelope writes again. Reduced motion: shown at once, no glow.

## 25 Dec 2026 — Envelope Bismillah: option A chosen (no box, gold foil on the paper)
- Framed panel removed; soft cream fade behind the words so the leaves don't fight them; diamond ornament inline above. Writing-in and glow unchanged.
