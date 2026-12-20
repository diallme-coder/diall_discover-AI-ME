# Mahmoud Diallo | My 2026 Journey

A personal year-in-review website: academic growth, the AI CYBER 450 concept, a tax preparation and shipping business concept, and goals for 2027.

Plain HTML, CSS and JavaScript. No build step, no accounts, no forms, and no personal data collected from visitors.

```
index.html          page layout (and backup copy of the text)
content.json        all the editable text and links
admin.html          admin page for editing the site (plus admin.css, admin.js)
styles.css          colors, type, layout, animation
script.js           interactions, and loads content.json into the page
images/             your photos, favicon and link-preview card
PHOTO-GUIDE.md      which photo goes where, with captions and crops
```

## Update the site with the admin page

After publishing, open `https://diallme-coder.github.io/diall_discover-AI-ME/admin.html`.
The admin page is not linked from the site, and search engines are asked not to list it.

1. **Get a GitHub token** (once). On GitHub: profile picture, **Settings**, **Developer settings**,
   **Personal access tokens**, **Fine-grained tokens**, **Generate new token**.
   - Repository access: **Only select repositories**, then **diall_discover-AI-ME**
   - Permissions: **Contents**, set to **Read and write**
   - Expiration: 90 days is a good choice. Make a new one when it expires.
2. **Connect.** Paste the token and select **Connect**. Tick "Keep me signed in" only on your own device.
3. **Edit.** Open any section and change the text. The live preview shows your changes right away.
   - Add or remove story paragraphs with **Add paragraph** and **Remove**.
   - Change a photo with **Choose photo**. Photos are resized to 1600 px and their hidden details (like GPS location) are removed.
   - Add your LinkedIn link in **Links**. Leave it empty to hide it.
4. **Save and publish.** Your live site updates in about 1 to 2 minutes.

Good to know:

- Without a token you can still open the admin page and look around, but you can't save.
- **Download backup** saves a copy of all your text to your computer.
- **Discard changes** throws away unsaved edits and reloads the latest version from GitHub.
- The "Concept in development" and "Business concept" labels can't be removed from the admin page, so the site always shows these ideas as concepts.
- If a save says the site changed on GitHub, someone (or you, on another device) saved first. Download a backup, select **Discard changes**, and redo your edit.
- Keep your token private. If it is ever exposed, delete it on GitHub under Fine-grained tokens and make a new one.

You can also edit `content.json` directly on GitHub (open the file and select the pencil icon).

## Add your photos

The easiest way is the admin page's **Choose photo** button. Or drop photos into `images/` using these exact names. The page swaps each placeholder for the real photo on its own and changes the label from "Photo placeholder" to "Photo".

| File | Section | Shape |
|------|---------|-------|
| `images/hero.jpg` | Welcome (portrait) | Portrait, 4:5 (for example 1200 x 1500 px) |
| `images/academic.jpg` | Academic growth | Landscape, 4:3 (for example 1600 x 1200 px) |

Keep each photo under about 500 KB so the page loads fast on phones. See `PHOTO-GUIDE.md` for captions and cropping.

Change captions in the admin page.

## Edit your story

Use the admin page (above) or edit `content.json`. The Academic Growth paragraphs are a starting draft: rewrite them in your own words so every sentence is true to your year.

## Preview on your computer

Double-click `index.html` to open it in your browser. It shows the text built into the page; your `content.json` edits and the admin preview only appear when the site runs from a web address. To test that on your computer, run `python3 -m http.server` in this folder and open http://localhost:8000.

## Publish with GitHub Pages (free)

1. On GitHub, open this repository and go to **Settings**, then **Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Choose branch **main** and folder **/ (root)**, then select **Save**.
4. Wait 1 to 2 minutes. Your site appears at
   `https://diallme-coder.github.io/diall_discover-AI-ME/`
5. Open that link on your phone and on a computer to check it.

If GitHub shows a slightly different address on the Pages screen, use that one, and update the `og:url` and `og:image` lines near the top of `index.html` to match.

### Other free options

- **Netlify Drop:** go to app.netlify.com/drop and drag this whole folder onto the page.
- **Vercel:** import this GitHub repository at vercel.com/new. No settings needed (it is a static site).

## Share it on LinkedIn

1. Paste your site address into a new LinkedIn post. The preview card (`images/share-card.png`) appears automatically.
2. If the preview looks old, paste your address into LinkedIn's Post Inspector (linkedin.com/post-inspector) to refresh it.
3. You can also add the site to your profile under **Featured** or **Contact info**.

## Testing checklist

Run this after every change:

- [ ] Open the site on a phone. Swipe sideways: the page must not move left or right.
- [ ] Tap **Menu**, then each chapter link. The menu closes and the page scrolls to that chapter.
- [ ] Tap **Reveal my biggest lesson**. The card flips. Tap **Flip back**.
- [ ] Tap **Discover My Vision**. Three cards appear. Tap **Hide My Vision**.
- [ ] Tap **Unlock My Business Vision**. Three plans appear. Tap **Lock it again**.
- [ ] Tap **Copy link**. "Link copied." appears.
- [ ] Tap **Share my journey**. Your phone's share sheet opens (on a computer, the link is copied).
- [ ] Tap **Post on LinkedIn**. LinkedIn opens with your link.
- [ ] Open `admin.html`, connect, change one word, and select **Save and publish**. After 1 to 2 minutes, the live site shows the change.
- [ ] On a computer, press **Tab** repeatedly. Every link and button gets a visible orange outline, and **Enter** or **Space** works on each button.

## Accuracy note

AI CYBER 450 and the tax preparation and shipping business are presented as concepts in development. Keep it that way until they launch, and never add awards, dates or results that did not happen.
