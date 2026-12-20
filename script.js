const chapters = [
  {
    season: "CHAPTER ONE / BEGINNINGS",
    title: "The fresh start",
    copy: "A blank page, a deep breath, and the quiet courage to begin again. This year started with a promise to make room for what matters."
  },
  {
    season: "CHAPTER TWO / GROWTH",
    title: "Finding my rhythm",
    copy: "Somewhere between the plans and the unexpected, little routines became anchors. I learned that small steps are still steps forward."
  },
  {
    season: "CHAPTER THREE / PERSPECTIVE",
    title: "The beautiful detours",
    copy: "Not everything went to plan, and that turned out to be its own kind of gift. The long way around had a few lovely surprises."
  },
  {
    season: "CHAPTER FOUR / REFLECTION",
    title: "Coming home to myself",
    copy: "A little wiser, a little softer, and more grateful for the people and moments that made this year feel like mine."
  }
];

const tabs = [...document.querySelectorAll(".chapter-tab")];
const panel = document.querySelector("#chapter-panel");
const printChapters = document.querySelector("#print-chapters");

chapters.forEach((chapter, index) => {
  const article = document.createElement("article");
  const heading = document.createElement("h3");
  const copy = document.createElement("p");
  heading.textContent = `0${index + 1} — ${chapter.title}`;
  copy.textContent = chapter.copy;
  article.append(heading, copy);
  printChapters.append(article);
});

function selectChapter(index, focus = false) {
  const chapter = chapters[index];
  tabs.forEach((tab, tabIndex) => {
    const selected = tabIndex === index;
    tab.classList.toggle("active", selected);
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
  });
  panel.setAttribute("aria-labelledby", `tab-${index}`);
  document.querySelector("#chapter-season").textContent = chapter.season;
  document.querySelector("#chapter-number").textContent = `0${index + 1} / 04`;
  document.querySelector("#chapter-title").textContent = chapter.title;
  document.querySelector("#chapter-copy").textContent = chapter.copy;
  if (focus) tabs[index].focus();
}

tabs.forEach((tab, index) => {
  tab.querySelector("strong").textContent = chapters[index].title;
  tab.addEventListener("click", () => selectChapter(index));
  tab.addEventListener("keydown", (event) => {
    let next;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") next = (index + 1) % tabs.length;
    if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = tabs.length - 1;
    if (next !== undefined) {
      event.preventDefault();
      selectChapter(next, true);
    }
  });
});

selectChapter(0);

document.querySelector("#print-button").addEventListener("click", () => window.print());

document.querySelector("#share-button").addEventListener("click", async () => {
  const status = document.querySelector("#share-status");
  const shareData = { title: document.title, url: window.location.href };
  try {
    if (navigator.share) {
      await navigator.share(shareData);
      status.textContent = "Thanks for sharing a little piece of the story.";
    } else if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(shareData.url);
      status.textContent = "Link copied. Now pass the story along!";
    } else {
      status.textContent = "Copy the address in your browser to share this story.";
    }
  } catch (error) {
    if (error.name !== "AbortError") {
      status.textContent = "Couldn’t share just yet. Copy the address in your browser instead.";
    }
  }
});
