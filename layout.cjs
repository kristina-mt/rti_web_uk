// Shared, static customer interface. Rendered at build time.
const name = "RTi Auto Locksmith", display = "07850 671304";
const phoneHref = "+44" + display.slice(1).replaceAll(" ", "");
const whatsappUrl = "https://wa.me/" + phoneHref.slice(1);
const email = "rtiautolocksmith@gmail.com";
const area = "Based in Wigan · Normally within 30 miles";
const hours = "24/7 emergency assistance";
const header = `  <a class="skip" href="#main">Skip to content</a>
  <header class="mast">
    <div class="wrap head">
      <a class="brand" href="/" aria-label="${name} home"><img src="images/logo-header.webp" width="200" height="200" alt=""><span>RTi <b>Auto Locksmith</b></span></a>
      <nav class="navbar" aria-label="Main">
        <button id="hamburger" type="button" aria-controls="navLinks" aria-expanded="false"><svg class="icon" aria-hidden="true"><use href="images/service-icons.svg#menu"></use></svg>Menu</button>
        <div id="navLinks" class="nav-links">
          <details class="dropdown"><summary>Services</summary><div>
          <a href="/#key-replacement">Car Key Replacement</a>
          <a href="truck-hgv-locksmith.html">Truck &amp; HGV Locksmith</a>
          <a href="motorcycle-scooter-locksmith.html">Motorcycle &amp; Scooter Locksmith</a>
          <a href="ecu-automotive-electronics.html">ECU &amp; Automotive Electronics</a>
          <a href="/#lockout">24/7 Emergency Locksmith</a>
          <a href="/#lost-keys">Lost Car Keys</a><a href="/#spare-keys">Spare Car Keys</a>
          <a href="/#programming">Car Key Programming</a><a href="/#van-keys">Van Key Replacement</a>
          <a href="/#ignition">Ignition Repair</a>
          </div></details>
          <details class="dropdown"><summary>Commercial &amp; Fleet</summary><div>
          <a href="commercial-fleet-locksmith.html">Commercial Vehicle Locksmith</a>
          <a href="commercial-fleet-locksmith.html#group-4">Fleet Services</a>
          <a href="commercial-fleet-locksmith.html#truck-and-hgv-locksmith-services">Transport and Logistics Customers</a>
          </div></details>
          <a href="locations.html">Areas we cover</a><a href="/#training">Training</a>
          <a href="/#about">About RTi</a><a href="/#contact">Contact</a>
        </div>
      </nav>
      <a class="number" href="tel:${phoneHref}"><svg class="icon" aria-hidden="true"><use href="images/service-icons.svg#phone"></use></svg>${display}</a>
    </div>
  </header>`;
const footer = `  <footer><div class="wrap foot">
    <div><strong>${name}</strong><p>Wigan · ${hours}</p><a href="tel:${phoneHref}">${display}</a><a href="mailto:${email}">${email}</a></div>
    <div><a href="commercial-fleet-locksmith.html">Commercial &amp; fleet</a><a href="/#training">Training</a><a href="/locations.html">Areas we cover</a><a href="/#faq">Customer FAQs</a><a href="/#pricing">Quotes</a></div>
    <div><a href="/#key-replacement">Car keys</a><a href="truck-hgv-locksmith.html">Truck &amp; HGV</a><a href="motorcycle-scooter-locksmith.html">Motorcycles &amp; scooters</a><a href="ecu-automotive-electronics.html">ECU &amp; electronics</a></div>
    <div><a href="https://www.facebook.com/@rtiauto" target="_blank" rel="noopener" class="facebook" aria-label="Facebook">Facebook</a>

      <a href="https://www.instagram.com/rti_auto_locksmith/" target="_blank" rel="noopener" class="instagram" aria-label="Instagram">Instagram</a>
      <a href="https://www.youtube.com/@rtiautolocksmith6312" target="_blank" rel="noopener" class="youtube" aria-label="Visit our YouTube channel">YouTube</a>
      <a href="https://g.co/kgs/jAE13ib" target="_blank" rel="noopener" class="google" aria-label="Google">Google</a></div>
    <div style="flex-basis:100%"><p>Based in Wigan, England. Mobile locksmith services. Workshop visits by prior arrangement only.</p>
      <p>RTi Auto Locksmith is a trading name of RTI AUTOLOCKSMITH LTD. Registered in England and Wales, company number 10434182.</p>
      <a href="/privacy.html">Privacy Policy</a><a href="/terms.html">Terms and Conditions</a></div>
  </div></footer>
  <button id="backToTop" aria-label="Back to top">↑</button>`;
const buttons = wa => `<a class="call" href="tel:${phoneHref}"><svg class="icon" aria-hidden="true"><use href="images/service-icons.svg#phone"></use></svg>Call Now</a><a class="chat" href="${wa}"><svg class="icon" aria-hidden="true"><use href="images/service-icons.svg#wa"></use></svg>WhatsApp</a>`;
const actions = wa => `<div class="actions">${buttons(wa)}</div>`;
const bar = wa => `  <nav class="contact-bar" aria-label="Quick contact">${buttons(wa)}</nav>`;
const icon = id => `<svg class="icon" aria-hidden="true"><use href="images/service-icons.svg#${id}"></use></svg>`;
const services = [
  ["car", "Car Key Replacement", "Lost keys, spare keys, cutting &amp; programming.", "/#key-replacement"],
  ["truck", "Truck &amp; HGV Locksmith", "Replacement keys, programming &amp; emergency assistance.", "truck-hgv-locksmith.html"],
  ["bike", "Motorcycle &amp; Scooter Locksmith", "Lost keys, smart keys &amp; programming.", "motorcycle-scooter-locksmith.html"],
  ["ecu", "ECU &amp; Automotive Electronics", "Diagnostics, repair, cloning &amp; remapping.", "ecu-automotive-electronics.html"],
  ["urgent", "24/7 Emergency Locksmith", "Locked out or lost all your keys?", "/#lockout"]
];
function cards(car, emergency) {
  const links = {car, urgent:emergency};
  return `<div class="cards">
${services.map(([id,title,copy,url]) => `        <a href="${links[id] || url}">${icon(id)}<span><strong>${title}</strong><small>${copy}</small></span>${icon("arrow")}</a>`).join("\n")}
      </div>`;
}
const closing = wa => `<section class="closing"><div class="wrap"><div><h2>Get a quote</h2><p>Share your postcode, vehicle make, model, year and what you need.</p></div>${actions(wa)}</div></section>`;
module.exports = {services,name,phoneHref,whatsappUrl,email,area,hours,header,footer,actions,bar,icon,cards,closing};
