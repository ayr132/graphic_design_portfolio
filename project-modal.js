// Project popups: a card with data-project="id" opens the matching
// <template id="project-id"> inside a <dialog> instead of following its link.
// Without JavaScript the card's href still opens the file, so nothing breaks.
(() => {
  const cards = document.querySelectorAll(".project-card[data-project]");
  if (!cards.length || typeof HTMLDialogElement !== "function") return;

  const dialog = document.createElement("dialog");
  dialog.className = "project-modal";
  dialog.setAttribute("aria-labelledby", "project-modal-title");
  dialog.innerHTML = `
    <button type="button" class="project-modal-close" aria-label="Close project details">
      <span aria-hidden="true">&times;</span>
    </button>
    <div class="project-modal-body"></div>`;
  document.body.append(dialog);

  const body = dialog.querySelector(".project-modal-body");
  let lastCard = null;

  const open = (card) => {
    const tpl = document.getElementById(`project-${card.dataset.project}`);
    if (!tpl) return false;
    body.replaceChildren(tpl.content.cloneNode(true));
    // The first heading in the template names the dialog
    const heading = body.querySelector("h2");
    if (heading) heading.id = "project-modal-title";
    lastCard = card;
    dialog.showModal();
    dialog.scrollTop = 0;
    document.body.classList.add("modal-open");
    return true;
  };

  cards.forEach((card) => {
    card.addEventListener("click", (event) => {
      // Let modified clicks (new tab, etc.) keep the normal link behaviour
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
      if (open(card)) event.preventDefault();
    });
  });

  dialog.querySelector(".project-modal-close").addEventListener("click", () => dialog.close());

  // Clicking the dimmed backdrop (outside the panel) closes the popup
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener("close", () => {
    document.body.classList.remove("modal-open");
    if (lastCard) lastCard.focus();
  });
})();
