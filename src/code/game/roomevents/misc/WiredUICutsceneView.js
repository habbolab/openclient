var WiredUICutsceneView = class extends WiredUICutsceneBaseView {
  constructor(t, r) {
    super(t);
    this._host = t;
    this._rf7c1d7a0791d24 = r;
  }
  static {
    __name(this, "WiredUICutsceneView");
  }
  _desktop = null;
  _data;
  _page = 0;
  _r797845b6f7611b = 0;
  get data() {
    return this._data;
  }
  show(t) {
    this._data = t;
    this._r797845b6f7611b = 0;
    this._page = 0;
    this.initialize(
      (r) => this._rf7c1d7a0791d24(r._rae37d8d4b335ac, ""),
      (r) => this._re6a33c3fdb8a02(r),
    );
    if (!this._desktop) {
      this._desktop = this.window.desktop;
      this._desktop.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onDesktopResized);
      this._host.roomEngine.events?.addEventListener?.(RoomEngineEvent._r9d043af42ab042, this._rc575559948cfc5);
    }
    this.layout();
    this._r962e0a7a762507();
    this.window.visible = true;
    this.window.activate();
  }
  layout() {
    let t = this._desktop;
    let a = (this._host.roomEngine._rcd3705bdcee63e ? Math.round(t.height * 0.12) : 0) + 12;
    let s = t.height - Math.max(80, a);
    this.render(this._data, Math.min(520, t.width - 32), s - a, this._page);
    this.window.x = Math.floor((t.width - this.window.width) / 2);
    this.window.y = Math.max(8, s - this.window.height);
  }
  _re6a33c3fdb8a02(t) {
    if (this._r797845b6f7611b === 0) {
      this._page += t.window === this.previousPageButton ? -1 : 1;
      this.layout();
      this._r962e0a7a762507();
    }
  }
  onDesktopResized = __name((t) => {
    if (t instanceof WindowEvent && t.window === this._desktop && this.window.visible) {
      this.layout();
    }
  }, "onDesktopResized");
  _rc575559948cfc5 = __name(() => {
    if (this.window.visible) {
      this.layout();
    }
  }, "_rc575559948cfc5");
  hide() {
    this._r797845b6f7611b = 0;
    if (this.window) {
      this.window.visible = false;
    }
  }
  _r3e23d925cd6b52() {
    return false;
  }
  _r2f6d5f4740ea8a(t, r) {
    return !this.window?.visible || this._r797845b6f7611b !== 0 ? false : ((this._r797845b6f7611b = t), true);
  }
  _r1cc67b248d60eb(t, r, a, s) {
    if (this._r797845b6f7611b === t) {
      this._r797845b6f7611b = 0;
      if (a) {
        this.hide();
      }
    }
  }
  dispose() {
    if (!this.disposed) {
      if (this._desktop) {
        this._desktop.removeEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onDesktopResized);
        this._host.roomEngine.events?.removeEventListener?.(RoomEngineEvent._r9d043af42ab042, this._rc575559948cfc5);
        this._desktop = null;
      }
      super.dispose();
    }
  }
};
