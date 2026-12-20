// The menu remains a normal list when scripts are unavailable.
const menu = document.getElementById("navLinks");
const toggle = document.getElementById("hamburger");
if (menu && toggle) {
  const groups = menu.querySelectorAll(".dropdown");
  for (const group of groups) group.addEventListener("toggle", () => {
    if (group.open) for (const other of groups) if (group !== other) other.open = false;
  });
  function setOpen(open) {
    if (!open) for (const group of groups) group.open = false;
    menu.classList.toggle("show", open);
    toggle.setAttribute("aria-expanded", String(open));
  }
  toggle.addEventListener("click", () => setOpen(!menu.classList.contains("show")));
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    const services = menu.querySelector(".dropdown[open]");
    if (services) {
      services.open = false;
      services.querySelector("summary").focus();
    } else if (menu.classList.contains("show")) {
      setOpen(false);
      toggle.focus();
    }
  });
  document.addEventListener("click", event => {
    if (!toggle.contains(event.target) && !event.target.closest(".dropdown summary")) setOpen(false);
  });
  document.addEventListener("focusin", event => {
    if (!menu.contains(event.target) && event.target !== toggle) setOpen(false);
    else for (const group of groups) if (!group.contains(event.target)) group.open = false;
  });
  matchMedia("(max-width: 1140px)").addEventListener("change", () => setOpen(false));
  menu.parentElement.classList.add("enhanced");
}

const topButton = document.getElementById("backToTop");
if (topButton) {
  function updateTopButton() {
    topButton.classList.toggle("shown", window.scrollY > 300);
  }
  window.addEventListener("scroll", updateTopButton, { passive: true });
  updateTopButton();
  topButton.addEventListener("click", () => {
    document.querySelector(".brand, .top-phone a")?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  });
}

// Keep the fixed WhatsApp link relevant to the visible homepage enquiry.
// Without JS the general link and each service's own links remain usable.
const quickChat = document.querySelector(".contact-bar .chat");
if (quickChat && document.getElementById("key-replacement") && "IntersectionObserver" in window) {
  const general = quickChat.href;
  const visible = new Set();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    }
    const active = [...visible].at(-1);
    quickChat.href = active?.querySelector(".chat")?.href || general;
  }, {rootMargin: "-100px 0px -110px 0px"});
  for (const id of ["key-replacement", "lockout", "training"]) {
    observer.observe(document.getElementById(id));
  }
}
