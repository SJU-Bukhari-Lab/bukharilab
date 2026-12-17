/* Original interactive teaching examples for Bukhari Lab's learning pathway. */
(() => {
  "use strict";
  const qs = (root, selector) => root.querySelector(selector);
  const qsa = (root, selector) => Array.from(root.querySelectorAll(selector));
  const set = (root, selector, value) => { qs(root, selector).textContent = value; };
  const number = (root, id) => Number(qs(root, "#" + id).value);
  const fmt = (n, places = 2) => n.toFixed(places);
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const colors = {
    training: "var(--learn-positive)", test: "var(--learn-negative)",
    model: "var(--learn-model)", truth: "var(--learn-true)", grid: "var(--learn-grid)"
  };
  const svg = (title, contents, height = 258) =>
    '<svg viewBox="0 0 520 ' + height + '" role="img" aria-label="' + title + '" xmlns="http://www.w3.org/2000/svg">' + contents + '</svg>';
  const line = (x1, y1, x2, y2, cls = "grid") =>
    '<line class="' + cls + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"/>';
  const label = (x, y, value, anchor = "middle", cls = "tick") =>
    '<text class="' + cls + '" x="' + x + '" y="' + y + '" text-anchor="' + anchor + '">' + value + '</text>';
  const circle = (x, y, fill, r = 5, extra = "") =>
    '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '" ' + extra + '/>';
  const path = (points, stroke, width = 2.5, extra = "") =>
    '<polyline points="' + points.map(p => p.map(v => fmt(v, 2)).join(",")).join(" ") +
    '" fill="none" stroke="' + stroke + '" stroke-width="' + width + '" stroke-linejoin="round" stroke-linecap="round" ' + extra + '/>';
  const chart = (root, selector, title, contents, height) => { qs(root, selector).innerHTML = svg(title, contents, height); };
  // SVG text in these plots is generated only from fixed labels and numeric calculations.
  function axes(xMin, xMax, yMin, yMax, xTicks, yTicks, xName, yName) {
    const L = 57, R = 502, T = 20, B = 218;
    const x = v => L + (v - xMin) * (R - L) / (xMax - xMin);
    const y = v => B - (v - yMin) * (B - T) / (yMax - yMin);
    let marks = "";
    for (const v of yTicks) marks += line(L, y(v), R, y(v)) + label(L - 8, y(v) + 4, Number(v.toFixed(2)), "end");
    for (const v of xTicks) marks += line(x(v), T, x(v), B) + label(x(v), B + 16, Number(v.toFixed(2)));
    marks += line(L, B, R, B, "axis") + line(L, T, L, B, "axis");
    marks += label((L + R) / 2, 251, xName, "middle", "") +
      '<text transform="translate(13 119) rotate(-90)" text-anchor="middle">' + yName + '</text>';
    return { x, y, marks, L, R, T, B };
  }
  function initShare(root) {
    const toggle = qs(root, "[data-share-toggle]");
    const menu = qs(root, ".learn-share-menu");
    const status = qs(root, "[data-share-status]");
    let url;
    try { url = new URL(root.dataset.shareUrl, location.origin).href; } catch { url = location.href.split("#")[0]; }
    const title = root.dataset.shareTitle || document.title;
    const encoded = encodeURIComponent(url);
    qs(root, '[data-share-network="linkedin"]').href = "https://www.linkedin.com/sharing/share-offsite/?url=" + encoded;
    qs(root, '[data-share-network="x"]').href = "https://twitter.com/intent/tweet?url=" + encoded + "&text=" + encodeURIComponent(title);
    qs(root, '[data-share-network="email"]').addEventListener("click", () => {
      open(false);
      location.href = "mailto:?subject=" + encodeURIComponent(title) + "&body=" + encoded;
    });
    function open(show) { menu.hidden = !show; toggle.setAttribute("aria-expanded", String(show)); }
    toggle.addEventListener("click", () => open(menu.hidden));
    document.addEventListener("click", e => { if (!root.contains(e.target)) open(false); });
    root.addEventListener("keydown", e => { if (e.key === "Escape") { open(false); toggle.focus(); } });
    qsa(menu, "a").forEach(a => a.addEventListener("click", () => open(false)));
    qs(menu, "[data-copy-link]").addEventListener("click", async () => {
      try {
        if (!navigator.clipboard) throw new Error("Clipboard unavailable");
        await navigator.clipboard.writeText(url);
        status.textContent = "Lesson link copied.";
        toggle.textContent = "Link copied ✓";
        window.setTimeout(() => { toggle.textContent = root.closest(".learn-lesson") ? "Share paper ↗" : "Share ↗"; }, 1600);
      } catch {
        window.prompt("Copy this lesson link:", url);
      }
      open(false);
      toggle.focus();
    });
  }
  function initTabs(root) {
    const nav = qs(root, "[data-learn-tabs]");
    const tabs = qsa(nav, "a");
    const panels = qsa(root, "[data-learn-panel]");
    nav.setAttribute("role", "tablist");
    tabs.forEach(tab => {
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", tab.hash.slice(1));
    });
    panels.forEach(panel => { panel.setAttribute("role", "tabpanel"); panel.tabIndex = 0; });
    function activate(id, focus = false, update = false) {
      const selected = tabs.find(tab => tab.hash === "#" + id) || tabs[0];
      tabs.forEach(tab => {
        tab.setAttribute("aria-selected", String(tab === selected));
        tab.tabIndex = tab === selected ? 0 : -1;
      });
      panels.forEach(panel => { panel.hidden = panel.id !== selected.hash.slice(1); });
      if (focus) selected.focus();
      if (update && location.hash !== selected.hash) history.pushState(null, "", selected.hash);
    }
    tabs.forEach((tab, i) => {
      tab.addEventListener("click", e => { e.preventDefault(); activate(tab.hash.slice(1), false, true); });
      tab.addEventListener("keydown", e => {
        let next;
        if (e.key === "ArrowRight") next = (i + 1) % tabs.length;
        if (e.key === "ArrowLeft") next = (i - 1 + tabs.length) % tabs.length;
        if (e.key === "Home") next = 0;
        if (e.key === "End") next = tabs.length - 1;
        if (next !== undefined) { e.preventDefault(); activate(tabs[next].hash.slice(1), true, true); }
      });
    });
    qsa(root, "[data-learn-jump]").forEach(link => link.addEventListener("click", e => {
      e.preventDefault(); activate(link.hash.slice(1), true, true); nav.scrollIntoView({ block: "nearest" });
    }));
    window.addEventListener("hashchange", () => activate(location.hash.slice(1)));
    activate(location.hash.slice(1));
  }
  function initVideo(button) {
    button.addEventListener("click", () => {
      const iframe = document.createElement("iframe");
      iframe.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(button.dataset.videoId) + "?autoplay=1";
      iframe.title = "Bukhari Lab paper explainer";
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      button.replaceWith(iframe);
      iframe.focus();
    });
  }
  function resetInputs(root) {
    qsa(root, 'input[type="range"]').forEach(input => { input.value = input.defaultValue; });
    qsa(root, 'input[type="radio"]').forEach(input => { input.checked = input.defaultChecked; });
  }
  function registerLab(root, render) {
    root.addEventListener("input", render);
    const reset = qs(root, "[data-reset]");
    reset.addEventListener("click", () => { resetInputs(root); render(); });
    render();
  }
  // Stable deterministic toy points; test observations are distinct from training observations.
  const truth = x => 0.85 * Math.sin(3.2 * x) + 0.38 * x;
  const noise = i => 0.21 * Math.sin(i * 133.71 + 0.8) + 0.13 * Math.cos(i * 63.13);
  function dataset(n, test = false) {
    return Array.from({ length: n }, (_, i) => {
      const x = -1 + 2 * (i + (test ? 0.5 : 0)) / (test ? n : n - 1);
      return [x, truth(x) + noise(i + (test ? 500 : 0))];
    });
  }
  function leastSquares(data, degree) {
    const k = degree + 1;
    // A tiny ridge term stabilizes otherwise singular/ill-conditioned fits.
    const a = Array.from({ length: k }, (_, i) =>
      Array.from({ length: k + 1 }, (_, j) =>
        j === k ? data.reduce((sum, [x, y]) => sum + y * x ** i, 0) :
          data.reduce((sum, [x]) => sum + x ** (i + j), i === j ? 1e-7 : 0)));
    for (let col = 0; col < k; col++) {
      let pivot = col;
      for (let row = col + 1; row < k; row++) if (Math.abs(a[row][col]) > Math.abs(a[pivot][col])) pivot = row;
      [a[col], a[pivot]] = [a[pivot], a[col]];
      const divisor = a[col][col];
      for (let j = col; j <= k; j++) a[col][j] /= divisor;
      for (let i = 0; i < k; i++) {
        if (i === col) continue;
        const factor = a[i][col];
        for (let j = col; j <= k; j++) a[i][j] -= factor * a[col][j];
      }
    }
    const coefficients = a.map(row => row[k]);
    return x => coefficients.reduceRight((v, c) => v * x + c, 0);
  }
  function initFit(root) {
    const test = dataset(36, true);
    registerLab(root, () => {
      const degree = number(root, "fit-degree");
      const count = number(root, "fit-count");
      const train = dataset(count);
      const predict = leastSquares(train, degree);
      const mse = data => data.reduce((s, [x, y]) => s + (predict(x) - y) ** 2, 0) / data.length;
      const trainError = mse(train), testError = mse(test);
      set(root, "#fit-degree-value", degree); set(root, "#fit-count-value", count);
      set(root, "[data-train-mse]", fmt(trainError, 4));
      set(root, "[data-test-mse]", fmt(testError, 4));
      set(root, "[data-fit-insight]", testError > 2 * trainError ?
        "The test error is more than twice the training error. Inspect how the curve behaves between observations." :
        "The test and training errors are closer. Compare both when adjusting model complexity.");
      const xs = Array.from({ length: 181 }, (_, i) => -1 + i / 90);
      const range = Math.max(1.6, Math.ceil(Math.max(...xs.map(x => Math.abs(predict(x)))) * 2) / 2);
      const a = axes(-1, 1, -range, range, [-1, -0.5, 0, 0.5, 1], [-range, -range / 2, 0, range / 2, range], "Input x", "Output y");
      const truePath = path(xs.map(x => [a.x(x), a.y(truth(x))]), colors.truth, 2, 'stroke-dasharray="5 4"');
      const modelPath = path(xs.map(x => [a.x(x), a.y(predict(x))]), colors.model, 2.8);
      const testDots = test.map(([x,y]) => circle(a.x(x), a.y(y), colors.test, 3, 'opacity="0.52"')).join("");
      const trainDots = train.map(([x,y]) => circle(a.x(x), a.y(y), colors.training, 4.6, 'stroke="var(--learn-surface)" stroke-width="1"')).join("");
      chart(root, "[data-fit-plot]", "Training and held-out test points, true trend and fitted polynomial", a.marks + truePath + modelPath + testDots + trainDots);
    });
  }
  function initFeatures(root) {
    registerLab(root, () => {
      const raw = qs(root, 'input[name="feature-view"]:checked').value === "raw";
      let s = "";
      if (raw) {
        const a = axes(-1.5, 1.5, -1.5, 1.5, [-1, 0, 1], [-1, 0, 1], "Feature x₁", "Feature x₂");
        s = a.marks;
        for (const x of [-1, 1]) for (const y of [-1, 1]) {
          const positive = x * y < 0;
          s += circle(a.x(x), a.y(y), positive ? colors.training : colors.test, 11);
          s += label(a.x(x), a.y(y) - 17, positive ? "Class +" : "Class −", "middle", "");
        }
        set(root, "[data-feature-insight]", "Opposite corners have the same class. No single straight line separates both positive points from both negative points.");
      } else {
        const x = v => 55 + (v + 1.5) * 410 / 3;
        s = line(55, 170, 465, 170, "axis");
        [-1, 0, 1].forEach(v => { s += line(x(v), 165, x(v), 175, "axis") + label(x(v), 194, v); });
        s += '<line x1="' + x(0) + '" y1="35" x2="' + x(0) + '" y2="170" stroke="' + colors.model + '" stroke-dasharray="6 4" stroke-width="2"/>';
        s += label(x(0), 26, "Decision threshold", "middle", "");
        s += circle(x(-1), 90, colors.training, 10) + circle(x(-1), 122, colors.training, 10) +
          circle(x(1), 90, colors.test, 10) + circle(x(1), 122, colors.test, 10);
        s += label(x(-1), 58, "Class +", "middle", "") + label(x(1), 58, "Class −", "middle", "");
        s += label(260, 235, "Engineered feature z = x₁ × x₂", "middle", "");
        set(root, "[data-feature-insight]", "Different signs give z = −1; matching signs give z = +1. A linear classifier on z can now separate all four examples.");
      }
      chart(root, "[data-feature-plot]", raw ? "XOR classes on opposing corners of a two-dimensional space" : "XOR classes separated by a threshold on the product feature", s);
    });
  }
  function initDimensions(root) {
    registerLab(root, () => {
      const d = number(root, "dimension-count"), n = number(root, "dimension-samples");
      const cells = 4 ** d, coverage = Math.min(100, 100 * n / cells);
      set(root, "#dimension-count-value", d); set(root, "#dimension-samples-value", n.toLocaleString("en-US"));
      set(root, "[data-cell-count]", cells.toLocaleString("en-US"));
      set(root, "[data-cell-coverage]", (coverage < 0.01 ? fmt(coverage, 5) : fmt(coverage, 2)) + "%");
      set(root, "[data-dimension-insight]", "At most " + Math.min(n, cells).toLocaleString("en-US") + " distinct cells can contain a point; collisions reduce coverage further.");
      let s = "";
      const cell = 14;
      for (let i = 0; i < 4; i++) {
        s += '<rect x="' + (60 + i * cell) + '" y="35" width="14" height="14" fill="' + colors.training + '" fill-opacity=".16" stroke="' + colors.training + '"/>';
        for (let j = 0; j < 4; j++) s += '<rect x="' + (215 + i * cell) + '" y="' + (17 + j * cell) + '" width="14" height="14" fill="' + colors.training + '" fill-opacity=".16" stroke="' + colors.training + '"/>';
      }
      for (let z = 3; z >= 0; z--) for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        s += '<rect x="' + (377 + i * 10 + z * 8) + '" y="' + (39 + j * 10 - z * 8) + '" width="10" height="10" fill="var(--learn-surface)" stroke="' + colors.training + '" stroke-width=".8"/>';
      }
      s += label(88, 95, "1D: 4 cells") + label(243, 95, "2D: 16 cells") + label(418, 95, "3D: 64 cells");
      const a = axes(1, 12, 0, 8, [1, 3, 6, 9, 12], [0, 2, 4, 6, 8], "Number of features", "log₁₀ cells");
      let graph = a.marks;
      graph += path(Array.from({length:12}, (_,i) => [a.x(i+1),a.y(Math.log10(4 ** (i+1)))]), colors.model);
      graph += '<line x1="' + a.L + '" x2="' + a.R + '" y1="' + a.y(Math.log10(n)) + '" y2="' + a.y(Math.log10(n)) + '" stroke="' + colors.test + '" stroke-dasharray="5 4" stroke-width="2"/>';
      graph += label(a.R - 4, a.y(Math.log10(n)) - 7, "Data points", "end");
      graph += circle(a.x(d), a.y(Math.log10(cells)), colors.model, 6);
      s += '<g transform="translate(0,110)">' + graph + '</g>';
      chart(root, "[data-dimension-plot]", "Grid cells grow exponentially as dimensions increase; dashed line is sample count", s, 370);
    });
  }
  function voteAccuracy(n, p) {
    let sum = 0;
    for (let k = (n + 1) / 2; k <= n; k++) {
      let choose = 1;
      for (let i = 1; i <= k; i++) choose *= (n - i + 1) / i;
      sum += choose * p ** k * (1 - p) ** (n - k);
    }
    return clamp(sum, 0, 1);
  }
  function initEnsemble(root) {
    registerLab(root, () => {
      const n = number(root, "ensemble-count"), p = number(root, "ensemble-accuracy") / 100;
      const result = voteAccuracy(n, p);
      set(root, "#ensemble-count-value", n); set(root, "#ensemble-accuracy-value", fmt(100 * p, 0) + "%");
      set(root, "[data-single-accuracy]", fmt(100 * p, 1) + "%"); set(root, "[data-vote-accuracy]", fmt(100 * result, 1) + "%");
      set(root, "[data-ensemble-insight]", n === 1 ? "One voter is the original model." :
        p > 0.5 ? "Independent voters better than chance reinforce each other." :
          p < 0.5 ? "Voters worse than chance reinforce the wrong answer." : "At chance, adding independent voters does not improve accuracy.");
      const a = axes(1, 15, 0, 100, [1, 3, 5, 7, 9, 11, 13, 15], [0, 25, 50, 75, 100], "Number of independent voters", "Accuracy (%)");
      let s = a.marks + path(Array.from({ length: 8 }, (_, i) => [a.x(2*i+1), a.y(100*voteAccuracy(2*i+1,p))]), colors.training, 3);
      s += '<line x1="' + a.L + '" x2="' + a.R + '" y1="' + a.y(100*p) + '" y2="' + a.y(100*p) + '" stroke="' + colors.test + '" stroke-dasharray="5 4" stroke-width="2"/>';
      s += circle(a.x(n), a.y(result*100), colors.training, 7, 'stroke="var(--learn-surface)" stroke-width="2"');
      s += label(a.R - 4, Math.max(a.T + 13, a.y(100*p) - 7), "Single model", "end");
      chart(root, "[data-ensemble-plot]", "Majority vote accuracy by ensemble size, assuming independent errors", s);
    });
  }
  function initObjective(root) {
    const loss = w => 14/3 * (w-2)**2, gradient = w => 28/3 * (w-2);
    // Preserve exact numerical iterates; the range input is used only for manual edits/display.
    let w = number(root, "objective-weight"), notice = "";
    function render() {
      const rate = number(root, "objective-rate");
      set(root, "#objective-weight-value", fmt(w, 2)); set(root, "#objective-rate-value", fmt(rate, 2));
      set(root, "[data-objective-loss]", fmt(loss(w), 3)); set(root, "[data-objective-gradient]", fmt(gradient(w), 3));
      set(root, "[data-objective-insight]", notice || (Math.abs(w-2) < .0001 ? "At the minimum, w = 2 and the gradient is zero." : "Next step: w − learning rate × gradient."));
      const span = Math.max(4, Math.abs(w - 2) * 1.12);
      const limit = Math.ceil(loss(2 + span)/25)*25;
      const min = 2-span, max=2+span;
      const a = axes(min, max, 0, limit, [min, 2, max], [0, limit/2, limit], "Weight w", "Mean squared error");
      const s = a.marks + path(Array.from({length: 101}, (_, i) => {
        const p = min + (max-min)*i/100; return [a.x(p), a.y(loss(p))];
      }), colors.model, 3) + circle(a.x(2), a.y(0), colors.training, 5) +
        circle(a.x(w), a.y(loss(w)), colors.test, 7, 'stroke="var(--learn-surface)" stroke-width="2"') +
        label(a.x(2), a.y(0)-13, "Minimum", "middle", "");
      chart(root, "[data-objective-plot]", "Quadratic loss landscape, current weight in red and minimum at weight two", s);
    }
    root.addEventListener("input", e => {
      if (e.target.id === "objective-weight") w = Number(e.target.value);
      notice = "";
      render();
    });
    qs(root, "[data-reset]").addEventListener("click", () => { resetInputs(root); w = number(root,"objective-weight"); notice = ""; render(); });
    qs(root, "[data-gradient-step]").addEventListener("click", () => {
      const old = w, rate = number(root, "objective-rate");
      if (Math.abs(w) > 1e5) { notice = "The steps diverged. Reset and choose a smaller learning rate."; render(); return; }
      w -= rate * gradient(w);
      // If the iterate is outside the slider domain, show it numerically and expand the chart.
      qs(root, "#objective-weight").value = clamp(w, -2, 6);
      notice = fmt(old, 3) + " → " + fmt(w, 3) + (loss(w) > loss(old) + 1e-10 ? ". Loss increased: the update overshot." : ". Loss did not increase.") +
        (w < -2 || w > 6 ? " The current weight is outside the manual slider range." : "");
      render();
    });
    render();
  }
  function initCausality(root) {
    // Improvement counts: treatment 81/87 mild, 192/263 severe; untreated 234/270 mild, 55/80 severe.
    // Both stratified comparisons favor treatment, while the pooled comparison reverses.
    const groups = [
      ["Mild severity", [81,87], [234,270]],
      ["High severity", [192,263], [55,80]]
    ];
    const all = [["All patients", [273,350], [289,350]]];
    registerLab(root, () => {
      const grouped = qs(root, 'input[name="causal-view"]:checked').value === "groups";
      const rows = grouped ? groups : all;
      const pct = pair => 100 * pair[0] / pair[1];
      const L = 140, R = 490, T = 26, B = 202, x = v => L+(R-L)*v/100;
      let s = "";
      [0,25,50,75,100].forEach(v => { s += line(x(v),T,x(v),B) + label(x(v),B+18,v+"%"); });
      rows.forEach(([name,t,c], i) => {
        const y = rows.length === 1 ? 85 : 46 + i*86;
        s += label(L-8,y+15,name,"end","");
        [[t,colors.training],[c,colors.test]].forEach(([pair,color],j) => {
          const end=x(pct(pair)), by=y+j*23;
          s += '<rect x="' + L + '" y="' + by + '" width="' + (end-L) + '" height="17" rx="3" fill="' + color + '"/>';
          s += label(Math.min(end+5,R-5),by+13,fmt(pct(pair),1)+"%",end > R-44 ? "end" : "start");
        });
      });
      s += label((L+R)/2,250,"Improvement rate","middle","");
      chart(root, "[data-causal-plot]", grouped ? "Improvement rates by severity, treatment higher within each group" : "Pooled improvement rates, no treatment higher overall", s);
      qs(root,"[data-causal-table]").innerHTML = '<table class="learn-mini-table"><thead><tr><th scope="col">Group</th><th scope="col">Treatment</th><th scope="col">No treatment</th></tr></thead><tbody>' +
        rows.map(([name,t,c])=> '<tr><th scope="row">'+name+'</th><td>'+t[0]+'/'+t[1]+'</td><td>'+c[0]+'/'+c[1]+'</td></tr>').join("")+"</tbody></table>";
      set(root, "[data-causal-insight]", grouped ?
        "Treatment has a higher improvement percentage within both severity groups, but causal inference requires additional assumptions." :
        "Overall, the untreated group has a higher improvement rate. Is that evidence that treatment causes worse outcomes? Inspect severity groups.");
    });
  }
  function initQuiz(root) {
    const questions = qsa(root, "fieldset[data-answer]");
    qs(root,"[data-check-quiz]").addEventListener("click", () => {
      let score = 0, answered = 0;
      questions.forEach(question => {
        const chosen = qs(question,"input:checked");
        const feedback = qs(question,".learn-quiz-feedback");
        if (!chosen) { feedback.textContent = "Choose an answer."; delete feedback.dataset.correct; return; }
        answered++;
        const correct = chosen.value === question.dataset.answer;
        score += Number(correct);
        feedback.dataset.correct = String(correct);
        feedback.textContent = (correct ? "Correct. " : "Not quite. ") + question.dataset.feedback;
      });
      set(root, "[data-quiz-score]", score+" of "+questions.length+" correct"+(answered < questions.length ? " ("+(questions.length-answered)+" unanswered)" : ""));
    });
    qs(root,"[data-reset-quiz]").addEventListener("click", () => {
      resetInputs(root);
      questions.forEach(question => { const f=qs(question,".learn-quiz-feedback"); f.textContent=""; delete f.dataset.correct; });
      set(root,"[data-quiz-score]","");
    });
  }
  function initCatalog(root) {
    const cards = qsa(root, "[data-learning-card]");
    const groups = qsa(root, "[data-learning-group]");
    const query = qs(root, "[data-learning-search]");
    const size = qs(root, "[data-learning-page-size]");
    const prev = qs(root, "[data-learning-prev]");
    const next = qs(root, "[data-learning-next]");
    let page = 1;
    function render() {
      const tokens = query.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
      const matches = cards.filter(card => tokens.every(token => card.dataset.search.toLowerCase().includes(token)));
      const per = Number(size.value), pages = Math.max(1, Math.ceil(matches.length / per));
      page = Math.max(1, Math.min(page, pages));
      const visible = new Set(matches.slice((page - 1) * per, page * per));
      cards.forEach(card => { card.hidden = !visible.has(card); });
      groups.forEach(group => { group.hidden = !qsa(group, "[data-learning-card]").some(card => !card.hidden); });
      qs(root, "[data-learning-empty]").hidden = matches.length !== 0;
      qs(root, "[data-learning-pages]").hidden = pages === 1;
      set(root, "[data-learning-results]", matches.length ? "Showing " + ((page - 1) * per + 1) + "–" + Math.min(page * per, matches.length) + " of " + matches.length + " papers" : "0 matching papers");
      set(root, "[data-learning-page]", "Page " + page + " of " + pages);
      prev.disabled = page === 1; next.disabled = page === pages;
    }
    query.addEventListener("input", () => { page = 1; render(); });
    size.addEventListener("change", () => { page = 1; render(); });
    prev.addEventListener("click", () => { page--; render(); query.scrollIntoView({block:"nearest"}); });
    next.addEventListener("click", () => { page++; render(); query.scrollIntoView({block:"nearest"}); });
    render();
  }
  function init() {
    qsa(document, "[data-learning-catalog]").forEach(initCatalog);
    qsa(document, ".learning [data-share-url]").forEach(initShare);
    qsa(document, ".learning [data-video-play]").forEach(initVideo);
    qsa(document, ".learn-lesson").forEach(root => { initTabs(root); });
    const labs = { fit: initFit, features: initFeatures, dimensions: initDimensions, ensemble: initEnsemble, objective: initObjective, causality: initCausality };
    qsa(document, ".learning [data-lab]").forEach(root => { if (labs[root.dataset.lab]) labs[root.dataset.lab](root); });
    qsa(document, ".learning [data-learning-quiz]").forEach(initQuiz);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
