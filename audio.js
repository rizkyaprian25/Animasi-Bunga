(function () {
  const TARGET_VOLUME = 0.75;
  const FADE_DURATION_MS = 1400;

  let audio = null;
  let muted = false;
  let fadeRaf = null;

  // Optional Web Audio analyser for ambient music-synced glow (http/https only for CORS safety)
  let audioCtx = null;
  let analyser = null;
  let freqData = null;
  let smoothEnergy = 0;

  function encodeAssetPath(filePath) {
    return String(filePath || "")
      .split("/")
      .map((seg) => encodeURIComponent(seg))
      .join("/");
  }

  function ensureAudio() {
    if (audio) return audio;
    const cfg = window.UCAPAN || {};
    const file = cfg.lagu;
    if (!file) return null;

    audio = new Audio(encodeAssetPath(file));
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0;
    audio.muted = muted;
    return audio;
  }

  function tryAttachAnalyser(el) {
    if (analyser || !el) return;
    // Never attach MediaElementSource on file:// to avoid browser CORS muting the MP3
    if (window.location.protocol !== "http:" && window.location.protocol !== "https:") {
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
      const source = audioCtx.createMediaElementSource(el);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.82;
      source.connect(analyser);
      analyser.connect(audioCtx.destination);
      freqData = new Uint8Array(analyser.frequencyBinCount);
    } catch (_) {
      analyser = null;
      freqData = null;
    }
  }

  function fadeInVolume(el) {
    if (fadeRaf !== null) {
      cancelAnimationFrame(fadeRaf);
      fadeRaf = null;
    }
    const startTime = performance.now();
    const startVol = el.volume || 0;

    function step(now) {
      const t = Math.min(1, (now - startTime) / FADE_DURATION_MS);
      const eased = 1 - Math.pow(1 - t, 3);
      el.volume = Math.min(TARGET_VOLUME, startVol + (TARGET_VOLUME - startVol) * eased);
      if (t < 1 && !el.paused) {
        fadeRaf = requestAnimationFrame(step);
      } else {
        fadeRaf = null;
      }
    }

    fadeRaf = requestAnimationFrame(step);
  }

  function playMusic() {
    const el = ensureAudio();
    if (!el) return;

    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }

    if (!el.paused && !el.ended) {
      return;
    }

    tryAttachAnalyser(el);
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }

    try {
      el.volume = 0.01;
      el.muted = muted;
      const promise = el.play();
      if (promise && typeof promise.then === "function") {
        promise
          .then(() => {
            fadeInVolume(el);
          })
          .catch(() => {});
      } else {
        fadeInVolume(el);
      }
    } catch (_) {
      // Ignore unexpected media errors
    }
  }

  function toggleMute() {
    muted = !muted;
    if (audio) {
      audio.muted = muted;
    }
    return muted;
  }

  function isMuted() {
    return muted;
  }

  function getEnergy(elapsedSec) {
    if (muted || !audio || audio.paused) {
      smoothEnergy *= 0.92;
      return smoothEnergy;
    }
    if (analyser && freqData) {
      try {
        analyser.getByteFrequencyData(freqData);
        // Average low-mid bins for gentle warm emotional pulse
        let sum = 0;
        const bins = Math.min(12, freqData.length);
        for (let i = 0; i < bins; i++) {
          sum += freqData[i];
        }
        const raw = sum / (bins * 255);
        smoothEnergy += (raw - smoothEnergy) * 0.14;
        return smoothEnergy;
      } catch (_) {
        // Fall through to organic breath wave
      }
    }
    const wave = 0.32 + 0.22 * Math.sin((elapsedSec || 0) * 1.35);
    smoothEnergy += (wave - smoothEnergy) * 0.1;
    return smoothEnergy;
  }

  function getDebugState() {
    if (!audio) return { initialized: false };
    return {
      initialized: true,
      src: audio.src,
      paused: audio.paused,
      muted: audio.muted,
      volume: audio.volume,
      readyState: audio.readyState,
      currentTime: audio.currentTime,
      analyserActive: Boolean(analyser),
      error: audio.error ? { code: audio.error.code, message: audio.error.message } : null
    };
  }

  window.BouquetAudio = {
    playMusic,
    toggleMute,
    isMuted,
    getEnergy,
    getDebugState
  };
})();
