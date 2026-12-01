var InfoText = class {
  static {
    __name(this, "InfoText");
  }
  _input;
  _includeInfo = false;
  _infoText = "";
  constructor(e, t = null) {
    this._input = e;
    if (t != null) {
      this._includeInfo = true;
      this._infoText = t;
      this._input.text = t;
    }
    this._input.addEventListener(WindowEvent.WINDOW_EVENT_FOCUSED, this.onFocus);
  }
  dispose() {
    if (this._input != null) {
      this._input.dispose();
      this._input = null;
    }
  }
  goBackToInitialState() {
    if (this._input != null) {
      this._input.text = this._infoText;
      this._includeInfo = true;
    }
  }
  getText() {
    return this._input == null || this._includeInfo ? "" : this._input.text;
  }
  setText(e) {
    this._includeInfo = false;
    if (this._input != null) {
      this._input.text = e;
    }
  }
  get input() {
    return this._input;
  }
  _onFocus = __name((e) => {
    if (!(!this._includeInfo || this._input == null)) {
      this._input.text = "";
      this._includeInfo = false;
    }
  }, "_onFocus");
  onFocus = __name((...e) => {
    this._onFocus(e[0]);
  }, "onFocus");
};
