var TradingNameScamDetectionResult = class TradingNameScamDetectionResult {
  static {
    __name(this, "TradingNameScamDetectionResult");
  }
  static NO_MATCHES = new TradingNameScamDetectionResult(null, null);
  _similarInRoom;
  _similarInFriends;
  constructor(e, t) {
    this._similarInRoom = e != null ? e.slice() : [];
    this._similarInFriends = t != null ? t.slice() : [];
  }
  get nameScamDetected() {
    return this._similarInRoom.length > 0 || this._similarInFriends.length > 0;
  }
  get similarInRoom() {
    return this._similarInRoom.slice();
  }
  get similarInFriends() {
    return this._similarInFriends.slice();
  }
};
