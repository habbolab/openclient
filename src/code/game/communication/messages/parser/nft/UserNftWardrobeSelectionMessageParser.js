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
  parse(e) {
    this._currentTokenId = e.readString();
    this._fallbackFigureString = e.readString();
    this._fallbackFigureGender = e.readString();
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
