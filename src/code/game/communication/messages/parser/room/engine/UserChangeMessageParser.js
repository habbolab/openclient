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
  parse(e) {
    this._id = e.readInteger();
    this._figure = e.readString();
    this._sex = e.readString();
    this._customInfo = e.readString();
    this._achievementScore = e.readInteger();
    this._wornCollectibles = parseWornCollectibles(e);
    this._badgesRank = e.readInteger();
    if (this._sex) {
      this._sex = this._sex.toUpperCase();
    }
    return true;
  }
};
