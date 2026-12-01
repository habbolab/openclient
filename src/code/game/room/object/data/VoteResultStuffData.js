var VoteResultStuffData = class VoteResultStuffData extends StuffDataBase {
  static {
    __name(this, "VoteResultStuffData");
  }
  static FORMAT_KEY = StuffDataType.VOTE_RESULT_TYPE_KEY;
  static INTERNAL_STATE_KEY = "s";
  static INTERNAL_RESULT_KEY = "r";
  _state = "";
  _result = 0;
  initializeFromIncomingMessage(e) {
    this._state = e.readString();
    this._result = e.readInteger();
    super.initializeFromIncomingMessage(e);
  }
  writeRoomObjectModel(e) {
    super.writeRoomObjectModel(e);
    e.setNumber(RoomObjectVariableEnum.FURNITURE_DATA_FORMAT, VoteResultStuffData.FORMAT_KEY);
    let t = new HabboMap();
    t.add(VoteResultStuffData.INTERNAL_STATE_KEY, this._state);
    t.add(VoteResultStuffData.INTERNAL_RESULT_KEY, this._result.toString());
    e.setStringToStringMap(RoomObjectVariableEnum.FURNITURE_DATA, t);
  }
  initializeFromRoomObjectModel(e) {
    super.initializeFromRoomObjectModel(e);
    let t = e.getStringToStringMap(RoomObjectVariableEnum.FURNITURE_DATA);
    this._state = t?.getValue(VoteResultStuffData.INTERNAL_STATE_KEY) ?? "";
    this._result = parseInt(t?.getValue(VoteResultStuffData.INTERNAL_RESULT_KEY) ?? "0", 10);
  }
  getLegacyString() {
    return this._state;
  }
  setString(e) {
    this._state = e;
  }
  get result() {
    return this._result;
  }
  compare(e) {
    return true;
  }
};
