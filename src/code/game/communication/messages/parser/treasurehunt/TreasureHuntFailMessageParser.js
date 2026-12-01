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
  parse(e) {
    this._huntId = e.readString();
    this._requiredLevel = e.readInteger();
    this._requiredLevelPaying = e.readInteger();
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
