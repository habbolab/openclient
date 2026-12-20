var TradingNameScamWarningData = class {
  static {
    __name(this, "TradingNameScamWarningData");
  }
  _tradedUserId;
  _tradedUserName;
  _tradedUserFigure;
  _similarInRoom;
  _similarInFriends;
  constructor(tradedUserId, tradedUserName, tradedUserFigure, similarInRoom, similarInFriends) {
    this._tradedUserId = tradedUserId;
    this._tradedUserName = tradedUserName ?? "";
    this._tradedUserFigure = tradedUserFigure ?? "";
    this._similarInRoom = similarInRoom != null ? similarInRoom.slice() : [];
    this._similarInFriends = similarInFriends != null ? similarInFriends.slice() : [];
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
