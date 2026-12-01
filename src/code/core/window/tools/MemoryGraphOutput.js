var MemoryGraphOutput = class MemoryGraphOutput {
  constructor(e, t) {
    this._context = e;
    this._windowManager = t;
  }
  static {
    __name(this, "MemoryGraphOutput");
  }
  static POINT_ZERO = new FlashPoint();
  static _profilerDialogXmlFactory = null;
  _disposed = false;
  _window = null;
  _canvas = null;
  _view = null;
  _total = null;
  _free = null;
  _labelUpdateCounter = 0;
  _position = 0;
  _totalMegaBytes = 0;
  _freeMegaBytes = 0;
  _garbageMegaBytes = 0;
  get caption() {
    return "Memory Graph";
  }
  get visible() {
    return this._window?.visible ?? false;
  }
  set visible(e) {
    if (!this._window && e) {
      let t = this.profiler_dialog_xml();
      let r = new xmlFactory(t.readUTFBytes(t.length));
      this._window = this._windowManager.buildFromXML(r, 2);
      this._window.procedure = this.dialogEventProc;
      this._window.visible = true;
      this._view = this._window.findChildByName("view");
      this._canvas = this._window.findChildByName("bitmap");
      this._total = this._window.findChildByName("total");
      this._free = this._window.findChildByName("free");
    }
    if (this._window) {
      if (e) {
        this._context.registerUpdateReceiver(this, 0);
        return;
      }
      this._window.dispose();
      this._window = null;
      this._context.removeUpdateReceiver(this);
    }
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this._context.removeUpdateReceiver(this);
      this._window?.dispose();
      this._window = null;
      this._canvas = null;
      this._view = null;
      this._total = null;
      this._free = null;
      this._windowManager = null;
      this._disposed = true;
    }
  }
  update(e) {
    if (!(!this._canvas || !this._total || !this._free))
      try {
        let t = System.freeMemory / 1024 / 1024;
        let r = System.privateMemory / 1024 / 1024;
        let a = 0;
        this.refreshBitmapImage(r - t, t, this._garbageMegaBytes);
        this._freeMegaBytes = t;
        this._totalMegaBytes = r;
        this._garbageMegaBytes = a;
        this._position++;
        if (this._position > this._canvas.width) {
          this._position = 0;
        }
        this._labelUpdateCounter++;
        if (this._labelUpdateCounter === 4) {
          this._total.text = `${this._totalMegaBytes.toFixed(2)} MB`;
          this._free.text = `${this._freeMegaBytes.toFixed(2)} MB`;
          this._labelUpdateCounter = 0;
        }
      } catch {}
  }
  refreshBitmapImage(e, t, r) {
    if (!this._window) return;
    let a = this.getGraphBitmap(e);
    let s = a.rect;
    s = a.rect;
    s.x = 1;
    s.width -= 1;
    a.copyPixels(a, s, MemoryGraphOutput.POINT_ZERO);
    s.x = a.width - 1;
    s.y = 0;
    s.width = 1;
    s.height = a.height;
    a.fillRect(s, 4294967295);
    let o = e > a.height ? a.height : e;
    s.x = a.width - 1;
    s.y = s.height - o;
    s.width = 1;
    s.height = o;
    a.fillRect(s, e > a.height ? 4294901760 : 4278190335);
    s.y -= t;
    s.height = t;
    a.fillRect(s, s.top > a.height ? 4294936576 : 4278225151);
    let d = this._window.findChildByName("check_purge");
    if (MemoryGraphPurgeTrigger.isRunning) {
      a.setPixel32(a.width - 1, a.height - MemoryGraphPurgeTrigger.softPurgeTriggerMegaBytes, 4278190080);
      a.setPixel32(a.width - 1, a.height - MemoryGraphPurgeTrigger.hardPurgeTriggerMegaBytes, 4294901760);
      d.select();
    } else {
      d.unselect();
    }
  }
  dialogEventProc = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      if (t.name === "header_button_close") {
        this.visible = false;
      } else {
        if (t.name === "button_purge") {
          MemoryGraphPurgeTrigger.trigger();
        } else {
          if (t.name === "button_gc") {
            MemoryGraphPurgeTrigger.forceGarbageCollection();
          } else {
            if (t.name === "check_purge") {
              if (t.isSelected) {
                MemoryGraphPurgeTrigger.start();
              } else {
                MemoryGraphPurgeTrigger.stop();
              }
            }
          }
        }
      }
    }
  }, "dialogEventProc");
  getGraphBitmap(e) {
    if (!this._canvas || !this._view) return new BitmapData(1, 1, false, 4294967295);
    let t = Math.max(this._canvas.height, e);
    let r = this._canvas.bitmap;
    if (this._canvas.width !== this._view.width) {
      this._canvas.width = this._view.width;
    }
    if (this._canvas.height !== this._view.height) {
      this._canvas.height = this._view.height;
    }
    if (r == null) {
      r = new BitmapData(this._canvas.width, t, false, 4294967295);
      this._canvas.bitmap = r;
    }
    if (r.width !== this._canvas.width || r.height !== t) {
      this._canvas.bitmap = null;
      let a = new BitmapData(this._canvas.width, t, false, 4294967295);
      let s = new FlashRectangle();
      let o = new FlashPoint();
      if (a.width > r.width) {
        s.width = r.width;
        o.x = a.width - r.width;
      } else {
        s.x = r.width - a.width;
        s.width = a.width;
      }
      if (a.height > r.height) {
        s.height = r.height;
        o.y = a.height - r.height;
      } else {
        s.y = r.height - a.height;
        s.height = a.height;
      }
      a.copyPixels(r, s, o);
      r.dispose();
      r = a;
      this._canvas.bitmap = r;
    }
    this._canvas.invalidate();
    return r;
  }
  profiler_dialog_xml() {
    let e = MemoryGraphOutput._profilerDialogXmlFactory;
    return e ? e() : new ByteArray();
  }
};
var MemoryGraphPurgeTrigger = class {
  static {
    __name(this, "MemoryGraphPurgeTrigger");
  }
  static _softPurgeTriggerMegaBytes = 300;
  static _hardPurgeTriggerMegaBytes = 400;
  static _checkIntervalMs = 60 * 1e3;
  static _running = false;
  static get softPurgeTriggerMegaBytes() {
    return this._softPurgeTriggerMegaBytes;
  }
  static get hardPurgeTriggerMegaBytes() {
    return this._hardPurgeTriggerMegaBytes;
  }
  static get isRunning() {
    return this._running;
  }
  static start() {
    if (!this._running) {
      this._running = true;
      globalThis.setTimeout(() => this.onCheckTimer(), this._checkIntervalMs);
    }
  }
  static stop() {
    this._running = false;
  }
  static trigger() {
    if ((System.privateMemory - System.freeMemory) / 1024 / 1024 > this._softPurgeTriggerMegaBytes) {
      Core.purge();
      if ((System.privateMemory - System.freeMemory) / 1024 / 1024 > this._hardPurgeTriggerMegaBytes) {
        this.forceGarbageCollection();
      }
    }
  }
  static forceGarbageCollection() {
    System.pauseForGCIfCollectionImminent(0.25);
  }
  static onCheckTimer() {
    if (this._running) {
      this.trigger();
      globalThis.setTimeout(() => this.onCheckTimer(), this._checkIntervalMs);
    }
  }
};
