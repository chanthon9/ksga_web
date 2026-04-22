/* ============================================================
   KSGA Homepage — JavaScript
   Handles:
   1. Sticky header shadow on scroll
   2. Mobile hamburger menu toggle
   3. Scroll-reveal animations (IntersectionObserver)
   4. Smooth scroll for internal anchor links (polyfill)
============================================================ */


/* ----------------------------------------------------------
   1. STICKY HEADER SHADOW
   We listen for the scroll event and add a CSS class once the
   user has scrolled past the very top. The actual styling is in
   the CSS (.site-header.scrolled), keeping JS focused on *what*
   happens, not *how* it looks.
---------------------------------------------------------- */
const header = document.getElementById('site-header');

window.addEventListener('scroll', () => {
  // classList.toggle(className, condition) — adds if true, removes if false
  header.classList.toggle('scrolled', window.scrollY > 10);
}, { passive: true });  // passive: true = better scroll performance


/* ----------------------------------------------------------
   2. MOBILE HAMBURGER MENU
   Clicking the hamburger toggles the mobile-nav drawer open/closed.
   We also close it when the user clicks any link inside it.
---------------------------------------------------------- */
const hamburger = document.getElementById('hamburger');
const mobileNav = document.getElementById('mobile-nav');

hamburger.addEventListener('click', () => {
  const isOpen = hamburger.classList.toggle('open');

  // Keep ARIA attributes in sync for screen readers
  hamburger.setAttribute('aria-expanded', isOpen);
  mobileNav.setAttribute('aria-hidden', !isOpen);
  mobileNav.classList.toggle('open', isOpen);
});

// Close the drawer when a nav link inside it is clicked
mobileNav.querySelectorAll('[data-close]').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', false);
    mobileNav.setAttribute('aria-hidden', true);
    mobileNav.classList.remove('open');
  });
});


/* ----------------------------------------------------------
   3. SCROLL-REVEAL ANIMATIONS
   IntersectionObserver watches each `.reveal` element. As soon
   as the element's top edge enters the viewport (with a little
   margin), we add `.is-visible` — and CSS transitions do the rest.

   Why IntersectionObserver instead of a scroll event listener?
   → It's off the main thread; much more performant for many elements.
---------------------------------------------------------- */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        // Stop observing once visible — no need to re-trigger
        revealObserver.unobserve(entry.target);
      }
    });
  },
  {
    threshold:  0.12,     // trigger when 12% of the element is visible
    rootMargin: '0px 0px -40px 0px',  // a little bottom margin so cards animate before fully in view
  }
);

// Attach the observer to every element that should animate in
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));


/* ----------------------------------------------------------
   4. ACTIVE NAV LINK HIGHLIGHT
   Highlights the nav link whose section is currently in view,
   giving the user a "you are here" breadcrumb.
---------------------------------------------------------- */
const navLinks   = document.querySelectorAll('.main-nav .nav-link');
const sections   = document.querySelectorAll('section[id]');

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      // Find the nav link whose href matches the section id
      navLinks.forEach(link => {
        const isMatch = link.getAttribute('href') === `#${entry.target.id}`;
        link.style.color    = isMatch ? 'var(--color-white)' : '';
        link.style.background = isMatch ? 'rgba(255,255,255,.12)' : '';
      });
    });
  },
  { threshold: 0.4 }  // section must be 40% visible to "activate" its link
);

sections.forEach(sec => sectionObserver.observe(sec));
