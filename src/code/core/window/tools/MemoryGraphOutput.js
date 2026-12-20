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
  set visible(visible) {
    if (!this._window && visible) {
      let xmlBytes = this.profiler_dialog_xml();
      let xml = new xmlFactory(xmlBytes.readUTFBytes(xmlBytes.length));
      this._window = this._windowManager.buildFromXML(xml, 2);
      this._window.procedure = this.dialogEventProc;
      this._window.visible = true;
      this._view = this._window.findChildByName("view");
      this._canvas = this._window.findChildByName("bitmap");
      this._total = this._window.findChildByName("total");
      this._free = this._window.findChildByName("free");
    }
    if (this._window) {
      if (visible) {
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
  update(elapsed) {
    if (!(!this._canvas || !this._total || !this._free))
      try {
        let freeMegaBytes = System.freeMemory / 1024 / 1024;
        let totalMegaBytes = System.privateMemory / 1024 / 1024;
        let garbageMegaBytes = 0;
        this.refreshBitmapImage(totalMegaBytes - freeMegaBytes, freeMegaBytes, this._garbageMegaBytes);
        this._freeMegaBytes = freeMegaBytes;
        this._totalMegaBytes = totalMegaBytes;
        this._garbageMegaBytes = garbageMegaBytes;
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
  refreshBitmapImage(usedMegaBytes, freeMegaBytes, garbageMegaBytes) {
    if (!this._window) return;
    let graphBitmap = this.getGraphBitmap(usedMegaBytes);
    let rect = graphBitmap.rect;
    rect = graphBitmap.rect;
    rect.x = 1;
    rect.width -= 1;
    graphBitmap.copyPixels(graphBitmap, rect, MemoryGraphOutput.POINT_ZERO);
    rect.x = graphBitmap.width - 1;
    rect.y = 0;
    rect.width = 1;
    rect.height = graphBitmap.height;
    graphBitmap.fillRect(rect, 4294967295);
    let usedHeight = usedMegaBytes > graphBitmap.height ? graphBitmap.height : usedMegaBytes;
    rect.x = graphBitmap.width - 1;
    rect.y = rect.height - usedHeight;
    rect.width = 1;
    rect.height = usedHeight;
    graphBitmap.fillRect(rect, usedMegaBytes > graphBitmap.height ? 4294901760 : 4278190335);
    rect.y -= freeMegaBytes;
    rect.height = freeMegaBytes;
    graphBitmap.fillRect(rect, rect.top > graphBitmap.height ? 4294936576 : 4278225151);
    let checkPurge = this._window.findChildByName("check_purge");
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
      checkPurge.select();
    } else {
      checkPurge.unselect();
    }
  }
  dialogEventProc = __name((event, window) => {
    if (event.type === WindowMouseEvent.CLICK) {
      if (window.name === "header_button_close") {
        this.visible = false;
      } else {
        if (window.name === "button_purge") {
          MemoryGraphPurgeTrigger.trigger();
        } else {
          if (window.name === "button_gc") {
            MemoryGraphPurgeTrigger.forceGarbageCollection();
          } else {
            if (window.name === "check_purge") {
              if (window.isSelected) {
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
  getGraphBitmap(usedMegaBytes) {
    if (!this._canvas || !this._view) return new BitmapData(1, 1, false, 4294967295);
    let bitmapHeight = Math.max(this._canvas.height, usedMegaBytes);
    let bitmap = this._canvas.bitmap;
    if (this._canvas.width !== this._view.width) {
      this._canvas.width = this._view.width;
    }
    if (this._canvas.height !== this._view.height) {
      this._canvas.height = this._view.height;
    }
    if (bitmap == null) {
      bitmap = new BitmapData(this._canvas.width, bitmapHeight, false, 4294967295);
      this._canvas.bitmap = bitmap;
    }
    if (bitmap.width !== this._canvas.width || bitmap.height !== bitmapHeight) {
      this._canvas.bitmap = null;
      let bitmapData = new BitmapData(this._canvas.width, bitmapHeight, false, 4294967295);
      let flashRectangle = new FlashRectangle();
      let flashPoint = new FlashPoint();
      if (bitmapData.width > bitmap.width) {
        flashRectangle.width = bitmap.width;
        flashPoint.x = bitmapData.width - bitmap.width;
      } else {
        flashRectangle.x = bitmap.width - bitmapData.width;
        flashRectangle.width = bitmapData.width;
      }
      if (bitmapData.height > bitmap.height) {
        flashRectangle.height = bitmap.height;
        flashPoint.y = bitmapData.height - bitmap.height;
      } else {
        flashRectangle.y = bitmap.height - bitmapData.height;
        flashRectangle.height = bitmapData.height;
      }
      bitmapData.copyPixels(bitmap, flashRectangle, flashPoint);
      bitmap.dispose();
      bitmap = bitmapData;
      this._canvas.bitmap = bitmap;
    }
    this._canvas.invalidate();
    return bitmap;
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
