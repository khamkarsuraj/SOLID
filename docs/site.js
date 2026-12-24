// Minimal Python syntax highlighter for the code blocks on this site.
(function () {
  var KEYWORDS = /\b(def|class|return|if|elif|else|for|in|import|from|raise|pass|None|True|False|not|and|or|with|as|lambda|yield|try|except|finally|while|is|del|assert|self)\b/;
  var BUILTINS = /\b(print|len|sum|isinstance|float|int|str|list|dict|set|super|open|range|type|hasattr|round|NotImplementedError|TypeError|ValueError|Protocol|ABC|abstractmethod|dataclass)\b/;
  var TOKEN = new RegExp(
    "(#.*$)" +                                              // 1 comment
    "|(\"\"\"[\\s\\S]*?\"\"\"|'''[\\s\\S]*?'''|f?\"(?:\\\\.|[^\"\\\\\\n])*\"|f?'(?:\\\\.|[^'\\\\\\n])*')" + // 2 string
    "|(@[\\w.]+)" +                                         // 3 decorator
    "|\\b(def|class)(\\s+)([A-Za-z_]\\w*)" +                // 4,5,6 def/class name
    "|" + KEYWORDS.source +                                 // 7 keyword
    "|" + BUILTINS.source +                                 // 8 builtin
    "|\\b(\\d+(?:\\.\\d+)?)\\b",                            // 9 number
    "gm"
  );

  function esc(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function highlight(src) {
    var out = "", last = 0, m;
    TOKEN.lastIndex = 0;
    while ((m = TOKEN.exec(src)) !== null) {
      out += esc(src.slice(last, m.index));
      if (m[1]) out += '<span class="hl-cm">' + esc(m[1]) + "</span>";
      else if (m[2]) out += '<span class="hl-str">' + esc(m[2]) + "</span>";
      else if (m[3]) out += '<span class="hl-dec">' + esc(m[3]) + "</span>";
      else if (m[4]) out += '<span class="hl-kw">' + m[4] + "</span>" + m[5] + '<span class="hl-def">' + esc(m[6]) + "</span>";
      else if (m[7]) out += '<span class="hl-kw">' + m[7] + "</span>";
      else if (m[8]) out += '<span class="hl-bi">' + m[8] + "</span>";
      else if (m[9]) out += '<span class="hl-num">' + m[9] + "</span>";
      last = m.index + m[0].length;
    }
    return out + esc(src.slice(last));
  }

  document.querySelectorAll("pre code.python").forEach(function (block) {
    block.innerHTML = highlight(block.textContent);
  });
})();

// Copy buttons in the terminal block.
(function () {
  var CHECK = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" d="M5 12.5l4.5 4.5L19 7"/></svg>';
  document.querySelectorAll(".terminal-line .copy").forEach(function (btn) {
    var icon = btn.innerHTML;
    btn.addEventListener("click", function () {
      var text = btn.parentNode.querySelector("code").textContent;
      navigator.clipboard.writeText(text).then(function () {
        btn.innerHTML = CHECK;
        btn.classList.add("copied");
        btn.setAttribute("aria-label", "Copied");
        setTimeout(function () {
          btn.innerHTML = icon;
          btn.classList.remove("copied");
          btn.setAttribute("aria-label", "Copy command");
        }, 1500);
      });
    });
  });
})();

// Lesson progress, kept in the visitor's browser (localStorage).
(function () {
  var KEY = "solid-progress";
  var LESSONS = ["srp", "ocp", "lsp", "isp", "dip"];
  var TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="M5 12.5l4.5 4.5L19 7"/></svg>';
  var NAMES = { srp: "Single Responsibility", ocp: "Open-Closed", lsp: "Liskov Substitution", isp: "Interface Segregation", dip: "Dependency Inversion" };

  function load() {
    try { var v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : []; }
    catch (e) { return []; }
  }
  function save(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
  }

  function render() {
    var done = load();
    document.querySelectorAll("[data-lesson]").forEach(function (el) {
      var isDone = done.indexOf(el.getAttribute("data-lesson")) >= 0;
      el.classList.toggle("done", isDone);
      var tags = el.classList.contains("lesson-card") && el.querySelector(".tags");
      if (tags) {
        var tag = tags.querySelector(".done-tag");
        if (isDone && !tag) {
          tag = document.createElement("span");
          tag.className = "tag ok done-tag";
          tag.innerHTML = TICK + "Completed";
          tags.appendChild(tag);
        } else if (!isDone && tag) {
          tag.remove();
        }
      }
    });
    var count = LESSONS.filter(function (l) { return done.indexOf(l) >= 0; }).length;
    document.querySelectorAll("[data-progress-count]").forEach(function (el) { el.textContent = count + " / 5"; });
    document.querySelectorAll("[data-progress-bar]").forEach(function (el) { el.style.width = (count * 20) + "%"; });

    var next = document.querySelector("[data-continue]");
    if (next) {
      var first = LESSONS.filter(function (l) { return done.indexOf(l) < 0; })[0];
      if (!first) { next.textContent = "All five lessons complete"; next.href = "dip.html"; }
      else if (count === 0) { next.textContent = "Begin: " + NAMES[first]; next.href = first + ".html"; }
      else { next.textContent = "Continue: " + NAMES[first]; next.href = first + ".html"; }
    }

    var mark = document.querySelector("[data-mark]");
    var page = document.body.getAttribute("data-lesson");
    if (mark && page) {
      var isDone = done.indexOf(page) >= 0;
      mark.classList.toggle("done", isDone);
      mark.innerHTML = isDone ? TICK + "Completed (undo)" : "Mark lesson complete";
    }
  }

  var mark = document.querySelector("[data-mark]");
  var page = document.body.getAttribute("data-lesson");
  if (mark && page) {
    mark.addEventListener("click", function () {
      var done = load();
      var i = done.indexOf(page);
      if (i >= 0) done.splice(i, 1); else done.push(page);
      save(done);
      render();
    });
  }
  render();
})();
