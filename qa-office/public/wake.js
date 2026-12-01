class MicMeter {
  constructor(element) {
    this.el = element;
    this.bar = element ? element.querySelector('i') : null;
    this.label = element ? element.querySelector('span') : null;
    this.runs = new Map();
  }

  attach(key, stream, ctx) {
    if (!this.el) {
      return;
    }
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    ctx.createMediaStreamSource(stream).connect(analyser);
    const data = new Uint8Array(analyser.fftSize);
    const track = stream.getAudioTracks()[0];
    this.label.textContent = track ? `mic: ${track.label || 'default microphone'}` : '';
    this.el.hidden = false;
    this.runs.set(key, analyser);
    const tick = () => {
      if (this.runs.get(key) !== analyser) {
        return;
      }
      analyser.getByteTimeDomainData(data);
      let peak = 0;
      for (const value of data) {
        peak = Math.max(peak, Math.abs(value - 128));
      }
      this.bar.style.setProperty('--level', `${Math.min(100, Math.round((peak / 128) * 160))}%`);
      requestAnimationFrame(tick);
    };
    tick();
  }

  detach(key) {
    this.runs.delete(key);
    if (this.el && !this.runs.size) {
      this.el.hidden = true;
      this.bar.style.setProperty('--level', '0%');
    }
  }
}

class TabLeader {
  static KEY = 'qa-office-voice-tab';

  constructor() {
    this.id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    if (document.hasFocus()) {
      this.claim();
    }
    window.addEventListener('focus', () => this.claim());
    window.addEventListener('pagehide', () => this.release());
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        this.claim();
      }
    });
  }

  claim() {
    try {
      localStorage.setItem(TabLeader.KEY, this.id);
    } catch (error) {
      return;
    }
  }

  release() {
    try {
      if (localStorage.getItem(TabLeader.KEY) === this.id) {
        localStorage.removeItem(TabLeader.KEY);
      }
    } catch (error) {
      return;
    }
  }

  get leading() {
    try {
      const holder = localStorage.getItem(TabLeader.KEY);
      return !holder || holder === this.id;
    } catch (error) {
      return true;
    }
  }
}

class WakeWord {
  static STORE = 'qa-office-wake';
  static MODEL_URL = '/vendor/wake-model.tar.gz';
  static LOAD_TIMEOUT_MS = 120000;
  static AFTER_SPEECH_MS = 1200;

  constructor({ button, onWake, status, meter = null, leader = null, isBusy = () => false }) {
    this.el = { button };
    this.meter = meter;
    this.leader = leader;
    this.isBusy = isBusy;
    this.lastHeard = '';
    this.onWake = onWake;
    this.status = status;
    this.phrase = 'hey claude';
    this.model = null;
    this.loading = null;
    this.starting = null;
    this.live = null;
    this.paused = false;
    this.mutedUntil = 0;
    this.wanted = WakeWord.load();
  }

  static load() {
    try {
      return localStorage.getItem(WakeWord.STORE) === 'on';
    } catch (error) {
      return false;
    }
  }

  save() {
    try {
      localStorage.setItem(WakeWord.STORE, this.wanted ? 'on' : 'off');
    } catch (error) {
      return;
    }
  }

  static normal(text) {
    return String(text || '').toLowerCase().replace(/\[unk\]/g, ' ').replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  get variants() {
    const phrase = WakeWord.normal(this.phrase);
    const words = phrase.split(' ').filter(Boolean);
    const name = words.length > 1 ? words.slice(1).join(' ') : '';
    const extra = name ? [`hi ${name}`, `hey ${name}`, `hello ${name}`] : [];
    return [...new Set([phrase, ...extra].filter(Boolean))];
  }

  heard(text) {
    const said = WakeWord.normal(text);
    if (!said || this.paused || Date.now() < this.mutedUntil || (this.leader && !this.leader.leading)) {
      return;
    }
    const woke = this.variants.some((v) => ` ${said} `.includes(` ${v} `));
    if (!woke) {
      if (said !== this.lastHeard) {
        this.lastHeard = said;
        this.status(`wake on · hearing: "${said}" (say "${this.phrase}")`);
      }
      return;
    }
    this.lastHeard = '';
    if (this.isBusy()) {
      this.fresh();
      return;
    }
    this.paused = true;
    this.chime();
    this.paint();
    this.onWake(() => {
      this.fresh();
      this.paused = false;
      this.paint();
    });
  }

  chime() {
    try {
      const ctx = this.live ? this.live.ctx : new AudioContext();
      [660, 880].forEach((frequency, index) => {
        const tone = ctx.createOscillator();
        const gain = ctx.createGain();
        const at = ctx.currentTime + index * 0.12;
        tone.frequency.value = frequency;
        gain.gain.setValueAtTime(0.08, at);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.1);
        tone.connect(gain).connect(ctx.destination);
        tone.start(at);
        tone.stop(at + 0.11);
      });
    } catch (error) {
      return;
    }
  }

