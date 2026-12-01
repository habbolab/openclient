var TextInputCatalogWidget = class extends CatalogWidget {
  static {
    __name(this, "TextInputCatalogWidget");
  }
  _inputText = null;
  constructor(e) {
    super(e);
  }
  init() {
    return super.init()
      ? ((this._inputText = this._window?.findChildByName("input_text")),
        this._inputText?.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, this.onKey),
        true)
      : false;
  }
  dispose() {
    this._inputText?.removeEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, this.onKey);
    this._inputText = null;
    super.dispose();
  }
  onKey = __name((e) => {
    if (this._inputText != null) {
      this.events?.dispatchEvent?.(new TextInputEvent(this._inputText.text));
    }
  }, "onKey");
};
