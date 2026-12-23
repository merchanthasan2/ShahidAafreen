# RSVP backend plan (Firebase, number-match check)

Status: planned, not built. The owner approved the Firebase backend with a number-match check (no OTP) on 23 Dec 2026.

## What it does
- The families sign in to a private admin page and add guests: name, mobile, max pax, invited functions and a note.
- Each guest gets a personal link: `https://<site>/?i=CODE`. CODE is 8 random letters and digits, so it can't be guessed.
- The invite shows only that guest's functions: scratch cards, event cards, the countdown to their first function, and the RSVP options.
- To RSVP, the guest enters their mobile number. It must match the number on their invite.
- For each function the guest chooses Yes or No and a guest count, at most their max pax. They can edit until 1 Jan 2027.
- The admin dashboard shows totals per function and the pending replies, and can export to Excel.
- A link without a code shows all four functions and the phone number only (as today).

## Firebase setup (the owner does this, in his own Google account)
- Project: shahid-aafreen.
- Firestore: production mode, location asia-south1 (Mumbai).
- Authentication: Email/Password, with one user per family admin.
- A web app config is pasted into `assets/firebase-config.js`. This config is public by design; the security comes from the rules below.

## Data
| Collection | Who can read | Who can write | Fields |
|---|---|---|---|
| `invites/{code}` | anyone, by its exact code (no listing) | admins | name, functions[], maxPax, note, createdAt |
| `invitePrivate/{code}` | admins only | admins | phoneHash = SHA-256 of "SA27:" + 10-digit number, phone (shown to admins) |
| `rsvps/{code}` | anyone, by its exact code (no listing) | the guest, only if `phoneHash` matches; admins | phoneHash, answers{fn:{coming:bool,count:int}}, message, updatedAt |
| `admins/{uid}` | admins | set up once by hand | email |

## Security rules (outline)
- Listing `invites` and `rsvps` is denied to the public. Anyone can only `get` the one document whose code they already have.
- A guest's write to `rsvps/{code}` is allowed only when all of these hold:
  - `request.resource.data.phoneHash == get(/invitePrivate/{code}).data.phoneHash` (the rules can read this private document even though the guest can't);
  - every answered function is in `invites/{code}.functions`;
  - each count is between 0 and `maxPax`;
  - the request time is before 2027-01-02.
- Everything under `invitePrivate` and `admins` can be read and written only by signed-in users listed in `admins`.

## Honest limits
- A forwarded link can still be opened by someone else. The number match protects the RSVP, not the viewing.
- Number match is not OTP. Someone who knows the guest's number and has their link could RSVP for them. An SMS OTP can be added later (Firebase Blaze plan).

## Pages
- `index.html`: reads `?i=`, filters the functions, and hosts the RSVP flow inside the RSVP card.
- `admin.html`: sign-in, guest list, add/edit, bulk paste, WhatsApp share, dashboard, Excel export. Not linked from the invite, and set to `noindex`.
