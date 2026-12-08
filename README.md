## Where is my loot!?
A simple tool created for gamers by gamers. Its aim is to simplify searching for items, that your WoW character can drop. Tired for looking through every dungeon's loot table? I've got you covered.

Running app: [calm-kitten-ff2f2e.netlify.app](https://calm-kitten-ff2f2e.netlify.app/) (hosted on Netlify)

Where is my loot!? is a **community fan project** for World of Warcraft players. It is not affiliated with or endorsed by Blizzard Entertainment (see [Disclaimer](#disclaimer)).

### Running locally

Game data comes from the [API](https://github.com/Amy-di-Aricci/gear-optimizer-api), so run it first (its README: local Postgres, `npm run db:seed`, `npm run start:dev` on port 3000). Then, with Node 22.18 or newer:

```bash
npm install
cp .env.example .env.local   # API_ORIGIN=http://localhost:3000
npm run dev                  # fetches the data snapshot, then starts Vite
```

`npm run dev` first runs `npm run snapshot -- --dev`, which saves the API's data to `public/data/`. If the API isn't running, it keeps the snapshot from last time, or uses the bundled one (`bundled-data/`) if there is none. Without `API_ORIGIN` at all, it always uses the bundled snapshot, so the app runs without an API. After you change data in the database, run `npm run snapshot` again; the open page picks it up within a minute or when you switch back to its tab.

### Branches

Open pull requests against `main`, which deploys to staging. Production deploys from `deploy`, which only receives release pull requests from `main`.

### Related repositories

- [gear-optimizer-api](https://github.com/Amy-di-Aricci/gear-optimizer-api): backend API (in progress). Its `docs/` folder holds the backend migration plan; the frontend part is in [docs/backend-migration.md](docs/backend-migration.md).

### License

Copyright (C) 2026 Sajgonka

The **source code** in this repository is free software: you can redistribute it and/or modify it under the terms of the **GNU Affero General Public License, version 3** (AGPL-3.0-only), as published by the Free Software Foundation. See [LICENSE](LICENSE) for the full text.

This program is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the GNU Affero General Public License for more details.

The license covers this project's own code and original assets only, such as the stat icons in `public/assets/icons` and `src/assets/icons`, which were made for this project by Sajgonka. It does **not** cover any Blizzard Entertainment content: game data, item names, icons, artwork or trademarks (see below).

### Disclaimer

Where is my loot!? is an unofficial, non-commercial community project. It is **not affiliated with, endorsed, sponsored, or approved by Blizzard Entertainment, Inc.**

World of Warcraft, Warcraft and Blizzard Entertainment are trademarks or registered trademarks of Blizzard Entertainment, Inc. in the U.S. and/or other countries. All game content shown by this tool, including item names, game data, icons and artwork, is the property of Blizzard Entertainment, Inc. and is used for informational, fan-community purposes only.
