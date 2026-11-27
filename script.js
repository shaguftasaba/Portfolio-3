
/* =========================================
   SHAGUFTA SABA - PORTFOLIO JAVASCRIPT
========================================= */


/* =========================================
   1. SCROLL VIDEO ANIMATION
========================================= */

const scrollVideo = document.querySelector("#scrollVideo");
const animationSection = document.querySelector(".animation-section");

if (scrollVideo && animationSection) {
    let videoDuration = 0;
    let scrollFrameRequested = false;

    scrollVideo.addEventListener("loadedmetadata", () => {
        videoDuration = scrollVideo.duration;
        updateVideoFrame();
    });

    function updateVideoFrame() {
        if (!videoDuration || !Number.isFinite(videoDuration)) return;

        const sectionRect = animationSection.getBoundingClientRect();
        const sectionHeight = animationSection.offsetHeight;
        const viewportHeight = window.innerHeight;
        const scrollDistance = sectionHeight - viewportHeight;

        if (scrollDistance <= 0) return;

        const progress = Math.min(
            Math.max(-sectionRect.top / scrollDistance, 0),
            1
        );

        const targetTime = progress * videoDuration;

        if (Math.abs(scrollVideo.currentTime - targetTime) > 0.03) {
            scrollVideo.currentTime = targetTime;
        }
    }

    function requestVideoUpdate() {
        if (scrollFrameRequested) return;

        scrollFrameRequested = true;

        requestAnimationFrame(() => {
            updateVideoFrame();
            scrollFrameRequested = false;
        });
    }

    window.addEventListener("scroll", requestVideoUpdate, {
        passive: true
    });

    window.addEventListener("resize", requestVideoUpdate);
    scrollVideo.addEventListener("loadeddata", updateVideoFrame);
}


/* =========================================
   2. PROJECT DETAILS
========================================= */

const projectDetails = {
    "ai-websites": {
        eyebrow: "SELECTED WORKS",
        title: "AI WEBSITES",
        description:
            "A collection of website projects created with a blend of AI-assisted development, creative thinking and modern web technologies.",
        category: "WEB DEVELOPMENT",
        status: "PROJECT COLLECTION"
    },

    "ai-creations": {
        eyebrow: "SELECTED WORKS",
        title: "AI CREATIONS",
        description:
            "Explore creative experiments and visual content made with AI-powered tools, imagination and digital storytelling.",
        category: "AI-POWERED CREATIVE PRODUCTION",
        status: "CREATIVE COLLECTION"
    },

    "motion-graphics": {
        eyebrow: "SELECTED WORKS",
        title: "MOTION GRAPHICS",
        description:
            "A collection of motion experiments, animation concepts and visual storytelling projects.",
        category: "MOTION & ANIMATION",
        status: "MOTION COLLECTION"
    },

    "visual-design": {
        eyebrow: "SELECTED WORKS",
        title: "VISUAL DESIGN",
        description:
            "A collection of graphic design, visual communication and creative design experiments.",
        category: "GRAPHIC & VISUAL DESIGN",
        status: "DESIGN COLLECTION"
    }
};


/* =========================================
   3. MODAL ELEMENTS
========================================= */

const projectModal = document.querySelector("#projectModal");

const modalTitle = document.querySelector("#modalTitle");
const modalEyebrow = document.querySelector("#modalEyebrow");
const modalDescription = document.querySelector("#modalDescription");
const modalCategoryLabel = document.querySelector("#modalCategoryLabel");
const modalStatus = document.querySelector("#modalStatus");

const modalPanel = projectModal
    ? projectModal.querySelector(".project-modal-panel")
    : null;

const modalCloseButton = projectModal
    ? projectModal.querySelector(".modal-close")
    : null;

let selectedCard = null;
let selectedCardRect = null;
let lastFocusedElement = null;
let animationInProgress = false;


/* =========================================
   4. SCROLL LOCK - NO PAGE JUMP
========================================= */

let savedScrollStyles = null;

