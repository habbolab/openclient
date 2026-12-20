var TalentTrackLevelMessageParser = class {
  static {
    __name(this, "TalentTrackLevelMessageParser");
  }
  _talentTrackName = null;
  _level = 0;
  _maxLevel = 0;
  flush() {
    this._talentTrackName = null;
    return true;
  }
  parse(wrapper) {
    this._talentTrackName = wrapper.readString();
    this._level = wrapper.readInteger();
    this._maxLevel = wrapper.readInteger();
    return true;
  }
  get talentTrackName() {
    return this._talentTrackName;
  }
  get level() {
    return this._level;
  }
  get maxLevel() {
    return this._maxLevel;
  }
};
