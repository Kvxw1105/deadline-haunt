(function () {
  "use strict";
  var KEY = "deadline-haunt-v1";
  var setupEl = document.getElementById("setup");
  var trackerEl = document.getElementById("tracker");
  var nameEl = document.getElementById("taskName");
  var deadlineEl = document.getElementById("deadline");
  var errorEl = document.getElementById("setupError");
  var titleEl = document.getElementById("taskTitle");
  var countdownEl = document.getElementById("countdown");
  var statusEl = document.getElementById("statusLine");
  var stepsEl = document.getElementById("steps");
  var bannerEl = document.getElementById("banner");
  var ghostEl = document.getElementById("ghost");
  var timer = null;
  var state = null;

  function save() { localStorage.setItem(KEY, JSON.stringify(state)); }
  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; }
  }
  function fmt(ms) {
    if (ms <= 0) return "0d 0h 0m 0s";
    var s = Math.floor(ms / 1000);
    var d = Math.floor(s / 86400); s -= d * 86400;
    var h = Math.floor(s / 3600); s -= h * 3600;
    var m = Math.floor(s / 60); s -= m * 60;
    return d + "d " + h + "h " + m + "m " + s + "s";
  }
  function allDone() { return state.steps.every(function (st) { return st.done; }); }

  function render() {
    if (!state) {
      setupEl.hidden = false; trackerEl.hidden = true;
      document.body.classList.remove("haunted", "celebrated");
      bannerEl.hidden = true;
      ghostEl.textContent = "👻";
      nameEl.value = "";
      deadlineEl.value = "";
      return;
    }
    setupEl.hidden = true; trackerEl.hidden = false;
    titleEl.textContent = state.task;
    stepsEl.innerHTML = "";
    state.steps.forEach(function (step, i) {
      var li = document.createElement("li");
      if (step.done) li.className = "done";
      var cb = document.createElement("input");
      cb.type = "checkbox"; cb.checked = step.done;
      cb.addEventListener("change", function () { step.done = cb.checked; save(); render(); });
      var tx = document.createElement("input");
      tx.type = "text"; tx.value = step.text; tx.maxLength = 80;
      tx.placeholder = "Step " + (i + 1);
      tx.addEventListener("input", function () { step.text = tx.value; save(); });
      li.appendChild(cb); li.appendChild(tx);
      stepsEl.appendChild(li);
    });
    tick();
  }

  function tick() {
    if (!state) return;
    var left = new Date(state.deadlineISO).getTime() - Date.now();
    countdownEl.textContent = fmt(left);
    var newPhase = allDone() ? "celebrated" : (left <= 0 ? "haunted" : "tracking");
    var alreadyHaunted = document.body.classList.contains("haunted");
    var alreadyCelebrated = document.body.classList.contains("celebrated");
    if (newPhase === "celebrated" && !alreadyCelebrated) {
      document.body.classList.remove("haunted");
      document.body.classList.add("celebrated");
      ghostEl.textContent = "🎃";
      statusEl.textContent = "All steps done — you beat the deadline!";
      bannerEl.hidden = false;
      bannerEl.textContent = "🎃 Pumpkin party! Task complete. 🎃";
    } else if (newPhase === "haunted" && !alreadyHaunted) {
      document.body.classList.remove("celebrated");
      document.body.classList.add("haunted");
      ghostEl.textContent = "👻";
      statusEl.textContent = "Time's up… the ghost is here. Finish the steps to banish it!";
      bannerEl.hidden = false;
      bannerEl.textContent = "👻 HAUNTED! Deadline missed. 👻";
    } else if (newPhase === "tracking") {
      document.body.classList.remove("haunted", "celebrated");
      bannerEl.hidden = true;
      ghostEl.textContent = "👻";
      statusEl.textContent = "The ghost is watching the clock…";
    }
  }

  document.getElementById("startBtn").addEventListener("click", function () {
    var name = nameEl.value.trim();
    var dl = deadlineEl.value;
    errorEl.hidden = true;
    if (!name) { errorEl.textContent = "Give your task a name first."; errorEl.hidden = false; return; }
    if (!dl) { errorEl.textContent = "Pick a deadline."; errorEl.hidden = false; return; }
    var when = new Date(dl).getTime();
    if (isNaN(when) || when <= Date.now()) {
      errorEl.textContent = "That deadline is in the past — the ghost already won. Pick a future time.";
      errorEl.hidden = false; return;
    }
    state = {
      task: name,
      deadlineISO: new Date(when).toISOString(),
      steps: [{ text: "", done: false }, { text: "", done: false }, { text: "", done: false }]
    };
    save(); render();
  });

  document.getElementById("resetBtn").addEventListener("click", function () {
    state = null;
    localStorage.removeItem(KEY);
    render();
  });

  state = load();
  render();
  timer = setInterval(tick, 1000);
})();
