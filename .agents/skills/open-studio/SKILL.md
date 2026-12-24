---
name: open-studio
description: Turn the sample photo studio site into the owner's own booking site. Fits the name, wordmark, colors, copy, halls, hourly prices, gear, light photos, contact details, tab titles and share image to the studio, connects database and storage, copies the halls, prices, booking questions, studio details and photos into them, prepares the admin and switches the site to live data. Use when the user sends the setup message with their studio details, asks to fit the site to their studio or another hourly space, connect a database or storage ("DB 연동해줘"), receive real bookings, edit halls, prices, gear or photos in the admin, or asks why the admin does not open or a booking was not received.
---

# Open the studio

The tables, migrations and admin already exist; only the database and storage are
not connected. What guests see now is a sample from `src/lib/sample-studio`, and
booking requests stay in their own browser. This skill makes that sample the owner's
studio, then moves it into the database so the owner edits it in the admin.

Run it from start to finish.

- The setup message with studio details, or "우리 스튜디오에 맞게 바꿔 줘": fit the site first
  (steps 1 to 3), then connect.
- "DB 연동해줘" or "스토리지 연동해줘" alone: start at step 4 with the sample as it is.
  Copying needs both resources, so say in one sentence that you will connect both.

## Check what is already done

Run only the missing steps. Never print environment values.

| Step | Done when |
| --- | --- |
| Database, storage | `list_cloud_resources` shows both `ready`, and `.env` has `DATABASE_URL` and `COMWIT_STORAGE_PUBLIC_BASE_URL` |
| Tables and sample | `pnpm seed:studio` succeeds and reports 0 new items (safe to rerun) |
| Admin account | The owner can sign in |
| Live | `list_envs` has `NEXT_PUBLIC_SITE_MODE` and the last deployment is newer |

## Steps

1. **Check what was given.** Read the message, any attached files and
   `src/lib/sample-studio/items.ts`. Note what is filled in, what is blank and what still
   says 플라토, PLATEAU or a placeholder. If the site is already live, change it in the admin
   instead of the sample files and skip to what is missing.
2. **Ask for the blanks once.** One message with everything you still need: the blank
   lines, a short Latin name for the wordmark, each hall's hourly price on weekdays and
   weekends, shortest and longest booking, people included and the most allowed, measured
   size, ceiling height and power, how long to leave before and after each booking, how many
   of each piece of gear one booking can take, refund terms, map link, owner and business
   number, a logo and photos if they have any (light photos need one fixed camera spot), bookings
   already taken elsewhere, and the admin email and password (step 9). Do not ask again for
   what was given. If the owner says to decide or leaves something open, keep the sample there
   and list it at the end. Keep working on what is already known.
3. **Fit the site to the studio.** Change every place in the table below, then open the
   home, `/halls`, `/light`, `/gear`, `/price`, `/reserve` and `/location` at 1440px and 390px,
   and check one total by hand. `grep -rniE "플라토|plateau" src public docs/brand` must find
   only the browser storage key.
4. **Say what will happen.** A database and a public file storage will be created, the
   site copied in, and switched to the real one at the end. The setup message or a request
   to connect is the approval for the remaining steps, migration included: go on without
   asking again. When you are the one suggesting it, wait for a yes.
5. **Connect.** Call `setup_database`, then `setup_storage` with `"public": true`, and run
   every returned `nextSteps`. Keep the existing schema, `src/server/db/index.ts`,
   `src/server/storage/index.ts` and `src/lib/image.ts`; do not install a generic
   scaffold over them.
6. **Create the tables.** Summarize `migrations/`, then run `pnpm drizzle-kit migrate`.
   If the database already holds other tables, stop and ask.
7. **Copy the studio.** Run `pnpm seed:studio`. It uploads the photos and registers the
   halls, prices, booking questions and studio details. The sample bookings are made
   up, so they are not copied: every open time starts free. It never overwrites what the
   owner edited.
8. **Settings.** Put these in the local `.env` and in `upsert_envs`:
   `NEXT_PUBLIC_SITE_MODE=live`, a long random `ADMIN_AUTH_SECRET` if missing, and
   `APP_URL` (the deployed address in `upsert_envs`, `http://localhost:<PORT>` in `.env`).
   Put `SITE_URL` (the deployed address) in `upsert_envs` only. Set the admin path with
   `pnpm admin:path` and register `NEXT_PUBLIC_ADMIN_BASE_PATH` too. Keep an existing
   secret, since changing it signs everyone out.
9. **Admin account.** The owner chooses the email and password. Put them in `.env` as
   `ADMIN_INITIAL_EMAIL` and `ADMIN_INITIAL_PASSWORD`, run `pnpm admin:create`, which
   removes both lines on success. Never invent or show them.
   See `src/services/admin/.ai.md`.
10. **Block taken times.** Block every booking already taken elsewhere, repairs and
   site visits in 관리자 → 시간 막기. **Do not switch to live while a time already promised
   elsewhere is still open**: ask about it by name.
11. **Check, then publish.** Locally compare the home, the timetable and the calendar with
   what you checked in step 3 (or the sample). Send one booking request, confirm it in
   관리자 → 예약, cancel it and delete it. Check that the total
   matches the owner's price list, that a closed day offers no times, and that the next free
   start leaves the preparation and cleaning time. Run `pnpm run validate` and `pnpm test`, commit, push, publish and
   open the live site.

