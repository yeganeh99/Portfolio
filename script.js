


/* ========================================
   1. HOME INTRO
======================================== */

const introScreen = document.querySelector("#introScreen");
const greeting = document.querySelector("#greeting");

const greetings = [
    "Hello",
    "Bonjour",
    "Hola",
    "Ciao",
    "مرحبا",
    "Hello"
];

async function playIntro() {

    if (!introScreen || !greeting) return;

    for (const word of greetings) {

        greeting.textContent = word;

        await new Promise(resolve => {
            setTimeout(resolve, 600);
        });

    }

    introScreen.style.transition = "transform 1s ease";
    introScreen.style.transform = "translateY(-100%)";

    setTimeout(() => {
        introScreen.style.display = "none";
    }, 1000);

}

if (introScreen) {
    playIntro();
}


/* ========================================
   2. PROJECTS AND CONTACT PAGE TRANSITION
======================================== */

const projectsPage = document.querySelector(".projects-gallery");
const contactPage = document.querySelector(".contact-section");

let pageTitle = "";

/* The home page now contains the contact section too;
   the title transition is only for standalone pages */
const isHomePage = document.querySelector(".about-section");

if (projectsPage && !isHomePage) {
    pageTitle = "Projects";
}

if (contactPage && !isHomePage) {
    pageTitle = "Contact";
}


function playPageTransition() {

    if (!pageTitle) return;

    const transitionScreen = document.createElement("div");
    transitionScreen.className = "page-transition";

    const title = document.createElement("h1");
    title.textContent = pageTitle;

    transitionScreen.appendChild(title);
    document.body.appendChild(transitionScreen);

    document.body.style.overflow = "hidden";

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion) {
        transitionScreen.remove();
        document.body.style.overflow = "";
        return;
    }

    title.animate(
        [
            {
                opacity: 0,
                transform: "scale(1.15)"
            },
            {
                opacity: 1,
                transform: "scale(1)"
            },
            {
                opacity: 1,
                transform: "scale(0.65)"
            }
        ],
        {
            duration: 1400,
            easing: "ease-in-out",
            fill: "forwards"
        }
    );

    setTimeout(() => {

        transitionScreen.animate(
            [
                { transform: "translateY(0)" },
                { transform: "translateY(-100%)" }
            ],
            {
                duration: 1000,
                easing: "cubic-bezier(0.76, 0, 0.24, 1)",
                fill: "forwards"
            }
        ).onfinish = () => {

            transitionScreen.remove();
            document.body.style.overflow = "";

        };

    }, 1100);

}

playPageTransition();


/* ========================================
   3. SCROLL REVEAL
======================================== */

const revealElements = document.querySelectorAll(
    ".about-content > *, " +
    ".about-image, " +
    ".expertise-header > *, " +
    ".skill-item, " +
    ".career-header > *, " +
    ".career-item"
);

const observer = new IntersectionObserver((entries) => {

    entries.forEach(entry => {

        if (entry.isIntersecting) {

            entry.target.classList.add("revealed");

            observer.unobserve(entry.target);

        }

    });

}, {
    threshold: 0.15
});


revealElements.forEach(element => {

    element.classList.add("reveal");

    observer.observe(element);

});


/* ========================================
   4. PROJECT FILTERS
======================================== */

const filterButtons = document.querySelectorAll(".filter-btn");

const projectCards = document.querySelectorAll(".project-card");


filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        const selectedFilter = button.dataset.filter;


        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");


        projectCards.forEach(card => {

            const category = card.dataset.category;

            if (
                selectedFilter === "all" ||
                category === selectedFilter
            ) {

                card.style.display = "";

            } else {

                card.style.display = "none";

            }

        });

    });

});


/* ========================================
   5. PROJECT CARD PHONE SCREENS
   Scale each 390px-wide screen to fit its phone frame
======================================== */

const coverPhones = document.querySelectorAll(".project-cover .cs-phone");

if (coverPhones.length && "ResizeObserver" in window) {

    const phoneObserver = new ResizeObserver(entries => {

        entries.forEach(entry => {

            const scale = entry.contentRect.width / 390;

            entry.target.style.setProperty("--screen-scale", scale);

        });

    });

    coverPhones.forEach(phone => phoneObserver.observe(phone));

}


