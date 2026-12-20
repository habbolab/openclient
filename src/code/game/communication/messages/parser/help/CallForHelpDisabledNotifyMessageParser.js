var CallForHelpDisabledNotifyMessageParser = class {
  static {
    __name(this, "CallForHelpDisabledNotifyMessageParser");
  }
  _infoUrl = null;
  flush() {
    return false;
  }
  parse(wrapper) {
    this._infoUrl = wrapper.readString();
    return true;
  }
  get infoUrl() {
    return this._infoUrl;
  }
};
