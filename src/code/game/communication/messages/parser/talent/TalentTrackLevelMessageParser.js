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
  parse(e) {
    this._talentTrackName = e.readString();
    this._level = e.readInteger();
    this._maxLevel = e.readInteger();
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