function lockPageScroll() {
    if (savedScrollStyles) return;

    const html = document.documentElement;
    const body = document.body;

    const scrollbarWidth =
        window.innerWidth - html.clientWidth;

    savedScrollStyles = {
        htmlOverflow: html.style.overflow,
        bodyOverflow: body.style.overflow,
        bodyPaddingRight: body.style.paddingRight
    };

    const currentPadding =
        parseFloat(getComputedStyle(body).paddingRight) || 0;

    html.style.overflow = "hidden";
    body.style.overflow = "hidden";

    if (scrollbarWidth > 0) {
        body.style.paddingRight =
            `${currentPadding + scrollbarWidth}px`;
    }
}

function unlockPageScroll() {
    if (!savedScrollStyles) return;

    const html = document.documentElement;
    const body = document.body;

    html.style.overflow = savedScrollStyles.htmlOverflow;
    body.style.overflow = savedScrollStyles.bodyOverflow;
    body.style.paddingRight = savedScrollStyles.bodyPaddingRight;

    savedScrollStyles = null;
}


/* =========================================
   5. SHOW AND HIDE MODAL
========================================= */

function showProjectModal() {
    if (!projectModal) return;

    projectModal.style.visibility = "visible";
    projectModal.style.opacity = "1";
    projectModal.style.pointerEvents = "auto";

    projectModal.setAttribute("aria-hidden", "false");

    if (modalPanel) {
        modalPanel.style.opacity = "1";
        modalPanel.style.transform = "translateY(0) scale(1)";
    }
}

function hideProjectModal() {
    if (!projectModal) return;

    projectModal.style.opacity = "0";
    projectModal.style.pointerEvents = "none";

    projectModal.setAttribute("aria-hidden", "true");

    if (modalPanel) {
        modalPanel.style.opacity = "0";
        modalPanel.style.transform =
            "translateY(25px) scale(0.97)";
    }

    projectModal.style.visibility = "hidden";
}


/* =========================================
   6. CREATE CARD CLONE
========================================= */

function createCardClone(card, rect) {
    const clone = card.cloneNode(true);

    clone.classList.add("card-flight-clone");

    // Make sure the animated copy stays visible.
    clone.classList.remove("is-being-picked");

    clone.style.position = "fixed";
    clone.style.left = `${rect.left}px`;
    clone.style.top = `${rect.top}px`;
    clone.style.width = `${rect.width}px`;
    clone.style.height = `${rect.height}px`;
    clone.style.margin = "0";
    clone.style.zIndex = "10001";
    clone.style.transform = "none";
    clone.style.transformOrigin = "center center";
    clone.style.transformStyle = "preserve-3d";
    clone.style.pointerEvents = "none";

    document.body.appendChild(clone);

    return clone;
}


/* =========================================
   7. 3D CARD ANIMATION
========================================= */

