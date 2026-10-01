/* Theme toggle, post table of contents, math rendering. */
(function () {
  var root = document.documentElement;

  var btn = document.getElementById("theme-toggle");
  if (btn) {
    btn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
    });
  }

  // Table of contents from h2/h3 in the post body.
  var prose = document.querySelector(".prose");
  var toc = document.getElementById("toc");
  if (prose && toc) {
    var heads = prose.querySelectorAll("h2, h3");
    if (heads.length < 3) {
      toc.classList.add("empty");
    } else {
      var ol = toc.querySelector("ol");
      var links = [];
      heads.forEach(function (h, i) {
        if (!h.id) h.id = "sec-" + i;
        var li = document.createElement("li");
        li.className = h.tagName.toLowerCase();
        var a = document.createElement("a");
        a.href = "#" + h.id;
        a.textContent = h.textContent;
        li.appendChild(a); ol.appendChild(li); links.push([h, a]);
      });
      if ("IntersectionObserver" in window) {
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (!en.isIntersecting) return;
            links.forEach(function (p) { p[1].classList.toggle("active", p[0] === en.target); });
          });
        }, { rootMargin: "-10% 0px -80% 0px" });
        heads.forEach(function (h) { io.observe(h); });
      }
    }
  }

  // Math: render $...$ and $$...$$ with the vendored KaTeX.
  if (prose && window.renderMathInElement) {
    renderMathInElement(prose, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "\\[", right: "\\]", display: true },
        { left: "\\(", right: "\\)", display: false },
        { left: "$", right: "$", display: false }
      ],
      throwOnError: false
    });
  }
})();