/* ========================================
   6. STICKY HEADER HEIGHT
   Keeps --header-h equal to the header's height so
   section titles are never hidden under it after a jump
======================================== */

const siteHeader = document.querySelector(".site-header");

function updateHeaderHeight() {

    if (!siteHeader) return;

    document.documentElement.style.setProperty(
        "--header-h",
        siteHeader.offsetHeight + "px"
    );

}

updateHeaderHeight();
window.addEventListener("resize", updateHeaderHeight);

/* Arriving with a link like index.html#about: the browser jumps before
   fonts and images finish loading, so line the section up again once
   the page has loaded */
window.addEventListener("load", () => {

    updateHeaderHeight();

    if (!window.location.hash) return;

    let target = null;

    try {
        target = document.querySelector(window.location.hash);
    } catch (error) {
        target = null;
    }

    if (!target) return;

    /* The browser's own smooth jump to the anchor may still be running
       toward an outdated position, so turn smooth scrolling off briefly
       and line the section up again a few times, unless the visitor
       has started scrolling */
    const root = document.documentElement;
    let visitorScrolled = false;

    const stopAligning = () => { visitorScrolled = true; };

    ["wheel", "touchstart", "keydown", "mousedown"].forEach(type => {
        window.addEventListener(type, stopAligning, { once: true, passive: true });
    });

    root.style.scrollBehavior = "auto";

    const align = () => {
        if (!visitorScrolled) {
            target.scrollIntoView({ block: "start" });
        }
    };

    align();
    setTimeout(align, 150);
    setTimeout(align, 500);

    setTimeout(() => {
        align();
        root.style.scrollBehavior = "";
    }, 1000);

});


/* ========================================
   7. ACTIVE NAV LINK WHILE SCROLLING (HOME PAGE)
   Career has no link, so nothing is active there.
   Contact is active once the bottom of the page is reached.
======================================== */

const sectionLinks = document.querySelectorAll('.nav-links a[href^="#"]');

const trackedSections = ["about", "projects", "expertise", "career", "contact"]
    .map(id => document.getElementById(id))
    .filter(Boolean);

function updateActiveLink() {

    const headerHeight = siteHeader ? siteHeader.offsetHeight : 0;

    /* A section counts as "in view" once its top passes this line */
    const line = headerHeight + window.innerHeight * 0.3;

    let current = null;

    trackedSections.forEach(section => {

        if (section.getBoundingClientRect().top <= line) {
            current = section.id;
        }

    });

    const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;

    if (atBottom) {
        current = "contact";
    }

    sectionLinks.forEach(link => {

        if (link.getAttribute("href") === "#" + current) {
            link.setAttribute("aria-current", "page");
        } else {
            link.removeAttribute("aria-current");
        }

    });

    moveNavThumb();

}


/* ========================================
   8. NAV SWITCH THUMB
   A navy thumb slides behind the active link,
   and fades out when no section link is active
======================================== */

const navList = document.querySelector(".nav-links");

let navThumb = null;

if (navList) {

    navThumb = document.createElement("li");
    navThumb.className = "nav-thumb";
    navThumb.setAttribute("aria-hidden", "true");

    navList.appendChild(navThumb);
    navList.classList.add("has-thumb");

}

function moveNavThumb() {

    if (!navThumb) return;

    const active = navList.querySelector('a[aria-current="page"]');

    if (!active) {
        navThumb.classList.remove("is-visible");
        return;
    }

    const wasHidden = !navThumb.classList.contains("is-visible");

    /* When the thumb appears, place it without sliding in from the side */
    if (wasHidden) {
        navThumb.classList.add("no-slide");
    }

    navThumb.style.width = active.offsetWidth + "px";
    navThumb.style.transform = "translateX(" + active.offsetLeft + "px)";

    if (wasHidden) {
        void navThumb.offsetWidth;
        navThumb.classList.remove("no-slide");
        navThumb.classList.add("is-visible");
    }

}

window.addEventListener("resize", moveNavThumb);
window.addEventListener("load", moveNavThumb);

if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(moveNavThumb);
}

if (sectionLinks.length && trackedSections.length) {

    window.addEventListener("scroll", updateActiveLink, { passive: true });

    window.addEventListener("resize", updateActiveLink);
    window.addEventListener("load", updateActiveLink);

    updateActiveLink();

}
