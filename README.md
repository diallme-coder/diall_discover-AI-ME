# Mahmoud Diallo | My 2026 Journey

A personal year-in-review website: academic growth, the AI CYBER 450 concept, the ConakryGo rideshare project, SmartShare Classroom (diall_meet-board), and goals for 2027.

**Live site:** https://dialldiscover-ai-me.vercel.app
**Admin page:** https://dialldiscover-ai-me.vercel.app/admin.html

Plain HTML, CSS and JavaScript. No build step, no accounts for visitors, no forms, and no personal data collected from visitors.

```
index.html          page layout (and backup copy of the text)
content.json        all the editable text and links
admin.html          admin page for editing the site (plus admin.css, admin.js)
styles.css          colors, type, layout, animation
script.js           interactions, and loads content.json into the page
vercel.json         security headers for Vercel
images/             photos, project screenshots, favicon, link-preview card
PHOTO-GUIDE.md      which photo goes where, with captions and crops
```

## Deployment (Vercel)

The site is deployed on Vercel (project `diall_discover-ai-me`, team lift_me_up) and connected to this GitHub repository.
**Every push to `main` deploys automatically**, usually in under a minute. Saving in the admin page is a push too, so admin edits go live the same way.

- Deployments and logs: vercel.com, then the lift_me_up team, then `diall_discover-ai-me`.
- Roll back a bad change: in Vercel, open **Deployments**, pick an earlier one, and select **Promote to Production** (or **Instant Rollback**).
- Custom domain (optional): in the Vercel project, open **Settings**, then **Domains**, and add your domain. Then update the `og:url` and `og:image` lines near the top of `index.html`.

There is no build command and no framework: Vercel serves the files as they are.

## Update the site with the admin page

Open https://dialldiscover-ai-me.vercel.app/admin.html. It is not linked from the site, and search engines are told not to list it.

1. **Get a GitHub token** (once). On GitHub: profile picture, **Settings**, **Developer settings**,
   **Personal access tokens**, **Fine-grained tokens**, **Generate new token**.
   - Repository access: **Only select repositories**, then **diall_discover-AI-ME**
   - Permissions: **Contents**, set to **Read and write**
   - Expiration: 90 days is a good choice. Make a new one when it expires.
2. **Connect.** Paste the token and select **Connect**. Tick "Keep me signed in" only on your own device.
3. **Edit.** Open any section and change the text. The live preview shows your changes right away.
   - Story paragraphs and "Built with" tags: **Add** and **Remove** buttons.
   - Project links: the GitHub link and the live app link for ConakryGo and SmartShare Classroom. Leave a live link empty to hide its button.
   - Photos: **Choose photo**. Photos are resized to 1600 px and hidden details (like GPS location) are removed.
4. **Save and publish.** Vercel redeploys and your live site updates in about a minute.

Good to know:

- Without a token you can still open the admin page and look around, but you can't save.
- **Download backup** saves a copy of all your text to your computer.
- **Discard changes** throws away unsaved edits and reloads the latest version from GitHub.
- The "Concept in development" and "Project in development" labels can't be removed from the admin page.
- If a save says the site changed on GitHub, someone (or you, on another device) saved first. Download a backup, select **Discard changes**, and redo your edit.
- Keep your token private. If it is ever exposed, delete it on GitHub under Fine-grained tokens and make a new one.

You can also edit `content.json` directly on GitHub (open the file and select the pencil icon).

## Add your photos

Use the admin page's **Choose photo** button, or drop photos into `images/` with these exact names. The page swaps each placeholder for the real photo on its own.

| File | Section | Shape |
|------|---------|-------|
| `images/hero.jpg` | Welcome (portrait) | Portrait, 4:5 (for example 1200 x 1500 px) |
| `images/academic.jpg` | Academic growth | Landscape, 4:3 (for example 1600 x 1200 px) |

The project chapters use real screenshots of your apps (`images/conakrygo-*.jpg`, `images/smartshare-home.jpg`). To replace them, keep the same file names and shapes (phone screenshots 430 x 880, the SmartShare page 1120 x 665).

## Security headers

`vercel.json` sends a Content Security Policy and other security headers on every page. Two things to know if you edit code:

- The small inline script in the `<head>` of `index.html` is allowed by its SHA-256 hash in `vercel.json`. If you change that script, update the hash (or move the code into `script.js`).
- The page can only load fonts from Google Fonts and talk to `api.github.com` (for the admin page). Adding another outside service means adding it to the policy.

## Preview on your computer

Run `python3 -m http.server` in this folder and open http://localhost:8000. (Double-clicking `index.html` works too, but then the page shows its built-in text instead of `content.json`, and the admin preview can't run.)

## Testing checklist

Run this after every change:

- [ ] Open the site on a phone. Swipe sideways: the page must not move left or right.
- [ ] Tap **Menu**, then each chapter link. The menu closes and the page scrolls to that chapter.
- [ ] Tap **Reveal my biggest lesson**. The card flips. Tap **Flip back**.
- [ ] Tap **Discover My Vision**, **Explore ConakryGo** and **See what it can do**. Each opens and closes.
- [ ] Tap the GitHub and live-site buttons in both project chapters. Each opens the right page in a new tab.
- [ ] Tap **Copy link**, **Share my journey** and **Post on LinkedIn**.
- [ ] Open `admin.html`, connect, change one word, and select **Save and publish**. About a minute later, the live site shows the change.
- [ ] On a computer, press **Tab** repeatedly. Every link and button gets a visible outline, and **Enter** or **Space** works on each button.

## Share it on LinkedIn

Paste https://dialldiscover-ai-me.vercel.app into a new LinkedIn post; the preview card (`images/share-card.png`) appears automatically. If it looks out of date, refresh it with LinkedIn's Post Inspector (linkedin.com/post-inspector). You can also add the site to your profile under **Featured**.

## Accuracy note

AI CYBER 450 is presented as a concept. ConakryGo and SmartShare Classroom are presented as projects in development, described from their own repositories. Keep it that way, and never add awards, dates, users or results that did not happen.
