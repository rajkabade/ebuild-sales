# E Build Sales: web version (for iPhone)

The same app as the Android one, as a web page that is added to the iPhone home screen. It needs no App Store, no Mac and no Apple account.
It uses the same Google script, sheet, photo folders and personal connection codes as the Android app ([../drive/SETUP.md](../drive/SETUP.md)).
It works on Android phones too.

## 1. Put it online (once)
The page must be on an `https://` address: iPhones give location and camera only to secure pages.
Any free static host works. The folder to upload is this `web` folder, as it is.

**GitHub Pages** (free; the code becomes public, but it holds no passwords or data: codes are typed on each phone):
1. Make a new public repository, for example `ebuild-sales`, and upload the contents of this `web` folder to it.
2. Repository **Settings > Pages > Branch: main, folder: / (root) > Save**.
3. After a minute the address is `https://<your-github-name>.github.io/ebuild-sales/`.

**Or Netlify / Cloudflare Pages:** sign in, create a site by dragging the `web` folder onto the page, and use the address it gives.

## 2. Install on the iPhone (each person)
1. Open the address in **Safari** (not Chrome: only Safari can add web apps to the iPhone home screen).
2. Tap **Share** (square with an arrow) > **Add to Home Screen** > **Add**. The E Build icon appears.
3. Open **E Build** from the home screen, paste the connection code from the sheet's **E Build > Add a person** menu, and tap **Connect**.
4. At the first visit, allow **location** ("Allow While Using App"). If it was refused:
   **Settings > Privacy & Security > Location Services > Safari Websites > While Using the App**.

## How it differs from the Android app
- **Uploads happen only while the app is open.** A visit made without internet waits on the phone and goes the next time the app is
  opened with internet (or within a minute if it stays open). The home screen shows how many are waiting.
- **Don't delete the app from the home screen, or clear Safari's website data, while visits are waiting.** That deletes them.
- A fake-GPS app can't be detected from a web page (the iPhone itself makes this hard anyway).
- If the iPhone reloads the page while the camera is open, the app goes back to the visit form; the last photo may need taking again.

## Updating
Live at **https://rajkabade.github.io/ebuild-sales/** (repository `rajkabade/ebuild-sales`; this folder is that repository).
Change the files, raise `VERSION` in both `sw.js` and `app.js`, then from this folder:
`git add -A`, `git commit -m "what changed"`, `git push`. GitHub publishes it within a minute or two.
Phones get the new version the next time the app is opened with internet.

## Trying it on this computer
`node drive/fake-server.mjs` (from the `app` folder), then open http://localhost:8790. It runs the real `Code.gs` against an imitation of
Google and prints test codes for an owner (Amit) and a rep. Nothing leaves the computer; data is lost when it stops.

## Tested, and not yet
Tested in a desktop browser at iPhone size, against the imitation of Google: connecting as owner and as rep, adding a client with its site location,
the visit checks, a 3000 px photo shrunk to 1600 px, the draft surviving a reload, submitting with location, submitting offline without GPS
and uploading later, the owner's team view, a client's history across people, the Back button, and the offline file cache.
**Not yet tried on a real iPhone or against the real Google script.** Check first: camera, location permission, and that a visit reaches the sheet.
