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

### Access

- **Only @diallme-coder can sign in.** The admin checks which GitHub account a token belongs to and refuses everyone else's.
- Sign in with a GitHub **fine-grained token** (once): profile picture, **Settings**, **Developer settings**, **Personal access tokens**, **Fine-grained tokens**, **Generate new token**.
  - Repository access: **Only select repositories**, then **diall_discover-AI-ME**
  - Permissions: **Contents**, set to **Read and write**
  - Expiration: 90 days is a good choice. The Access panel shows when it expires.
- The token stays in your browser (only until you close the tab, unless you tick "Keep me signed in") and is only sent to GitHub.
- You are **signed out automatically after 30 minutes** without activity.
- The Access panel lists the **recent changes** to the site, so you can spot anything you didn't do.
- Lost a device or think a token leaked? Delete it on GitHub (**Manage tokens on GitHub** in the Access panel). It stops working everywhere at once.
- The real lock is GitHub itself: only accounts with write access to this repository can change the site. Keep the repository's collaborator list empty.

### What you can change

| Area | What you can edit |
|---|---|
| Sections | Order of the five middle chapters, and show or hide each one. Chapter numbers and the menu follow. |
| Colors | The five site colors, three ready-made palettes, and a readability check for every text and background pair. |
| Page title and link preview | Browser tab title, search description, LinkedIn and messaging preview title, description and image (cropped to 1200 x 630). |
| Every chapter | All text: menu labels, titles, paragraphs, buttons, cards, features, tags, captions, footer. |
| Pictures | Portrait, study photo, ConakryGo phone screenshots, SmartShare screenshot, link preview image, each with alt text for screen readers. |
| Links | GitHub, LinkedIn, and each project's GitHub and live links (empty live links hide their button). |

The "Concept in development" and "Project in development" labels can't be removed from the admin page.

### How publishing works

Select **Save and publish**. The admin sends everything (text, new pictures, removed pictures, and the page title for search engines) as **one commit** to GitHub, and Vercel redeploys the site in about a minute. If the site changed on GitHub since you loaded the admin page, publishing stops and tells you instead of overwriting newer work.

- **Download backup** saves your text, links, colors and layout to a file. **Restore backup** loads one back in (then publish to make it live).
- **Discard changes** throws away unsaved edits and reloads the latest version.
- New pictures are resized for the web, saved as JPEG without hidden details like GPS location, and stored in `images/uploads/`. A replaced or removed upload is deleted in the same commit.
- To undo a published change, use Vercel's **Instant Rollback**, or restore a backup and publish again.

You can also edit `content.json` directly on GitHub (open the file and select the pencil icon).

## Add your photos

Use the admin page's **Choose picture** buttons. Best shapes: portrait 4:5 (for example 1200 x 1500 px), study photo 4:3, phone screenshots about 430 x 880, the SmartShare screenshot about 1120 x 665, and any picture for the link preview (it is cropped to 1200 x 630).

For safety, the site only shows pictures stored in this site's `images/` folder. A link to a picture on another website is ignored.

## Security headers

`vercel.json` sends a Content Security Policy and other security headers on every page. Two things to know if you edit code:

- The small inline script in the `<head>` of `index.html` is allowed by its SHA-256 hash in `vercel.json`. If you change that script, update the hash (or move the code into `script.js`). The admin page never changes that script.
- The page can only load fonts from Google Fonts, show your GitHub avatar in the admin, and talk to `api.github.com` (for the admin page). Adding another outside service means adding it to the policy.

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
- [ ] Open `admin.html`, sign in, change one word, and select **Save and publish**. About a minute later, the live site shows the change.
- [ ] In the admin, move a chapter up, hide one, and pick another color palette. Check the preview, then select **Discard changes**.
- [ ] On a computer, press **Tab** repeatedly. Every link and button gets a visible outline, and **Enter** or **Space** works on each button.

## Share it on LinkedIn

Paste https://dialldiscover-ai-me.vercel.app into a new LinkedIn post; the preview card (`images/share-card.png`) appears automatically. If it looks out of date, refresh it with LinkedIn's Post Inspector (linkedin.com/post-inspector). You can also add the site to your profile under **Featured**.

## Accuracy note

AI CYBER 450 is presented as a concept. ConakryGo and SmartShare Classroom are presented as projects in development, described from their own repositories. Keep it that way, and never add awards, dates, users or results that did not happen.
