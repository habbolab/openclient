var MemoryGraphOutput = class MemoryGraphOutput {
  constructor(context, windowManager) {
    this._context = context;
    this._windowManager = windowManager;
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
    let graphBitmap = this.getGraphBitmap(e);
    let s = graphBitmap.rect;
    s = graphBitmap.rect;
    s.x = 1;
    s.width -= 1;
    graphBitmap.copyPixels(graphBitmap, s, MemoryGraphOutput.POINT_ZERO);
    s.x = graphBitmap.width - 1;
    s.y = 0;
    s.width = 1;
    s.height = graphBitmap.height;
    graphBitmap.fillRect(s, 4294967295);
    let o = e > graphBitmap.height ? graphBitmap.height : e;
    s.x = graphBitmap.width - 1;
    s.y = s.height - o;
    s.width = 1;
    s.height = o;
    graphBitmap.fillRect(s, e > graphBitmap.height ? 4294901760 : 4278190335);
    s.y -= t;
    s.height = t;
    graphBitmap.fillRect(s, s.top > graphBitmap.height ? 4294936576 : 4278225151);
    let childByName = this._window.findChildByName("check_purge");
    if (MemoryGraphPurgeTrigger.isRunning) {
      graphBitmap.setPixel32(
        graphBitmap.width - 1,
        graphBitmap.height - MemoryGraphPurgeTrigger.softPurgeTriggerMegaBytes,
        4278190080,
      );
      graphBitmap.setPixel32(
        graphBitmap.width - 1,
        graphBitmap.height - MemoryGraphPurgeTrigger.hardPurgeTriggerMegaBytes,
        4294901760,
      );
      childByName.select();
    } else {
      childByName.unselect();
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
      let bitmapData = new BitmapData(this._canvas.width, t, false, 4294967295);
      let flashRectangle = new FlashRectangle();
      let flashPoint = new FlashPoint();
      if (bitmapData.width > r.width) {
        flashRectangle.width = r.width;
        flashPoint.x = bitmapData.width - r.width;
      } else {
        flashRectangle.x = r.width - bitmapData.width;
        flashRectangle.width = bitmapData.width;
      }
      if (bitmapData.height > r.height) {
        flashRectangle.height = r.height;
        flashPoint.y = bitmapData.height - r.height;
      } else {
        flashRectangle.y = r.height - bitmapData.height;
        flashRectangle.height = bitmapData.height;
      }
      bitmapData.copyPixels(r, flashRectangle, flashPoint);
      r.dispose();
      r = bitmapData;
      this._canvas.bitmap = r;
    }
    this._canvas.invalidate();
    return r;
  }
  profiler_dialog_xml() {
    let profilerDialogXmlFactory = MemoryGraphOutput._profilerDialogXmlFactory;
    return profilerDialogXmlFactory ? profilerDialogXmlFactory() : new ByteArray();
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