  loadModel() {
    if (this.model) {
      return Promise.resolve(this.model);
    }
    if (!this.loading) {
      this.status('loading the offline wake-word model (about 41 MB, once per page)…');
      this.loading = new Promise((resolve, reject) => {
        const model = new window.Vosk.Model(new URL(WakeWord.MODEL_URL, location.href).href);
        const fail = (error) => {
          clearTimeout(timer);
          if (model.worker && typeof model.worker.terminate === 'function') {
            model.worker.terminate();
          }
          reject(error);
        };
        const timer = setTimeout(() => fail(new Error('the wake-word model took too long to load')), WakeWord.LOAD_TIMEOUT_MS);
        model.on('load', (message) => {
          if (message && message.result) {
            clearTimeout(timer);
            resolve(model);
          } else {
            fail(new Error('the wake-word model failed to load'));
          }
        });
        model.on('error', (message) => fail(new Error(`the wake-word model is missing or broken (${message && message.error ? message.error : 'load error'}); run "npm run wake:install"`)));
      }).then((model) => {
        this.model = model;
        return model;
      }).catch((error) => {
        this.loading = null;
        throw error;
      });
    }
    return this.loading;
  }

  recognizer(ctx) {
    const recognizer = new this.model.KaldiRecognizer(ctx.sampleRate, JSON.stringify([...this.variants, '[unk]']));
    recognizer.on('result', (message) => this.heard(message && message.result ? message.result.text : ''));
    recognizer.on('partialresult', (message) => this.heard(message && message.result ? message.result.partial : ''));
    return recognizer;
  }

  fresh() {
    if (!this.live) {
      return;
    }
    this.live.recognizer.remove();
    this.live.recognizer = this.recognizer(this.live.ctx);
  }

  feed(event) {
    const live = this.live;
    if (!live || this.paused) {
      return;
    }
    if (window.speechSynthesis && window.speechSynthesis.speaking) {
      this.mutedUntil = Date.now() + WakeWord.AFTER_SPEECH_MS;
      live.muted = true;
      return;
    }
    if (Date.now() < this.mutedUntil) {
      return;
    }
    if (live.muted) {
      live.muted = false;
      this.fresh();
    }
    this.live.recognizer.acceptWaveform(event.inputBuffer);
  }

  start() {
    if (this.live || this.starting) {
      return this.starting;
    }
    this.starting = this.open().finally(() => {
      this.starting = null;
      this.paint();
    });
    this.paint();
    return this.starting;
  }

  async open() {
    if (!navigator.mediaDevices) {
      this.status('wake word is not available in this browser');
      return;
    }
    if (!window.Vosk) {
      this.wanted = false;
      this.save();
      this.status('wake word is not installed: run "npm run wake:install" in qa-office, then reload');
      return;
    }
    let stream = null;
    let ctx = null;
    try {
      await this.loadModel();
      if (!this.wanted) {
        return;
      }
      stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } });
      if (!this.wanted) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      ctx = new AudioContext();
      const source = ctx.createMediaStreamSource(stream);
      const node = ctx.createScriptProcessor(4096, 1, 1);
      this.live = { stream, ctx, source, node, recognizer: this.recognizer(ctx), muted: false };
      node.onaudioprocess = (event) => this.feed(event);
      source.connect(node);
      node.connect(ctx.destination);
      this.paused = false;
      if (this.meter) {
        this.meter.attach('wake', stream, ctx);
      }
      this.status(`wake word on: say "${this.phrase}", wait for the chime, then talk`);
    } catch (error) {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
      if (ctx) {
        ctx.close();
      }
      this.live = null;
      this.wanted = false;
      this.save();
      this.status(`wake word: ${error && error.name === 'NotAllowedError' ? 'allow the microphone for this page' : (error && error.message) || 'could not start'}`);
    }
  }

  stop() {
    const live = this.live;
    this.live = null;
    if (this.meter) {
      this.meter.detach('wake');
    }
    if (live) {
      live.node.disconnect();
      live.source.disconnect();
      live.stream.getTracks().forEach((track) => track.stop());
      live.recognizer.remove();
      live.ctx.close();
    }
    this.paint();
  }

  toggle() {
    if (this.wanted && !this.live && !this.starting) {
      this.start();
      return;
    }
    this.wanted = !this.wanted;
    this.save();
    if (this.wanted) {
      this.start();
      return;
    }
    this.stop();
    this.status(this.starting ? 'wake word off: stopping the start that was in progress' : 'wake word off: the microphone is closed');
  }

  paint() {
    const on = Boolean(this.live);
    this.el.button.classList.toggle('wake-on', on);
    this.el.button.textContent = this.starting && !on ? 'wake: starting…' : on ? (this.paused ? 'wake: heard you' : 'wake: on') : (this.wanted ? 'wake: click to resume' : 'wake: off');
    this.el.button.title = `Say "${this.phrase}" to start talking without clicking`;
  }

  configure(phrase) {
    if (phrase && WakeWord.normal(phrase) !== WakeWord.normal(this.phrase)) {
      this.phrase = phrase;
      if (this.live) {
        this.fresh();
      }
    }
    this.paint();
  }

  arm() {
    this.el.button.addEventListener('click', () => this.toggle());
    if (this.wanted) {
      const once = (event) => {
        document.removeEventListener('pointerdown', once, true);
        if (event.target === this.el.button || this.el.button.contains(event.target)) {
          return;
        }
        if (this.wanted && !this.live) {
          this.start();
        }
      };
      document.addEventListener('pointerdown', once, true);
      this.status('wake word was on: click anywhere on the page to start listening again');
    }
    this.paint();
  }
}
