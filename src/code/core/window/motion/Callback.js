var Callback = class extends Motion {
  static {
    __name(this, "Callback");
  }
  _callback;
  constructor(e) {
    super(null);
    this._callback = e;
  }
  get running() {
    return this._running && this._callback != null;
  }
  tick(e) {
    super.tick(e);
    if (!this._callback) return;
    let t = this._callback;
    this._callback = null;
    t(this);
  }
};
