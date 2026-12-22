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

Finding for REQ-003: on the inspiration site the envelope opening is a 4.8 second video file, and the main picture is a 10 second video on repeat. The scratch cards are 3 gold foil plaques in 1 row. Our build: 4 plaques in 1 row, same scratch behaviour, and an envelope opening made in code, ready to take a video later.

## Tasks
| ID | Task | Current stage | Assigned to | Plan | Build | Verify | Security | Design validation | Beta | Accept | Evidence and next action |
|---|---|---|---|---|---|---|---|---|---|---|---|
| T-001 | Rebuild the invite as one page: envelope opens in place, shows the main picture and 4 scratch cards, then the event details | Waiting for owner (page review) | Manager | The reference site is the design. The owner's words give the 2 behaviour changes | Done 2026-12-22 (Senior Engineer; Manager corrected flap, main picture text, plaque cards) | Manager check done at 375 x 812: envelope, opening, main picture, scratch by touch events, reveal all, countdown, 4 events, venues, RSVP. No console errors. Not checked: a real phone, wide screens, back-to-envelope | Moved to the pre-launch check | Moved to the phase end | Not applicable yet (no test site) | Pending | `index.html`, pictures in `preview/`. Next: owner reviews the pages |

## Proposed, not approved
- Done 2026-12-22: the 10 pictures are in `assets/` (made smaller for phones, 3.6 MB total). The page no longer loads anything from the Canva site.
- A phone link: waiting for the owner's Netlify project.
- An envelope opening video made from Shahid & Aafreen's envelope picture (the inspiration site uses a video for this).
