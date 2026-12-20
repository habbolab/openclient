var WiredUICutsceneView = class extends WiredUICutsceneBaseView {
  constructor(host, rf7c1d7a0791d24) {
    super(host);
    this._host = host;
    this._rf7c1d7a0791d24 = rf7c1d7a0791d24;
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
  show(data) {
    this._data = data;
    this._r797845b6f7611b = 0;
    this._page = 0;
    this.initialize(
      (option) => this._rf7c1d7a0791d24(option._rae37d8d4b335ac, ""),
      (page) => this._re6a33c3fdb8a02(page),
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
    let desktop = this._desktop;
    let verticalInset = (this._host.roomEngine._rcd3705bdcee63e ? Math.round(desktop.height * 0.12) : 0) + 12;
    let bottomEdge = desktop.height - Math.max(80, verticalInset);
    this.render(this._data, Math.min(520, desktop.width - 32), bottomEdge - verticalInset, this._page);
    this.window.x = Math.floor((desktop.width - this.window.width) / 2);
    this.window.y = Math.max(8, bottomEdge - this.window.height);
  }
  _re6a33c3fdb8a02(event) {
    if (this._r797845b6f7611b === 0) {
      this._page += event.window === this.previousPageButton ? -1 : 1;
      this.layout();
      this._r962e0a7a762507();
    }
  }
  onDesktopResized = __name((event) => {
    if (event instanceof WindowEvent && event.window === this._desktop && this.window.visible) {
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
  _r2f6d5f4740ea8a(r797845b6f7611b, input) {
    return !this.window?.visible || this._r797845b6f7611b !== 0
      ? false
      : ((this._r797845b6f7611b = r797845b6f7611b), true);
  }
  _r1cc67b248d60eb(requestId, input, accepted, value) {
    if (this._r797845b6f7611b === requestId) {
      this._r797845b6f7611b = 0;
      if (accepted) {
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
