'use strict';

// Mobile menu toggle: shows/hides the nav menu and keeps the button's
// aria-expanded state in sync so assistive tech announces the menu state.
// The open state is a CSS class (`.menu.open`, defined under the 900px
// breakpoint) instead of inline styles, so resizing back to desktop can
// never leave the menu stuck as an absolute overlay.
// The menu closes on a nav-link click, on a tap/click anywhere outside
// the menu and button, and on Escape (which returns focus to the button),
// so it never sits open over the content after navigation.
// Guards both elements so a missing button or menu fails silently instead
// of throwing on page load.
const menuButton = document.querySelector('.hamburger');
const menu = document.querySelector('.menu');
if (menuButton && menu) {
  // Single close path for every dismissal route below, so the class
  // removal and the aria-expanded sync can never drift apart.
  function closeMenu(refocus) {
    menu.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    // The label names the action the button will take next, while
    // aria-expanded names the current state; keep both in sync here
    // and in the toggle handler below.
    menuButton.setAttribute('aria-label', 'Open navigation menu');
    if (refocus) menuButton.focus();
  }
  // Shared "outside" test for the dismissal handlers below: true when
  // the event target sits outside both the menu and its toggle button.
  // contains() includes the node itself, so the button counts as inside.
  function isOutsideMenu(target) {
    return !menu.contains(target) && !menuButton.contains(target);
  }
  menuButton.addEventListener('click', function(){
    const open = menu.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label',
      open ? 'Close navigation menu' : 'Open navigation menu');
  });
  // Dismiss the menu once a destination is chosen. A modified or
  // middle click opens the section in a new tab/window and leaves
  // this page where it is, so the menu stays open here.
  menu.addEventListener('click', function(e){
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey ||
        (e.button && e.button !== 0)) {
      return;
    }
    if (e.target.closest && e.target.closest('a')) {
      closeMenu(false);
    }
  });
  // Dismiss on a tap/click outside the menu and the button, so the menu
  // never needs a second toggle tap to get out of the way. The button
  // itself is excluded: its own click handler owns the toggle, and this
  // listener runs after it in the bubble phase.
  document.addEventListener('click', function(e){
    // Same modified/middle-click exception as the menu links above:
    // ctrl/cmd/shift/alt or middle click on an outside link opens it
    // in a new tab/window and leaves this page where it is, so the
    // menu stays open here instead of vanishing under the visitor.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey ||
        (e.button && e.button !== 0)) {
      return;
    }
    if (menu.classList.contains('open') && isOutsideMenu(e.target)) {
      closeMenu(false);
    }
  });
  document.addEventListener('keydown', function(e){
    // An Escape that cancels an IME composition (e.g. abandoning a
    // half-typed Hindi/Japanese candidate) is aimed at the input
    // method, not the menu: leave the menu open and focus where it is.
    if (e.key === 'Escape' && !e.isComposing && menu.classList.contains('open')) {
      closeMenu(true);
    }
  });
  // Close the menu when keyboard focus leaves it (e.g. tabbing past the
  // last link onto the WhatsApp button), so an open menu never lingers
  // behind focus. Clicks already close it via the handlers above; this
  // covers the keyboard-only path, where no click fires. Focus moving
  // between links inside the menu, or back to the toggle button itself,
  // leaves it open: the button is the way back in.
  menu.addEventListener('focusout', function(e){
    // relatedTarget is null when focus moves to a non-focusable spot,
    // e.g. clicking the menu's own padding. That click is inside the
    // menu, so leave it open: the document click handler below closes
    // the menu for genuine outside clicks.
    if (e.relatedTarget && isOutsideMenu(e.relatedTarget)) {
      closeMenu(false);
    }
  });
  // The focusout above only fires once focus has been inside the menu.
  // In DOM order the menu and WhatsApp CTA come before the hamburger
  // button, so tabbing forward from the button (how the menu was just
  // opened) moves straight into the page and never enters the menu --
  // the open menu would linger over the content being tabbed through.
  // Close it when focus lands anywhere outside menu and button.
  document.addEventListener('focusin', function(e){
    if (menu.classList.contains('open') && isOutsideMenu(e.target)) {
      closeMenu(false);
    }
  });
  // Close on hash navigation that bypasses the click handlers above:
  // browser Back/Forward, or an in-page link activated while the menu
  // is open. closeMenu is idempotent, so firing while already closed
  // (the common case after a nav-link click) changes nothing.
  window.addEventListener('hashchange', function(){
    closeMenu(false);
  });
  // A back/forward-cache restore revives the page exactly as it was
  // left -- including a menu left open when the visitor tapped through
  // to WhatsApp or Instagram. Start restored pages with it closed.
  // A normal load (persisted false) is untouched: the menu starts
  // closed there anyway.
  window.addEventListener('pageshow', function(e){
    if (e.persisted) closeMenu(false);
  });
  // Close the menu when the viewport leaves the mobile breakpoint
  // (e.g. rotating a tablet or widening the window). On desktop the
  // menu is always visible as a nav row, so a lingering `.open` class
  // would leave aria-expanded stuck on "true" for a menu that is no
  // longer collapsible. The 900px value must match the breakpoint in
  // style.css.
  function onBreakpointChange(e) {
    if (!e.matches) closeMenu(false);
  }
  // Guard matchMedia itself: where it is missing the call would throw
  // and surface a console error even though every handler above is
  // already attached. The breakpoint close is an enhancement; the
  // menu must keep working without it.
  if (window.matchMedia) {
    const mobileQuery = window.matchMedia('(max-width: 900px)');
    if (mobileQuery.addEventListener) {
      mobileQuery.addEventListener('change', onBreakpointChange);
    } else if (mobileQuery.addListener) {
      // Deprecated API, kept for older browsers without addEventListener.
      mobileQuery.addListener(onBreakpointChange);
    }
  }
}

