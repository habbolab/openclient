var VipBenefitsWindow = class {
  static {
    __name(this, "VipBenefitsWindow");
  }
  _disposed = false;
  _window = null;
  constructor(catalog) {
    this._window = catalog.utils.createWindow("vip_benefits");
    this._window?.findChildByName("header_button_close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    this._window?.center();
  }
  dispose() {
    if (!this._disposed) {
      this._window?.dispose();
      this._window = null;
    }
    this._disposed = true;
  }
  get disposed() {
    return this._disposed;
  }
  onClose = __name(() => {
    this.dispose();
  }, "onClose");
};
