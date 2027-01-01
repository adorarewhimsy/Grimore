# Grimore

A private grimoire for the Samsung Galaxy S26 Ultra, dressed up as a dark Windows XP desktop.

**To put it on your phone, open the [install](install/) folder.**

![The desktop, the Wheel of the Year, a festival and a crystal](install/preview.jpg)

## What is inside

| Icon | What it does |
| --- | --- |
| Spellbook | 125 starter spells you can edit or delete, and room for your own. "Cast it" logs a casting in your journal. |
| Ingredients | Herbs, candles, oils and kitchen items, each with a picture, magical uses, element, planet, substitutes and safety notes. Linked to the spells that use them. |
| Crystals | 57 crystals, with the same details. |
| My Supplies | Tick what you own, and see which spells you can cast now, with a substitute, or not yet. |
| Deities and Paths | 104 pages on Greek, Roman, Celtic, Norse, Egyptian and other traditions, with Christian and Catholic saints, angels, psalms and prayers. |
| Ancestors | Profiles for family and pets that you fill in, a family tree, an altar log, 15 spells, 8 oils, seven card spreads, and 28 traditions for honoring the dead, mostly Italian and French, with old and newer parts marked and sources named. |
| Oils | 61 recipes by purpose, 34 essential oils with skin limits, a mixer that checks how strong a blend is, what you can make from your supplies, and a guide. |
| Journal | Dated entries stamped with that day's moon phase and sign. |
| Tarot | A diary of cards pulled from your own decks: tap pictures, type names or take a photo, then write about each card. Add your decks with your own meanings, use 49 spreads for everyday questions, moon phases and festivals or make your own, and see which cards and suits keep coming up. All 78 built-in meanings are there too. |
| Oracle | The same kind of diary for oracle decks. You add the cards and their meanings. |
| Wheel of the Year | Four wheels to spin: the classic eight, Christian, Greek and Norse. Each of the 42 festivals has its history, with ancient and modern parts marked, traditions for one person or two, spells, a to-do list and notes kept year by year. |
| Moon Phases | Tonight's moon, a calendar with the festivals, and a phase guide. Worked out on the phone. |
| Sigil Generator | Letter fusion, witch's wheel, planetary squares and bindrunes, with each step shown. |
| Sigil School | Lessons, and 49 shapes to trace with the S Pen for a score. |
| Drawing Pages | Pressure-sensitive drawing and handwriting, with symmetry and guides to trace. |
| My Pictures | Photos kept inside the app, out of your gallery. |
| Voice Notes | A recorder with a waveform. |

Themes: classic XP blue, purple, blood red and toxic green. There are also wallpapers, startup sounds and screensavers, a home screen widget, and reminders for moons, festivals and family days. The wallpaper can change with the season.

## Privacy

The app has no internet permission, so it cannot send anything anywhere. Reminders are worked out on the phone. Entries live in the app's private storage, and cloud backup is turned off. **Uninstalling the app deletes your grimoire**, so turn on the weekly backup in Control Panel, under Backup and restore.

The weekly backup copies new things to a folder you choose, such as one on a USB drive. Copies are stored under names that the gallery does not recognize as pictures. Restoring adds what is missing and leaves the rest alone. Backups are not encrypted.

Nothing you write in the app is in this repository.

## For developers

The interface is plain HTML, CSS and JavaScript in `app/assets/www`, shown in an Android WebView. `app/java` holds the small native part: storage, recording, camera, backup, reminders, the widget and the lock. There are no libraries to download.

- Build: `./build.sh` (its first lines say what it needs)
- Check: `NODE_PATH=$(npm root -g) node dev/test.js` (needs Playwright)
- Check the backup and reminder code: `dev/check-java.sh` (its first lines say what it needs)

## Credits

- Plant photos: from [iNaturalist](https://www.inaturalist.org/), shared under CC0 or CC BY. Each photographer is named in the app, in Help under Photo credits, and in `app/assets/www/js/content-credits.js`. Photos were cropped and resized.
- Mineral photos: [Smithsonian National Museum of Natural History](https://www.si.edu/openaccess), CC0. Other ingredient pictures, the wallpapers, screensavers and sounds were made for this app.
- Tarot pictures: the original 1909 deck drawn by Pamela Colman Smith, in the public domain, scanned by Holly Voley, [via Taro's Tarot](https://tarostarot.com/tarot-card-data). Rider-Waite is a trademark of U.S. Games Systems, which has no part in this app.
- Interface font: Tahoma replacement from the [Wine project](https://www.winehq.org/), under the LGPL 2.1 or later.
- Windows XP is a Microsoft product. This is a personal tribute with its own artwork, and Microsoft has no part in it.
