// Preserve the original section buttons, including their route handlers.
const body = document.getElementById("records-body");
function connectMenu() {
  const nav = body.querySelector(".records-workspace-nav");
  if (!nav || nav.querySelector(".area-menu")) return;
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "area-menu";
  function setOpen(open) {
    const active = nav.querySelector('[aria-current="true"]');
    const label = active?.textContent.trim() || "Seções";
    toggle.textContent = open ? "Fechar menu" : label;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute(
      "aria-label",
      open ? "Fechar menu" : "Abrir menu · " + label,
    );
    nav.dataset.folded = String(!open);
  }
  toggle.onclick = () => setOpen(nav.dataset.folded === "true");
  nav.prepend(toggle);
  setOpen(false);
  nav.addEventListener("click", (event) => {
    if (!event.target.closest(".celestial-button")) return;
    setOpen(false);
    if (toggle.offsetWidth) {
      toggle.focus({ preventScroll: true });
      toggle.scrollIntoView({ block: "nearest" });
    } else {
      const scroller = nav.closest(".records-scroll");
      if (scroller && scroller.scrollTop > nav.offsetTop)
        scroller.scrollTop = 0;
    }
  });
  nav.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      toggle.offsetWidth &&
      nav.dataset.folded === "false"
    ) {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      toggle.focus();
    }
  });
}
if (body) {
  new MutationObserver(connectMenu).observe(body, { childList: true });
  connectMenu();
}
