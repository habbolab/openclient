var TreasureHuntFailMessageParser = class {
  static {
    __name(this, "TreasureHuntFailMessageParser");
  }
  _huntId = null;
  _requiredLevel = 0;
  _requiredLevelPaying = 0;
  flush() {
    this._huntId = null;
    this._requiredLevel = 0;
    this._requiredLevelPaying = 0;
    return true;
  }
  parse(wrapper) {
    this._huntId = wrapper.readString();
    this._requiredLevel = wrapper.readInteger();
    this._requiredLevelPaying = wrapper.readInteger();
    return true;
  }
  get huntId() {
    return this._huntId;
  }
  get requiredLevel() {
    return this._requiredLevel;
  }
  get requiredLevelPaying() {
    return this._requiredLevelPaying;
  }
};
