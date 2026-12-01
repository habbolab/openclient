var EpicPopupMessageParser = class {
  static {
    __name(this, "EpicPopupMessageParser");
  }
  _imageUri = "";
  get imageUri() {
    return this._imageUri;
  }
  flush() {
    this._imageUri = "";
    return true;
  }
  parse(e) {
    this._imageUri = e.readString();
    return true;
  }
};
