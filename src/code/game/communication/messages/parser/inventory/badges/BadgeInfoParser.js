var BadgeInfoParser = class {
  static {
    __name(this, "BadgeInfoParser");
  }
  _badgeId = 0;
  _badgeCode = "";
  _ownerCount = 0;
  _badgeRarityId = 0;
  flush() {
    this._badgeId = 0;
    this._badgeCode = "";
    this._ownerCount = 0;
    this._badgeRarityId = 0;
    return true;
  }
  parse(wrapper) {
    this._badgeId = wrapper.readInteger();
    this._badgeCode = wrapper.readString();
    this._ownerCount = wrapper.readInteger();
    this._badgeRarityId = wrapper.readInteger();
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
