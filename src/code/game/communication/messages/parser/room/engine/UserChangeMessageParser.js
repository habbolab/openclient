var UserChangeMessageParser = class {
  static {
    __name(this, "UserChangeMessageParser");
  }
  _id = 0;
  _figure = "";
  _sex = "";
  _customInfo = "";
  _achievementScore = 0;
  _badgesRank = -1;
  _wornCollectibles = null;
  get id() {
    return this._id;
  }
  get figure() {
    return this._figure;
  }
  get sex() {
    return this._sex;
  }
  get customInfo() {
    return this._customInfo;
  }
  get achievementScore() {
    return this._achievementScore;
  }
  get collectibles() {
    return this._wornCollectibles;
  }
  get badgesRank() {
    return this._badgesRank;
  }
  flush() {
    this._id = 0;
    this._figure = "";
    this._sex = "";
    this._customInfo = "";
    this._achievementScore = 0;
    this._wornCollectibles = null;
    this._badgesRank = -1;
    return true;
  }
  parse(wrapper) {
    this._id = wrapper.readInteger();
    this._figure = wrapper.readString();
    this._sex = wrapper.readString();
    this._customInfo = wrapper.readString();
    this._achievementScore = wrapper.readInteger();
    this._wornCollectibles = parseWornCollectibles(wrapper);
    this._badgesRank = wrapper.readInteger();
    if (this._sex) {
      this._sex = this._sex.toUpperCase();
    }
    return true;
  }
};