function animateCard(clone, startRect, endRect, opening = true) {
    return new Promise((resolve) => {
        const reduceMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        if (reduceMotion || !clone.animate) {
            clone.remove();
            resolve();
            return;
        }

        const moveX =
            endRect.left + endRect.width / 2 -
            (startRect.left + startRect.width / 2);

        const moveY =
            endRect.top + endRect.height / 2 -
            (startRect.top + startRect.height / 2);

        const scaleX = endRect.width / startRect.width;
        const scaleY = endRect.height / startRect.height;

        const startTransform =
            "translate3d(0, 0, 0) scale(1, 1) rotateX(0deg) rotateY(0deg)";

        const liftedTransform =
            "translate3d(0, -24px, 0) scale(1.05, 1.05) rotateX(9deg) rotateY(-8deg)";

        const middleTransform =
            `translate3d(${moveX * 0.55}px, ${moveY * 0.55 - 15}px, 0) ` +
            `scale(${1 + (scaleX - 1) * 0.55}, ${1 + (scaleY - 1) * 0.55}) ` +
            "rotateX(10deg) rotateY(85deg)";

        const endTransform =
            `translate3d(${moveX}px, ${moveY}px, 0) ` +
            `scale(${scaleX}, ${scaleY}) ` +
            "rotateX(5deg) rotateY(180deg)";

        const frames = opening
            ? [
                {
                    transform: startTransform,
                    opacity: 1,
                    offset: 0
                },
                {
                    transform: liftedTransform,
                    opacity: 1,
                    offset: 0.18
                },
                {
                    transform: middleTransform,
                    opacity: 1,
                    offset: 0.58
                },
                {
                    transform: endTransform,
                    opacity: 0,
                    offset: 1
                }
            ]
            : [
                {
                    transform: endTransform,
                    opacity: 0,
                    offset: 0
                },
                {
                    transform: middleTransform,
                    opacity: 1,
                    offset: 0.42
                },
                {
                    transform: liftedTransform,
                    opacity: 1,
                    offset: 0.78
                },
                {
                    transform: startTransform,
                    opacity: 1,
                    offset: 1
                }
            ];

        const animation = clone.animate(frames, {
            duration: opening ? 950 : 850,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            fill: "forwards"
        });

        animation.onfinish = () => {
            clone.remove();
            resolve();
        };

        animation.oncancel = () => {
            clone.remove();
            resolve();
        };
    });
}


/* =========================================
   8. OPEN PROJECT POPUP
========================================= */

async function openProjectModal(projectName, clickedButton) {
    if (
        animationInProgress ||
        !projectModal ||
        !modalPanel ||
        !clickedButton
    ) {
        return;
    }

    const details = projectDetails[projectName];

    if (!details) return;

    const originalCard = clickedButton.closest(".project-card");

    if (!originalCard) return;

    animationInProgress = true;

    selectedCard = originalCard;
    selectedCardRect = originalCard.getBoundingClientRect();
    lastFocusedElement = clickedButton;

    if (
        selectedCardRect.width === 0 ||
        selectedCardRect.height === 0
    ) {
        selectedCard = null;
        selectedCardRect = null;
        animationInProgress = false;
        return;
    }

    // Fill the popup with the selected project's details.
    modalEyebrow.textContent = details.eyebrow;
    modalTitle.textContent = details.title;
    modalDescription.textContent = details.description;
    modalCategoryLabel.textContent = details.category;
    modalStatus.textContent = details.status;

    // Lock scrolling without moving the page.
    lockPageScroll();

    // Hide the original card but preserve its grid space.
    originalCard.classList.add("is-being-picked");

    // Create an animated copy.
    const clone = createCardClone(
        originalCard,
        selectedCardRect
    );

    // Find the popup destination.
    const destinationRect = modalPanel.getBoundingClientRect();

    // Animate the card into the popup.
    await animateCard(
        clone,
        selectedCardRect,
        destinationRect,
        true
    );

    showProjectModal();

    if (modalCloseButton) {
        modalCloseButton.focus();
    }

    animationInProgress = false;
}


/* =========================================
   9. CLOSE PROJECT POPUP
========================================= */

async function closeProjectModal() {
    if (
        animationInProgress ||
        !projectModal ||
        !modalPanel ||
        !selectedCard ||
        !selectedCardRect
    ) {
        return;
    }

    animationInProgress = true;

    const cardToRestore = selectedCard;
    const originalRect = selectedCardRect;

    // Remember the popup's current position.
    const currentPanelRect = modalPanel.getBoundingClientRect();

    // Hide the popup while the card returns.
    hideProjectModal();

    // Create a copy at the popup's position.
    const clone = createCardClone(
        cardToRestore,
        currentPanelRect
    );

    // Reverse the 3D animation.
    await animateCard(
        clone,
        currentPanelRect,
        originalRect,
        false
    );

    // Reveal the original card.
    cardToRestore.classList.remove("is-being-picked");

    // Restore scrolling without calling scrollTo().
    unlockPageScroll();

    // Restore keyboard focus.
    if (lastFocusedElement) {
        lastFocusedElement.focus({ preventScroll: true });
    }

    selectedCard = null;
    selectedCardRect = null;
    lastFocusedElement = null;

    animationInProgress = false;
}


