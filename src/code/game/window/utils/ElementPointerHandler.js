var ElementPointerHandler = class {
  constructor(e) {
    this._windowManager = e;
    if (this._windowManager?.communication != null) {
      this._elementPointerMessageEvent = new ElementPointerMessageEvent((t) => {
        this.onElementPointerMessage(t);
      });
      this._windowManager.communication.addHabboConnectionMessageEvent(this._elementPointerMessageEvent);
    }
  }
  static {
    __name(this, "ElementPointerHandler");
  }
  _elementPointerMessageEvent = null;
  dispose() {
    if (this._windowManager?.communication != null && this._elementPointerMessageEvent != null) {
      this._windowManager.communication.removeHabboConnectionMessageEvent(this._elementPointerMessageEvent);
    }
    this._windowManager = null;
    this._elementPointerMessageEvent = null;
  }
  onElementPointerMessage(e) {
    let t = e.getParser().key;
    if (t == null || t === "") {
      this._windowManager?.hideHint();
    } else {
      this._windowManager?.showHint(t);
    }
  }
};
