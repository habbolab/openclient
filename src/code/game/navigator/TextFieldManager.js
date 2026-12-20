var TextFieldManager = class {
  constructor(navigator, input, maxTextLen = 1e3, enterPressCallback = null, infoText = null) {
    this._navigator = navigator;
    this._input = input;
    this._maxTextLen = maxTextLen;
    this._enterPressCallback = enterPressCallback;
    if (this._input == null) {
      this._originalTextBackground = false;
      this._orgTextBackgroundColor = 0;
      return;
    }
    this._input.maxChars = maxTextLen;
    if (infoText != null) {
      this._includeInfo = true;
      this._infoText = infoText;
      this._input.text = infoText;
    }
    NavigatorUtil.setProcDirectly(this._input, this.onInputClick);
    this._input.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, this.checkEnterPress);
    this._input.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.checkMaxLen);
    this._originalTextBackground = this._input.textBackground;
    this._orgTextBackgroundColor = this._input.textBackgroundColor;
  }
  static {
    __name(this, "TextFieldManager");
  }
  _includeInfo = false;
  _infoText = "";
  _invalidText = "";
  _errorPopup = null;
  _originalTextBackground;
  _orgTextBackgroundColor;
  dispose() {
    this._input?.dispose();
    this._input = null;
    this._errorPopup?.dispose();
    this._errorPopup = null;
    this._navigator = null;
  }
  get input() {
    return this._input;
  }
  checkMandatory(message) {
    return this.isInputValid() ? (this.restoreBackground(), true) : (this.displayError(message), false);
  }
  restoreBackground() {
    if (this._input != null) {
      this._input.textBackground = this._originalTextBackground;
      this._input.textBackgroundColor = this._orgTextBackgroundColor;
    }
  }
  displayError(message) {
    if (this._input == null || this._navigator == null) return;
    this._input.textBackground = true;
    this._input.textBackgroundColor = 4294021019;
    if (this._errorPopup == null) {
      this._errorPopup = this._navigator.getXmlWindow("nav_error_popup");
      if (this._errorPopup == null) return;
      this._navigator.refreshButton(this._errorPopup, "popup_arrow_down", true, null, 0);
      this._input.parent?.addChild(this._errorPopup);
    }
    let childByName = this._errorPopup.findChildByName("error_text");
    if (childByName == null) return;
    childByName.text = message;
    childByName.width = childByName.textWidth + 5;
    let childByName2 = this._errorPopup.findChildByName("border");
    if (childByName2 != null) {
      childByName2.width = childByName.width + 15;
    }
    this._errorPopup.width = childByName.width + 15;
    let flashPoint = new FlashPoint();
    this._input.getLocalPosition(flashPoint);
    this._errorPopup.x = flashPoint.x;
    this._errorPopup.y = flashPoint.y - this._errorPopup.height + 3;
    let childByName3 = this._errorPopup.findChildByName("popup_arrow_down");
    if (childByName3 != null) {
      childByName3.x = this._errorPopup.width / 2 - childByName3.width / 2;
    }
    this._errorPopup.x += (this._input.width - this._errorPopup.width) / 2;
    this._errorPopup.visible = true;
  }
  goBackToInitialState() {
    this.clearErrors();
    if (this._input != null) {
      if (this._infoText !== "") {
        this._input.text = this._infoText;
        this._includeInfo = true;
      } else {
        this._input.text = "";
        this._includeInfo = false;
      }
    }
  }
  getText() {
    return this._includeInfo ? this._invalidText : (this._input?.text ?? "");
  }
  setText(text) {
    this._includeInfo = false;
    if (this._input != null) {
      this._input.text = text;
    }
  }
  clearErrors() {
    this.restoreBackground();
    if (this._errorPopup != null) {
      this._errorPopup.visible = false;
    }
  }
  isInputValid() {
    return !this._includeInfo && (NavigatorUtil.trim(this.getText())?.length ?? 0) > 2;
  }
  onInputClick = __name((...args) => {
    if (!(args[0].type !== WindowEvent.WINDOW_EVENT_FOCUSED || !this._includeInfo || this._input == null)) {
      this._input.text = this._invalidText;
      this._includeInfo = false;
      this.restoreBackground();
    }
  }, "onInputClick");
  checkEnterPress = __name((...args) => {
    if (args[0].charCode === Keyboard.ENTER) {
      this._enterPressCallback?.();
    }
  }, "checkEnterPress");
  checkMaxLen = __name((...args) => {
    if (this._input == null) return;
    let text = this._input.text;
    if (text.length > this._maxTextLen) {
      this._input.text = text.substring(0, this._maxTextLen);
    }
  }, "checkMaxLen");
};
