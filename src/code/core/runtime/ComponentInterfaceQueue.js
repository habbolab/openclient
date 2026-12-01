var ComponentInterfaceQueue = class {
  constructor(e) {
    this._identifier = e;
  }
  static {
    __name(this, "ComponentInterfaceQueue");
  }
  _disposed = false;
  _receivers = [];
  get identifier() {
    return this._identifier;
  }
  get disposed() {
    return this._disposed;
  }
  get receivers() {
    return this._receivers;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._identifier = null;
      this._receivers = [];
    }
  }
};
