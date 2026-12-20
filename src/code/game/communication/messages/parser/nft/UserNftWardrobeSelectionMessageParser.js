var UserNftWardrobeSelectionMessageParser = class {
  static {
    __name(this, "UserNftWardrobeSelectionMessageParser");
  }
  _currentTokenId = "";
  _fallbackFigureString = "";
  _fallbackFigureGender = "";
  flush() {
    this._fallbackFigureString = "";
    this._fallbackFigureGender = "";
    return true;
  }
  parse(wrapper) {
    this._currentTokenId = wrapper.readString();
    this._fallbackFigureString = wrapper.readString();
    this._fallbackFigureGender = wrapper.readString();
    return true;
  }
  get currentTokenId() {
    return this._currentTokenId;
  }
  get fallbackFigureString() {
    return this._fallbackFigureString;
  }
  get fallbackFigureGender() {
    return this._fallbackFigureGender;
  }
};
