var Callback = class extends Motion {
  static {
    __name(this, "Callback");
  }
  _callback;
  constructor(callback) {
    super(null);
    this._callback = callback;
  }
  get running() {
    return this._running && this._callback != null;
  }
  tick(now) {
    super.tick(now);
    if (!this._callback) return;
    let callback = this._callback;
    this._callback = null;
    callback(this);
  }
};
