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
  parse(wrapper) {
    this._enabled = wrapper.readBoolean();
    return true;
  }
};
