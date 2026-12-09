# TREK for Dopame OS

[中文](README.md) | English

> Status: migration finished, waiting for the organisers' review. `acdev check` and `acdev build` (acdev 1.2.3-ces.7, the organizers' CES build) pass, and the 15 end-to-end tests pass twice in a row in the real runtime (see "End-to-end tests").

[TREK](https://github.com/liketrek/TREK) as a Dopame app. TREK is a self-hosted trip planner: create trips, put places on days, keep bookings and a budget, make packing lists, and edit together (or in two windows) with every change visible to the others at once. What runs here is TREK's whole server (NestJS + MikroORM), not a rewrite. The data stays on this computer: no sign-up on the internet, no Docker.

## The original project

| | |
|---|---|
| Project | TREK, self-hosted collaborative trip planner |
| Version | [`v5.2.2`](https://github.com/liketrek/TREK/releases/tag/v5.2.2), commit `a4446f16` |
| Submodule | `upstream/` points at that commit and is not changed; every change is in `patches/` |
| License | AGPL-3.0 (`LICENSE`, copied unchanged from TREK). The patches, page scripts and tests of this repository are published under the same license |

## How to install

```sh
git clone --recursive https://github.com/0x00-Migration/app-trek-Yyuan-J.git
cd app-trek-Yyuan-J
bun install --frozen-lockfile
acdev build          # writes .acde/, no network, no Node.js
acdev install        # installs into Dopame OS
```

Open the app and use it; there is nothing to install, configure or type. On the first start the page asks you to "Create admin account": the first account you make is the administrator. There is no preset random password.

The server and the pages are built and committed in `trek/` and `web/` (about 60 MB together), so `acdev build` does not need TREK's source. To build them again from the source (Bun, Node.js, git and a network for the dependencies; about 8 minutes):

```sh
node scripts/build.mjs          # upstream/ + patches/ → trek/ and web/
```

## What was changed, and why

### How the app is made

| Part | File | What it does |
|---|---|---|
| Pages | `web/` (built by `scripts/build.mjs`) | The build of TREK's client (React + Vite) plus four scripts from `src/page/`. The config has `"public": "web"` and `"entry": "web/index.html"` |
| Server | `trek/server.cjs` (built by `scripts/build.mjs`) | TREK's server and every package it uses, bundled into one file with esbuild (about 17 MB) |
| Data files of the server | `trek/server/assets/` | The airport table, the world map borders and the other files the server reads while it runs |
| Backend entry | `src/server.js` | Sets the environment so that the server writes into `ACDE_APP_DATA`, then starts `trek/server.cjs` |
| SQLite adapter | `src/shims/better-sqlite3.js` | The `better-sqlite3` interface TREK uses, on Bun's own `bun:sqlite`; the bundler puts it in place of the package |
| Waiting for the backend | `src/page/dopame-boot.js` | The page is a static file and shows at once when the window opens; the backend needs a few seconds the first time (it loads the server and sets up the database). The build turns TREK's entry script into a "to start" script; this one starts it when `/api/health` answers, and until then the page says "TREK is starting…" |
| Agent actions | `src/page/dopame-actions.js` | 22 actions, answered through `acde:actions` |
| New features | `src/page/dopame-tools.js` | The "Trip tools" button in the tab row at the upper right of every trip page, four new features |
| Shared logic | `src/page/dopame-core.js` | Calls to TREK's REST API, the algorithms of the four new features, the in-page confirm dialog, external links and the second window |
| Action list | `scripts/actions.mjs` | The names, descriptions and parameters of the actions live only here; it generates `actions` in `acde.config.jsonc` and the table below |

The pages are static files of the package, not sent by the server while running: a page in Dopame can only load ES modules that are files of the package (a module sent by the backend fails with `module … is not a local file`). The server answers `/api`, `/ws` (WebSocket), `/uploads` and the deep links of the single-page app.

### Patches (`patches/`, applied to `upstream/` in order)

| Patch | What it changes | Why |
|---|---|---|
| 0001 | The data (database, keys, uploads, logs) goes to `TREK_DATA_ROOT`, the app's data folder; migrations and seeders are listed in code; no random admin is made; session cookies always have an expiry | The install folder is read-only. The server used to scan `dist/db/migrations` at run time for its 348 migrations; as one file it has no such folder, so `scripts/gen-lists.mjs` writes the list. The Docker version prints a random admin password into the log, and nobody reads a log in a window, so the first account registered becomes the admin (TREK already treats registration that way). The web view drops cookies without an expiry when the page is loaded again, which would sign the user out on every reload |
| 0002 | No PWA (service worker, the 60 MB precache list); the interface languages are seven: en, zh, zh-TW, ja, de, fr, es | The runtime's web pages have no service workers. Each language is a 1.4 MB chunk of page code, and 28 of them were half of the package |
| 0003 | The login page's store is reachable as `window.__trekAuth` | The agent's `sign_up`, `sign_in` and `sign_out` sign in through it, the same way as a click on the login page, so the window follows with no reload (a reload loses the cookies of a test session and ends the next action that is on its way) |
| 0004 | The "what's new" notice is not requested | It is a full-window card about the TREK project's phone apps and donations, shown on every fresh data folder over the first page. Security and maintenance notices are still fetched |
| 0005 | The five questions TREK asked with `confirm()` (empty the file trash, delete a file for good, clear the packed items, remove a journey contributor, delete a user) are asked in a dialog of the page | The web pages of Dopame have no browser dialogs: `confirm()` answers false at once, so these buttons did nothing |
| 0006 | Names for the password eye of the login page and the emoji and send buttons of the trip chat | These three icon buttons had no name, so the agent (and a screen reader) saw only "button" |
| 0007 | The raster map fallback asks the app's own server for tiles: `/dopame-tiles/{z}/{x}/{y}.png` | The runtime's web view cannot read OpenStreetMap tile bodies to the end ("payload reached EOF"), so the tiles stayed empty and the map was plain grey; `tile.openstreetmap.de` is not used any more |
| 0008 | A new tile proxy, `server/src/nest/platform/dopame-tiles.ts`, with a disk cache | The app's server fetches tiles from `tile.openstreetmap.org` with a proper User-Agent, checks the PNG header, stores them in `tile-cache/` in the app data folder (no network needed the next time) and answers 502 when the fetch fails |

### Programs shipped and how they talk

| Part | How it ships | Communication |
|---|---|---|
| Backend (runs on Bun; the whole TREK server as one file) | `backend.entry: "src/server.js"`, `backend.files: ["trek"]` | The server calls `listen(3000)`, which the runtime turns into the app's own socket. The page uses `fetch` / XHR on `/api/...` and a WebSocket on `/ws` for the live updates |

No other program, no service to install. Memory: the app sets `heapMb: 1024` in `acde.config.jsonc`; the sandbox memory cap is 4 × heapMb, which is 4 GiB (FAQ Q19; 1 GiB without it). The database is SQLite (`bun:sqlite`), the file is `data/travel.db` in the app's data folder.

### What was left out

- The `wiki/` folder (the in-app help pages) is not shipped; the help pages are fetched from GitHub when there is a network.
- The map's region borders (Atlas second-level divisions, 28 MB) are not shipped; the world map (country borders) is.
- The AI reading of PDF bookings (`pdf-parse`, which needs `DOMMatrix` and a native canvas) and the native program of the KItinerary mail parser are not shipped; those two features do not work, adding a booking by hand does.
- The videos and screenshots of the help pages (`help-media`, about 120 MB) are not shipped.

## Core functions and how to check them

1. **Register, sign in**
   - The first start shows "Create admin account": user name, e-mail, password → "Create account"; "My trips" opens.
   - Sign out from the avatar at the top right, then sign in with the e-mail and password.
   - Check: `/api/auth/me` answers this account with the administrator role.
2. **Create a trip, add places to it**
   - On "My trips" press "New trip", fill the title → "Create new trip", open the trip card.
   - On the left press "Add place/activity", fill name, latitude, longitude → "Add". The place is in the place list and on the map.
   - Check: `/api/trips/<id>/places` has the place with its coordinates.
3. **Record a booking and a budget item**
   - In the trip press "Bookings" → "Add manually", fill the title and the confirmation code → "Add".
   - Press "Budget" → "Add expense", fill the name and the amount → "Add expense".
   - Check: both tabs show the new entries and the budget total changes.
4. **Two windows edit one trip and see the changes live**
   - Window A shows a trip. Press the "Trip tools" button in the tab row at the upper right, then the "Open in new window" icon button in the title bar (the agent can call `open_trip_in_new_window`): the second window opens on the same trip.
   - In window B add a place or an expense.
   - Check: window A shows it within a few seconds with no reload (WebSocket), and the other way round.

## New features

All four are in the "Trip tools" panel (button in the tab row at the upper right of a trip page) (four tabs), each with a UI, an agent action and end-to-end tests.

1. **Budget guard**: sets a ceiling for what the trip may cost (in the trip's currency). It shows what is spent, what is left, the percentage of the line, the share per category and what a day may cost; a warning from 80 %, an alarm over the line. When another window (or the agent) records a new expense, the panel refreshes by itself within seconds. The line is kept with the account's settings, so two windows share it.
   - Check: record 800 of expenses in a trip → Trip tools → "Budget guard", enter 1000 → "Save red line": it shows "Spent 800 / 1000 CNY (80%)" and the yellow warning; record 400 more: "Over the red line!" and "Over by 200 CNY".
   - actions: `budget_guard` (read-only, shows the state), `set_budget_cap` (sets the red line, overwriting the current one)
2. **Place import**: paste a list of places from notes or a chat and add them all at once. One place per line, "name | lat, lng | day 2 | note", the last three optional and in any order; a place that is already in the trip is skipped, a line with coordinates out of range is pointed out.
   - Check: Trip tools → "Import places", paste `浅草寺 | 35.7148, 139.7967 | 第1天`, `东京塔 | 35.6586, 139.7454 | day 2 | 傍晚去` and `上野公园` → "Import places": the place list has three places, 浅草寺 on day 1, 东京塔 on day 2 with the note.
   - action: `import_places`
3. **Smart packing**: choose the kind of trip (abroad, beach, hiking, winter, with children, business) and get a packing list for the length of the trip (underwear and socks per day, at most one week), without repeating what is already in the list, added to the trip's packing list with one click.
   - Check: a 5-day trip → "Smart packing", tick "Abroad" and "Hiking": the preview has "Passport (valid 6+ months) × 1" and "Underwear × 5" → "Add to packing list": the trip's list tab has the items; the preview then says "Will add 0".
   - action: `suggest_packing`
4. **Day pace check**: for each day the number of stops, the walking distance (straight lines between the places' coordinates), the hours (time at the places plus walking at 4.5 km/h), flags for empty, crowded (more than 6 stops), too long (over 11 hours) and far apart (over 30 km) days, and for bookings of one day whose times overlap. Each day gets a shorter order of its stops (nearest neighbour) that one click applies.
   - Check: a day with 4 places ordered north, south, north, south → "Day pace check": the day shows how many km can be saved → "Sort by shortest route": the order becomes north, north, south, south and the distance gets shorter.
   - actions: `check_day_pace` (read-only, the check), `optimize_day` (applies the shorter order, replacing the current order of that day)

## What the agent can call (actions)

`acde.config.jsonc` declares 22 actions, answered by the page through `acde:actions`. Each does what the same click in the window does: through TREK's own API as the account that is signed in in the window, so this window and the other windows show the result at once. A parameter marked `*` is required; `tripId` is a trip number from `list_trips`.

The "Changes or deletes data" column says which actions delete or overwrite existing data. Three say "Yes": `delete_trip` (deletes the whole trip), `set_budget_cap` (overwrites the current red line) and `optimize_day` (replaces the current order of the stops of a day). They carry `"destructive": true` in `acde.config.jsonc`, and when the agent calls one Dopame stops at a system confirm dialog first (FAQ Q22). The other actions only read or only add, and run directly; `budget_guard` and `check_day_pace` are read-only, and their changing halves are the separate `set_budget_cap` and `optimize_day`.

<!-- actions -->
| Action | What it does | Changes or deletes data | Parameters (* required) |
| --- | --- | --- | --- |
| `get_session` | Who is signed in in this window: username, e-mail and role; and whether the app has any account yet. | No | (none) |
| `sign_up` | Create an account and sign in. The first account of the app becomes its administrator. | No | `username`*, `email`*, `password`* |
| `sign_in` | Sign in with an e-mail address and password. | No | `email`*, `password`* |
| `sign_out` | Sign out of this window. | No | (none) |
| `list_trips` | The trips of the signed-in account: id, title, dates, number of days and places. | No | (none) |
| `create_trip` | Create a trip with a title and either dates or a number of days. | No | `title`*, `description`, `start_date`, `end_date`, `days`, `currency`, `open` |
| `open_trip` | Show a trip in the window, as a click on its card does. | No | `tripId`* |
| `delete_trip` | Delete a trip with its days, places, bookings and budget. This cannot be undone. | Yes: deletes the whole trip with its days, places, bookings and budget | `tripId`* |
| `get_trip` | A trip as a whole: its days with their places, the bookings and the budget total. | No | `tripId`* |
| `add_place` | Add a place to a trip, optionally on a day (day number, 1 is the first). | No | `tripId`*, `name`*, `lat`, `lng`, `address`, `notes`, `day` |
| `list_places` | The places of a trip with the day each one is planned on. | No | `tripId`* |
| `add_booking` | Record a booking (hotel, flight, train, restaurant, activity ...) of a trip. | No | `tripId`*, `title`*, `type`, `status`, `confirmation_number`, `time`, `end_time`, `location`, `notes`, `day` |
| `list_bookings` | The bookings of a trip. | No | `tripId`* |
| `add_budget_item` | Record a budget item (an expense) of a trip. | No | `tripId`*, `name`*, `amount`*, `category`, `note` |
| `list_budget` | The budget items of a trip with the total and the amount per category. | No | `tripId`* |
| `open_trip_in_new_window` | Open the trip in a second window of the app: the two windows edit the same trip and show each other’s changes live. | No | `tripId`* |
| `budget_guard` | Budget guard (new feature): the red line of the trip, how much is spent, what is left, the share per category and a warning near or over the line. Changes nothing; set_budget_cap sets the red line. | No | `tripId`* |
| `set_budget_cap` | Budget guard (new feature): set the red line of the trip in the trip currency; 0 removes it. It overwrites the red line the trip has now. Returns the same report as budget_guard. | Yes: overwrites the red line the trip has now (0 removes it) | `tripId`*, `cap`* |
| `import_places` | Place import (new feature): add many places from lines of text, "Name \| lat, lng \| day 2 \| note"; places already in the trip are skipped. | No | `tripId`*, `text`* |
| `suggest_packing` | Smart packing (new feature): a packing list for the length of the trip and the chosen kinds of trip; with apply it is added to the trip’s packing list (items it has already are skipped). A kind of trip that does not exist is an invalid_args error that lists the kinds there are. | No | `tripId`*, `scenarios`, `apply` |
| `check_day_pace` | Day pace check (new feature): for each day the number of stops, the walking distance, the hours, flags for empty, crowded, long or far days and booking clashes, and a shorter order of the stops. Changes nothing; optimize_day applies the shorter order. | No | `tripId`* |
| `optimize_day` | Day pace check (new feature): reorder the stops of one day into the shorter order check_day_pace shows. It replaces the order the day has now. Returns the check_day_pace report after the change, with what was applied. | Yes: replaces the current order of the stops of that day | `tripId`*, `day`* |
<!-- /actions -->

With wrong parameters (a trip that does not exist, a `day` beyond the days of the trip, a negative amount) the answer is the error `invalid_args`, `not_found` or `rejected` (a refused sign-in) with the reason. Without an account, the actions that need one answer `not_signed_in`.

### How to test each action (for the agent's review)

Call them in order on a freshly installed app. The end-to-end test `the action table of the README holds, step by step` follows this table.

| Step | action | Function | Parameters | Expected |
|---|---|---|---|---|
| 1 | `get_session` | register / sign in | `{}` | `signedIn` is `false`, `hasAccounts` is `false` |
| 2 | `sign_up` | register / sign in | `{"username":"ada","email":"ada@example.com","password":"Passw0rd-Trek1"}` | `user.role` is `admin`, the window shows "My trips" |
| 3 | `get_session` | register / sign in | `{}` | `signedIn` is `true`, `user.username` is `ada` |
| 4 | `create_trip` | create a trip | `{"title":"Kyoto Autumn","days":4,"currency":"CNY"}` | returns `trip.id`, `trip.days` is `4` |
| 5 | `list_trips` | create a trip | `{}` | one trip `Kyoto Autumn` |
| 6 | `add_place` | add a place | `{"tripId":<id from 4>,"name":"Fushimi Inari","lat":34.9671,"lng":135.7727,"day":1}` | `day` is `1` |
| 7 | `add_place` | add a place | `{"tripId":<id>,"name":"Kinkaku-ji","lat":35.0394,"lng":135.7292,"day":2}` | `day` is `2` |
| 8 | `list_places` | add a place | `{"tripId":<id>}` | two places, on days 1 and 2 |
| 9 | `open_trip` | create a trip | `{"tripId":<id>}` | the window shows the trip's planner with the two places in the list |
| 10 | `add_booking` | booking | `{"tripId":<id>,"title":"Cross Hotel","type":"hotel","confirmation_number":"CH-77","time":"2027-03-01T15:00","day":1}` | `booking.status` is `confirmed` |
| 11 | `list_bookings` | booking | `{"tripId":<id>}` | one booking |
| 12 | `add_budget_item` | budget | `{"tripId":<id>,"name":"Okonomiyaki","amount":120,"category":"food"}` | returns the item |
| 13 | `add_budget_item` | budget | `{"tripId":<id>,"name":"Subway pass","amount":60.5,"category":"transport"}` | returns the item |
| 14 | `list_budget` | budget | `{"tripId":<id>}` | `total` is `180.5`, `byCategory` is `{food:120, transport:60.5}` |
| 15 | `get_trip` | the whole trip | `{"tripId":<id>}` | `days` has 4 days, one booking, `budget.total` is `180.5` |
| 16 | `set_budget_cap`, then `budget_guard` | new: budget guard | `{"tripId":<id>,"cap":200}`; then `{"tripId":<id>}` | both give `spent` `180.5`, `percent` `90`, `status` `warning` |
| 17 | `import_places` | new: place import | `{"tripId":<id>,"text":"Nishiki Market | 35.005, 135.765 | 第3天\nGion | 35.0037, 135.7788"}` | `added` has 2 places, Nishiki Market on day 3 |
| 18 | `suggest_packing` | new: smart packing | `{"tripId":<id>,"scenarios":["abroad","family"],"apply":true}` | `added` lists the new items (more than 15), the trip's packing list has them; `"scenarios":["moon"]` is the error `invalid_args` and its message says `must be one of abroad, beach, hiking, winter, family, business` |
| 19 | `check_day_pace`, then `optimize_day` | new: day pace check | `{"tripId":<id>}`; then `{"tripId":<id>,"day":1}` | `days` has 4 entries, each with `stops`, `km`, `totalHours`, `flags`; `optimize_day` answers `applied.day` `1` and `days` still has 4 entries |
| 20 | `open_trip_in_new_window` | two windows | `{"tripId":<id>}` | a second window opens in Dopame on this trip; the single-app session of `acdev test` cannot open one and answers with an error that gives the reason |
| 21 | `sign_out` | register / sign in | `{}` | the window is back at the sign-in page |
| 22 | `sign_in` | register / sign in | `{"email":"ada@example.com","password":"Passw0rd-Trek1"}` | the window is back at "My trips" |
| 23 | `delete_trip` | clean up | `{"tripId":<id>}` | `list_trips` is `[]` |

### The system agent can operate the UI

The agent works through the roles and names in the page's semantic tree (names below are for the English interface; the interface follows the system language):

- Start-up: until the backend is up, "TREK is starting…" on the page is a `status`.
- Create account / sign-in page: the username, email and password text boxes have names (their placeholders are `admin`, `your@email.com`, `••••••••`); **Create Account** and **Sign In** are buttons; the password show/hide icon button has a name (patch 0006).
- "My Trips" is a `heading`; **New Trip** is a button; in the new-trip `dialog` the title is a text box and **Create New Trip** is a button.
- Trip page: **Plan / Bookings / Budget** are buttons; **Add Place/Activity** is a button, and in its dialog **Name / Latitude / Longitude** are text boxes and **Add** is a button; every place in the list is an `option` named after the place; **Add manually** and **Add Expense** are buttons, and in the expense dialog "What was it for" and the amount are text boxes.
- Trip tools: **Trip tools** in the tab row is a button; it opens a `dialog` of the same name holding a `tablist` whose four features are `tab`s, and each page is a named `tabpanel`; the budget red line is a number box (`spinbutton`) with a **Save red line** button, and the share of the red line already spent is a `progressbar` (with `aria-valuenow`); the import box is a text box named "One place per line" with an **Import places** button; in smart packing the trip types are checkboxes (Abroad, Hiking, …) with an **Add to packing list** button; each day card in the pace check has a **Sort by shortest route** button. The "open in a new window" and "close" icon buttons in the title bar have names.
- The in-app confirm box (replacing `confirm()`) is an `alertdialog` named "Please confirm", with confirm and cancel buttons.
- The emoji and send buttons of the trip chat have names (patch 0006).

The end-to-end tests use these same names (`e2e/` finds controls by role and name, never by pixel position). The map is made of tiles and its markers have no names; to read or change places the agent uses actions such as `list_places` and `add_place`.

## End-to-end tests

The tests in `e2e/` run in the real runtime, each from an empty data folder (so each also covers the first start: the migrations, the first administrator):

| File | Test | What it checks |
|---|---|---|
| `core.e2e.ts` | 1. register, sign out, sign in | The first account (administrator) is made in the UI; after signing out, the e-mail and password sign in |
| | 2. create a trip and add a place | A trip is created in the UI, opened, and a place with coordinates added; the API has it |
| | 3. record a booking and a budget item | A booking (with a confirmation code) and an expense are added in the UI; the API has both |
| | 4. two windows, live | A second client (its own WebSocket plus the page's own requests) adds a place and an expense and this window shows them with no reload; a place added in this window's UI arrives as `place:created` in the second client's WebSocket |
| `actions.e2e.ts` | account | `get_session`, `sign_up`, `sign_out`, `sign_in`; a wrong password is refused |
| | trips and places | `create_trip`, `add_place` (with an error for day 9), `list_places`, `get_trip`, `open_trip`, `delete_trip` |
| | bookings and budget | `add_booking`, `list_bookings`, `add_budget_item` (error for a negative amount), `list_budget`, shown in the window |
| | action table | The table "How to test each action", step by step, 23 steps |
| `features.e2e.ts` | budget guard | Set the line, the warning at 80 %, the alarm after another window spends more, `set_budget_cap`, `budget_guard` |
| | place import | Five pasted lines (a duplicate and bad coordinates among them): three imported, two skipped, a place on day 1 and on day 2, shown in the planner at once; `import_places` |
| | smart packing | Tick two kinds of trip, preview, add, the preview then has 0 items; `suggest_packing` |
| | day pace check | Flags for an empty day, a crowded day and a booking clash, "Sort by shortest route" changes the order and shortens the distance; `check_day_pace`, `optimize_day` |
| `look.e2e.ts` | how the map and the tool box look (one test each at 1280x800 and 800x600) | At least one map tile image has loaded (`naturalWidth > 0`); the tool box button covers neither the map attribution nor a tab; the panel and its four tabs are inside the window, with no horizontal overflow, nothing wider than the panel, and no cover over the attribution; the screenshots go to the system temp folder, or to `LOOK_SHOTS` when it is set (see above) |
| `persist.e2e.ts` | data survives a restart | Start the app, register, add a trip, place, booking, budget item and red line, quit; start again on the same data folder: all of it is there, the account is still the administrator |

```sh
acdev test
```

No flags are needed: with the default parallel run (several files at once) all 15 tests passed twice in a row. On a computer with little free memory (under 4 GB), running several files at once can make the runtime time out on start or drop its connection; use `acdev test --workers 1` to run one file at a time.

The tests must not write files into the project folder: when `acdev test` sees a file change in the project while tests run, it rebuilds the app and reloads the pages of all running tests, and the other tests fail in the middle (after the reload the page is no longer signed in). So `look.e2e.ts` writes its pictures to the system temp folder by default. To renew the pictures in `docs/screenshots/`, run that one file alone:

```sh
$env:LOOK_SHOTS = "docs/screenshots"   # PowerShell; in bash: LOOK_SHOTS=docs/screenshots acdev test e2e/look.e2e.ts
acdev test e2e/look.e2e.ts
```

**Two windows**: the single-app session of `acdev test` has one app window and cannot open a second one. So "the other window" of core function 4 is a second client: it uses the page's own `fetch` and `WebSocket` on the same backend, which is what a second TREK window sends and receives. A real second window is opened in Dopame with `open_trip_in_new_window` (the "Open in new window" icon button in the title bar of the Trip tools).

## Screenshots

Taken by `e2e/look.e2e.ts` at 1280x800 and 800x600 (the test window opens at that size through the test's `size` option), in `docs/screenshots/` (made with the `LOOK_SHOTS` command above):

| What | 1280x800 | 800x600 |
|---|---|---|
| Trip page (map with tiles, tool box button in the tab row) | `trip-1280x800.png` | `trip-800x600.png` |
| Tool box: budget guard | `tools-budget-guard-1280x800.png` | `tools-budget-guard-800x600.png` |
| Tool box: place import | `tools-import-places-1280x800.png` | `tools-import-places-800x600.png` |
| Tool box: smart packing | `tools-smart-packing-1280x800.png` | `tools-smart-packing-800x600.png` |
| Tool box: day pace check | `tools-day-pace-1280x800.png` | `tools-day-pace-800x600.png` |

## Differences from the original

- All data is in the app's data folder; there is no Docker, no environment variables and no random password in a log; the first account registered is the administrator.
- No PWA, no service worker, no "what's new" card; seven interface languages; no help videos, region borders or PDF booking parsing (see "What was left out").
- TREK's database runs on `bun:sqlite`, not on the native `better-sqlite3`; `src/shims/better-sqlite3.js` matches the interfaces and TREK's database code is not changed.
- Links to other sites (a place's website, the maps) open in the system's browser.
- New: the four features of the Trip tools and 22 agent actions.

## Known issues

- The map tiles come through the app's own server: a place needs the network the first time and is then read from `tile-cache/` in the app data folder. The place search (Nominatim) and the exchange rates need a network too. Without a network and without cached tiles the map is blank; trips, places, bookings and the budget work as usual, and a place can be added with its coordinates.
- The red line is kept per account: another account does not see it.
- `open_trip_in_new_window` cannot open a second window in the single-window session of `acdev test`, and not in a VM on the `dopameos-20261205` image either: even for apps that declare the `open` capability (this app, agar-io-clone), the platform closes the only window and opens it again when `open` is called (a platform issue, not the app's). So core function 4 was not checked with two real windows; the live sync between two windows was checked with a second client of the same backend (see "End-to-end tests").
- Installing takes 4 commands on the development machine (clone, `bun install --frozen-lockfile`, `acdev build`, `acdev install`); once installed the app itself needs no manual setup, only creating the administrator account in the page on first start (no preset password).
- Data: closing and reopening the app keeps its data (the database, uploaded files and map cache in the app data folder). Verified in a Dopame VM (image dopameos-20261205: the data was there after quitting the app and after restarting the session). Memory: without heapMb the cap is 1 GiB, with heapMb: 1024 it is 4 GiB (FAQ Q19); this app sets `heapMb: 1024`, so the cap is 4 GiB.

## AI tools

- Kiro (Claude): read the TREK source and wrote the patches, build script, agent actions, new features, end-to-end tests and this README; a person checked the interface and the test results.

## License

AGPL-3.0, see `LICENSE`.
