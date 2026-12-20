var Ticker;
var TickerExport;
var initTicker = __esm(() => {
  "use strict";

  initUpdatePriority();
  initTickerListener();
  Ticker = class Ticker {
    static {
      __name(this, "_Ticker");
    }
    constructor() {
      this.autoStart = false;
      this.deltaTime = 1;
      this.lastTime = -1;
      this.speed = 1;
      this.started = false;
      this._requestId = null;
      this._maxElapsedMS = 100;
      this._minElapsedMS = 0;
      this._protected = false;
      this._lastFrame = -1;
      this._head = new TickerListener(null, null, 1 / 0);
      this.deltaMS = 1 / Ticker.targetFPMS;
      this.elapsedMS = 1 / Ticker.targetFPMS;
      this._tick = (e) => {
        this._requestId = null;
        if (this.started) {
          this.update(e);
          if (this.started && this._requestId === null && this._head.next) {
            // patch 047-frames-while-hidden
            this._requestId = ocFrames.request(this._tick);
            // end patch 047-frames-while-hidden
          }
        }
      };
    }
    _requestIfNeeded() {
      if (this._requestId === null && this._head.next) {
        this.lastTime = performance.now();
        this._lastFrame = this.lastTime;
        // patch 047-frames-while-hidden
        this._requestId = ocFrames.request(this._tick);
        // end patch 047-frames-while-hidden
      }
    }
    _cancelIfNeeded() {
      if (this._requestId !== null) {
        // patch 047-frames-while-hidden
        ocFrames.cancel(this._requestId);
        // end patch 047-frames-while-hidden
        this._requestId = null;
      }
    }
    _startIfPossible() {
      if (this.started) {
        this._requestIfNeeded();
      } else {
        if (this.autoStart) {
          this.start();
        }
      }
    }
    add(e, r, t = UpdatePriority.NORMAL) {
      return this._addListener(new TickerListener(e, r, t));
    }
    addOnce(e, r, t = UpdatePriority.NORMAL) {
      return this._addListener(new TickerListener(e, r, t, true));
    }
    _addListener(e) {
      let r = this._head.next;
      let t = this._head;
      if (!r) e.connect(t);
      else {
        for (; r;) {
          if (e.priority > r.priority) {
            e.connect(t);
            break;
          }
          t = r;
          r = r.next;
        }
        if (!e.previous) {
          e.connect(t);
        }
      }
      this._startIfPossible();
      return this;
    }
    remove(e, r) {
      let t = this._head.next;
      for (; t;)
        if (t.match(e, r)) {
          t = t.destroy();
        } else {
          t = t.next;
        }
      if (!this._head.next) {
        this._cancelIfNeeded();
      }
      return this;
    }
    get count() {
      if (!this._head) return 0;
      let e = 0;
      let r = this._head;
      for (; (r = r.next);) e++;
      return e;
    }
    start() {
      if (!this.started) {
        this.started = true;
        this._requestIfNeeded();
      }
    }
    stop() {
      if (this.started) {
        this.started = false;
        this._cancelIfNeeded();
      }
    }
    destroy() {
      if (!this._protected) {
        this.stop();
        let e = this._head.next;
        for (; e;) e = e.destroy(true);
        this._head.destroy();
        this._head = null;
      }
    }
    update(lastTime = performance.now()) {
      let r;
      if (lastTime > this.lastTime) {
        r = this.elapsedMS = lastTime - this.lastTime;
        if (r > this._maxElapsedMS) {
          r = this._maxElapsedMS;
        }
        r *= this.speed;
        if (this._minElapsedMS) {
          let s = (lastTime - this._lastFrame) | 0;
          if (s < this._minElapsedMS) return;
          this._lastFrame = lastTime - (s % this._minElapsedMS);
        }
        this.deltaMS = r;
        this.deltaTime = this.deltaMS * Ticker.targetFPMS;
        let head = this._head;
        let i = head.next;
        for (; i;) i = i.emit(this);
        if (!head.next) {
          this._cancelIfNeeded();
        }
      } else this.deltaTime = this.deltaMS = this.elapsedMS = 0;
      this.lastTime = lastTime;
    }
    get FPS() {
      return 1e3 / this.elapsedMS;
    }
    get minFPS() {
      return 1e3 / this._maxElapsedMS;
    }
    set minFPS(maxFPS) {
      let r = Math.min(Math.max(0, maxFPS) / 1e3, Ticker.targetFPMS);
      this._maxElapsedMS = 1 / r;
      if (this._minElapsedMS && maxFPS > this.maxFPS) {
        this.maxFPS = maxFPS;
      }
    }
    get maxFPS() {
      return this._minElapsedMS ? Math.round(1e3 / this._minElapsedMS) : 0;
    }
    set maxFPS(minFPS) {
      if (minFPS === 0) {
        this._minElapsedMS = 0;
      } else {
        if (minFPS < this.minFPS) {
          this.minFPS = minFPS;
        }
        this._minElapsedMS = 1 / (minFPS / 1e3);
      }
    }
    static get shared() {
      if (!Ticker._shared) {
        let e = (Ticker._shared = new Ticker());
        e.autoStart = true;
        e._protected = true;
      }
      return Ticker._shared;
    }
    static get system() {
      if (!Ticker._system) {
        let e = (Ticker._system = new Ticker());
        e.autoStart = true;
        e._protected = true;
      }
      return Ticker._system;
    }
  };
  Ticker.targetFPMS = 0.06;
  TickerExport = Ticker;
});
