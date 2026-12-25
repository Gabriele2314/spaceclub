// Il cerchio si illumina dove passa il cursore (o il dito).
(() => {
  "use strict";
  const cerchio = document.querySelector("#cerchio");
  if (!cerchio) return;
  const illumina = e => {
    const q = cerchio.getBoundingClientRect();
    cerchio.style.setProperty("--x", `${((e.clientX - q.left) / q.width * 100).toFixed(1)}%`);
    cerchio.style.setProperty("--y", `${((e.clientY - q.top) / q.height * 100).toFixed(1)}%`);
    cerchio.classList.add("acceso");
  };
  cerchio.addEventListener("pointerenter", illumina);
  cerchio.addEventListener("pointermove", illumina);
  cerchio.addEventListener("pointerleave", () => cerchio.classList.remove("acceso"));
})();