/* =========================================
   10. PROJECT CARD CLICK
========================================= */

document.addEventListener("click", (event) => {
    const clickedButton = event.target.closest(
        ".project-card-trigger[data-project]"
    );

    if (!clickedButton) return;

    event.preventDefault();

    const projectName = clickedButton.dataset.project;

    openProjectModal(projectName, clickedButton);
});


/* =========================================
   11. CLOSE BUTTON AND BACKDROP
========================================= */

if (projectModal) {
    projectModal.addEventListener("click", (event) => {
        if (event.target.closest("[data-modal-close]")) {
            closeProjectModal();
        }
    });
}


/* =========================================
   12. ESCAPE KEY
========================================= */

document.addEventListener("keydown", (event) => {
    if (
        event.key === "Escape" &&
        projectModal &&
        projectModal.getAttribute("aria-hidden") === "false"
    ) {
        closeProjectModal();
    }
});


/* =========================================
   13. KEYBOARD FOCUS CONTROL
========================================= */

if (projectModal) {
    projectModal.addEventListener("keydown", (event) => {
        if (event.key !== "Tab") return;

        const focusableElements = projectModal.querySelectorAll(
            'button, a, input, textarea, select, [tabindex]:not([tabindex="-1"])'
        );

        if (!focusableElements.length) return;

        const firstElement = focusableElements[0];
        const lastElement =
            focusableElements[focusableElements.length - 1];

        if (
            event.shiftKey &&
            document.activeElement === firstElement
        ) {
            event.preventDefault();
            lastElement.focus();
        } else if (
            !event.shiftKey &&
            document.activeElement === lastElement
        ) {
            event.preventDefault();
            firstElement.focus();
        }
    });
}

/* =========================================
   SERVICES PAGE - TABLET THROW ANIMATION
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    const stage = document.querySelector(".service-animation-stage");

    if (!stage) return;

    const character = document.getElementById("hijabiCharacter");
    const tablet = document.getElementById("characterTablet");
    const flyingTablet = document.getElementById("flyingTablet");
    const servicesGrid = document.getElementById("animatedServicesGrid");

    if (!character || !tablet || !flyingTablet || !servicesGrid) return;

    let animationStarted = false;

    function startServicesAnimation() {

        if (animationStarted) return;

        animationStarted = true;

        // Step 1: Character prepares to throw the tablet
        setTimeout(function () {

            stage.classList.add("is-throwing");

        }, 1500);


        // Step 2: Tablet leaves the character's hand
        // The original tablet disappears; only the flying tablet remains.


        // Step 3: Reveal all six service panels
        setTimeout(function () {

            stage.classList.add("show-services");

        }, 5300);

    }


    // Start when the Services section becomes visible
    const observer = new IntersectionObserver(function (entries) {

        entries.forEach(function (entry) {

            if (entry.isIntersecting) {

                startServicesAnimation();

                observer.disconnect();

            }

        });

    }, {
        threshold: 0.25
    });

    observer.observe(stage);

});

/* =========================================
   HERO PORTRAIT SLIDESHOW
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    const slides = document.querySelectorAll(".hero-slide");

    if (!slides.length) return;

    let currentSlide = 0;

    // Initially show first image
    slides.forEach((slide, index) => {
        slide.classList.toggle("active", index === 0);
    });

    // Automatic slideshow
    if (slides.length > 1) {
        setInterval(() => {

            slides[currentSlide].classList.remove("active");

            currentSlide = (currentSlide + 1) % slides.length;

            slides[currentSlide].classList.add("active");

        }, 4000);
    }

    // Image loading check
    slides.forEach(slide => {

        slide.addEventListener("error", () => {
            console.error("Portrait image not loaded:", slide.src);
        });

        slide.addEventListener("load", () => {
            console.log("Portrait image loaded:", slide.src);
        });

    });

});
