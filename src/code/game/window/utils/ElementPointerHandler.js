var ElementPointerHandler = class {
  constructor(windowManager) {
    this._windowManager = windowManager;
    if (this._windowManager?.communication != null) {
      this._elementPointerMessageEvent = new ElementPointerMessageEvent((event) => {
        this.onElementPointerMessage(event);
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
  onElementPointerMessage(elementPointerMessageEvent) {
    let key = elementPointerMessageEvent.getParser().key;
    if (key == null || key === "") {
      this._windowManager?.hideHint();
    } else {
      this._windowManager?.showHint(key);
    }
  }
};