// Mark the nav link for the section currently crossing the middle of
// the viewport with aria-current, so screen-reader users browsing the
// menu can tell where they are on the page. Every main section is
// observed, not just the linked ones: scrolling into the reels or
// testimonials (which have no nav link) clears the marker instead of
// leaving a stale "current" on About. The rootMargin band is the
// middle 5% of the viewport, so exactly one section is current at a
// time. No IntersectionObserver, no marker -- the links still work.
const navLinks = document.querySelectorAll('.menu a[href^="#"]');
const pageSections = document.querySelectorAll('main section');
if (navLinks.length && pageSections.length &&
    'IntersectionObserver' in window) {
  // Null-prototype map: a section id like "constructor" or
  // "__proto__" would otherwise read an inherited Object.prototype
  // member as an existing entry and throw on .push, killing the
  // rest of this script (footer year included).
  const linksById = Object.create(null);
  Array.prototype.forEach.call(navLinks, function(link){
    const id = link.getAttribute('href').slice(1);
    // A bare "#" href has no section: keying it under "" would mark
    // it current whenever an id-less section (reels, testimonials)
    // crosses the band. Duplicate links to one section all get the
    // marker instead of the last one silently winning.
    if (!id) return;
    if (!linksById[id]) linksById[id] = [];
    linksById[id].push(link);
  });
  const sectionObserver = new window.IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      if (!entry.isIntersecting) return;
      Array.prototype.forEach.call(navLinks, function(link){
        link.removeAttribute('aria-current');
      });
      const links = entry.target.id && linksById[entry.target.id];
      if (links) {
        links.forEach(function(link){
          link.setAttribute('aria-current', 'location');
        });
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  Array.prototype.forEach.call(pageSections, function(section){
    sectionObserver.observe(section);
  });
}

// Keep the footer copyright year current without a yearly edit. The
// markup carries the year as text, so no-JS visitors still see one;
// this only replaces it when the calendar has moved on.
const yearEl = document.querySelector('[data-current-year]');
if (yearEl) {
  const printedYear = parseInt(yearEl.textContent, 10);
  const currentYear = new Date().getFullYear();
  // Only move the year forward: a visitor clock set to an earlier year
  // should not make the footer go backwards from the printed year.
  if (!Number.isFinite(printedYear) || currentYear > printedYear) {
    yearEl.textContent = String(currentYear);
  }
}
