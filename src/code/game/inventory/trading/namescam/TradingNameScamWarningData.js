var TradingNameScamWarningData = class {
  static {
    __name(this, "TradingNameScamWarningData");
  }
  _tradedUserId;
  _tradedUserName;
  _tradedUserFigure;
  _similarInRoom;
  _similarInFriends;
  constructor(tradedUserId, t, r, a, s) {
    this._tradedUserId = tradedUserId;
    this._tradedUserName = t ?? "";
    this._tradedUserFigure = r ?? "";
    this._similarInRoom = a != null ? a.slice() : [];
    this._similarInFriends = s != null ? s.slice() : [];
  }
  get tradedUserId() {
    return this._tradedUserId;
  }
  get tradedUserName() {
    return this._tradedUserName;
  }
  get tradedUserFigure() {
    return this._tradedUserFigure;
  }
  get similarInRoom() {
    return this._similarInRoom.slice();
  }
  get similarInFriends() {
    return this._similarInFriends.slice();
  }
};
