# Mahmoud Diallo | My 2026 Journey

A personal year-in-review website: academic growth, the AI CYBER 450 concept, a tax preparation and shipping business concept, and goals for 2027.

Plain HTML, CSS and JavaScript. No build step, no accounts, no forms, and no personal data collected from visitors.

```
index.html          page content (edit your story here)
styles.css          colors, type, layout, animation
script.js           interactions (flip card, reveal panels, menu, share)
images/             your photos, favicon and link-preview card
PHOTO-GUIDE.md      which photo goes where, with captions and crops
```

## Add your photos

Drop photos into `images/` using these exact names. The page swaps each placeholder for the real photo on its own and changes the label from "Photo placeholder" to "Photo".

| File | Section | Shape |
|------|---------|-------|
| `images/hero.jpg` | Welcome (portrait) | Portrait, 4:5 (for example 1200 x 1500 px) |
| `images/academic.jpg` | Academic growth | Landscape, 4:3 (for example 1600 x 1200 px) |

Keep each photo under about 500 KB so the page loads fast on phones. See `PHOTO-GUIDE.md` for captions and cropping.

To change a caption, edit the `<figcaption>` text next to the photo in `index.html`.

## Edit your story

Open `index.html` and change the paragraphs in each section. The Academic Growth paragraphs are a starting draft: rewrite them in your own words so every sentence is true to your year.

To add your LinkedIn profile link, find the comment near "GitHub: diallme-coder" in `index.html` and replace `YOUR-PROFILE`.

## Preview on your computer

Double-click `index.html` to open it in your browser. Everything works offline except the web fonts.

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
- [ ] On a computer, press **Tab** repeatedly. Every link and button gets a visible orange outline, and **Enter** or **Space** works on each button.

## Accuracy note

AI CYBER 450 and the tax preparation and shipping business are presented as concepts in development. Keep it that way until they launch, and never add awards, dates or results that did not happen.
