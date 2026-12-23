# RSVP and family admin: design notes
Mock-ups:
- `rsvp-flow.png`: guest steps 1–3 and the version shown when a link has no code.
- `admin.png`: sign-in, guest list, add/edit a guest, dashboard.

Both are 1080 px wide at 2x, with phones shown at 375 px.

## Shared look
| Item | Value |
|---|---|
| RSVP card | Today's card stays the same: the photo frame with the inner panel #F6DFB8, radius 12, padding 18/16. "Will you join us?" stays the existing picture, 240 px wide, darkened 20% |
| Greeting | Imperial Script 34 px, #7A4A26: "Dear Rahul & family" (the name comes from the guest list) |
| Function names in forms | Pinyon Script 28 px with the gold foil used on the titles (#7F5A1A → #A47624 → #B8893A → #C9A24A) |
| Labels | Montserrat 600, 12 px, .12em, all capitals, #5E3A0E |
| Helper text | Montserrat 12.5 px, #6B4520 |
| Text boxes | 52 px tall, white, 1.5 px #C39A3B border, radius 12, typed text 18 px #2B241D. The "+91" box is #FBF3E2 |
| Main button | 52 px tall, fully rounded, gradient #A47624 → #8C651F, white Montserrat 700, 13 px, .2em capitals |
| Second button | Same size, clear background, 1.5 px #C39A3B border, text #8C651F |
| Yes/No switch | 44 px tall, 1.5 px #C39A3B border; the chosen side is #8C651F with white text |
| Guest counter | 44 × 44 px "−" and "+" buttons, number 18 px; "+" fades to #CDBF9F at the limit |
| Error | Box border #B3261E plus a soft red ring. Message box #FBE9E7 with a #E8B4AE border, text #7A1F17, 13 px |
| Status colours | Attending #2E6B3A, not attending #8A3A2E. Admin chips: Invited #EFE7D6 / #5C564B, Replied #DFF0E1 / #1F5B2C, Not coming #F8E1DD / #7A1F17 |
| Tap areas | All at least 44 px; the admin list buttons are 40 px tall and full width |

## Guest flow (on the invite, replacing today's RSVP card content)
**Personal link `?i=CODE`.** The code is random (8 letters or digits), not the phone number. The link brings up the name greeting, and only the invited functions appear on the scratch cards, the event cards, the countdown (to their first function) and the RSVP.

1. **Step 1: enter mobile number**
   - Heading: "We would love to have you there". Then "Will you join us?", the greeting, and a 3-step progress bar (26 × 3 px marks, #A47624 when done, #E2CFA4 when not yet).
   - Label "Your mobile number". The +91 is fixed; the box takes 10 digits and opens the number keypad.
   - Help line: "Use the number this invitation was sent to." Button: "Continue".
   - If the number doesn't match: "We couldn't find this number on your invitation. Please check it, or call +91 77210 44555 and we'll help." Tapping the number calls it.
   - After 5 wrong tries: "Please wait 10 minutes and try again."
   - Footer: "Please reply by 1st January 2027".
2. **Step 2: attending and guests**
   - Heading: "Will you be joining us?"
   - One card per invited function: the name, plus date and time in 10.5 px capitals #6B6458 (for example "23 JAN · 10:30 AM").
   - A Yes/No switch; nothing is chosen at the start.
   - When Yes is chosen, a guest counter appears: "Guests (up to 4)". It starts at 1 and stops at the guest's maximum.
   - "A message for the couple (optional)": up to 300 characters, Playfair italic placeholder "Write your wishes…".
   - Button: "Send my RSVP". Note below: "You can change your answer until 1st January 2027."
   - The button stays inactive until every function has a Yes or No.
3. **Step 3: thank you**
   - A 56 px gold tick, then "Thank you, Rahul" in Pinyon 34 px foil, then "WE CAN'T WAIT TO CELEBRATE WITH YOU".
   - A summary with one line per function, for example "Attending · 4 guests" / "Not attending".
   - Button: "Edit my RSVP". It goes back to step 2 with the answers filled in, and asks for the mobile number again if it is a new visit.
   - "With love, Shamsha & Mehboob Jeena".
   - After 1 Jan 2027 the edit button is replaced by the line "Changes? Call +91 77210 44555".
4. **No code, or a wrong code**
   - All four functions show, as today. No form.
   - A 48 px "Call +91 77210 44555" button and "PLEASE RSVP BY 1ST JANUARY 2027".

## Family admin (`/admin`, private, mobile-first, also works on a laptop)
- **Sign in**
  - Email and password. Only accounts the host creates can sign in, and the page is hidden from search engines.
  - Copy: "Family RSVP desk"; "Only family members added by the host can sign in. Forgot password? We'll email a reset link."
- **Guest list**
  - A search box ("Search name or number").
  - Filter chips by function (All, Haldi, Sangeet, Nikah, Reception) and by status, each with its count. Chips are 34 px tall; the chosen chip is #8C651F.
  - Each guest card shows the name (15 px bold), +91 number and note, a status chip, and function tags (for example "Haldi · 4", "Sangeet ✗").
  - Three buttons per guest:
    - **WhatsApp** (#1F8F4E) opens a chat to that guest's number with this message ready to send: "Dear Rahul & family, with great joy we invite you to celebrate Shahid & Aafreen's wedding. Your invitation: <link>. Please RSVP by 1st January 2027." The host still presses Send.
    - **Copy link**.
    - **Edit**.
  - A floating "+ Add guest" button in the corner, 52 px tall.
- **Add or edit a guest**
  - Fields: name on the invitation; mobile number (+91, checked for 10 digits and for duplicates); most guests allowed (counter, "Including themselves"); invited to (four tick boxes, 44 px); note ("only the family sees this"). Button: "Save guest".
  - Edit adds "Delete guest", which asks to confirm first.
  - **Bulk add:** paste rows straight from Excel, with the columns Name, Mobile, Max, Functions (H, S, N, R), Note. Every row is checked and shown for review, with any problems flagged, before anything is saved.
- **Dashboard**
  - Counts are people, not invitations.
  - One card per function: "96 coming of 180 invited", with an 8 px bar in three parts: coming #2E6B3A, waiting #E2C478, not coming #B9735F.
  - "Download Excel" saves one sheet per function plus a full sheet of guests, numbers, answers and messages. The numbers update live.

## Rules the backend must follow
- A guest can only read their own invitation, through the code. The mobile number is checked on the server and is never sent to the page.
- Only signed-in family accounts can see the guest list.
- Guest counts are limited to the guest's maximum on the server too, not just on the page.
- Replies close automatically after 1 Jan 2027.
- If someone types a wrong number 5 times, they wait 10 minutes before trying again.
