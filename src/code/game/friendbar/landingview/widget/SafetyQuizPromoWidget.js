var SafetyQuizPromoWidget = class {
  constructor(landingView) {
    this._landingView = landingView;
  }
  static {
    __name(this, "SafetyQuizPromoWidget");
  }
  _container = null;
  _disposed = false;
  initialize() {
    this._container = this._landingView?.getXmlWindow("safety_quiz_promo");
    this._container?.addEventListener(WindowMouseEvent.CLICK, this.widgetProcedure);
    this.refresh();
  }
  refresh() {
    if (this._container != null) {
      let widget = this._container.findChildByName("avatar")?.widget;
      if (widget != null) {
        widget.figure = this._landingView?.sessionDataManager?.figure ?? "";
      }
    }
  }
  get container() {
    return this._container;
  }
  dispose() {
    if (!this._disposed) {
      this._container?.dispose();
      this._container = null;
      this._landingView = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  widgetProcedure = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this._landingView?.habboHelp?.showSafetyBooklet();
    }
  }, "widgetProcedure");
};
