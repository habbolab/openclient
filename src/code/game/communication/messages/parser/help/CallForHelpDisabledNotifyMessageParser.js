var CallForHelpDisabledNotifyMessageParser = class {
  static {
    __name(this, "CallForHelpDisabledNotifyMessageParser");
  }
  _infoUrl = null;
  flush() {
    return false;
  }
  parse(e) {
    this._infoUrl = e.readString();
    return true;
  }
  get infoUrl() {
    return this._infoUrl;
  }
};
