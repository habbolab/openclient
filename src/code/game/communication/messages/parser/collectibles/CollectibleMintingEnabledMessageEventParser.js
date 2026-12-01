var CollectibleMintingEnabledMessageEventParser = class {
  static {
    __name(this, "CollectibleMintingEnabledMessageEventParser");
  }
  _enabled = false;
  get enabled() {
    return this._enabled;
  }
  flush() {
    this._enabled = false;
    return true;
  }
  parse(e) {
    this._enabled = e.readBoolean();
    return true;
  }
};
