(function () {
  document.addEventListener("DOMContentLoaded", () => {
    const canvas = document.getElementById("bouquet-canvas");
    const greetingStage = document.getElementById("greeting-stage");
    const bouquetHud = document.getElementById("bouquet-hud");
    const whisperEl = document.getElementById("whisper-caption");
    const openBtn = document.getElementById("open-bouquet-btn");

    const greetTo = document.getElementById("greet-to");
    const greetTitle = document.getElementById("greet-title");
    const greetMsg = document.getElementById("greet-msg");
    const greetFrom = document.getElementById("greet-from");
    const dedicationEl = document.getElementById("bouquet-dedication");

    const btnReplay = document.getElementById("btn-replay");
    const btnLetter = document.getElementById("btn-letter");
    const btnSave = document.getElementById("btn-save");
    const btnAudio = document.getElementById("btn-audio");

    const cfg = window.UCAPAN || {};
    const data = {
      to: cfg.untuk || "Kebayoran Baru → Edinburgh",
      title: cfg.judul || "For You, Before You Go...",
      msg: cfg.pesan || "",
      from: cfg.dari || "",
      note: cfg.catatanBawah || ""
    };

    let timers = [];

    const engine = new window.AsciiBouquetEngine(canvas);
    engine.setMode("ambient");
    engine.start();

    function clearSequenceTimers() {
      for (const id of timers) {
        clearTimeout(id);
      }
      timers = [];
    }

    function schedule(fn, ms) {
      const id = setTimeout(fn, ms);
      timers.push(id);
      return id;
    }

    function setWhisper(text, visible) {
      if (!whisperEl) return;
      if (text !== null) {
        whisperEl.textContent = text;
      }
      whisperEl.classList.toggle("is-visible", Boolean(visible));
    }

    function runRevealSequence() {
      clearSequenceTimers();
      bouquetHud.classList.remove("is-visible");
      bouquetHud.setAttribute("aria-hidden", "true");
      setWhisper("", false);

      // Whispering poetic subtitles synchronized with the ~11.5s cinematic reveal
      schedule(() => setWhisper("from Kebayoran Baru...", true), 1000);
      schedule(() => setWhisper(null, false), 4300);

      schedule(() => setWhisper("may the wind carry you to Edinburgh", true), 5000);
      schedule(() => setWhisper(null, false), 9500);

      // Reveal full dedication & minimal 4-button HUD smoothly right as ribbon tails & butterflies settle
      schedule(() => {
        setWhisper("", false);
        bouquetHud.classList.add("is-visible");
        bouquetHud.setAttribute("aria-hidden", "false");
      }, 10900);
    }

    function applyGreeting() {
      greetTo.textContent = data.to;
      greetTitle.textContent = data.title;
      greetFrom.textContent = data.from;
      document.title = `${data.to} ✿`;

      greetMsg.textContent = "";
      const paragraphs = String(data.msg)
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean);

      paragraphs.forEach((text, idx) => {
        const p = document.createElement("p");
        p.className = "msg-para";
        if (idx === paragraphs.length - 1 && paragraphs.length > 1) {
          p.classList.add("msg-farewell");
        } else {
          p.style.animationDelay = `${0.75 + idx * 0.35}s`;
        }
        p.textContent = text;
        greetMsg.appendChild(p);
      });

      dedicationEl.textContent = "";
      if (data.note) {
        if (data.note.includes("—")) {
          const parts = data.note.split("—");
          parts.forEach((part, idx) => {
            const span = document.createElement("span");
            span.textContent = part.trim();
            dedicationEl.appendChild(span);
            if (idx < parts.length - 1) {
              const sep = document.createElement("span");
              sep.className = "sep";
              sep.textContent = "—";
              dedicationEl.appendChild(sep);
            }
          });
        } else {
          dedicationEl.textContent = data.note;
        }
      }
    }

    function openBouquet() {
      if (window.BouquetAudio) {
        window.BouquetAudio.playMusic();
      }
      if (typeof engine.triggerLetterDissolve === "function") {
        engine.triggerLetterDissolve();
      }
      greetingStage.classList.add("is-hidden");
      engine.setMode("bouquet");
      runRevealSequence();
    }

    function showGreeting() {
      clearSequenceTimers();
      setWhisper("", false);
      bouquetHud.classList.remove("is-visible");
      bouquetHud.setAttribute("aria-hidden", "true");
      greetingStage.classList.remove("is-hidden");
    }

    function saveKeepsake() {
      if (typeof engine.exportKeepsake !== "function") return;
      try {
        const dataUrl = engine.exportKeepsake(data.note, data.to);
        const link = document.createElement("a");
        link.href = dataUrl;
        link.download = "sayonara-bouquet.png";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } catch (_) {
        // Silently ignore export errors on restricted browsers
      }
    }

    applyGreeting();

    openBtn.addEventListener("click", openBouquet);

    btnReplay.addEventListener("click", () => {
      engine.replay();
      runRevealSequence();
    });

    btnLetter.addEventListener("click", showGreeting);

    if (btnSave) {
      btnSave.addEventListener("click", saveKeepsake);
    }

    btnAudio.addEventListener("click", () => {
      if (!window.BouquetAudio) return;
      const isMuted = window.BouquetAudio.toggleMute();
      btnAudio.classList.toggle("is-muted", isMuted);
      btnAudio.setAttribute("aria-pressed", String(isMuted));
    });
  });
})();
