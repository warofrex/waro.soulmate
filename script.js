const root = document.documentElement;

// ===== Język =====
const langToggle = document.getElementById('lang-toggle');

let lang = localStorage.getItem('lang');
if (!lang) {
  const browser = (navigator.language || 'en').toLowerCase();
  lang = browser.startsWith('pl') ? 'pl' : 'en';
}
root.setAttribute('lang', lang);

langToggle.addEventListener('click', () => {
  lang = lang === 'pl' ? 'en' : 'pl';
  root.setAttribute('lang', lang);
  localStorage.setItem('lang', lang);
});



// ===== Motyw =====
const themeToggle = document.getElementById('theme-toggle');
root.setAttribute('data-theme', localStorage.getItem('theme') || 'dark');

themeToggle.addEventListener('click', () => {
  const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  root.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
});

// ===== Rok w stopce =====
document.getElementById('year').textContent = new Date().getFullYear();

// ===== Przełączanie zakładek =====
const nav = document.getElementById('nav');
const panels = document.querySelectorAll('.panel');

// Funkcja przełączająca zakładkę
function activateTab(target) {
  nav.querySelectorAll('button').forEach(b => {
    b.classList.toggle('active', b.dataset.target === target);
  });
  panels.forEach(p => {
    p.classList.toggle('active', p.id === target);
  });
}

// Kliknięcie zakładki
nav.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const target = btn.dataset.target;
  activateTab(target);
  localStorage.setItem('activeTab', target);   // ← zapamiętaj
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// Przy ładowaniu strony — przywróć ostatnią zakładkę
const savedTab = localStorage.getItem('activeTab');
if (savedTab && document.getElementById(savedTab)) {
  activateTab(savedTab);
}

// ===== Lightbox =====
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');

document.querySelectorAll('.gallery').forEach(gallery => {
  gallery.addEventListener('click', (e) => {
    if (e.target.tagName === 'IMG') {
      lightboxImg.src = e.target.src;
      lightboxImg.alt = e.target.alt;
      lightbox.classList.add('open');
    }
  });
});

lightbox.addEventListener('click', () => {
  lightbox.classList.remove('open');
  lightboxImg.src = '';
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') lightbox.classList.remove('open');
});

// ==== Bsky Posty =====

const actor = "warosoulmate.bsky.social";
const limit = 20;

const icons = {
    reply: `<svg viewBox="0 0 24 24">
        <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8
        8.5 8.5 0 0 1-7.6 4.7
        8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7
        a8.4 8.4 0 0 1-.9-3.8
        8.5 8.5 0 0 1 4.7-7.6
        8.4 8.4 0 0 1 3.8-.9h.5
        a8.5 8.5 0 0 1 8 8z"/>
    </svg>`,

    repost: `<svg viewBox="0 0 24 24">
        <path d="m17 2 4 4-4 4M3 11V8a2 2 0 0 1 2-2h16
        M7 22l-4-4 4-4M21 13v3a2 2 0 0 1-2 2H3"/>
    </svg>`,

    like: `<svg viewBox="0 0 24 24">
        <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7
        l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21
        l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/>
    </svg>`,

    link: `<svg viewBox="0 0 24 24">
        <path d="M13 5h6v6M19 5l-9 9
        M19 13v6H5V5h6"/>
    </svg>`
};

function timeAgo(date){
    const seconds = Math.max(
        0, (Date.now() - new Date(date)) / 1000
    );

    if(seconds < 60) return "now";
    if(seconds < 3600) return `${Math.floor(seconds / 60)}m`;
    if(seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
    if(seconds < 604800) return `${Math.floor(seconds / 86400)}d`;

    return new Date(date).toLocaleDateString();
}

function element(tag, className, text){
    const el = document.createElement(tag);
    el.className = className;

    if(text !== undefined) el.textContent = text;

    return el;
}

async function loadBluesky(){
    const container = document.getElementById("bluesky-feed");
    const posts = [];
    let cursor = "";

    try{
        do{
            const params = new URLSearchParams({
                actor,
                limit:"50",
                filter:"posts_no_replies",
                includePins:"false"
            });

            if(cursor) params.set("cursor", cursor);

            const response = await fetch(
                `https://public.api.bsky.app/xrpc/app.bsky.feed.getAuthorFeed?${params}`
            );

            if(!response.ok) throw new Error(response.status);

            const data = await response.json();

            for(const item of data.feed){
                if(!item.reason && !item.post.record.reply){
                    posts.push(item.post);
                }
            }

            cursor = data.cursor;

        }while(posts.length < limit && cursor);

        container.replaceChildren();

        for(const post of posts.slice(0, limit)){
            const card = element("article", "bluesky-post");

            const avatar = element("img", "bluesky-avatar");
            avatar.src = post.author.avatar || "";
            avatar.alt = "";
            avatar.loading = "lazy";

            const content = element("div", "bluesky-content");
            const header = element("div", "bluesky-header");

            header.append(
                element("span", "bluesky-name",
                    post.author.displayName || post.author.handle),

                element("span", "bluesky-handle",
                    "@" + post.author.handle),

                element("span", "bluesky-date",
                    "· " + timeAgo(post.record.createdAt))
            );

            const text = element("p", "", post.record.text);
            const images = element("div", "bluesky-images");

            const media =
                post.embed?.images ??
                post.embed?.media?.images ?? [];

            for(const image of media){
                const img = document.createElement("img");

                img.src = image.thumb;
                img.alt = image.alt || "";
                img.loading = "lazy";

                img.onclick = () => window.open(
                    image.fullsize, "_blank", "noopener"
                );

                images.appendChild(img);
            }

            const postId = post.uri.split("/").pop();
            const url = `https://bsky.app/profile/${post.author.did}/post/${postId}`;
            card.addEventListener("click", (event) => {
            if (event.target.closest("a")) return;

            window.open(url, "_blank", "noopener,noreferrer");
            });

            const actions = element("div", "bluesky-actions");

            actions.innerHTML = `
                <span>${icons.reply} ${Number(post.replyCount || 0)}</span>
                <span>${icons.repost} ${Number(post.repostCount || 0)}</span>
                <span>${icons.like} ${Number(post.likeCount || 0)}</span>
            `;

            const link = document.createElement("a");
            link.href = url;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.title = "View on Bluesky";
            link.setAttribute("aria-label", "View on Bluesky");
            link.innerHTML = icons.link;

            actions.appendChild(link);
            content.append(header, text, images, actions);
            card.append(avatar, content);
            container.appendChild(card);
        }

    }catch(error){
        container.textContent = "Could not load Bluesky posts.";
        console.error(error);
    }
}

loadBluesky();