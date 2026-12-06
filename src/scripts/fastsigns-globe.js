(function () {
  "use strict";

  var items = Array.prototype.slice.call(
    document.querySelectorAll("#galGrid .gal-item")
  );
  if (!items.length) return;

  var lightbox = document.getElementById("galLightbox");
  var dialog = lightbox.querySelector(".gal-lightbox-dialog");
  var imgEl = document.getElementById("galLightboxImg");
  var frameEl = document.getElementById("galLightboxWireframe");
  var placeholderEl = document.getElementById("galLightboxPlaceholder");
  var titleEl = document.getElementById("galLightboxTitle");
  var descEl = document.getElementById("galLightboxDesc");
  var counterEl = document.getElementById("galLightboxCounter");
  var closeBtn = document.getElementById("galLightboxClose");
  var prevBtn = document.getElementById("galLightboxPrev");
  var nextBtn = document.getElementById("galLightboxNext");
  var current = 0;
  var lastFocused = null;

  // each card is a wireframe page (data-frame), an image (an <img> in the card), or a placeholder
  function render() {
    var el = items[current];
    var title = el.querySelector(".gal-cap-title").textContent;
    var desc = el.querySelector(".gal-cap-desc").textContent;
    var frame = el.dataset.frame || "";
    var srcImg = el.querySelector("img");

    dialog.classList.toggle("is-frame", !!frame);
    frameEl.hidden = !frame;
    if (frame) {
      if (frameEl.getAttribute("src") !== frame) frameEl.setAttribute("src", frame);
      frameEl.title = title;
      imgEl.removeAttribute("src");
      imgEl.style.display = "none";
      placeholderEl.style.display = "none";
    } else if (srcImg) {
      imgEl.src = srcImg.currentSrc || srcImg.src;
      imgEl.alt = srcImg.alt || title;
      imgEl.style.display = "block";
      placeholderEl.style.display = "none";
    } else {
      imgEl.removeAttribute("src");
      imgEl.style.display = "none";
      placeholderEl.style.display = "flex";
    }
    titleEl.textContent = title;
    descEl.textContent = desc;
    counterEl.textContent = current + 1 + " / " + items.length;
    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === items.length - 1;
  }

  function isOpen() {
    return lightbox.classList.contains("is-open");
  }

  function open(index) {
    current = index;
    lastFocused = document.activeElement;
    render();
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    closeBtn.focus();
    document.addEventListener("keydown", onKeydown);
  }

  function close() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    document.removeEventListener("keydown", onKeydown);
    if (lastFocused) lastFocused.focus();
  }

  function go(delta) {
    var next = current + delta;
    if (next < 0 || next >= items.length) return;
    current = next;
    render();
  }

  function handleKey(key) {
    if (key === "Escape") close();
    else if (key === "ArrowRight") go(1);
    else if (key === "ArrowLeft") go(-1);
  }

  function onKeydown(e) {
    handleKey(e.key);
  }

  // keys pressed while a wireframe has focus are forwarded from inside its frame
  window.addEventListener("message", function (e) {
    if (e.origin !== location.origin || !e.data || !e.data.galKey) return;
    if (isOpen()) handleKey(e.data.galKey);
  });

  items.forEach(function (el, i) {
    el.addEventListener("click", function () {
      open(i);
    });
  });
  closeBtn.addEventListener("click", close);
  prevBtn.addEventListener("click", function () {
    go(-1);
  });
  nextBtn.addEventListener("click", function () {
    go(1);
  });
  lightbox.addEventListener("click", function (e) {
    if (e.target === lightbox) close();
  });
})();
