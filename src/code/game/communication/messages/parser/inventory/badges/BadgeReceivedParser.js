var BadgeReceivedParser = class {
  static {
    __name(this, "BadgeReceivedParser");
  }
  _badgeId = 0;
  _badgeCode = "";
  _ownerCount = 0;
  _badgeRarityId = 0;
  flush() {
    return true;
  }
  parse(e) {
    this._badgeId = e.readInteger();
    this._badgeCode = e.readString();
    this._ownerCount = e.readInteger();
    this._badgeRarityId = e.readInteger();
    return true;
  }
  get badgeId() {
    return this._badgeId;
  }
  get badgeCode() {
    return this._badgeCode;
  }
  get ownerCount() {
    return this._ownerCount;
  }
  get badgeRarityId() {
    return this._badgeRarityId;
  }
};