## What to change for the studio

Use only what the owner gave. Never invent size, ceiling height, power, past clients, number
of shoots or reviews; leave out what is unknown and list it at the end.

| What | Where |
| --- | --- |
| Wordmark, Korean name, first-screen text, contact, address, business number | `studio` in `src/lib/sample-studio/items.ts`. Header, footer and guide screens follow it. The wordmark sits at the left end of the ruler and fits about ten capital letters |
| Name, tab titles, search descriptions, admin wordmark | `src/lib/seo/site-config.ts` (also the app name) and `buildMetadata` in `src/app/(app)/*/page.tsx` |
| Halls: price, weekend price, people, shortest and longest booking, hours | `halls` in `items.ts`. `minMinutes`, `maxMinutes` are minutes. `extraPrice` is per extra person per hour. Remove or add halls freely; the first one is the first screen |
| Preparation and cleaning, start interval, length unit, notice, months ahead | `booking` in `studio`. Multiples of 10 minutes. `before + after` is the gap between two bookings |
| Gear and its price | `gear`. `per: 'use'` once, `per: 'hour'` for every hour. `count` is per hall and per booking. An empty list hides the row on the home |
| Opening hours, closed days | `hours`. `12-25` repeats every year, `2027-02-08` is that day only. Ask for 설날 and 추석: they move each year |
| Light photos | `lights` of each hall: hour, text, a 21:9 and a 4:5 photo of the same view. Put the floor colour of each file in `tones.json` (average of the bottom 4 percent). One photo is enough: the ruler then has nothing to slide, so set at least two hours or remove `/light` from `menu.ts` and `tab-bar.tsx` |
| Refund terms, price note, size, power, what is included | `refunds`, `priceNote`, `specs`, `included` |
| What guests are asked | `questions` in the same file |
| Another hourly space (rooftop, party room, practice room) | `grep -rn "홀\|촬영\|찍으세요\|스튜디오" src/services src/app src/lib/sample-studio`. Prices and gaps work as they are |
| Colors | The `:root` block under "플라토 테마" in `src/app/globals.css`, the same background in `src/app/manifest.ts` and `themeColor` in `src/app/layout.tsx`. Keep text contrast at 4.5:1 or more. The first screen takes its colour from the light photos |
| Wordmark font | The `@fontsource-variable` package imported in `src/app/layout.tsx` and `.storybook/preview.tsx`, and `--font-wide` |
| Photos | `public/studio/`, with a 640px copy named `-s`. Keep each place's ratio: light 21:9 and 4:5 (`-m`), scenes and shared places 3:2, gear 1:1. Without photos, keep the sample ones that still fit and give the owner the list of what to replace |
| Favicon, app icon | Edit `docs/brand/icon.html`, open it at 1024×1024, save the screenshot and run `pnpm brand:icons <picture>` |
| Share image | Edit `docs/brand/og.html`, open it at 1200×630 and save the screenshot as `public/og.png` |

## If something fails

| What you see | What to do |
| --- | --- |
| `seed:studio` stops | Check that both resources are `ready` and the migration ran, then run it again. It continues where it stopped and skips uploaded files. |
| Photos point to an old storage | Remove `.agents/state/seed-files.json` and run it again before anything is registered. |
| "스튜디오 정보가 아직 없어요" after switching | Step 7 did not finish. Take `NEXT_PUBLIC_SITE_MODE` out, publish, finish step 7, then switch again. |
| Something did not change on a rerun | Intended: halls, questions and details the owner edited or deleted are never overwritten. Edit them in the admin. |
| A day or time is missing | Check in this order: the studio's hours and closed days, the hall's hours, 시간 막기, the shortest booking plus the gap before and after, then the notice time. |
| "그 사이 요금이 바뀌었어요" | The guest opened the page before a price changed. Reloading shows the new total. |
| Admin sign-in fails only on the live site | `APP_URL` must be the exact address the owner opens. |

## Tell the user

- What still uses the sample: photos, texts, measurements and prices the owner did not give.
- The live site looks like the one just checked, except that every time not blocked is open.
  Give the full admin address and say where things are: 예약 to confirm requests, 시간 막기 for
  repairs and bookings taken by phone, 홀과 요금 for prices and light photos, 스튜디오 정보 for
  hours, closed days, preparation and cleaning time, gear and every text.
- Nobody is notified automatically. The owner opens 예약, confirms, and calls or texts the
  guest with how to pay. There is no online payment.
- Bookings taken by phone or on another service are not synced. Block those times right away.
- Names and phone numbers are kept until the owner deletes them. The consent text promises
  one year, so delete old bookings with 개인정보까지 완전히 지우기.
- Gear is counted per hall. If two halls share one item, block or check it by hand.

## Do not

- Do not switch to live before step 7 succeeds.
- Do not edit `src/lib/sample-studio` to change a live site. Use the admin.
- Do not delete `src/lib/sample-studio` or `public/studio`: stories and tests use them.
- Do not remove the primary key of `resource_slots` or write a booking without its slots:
  it is what stops double booking.
