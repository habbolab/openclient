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
      this._tick = (currentTime) => {
        this._requestId = null;
        if (this.started) {
          this.update(currentTime);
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
    add(callback, context, priority = UpdatePriority.NORMAL) {
      return this._addListener(new TickerListener(callback, context, priority));
    }
    addOnce(callback, context, priority = UpdatePriority.NORMAL) {
      return this._addListener(new TickerListener(callback, context, priority, true));
    }
    _addListener(listener) {
      let current = this._head.next;
      let previous = this._head;
      if (!current) listener.connect(previous);
      else {
        for (; current;) {
          if (listener.priority > current.priority) {
            listener.connect(previous);
            break;
          }
          previous = current;
          current = current.next;
        }
        if (!listener.previous) {
          listener.connect(previous);
        }
      }
      this._startIfPossible();
      return this;
    }
    remove(callback, context) {
      let listener = this._head.next;
      for (; listener;)
        if (listener.match(callback, context)) {
          listener = listener.destroy();
        } else {
          listener = listener.next;
        }
      if (!this._head.next) {
        this._cancelIfNeeded();
      }
      return this;
    }
    get count() {
      if (!this._head) return 0;
      let count = 0;
      let node = this._head;
      for (; (node = node.next);) count++;
      return count;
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
        let listener = this._head.next;
        for (; listener;) listener = listener.destroy(true);
        this._head.destroy();
        this._head = null;
      }
    }
    update(lastTime = performance.now()) {
      let deltaMS;
      if (lastTime > this.lastTime) {
        deltaMS = this.elapsedMS = lastTime - this.lastTime;
        if (deltaMS > this._maxElapsedMS) {
          deltaMS = this._maxElapsedMS;
        }
        deltaMS *= this.speed;
        if (this._minElapsedMS) {
          let sinceLastFrame = (lastTime - this._lastFrame) | 0;
          if (sinceLastFrame < this._minElapsedMS) return;
          this._lastFrame = lastTime - (sinceLastFrame % this._minElapsedMS);
        }
        this.deltaMS = deltaMS;
        this.deltaTime = this.deltaMS * Ticker.targetFPMS;
        let head = this._head;
        let listener = head.next;
        for (; listener;) listener = listener.emit(this);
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
      let minFPMS = Math.min(Math.max(0, maxFPS) / 1e3, Ticker.targetFPMS);
      this._maxElapsedMS = 1 / minFPMS;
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
        let ticker = (Ticker._shared = new Ticker());
        ticker.autoStart = true;
        ticker._protected = true;
      }
      return Ticker._shared;
    }
    static get system() {
      if (!Ticker._system) {
        let ticker = (Ticker._system = new Ticker());
        ticker.autoStart = true;
        ticker._protected = true;
      }
      return Ticker._system;
    }
  };
  Ticker.targetFPMS = 0.06;
  TickerExport = Ticker;
});
