/* global document, Image */
const viewer = document.createElement("dialog");
viewer.className = "lookleaf-view";
viewer.setAttribute("aria-label", "Image preview");
const closeButton = document.createElement("button");
closeButton.textContent = "Close";
const full = new Image();
viewer.append(closeButton, full);
document.body.append(viewer);
viewer.addEventListener("click", () => viewer.close());

for (const image of document.querySelectorAll(".lookbook section img")) {
  image.dataset.zoom = "";
  image.tabIndex = 0;
  image.setAttribute("role", "button");
  image.setAttribute("aria-haspopup", "dialog");
  image.setAttribute("aria-label", "Enlarge image. " + image.alt);
  function enlarge() {
    full.src = image.currentSrc;
    full.alt = image.alt;
    viewer.showModal();
  }
  image.addEventListener("click", enlarge);
  image.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      enlarge();
    }
  });
}
