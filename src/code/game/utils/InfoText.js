var InfoText = class {
  static {
    __name(this, "InfoText");
  }
  _input;
  _includeInfo = false;
  _infoText = "";
  constructor(input, infoText = null) {
    this._input = input;
    if (infoText != null) {
      this._includeInfo = true;
      this._infoText = infoText;
      this._input.text = infoText;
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
  setText(text) {
    this._includeInfo = false;
    if (this._input != null) {
      this._input.text = text;
    }
  }
  get input() {
    return this._input;
  }
  _onFocus = __name((event) => {
    if (!(!this._includeInfo || this._input == null)) {
      this._input.text = "";
      this._includeInfo = false;
    }
  }, "_onFocus");
  onFocus = __name((...args) => {
    this._onFocus(args[0]);
  }, "onFocus");
};
