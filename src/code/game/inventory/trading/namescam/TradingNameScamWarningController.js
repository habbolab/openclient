var TradingNameScamWarningController = class {
  constructor(windowManager, assetSource, localization, communication) {
    this._windowManager = windowManager;
    this._assetSource = assetSource;
    this._localization = localization;
    this._communication = communication;
  }
  static {
    __name(this, "TradingNameScamWarningController");
  }
  _view = null;
  _disposed = false;
  show(tradingNameScamWarningData) {
    if (!(
      this._disposed ||
      tradingNameScamWarningData == null ||
      this._windowManager == null ||
      this._assetSource == null ||
      this._localization == null
    )) {
      if (this._view == null || this._view.disposed) {
        this._view = new TradingNameScamWarningView(this, this._windowManager, this._assetSource, this._localization);
      }
      this._view.show(tradingNameScamWarningData);
    }
  }
  hide() {
    if (this._view != null && !this._view.disposed) {
      this._view.hide();
    }
  }
  openProfile(userId) {
    if (!(this._disposed || userId <= 0 || this._communication?.connection == null)) {
      this._communication.connection.send(new GetExtendedProfileMessageComposer(userId));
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
