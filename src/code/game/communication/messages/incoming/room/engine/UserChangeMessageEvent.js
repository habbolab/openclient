var UserChangeMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserChangeMessageEvent");
  }
  constructor(callback) {
    super(callback, UserChangeMessageParser);
  }
  get id() {
    return this._parser.id;
  }
  get figure() {
    return this._parser.figure;
  }
  get sex() {
    return this._parser.sex;
  }
  get customInfo() {
    return this._parser.customInfo;
  }
  get achievementScore() {
    return this._parser.achievementScore;
  }
  get collectibles() {
    return this._parser.collectibles;
  }
  get badgesRank() {
    return this._parser.badgesRank;
  }
};
