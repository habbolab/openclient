var TradingNameScamWarningController = class {
  constructor(e, t, r, a) {
    this._windowManager = e;
    this._assetSource = t;
    this._localization = r;
    this._communication = a;
  }
  static {
    __name(this, "TradingNameScamWarningController");
  }
  _view = null;
  _disposed = false;
  show(e) {
    if (!(
      this._disposed ||
      e == null ||
      this._windowManager == null ||
      this._assetSource == null ||
      this._localization == null
    )) {
      if (this._view == null || this._view.disposed) {
        this._view = new TradingNameScamWarningView(this, this._windowManager, this._assetSource, this._localization);
      }
      this._view.show(e);
    }
  }
  hide() {
    if (this._view != null && !this._view.disposed) {
      this._view.hide();
    }
  }
  openProfile(e) {
    if (!(this._disposed || e <= 0 || this._communication?.connection == null)) {
      this._communication.connection.send(new GetExtendedProfileMessageComposer(e));
    }
  }
  dispose() {
    if (!this._disposed) {
      this._view?.dispose();
      this._view = null;
      this._windowManager = null;
      this._assetSource = null;
      this._localization = null;
      this._communication = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
};
