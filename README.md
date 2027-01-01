# Grimore

A private grimoire for the Samsung Galaxy S26 Ultra, dressed up as a dark Windows XP desktop.

**To put it on your phone, open the [install](install/) folder.**

![The desktop, a spell, the sigil generator and the moon calendar](install/preview.jpg)

## What is inside

| Icon | What it does |
| --- | --- |
| Spellbook | 27 starter spells you can edit or delete, and room for your own. "Cast it" logs a casting in your journal. |
| Ingredients | 146 herbs, crystals, candles, oils and kitchen items, with uses and safety notes. Linked to the spells that use them. |
| Journal | Dated entries stamped with that day's moon phase and sign. |
| Tarot | The 1909 Rider-Waite-Smith deck, seven spreads, your own card notes, and saved readings. |
| Moon Phases | Tonight's moon, a calendar, a phase guide and the eight sabbats. Worked out on the phone. |
| Sigil Generator | Letter fusion, witch's wheel, planetary squares and bindrunes, with each step shown. |
| Sigil School | Lessons, and 49 shapes to trace with the S Pen for a score. |
| Drawing Pages | Pressure-sensitive drawing and handwriting, with symmetry and guides to trace. |
| My Pictures | Photos kept inside the app, out of your gallery. |
| Voice Notes | A recorder with a waveform. |

Themes: classic XP blue, purple, blood red and toxic green.

## Privacy

The app has no internet permission, so it cannot send anything anywhere. Entries live in the app's private storage, and cloud backup is turned off. **Uninstalling the app deletes your grimoire**, so turn on the weekly backup in Control Panel, under Backup and restore.

The weekly backup copies new things to a folder you choose, such as one on a USB drive. Copies are stored under names that the gallery does not recognize as pictures. Restoring adds what is missing and leaves the rest alone. Backups are not encrypted.

Nothing you write in the app is in this repository.

## For developers

The interface is plain HTML, CSS and JavaScript in `app/assets/www`, shown in an Android WebView. `app/java` holds the small native part: storage, recording, camera, backup and the lock. There are no libraries to download.

- Build: `./build.sh` (its first lines say what it needs)
- Check: `NODE_PATH=$(npm root -g) node dev/test.js` (needs Playwright)
- Check the backup code: `dev/check-backup.sh` (its first lines say what it needs)

## Credits

- Tarot pictures: the original 1909 deck drawn by Pamela Colman Smith, in the public domain, scanned by Holly Voley, [via Taro's Tarot](https://tarostarot.com/tarot-card-data). Rider-Waite is a trademark of U.S. Games Systems, which has no part in this app.
- Interface font: Tahoma replacement from the [Wine project](https://www.winehq.org/), under the LGPL 2.1 or later.
- Windows XP is a Microsoft product. This is a personal tribute with its own artwork, and Microsoft has no part in it.
