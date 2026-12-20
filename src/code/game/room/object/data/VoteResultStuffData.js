var VoteResultStuffData = class VoteResultStuffData extends StuffDataBase {
  static {
    __name(this, "VoteResultStuffData");
  }
  static FORMAT_KEY = StuffDataType.VOTE_RESULT_TYPE_KEY;
  static INTERNAL_STATE_KEY = "s";
  static INTERNAL_RESULT_KEY = "r";
  _state = "";
  _result = 0;
  initializeFromIncomingMessage(wrapper) {
    this._state = wrapper.readString();
    this._result = wrapper.readInteger();
    super.initializeFromIncomingMessage(wrapper);
  }
  writeRoomObjectModel(roomObjectModelController) {
    super.writeRoomObjectModel(roomObjectModelController);
    roomObjectModelController.setNumber(RoomObjectVariableEnum.FURNITURE_DATA_FORMAT, VoteResultStuffData.FORMAT_KEY);
    let habboMap = new HabboMap();
    habboMap.add(VoteResultStuffData.INTERNAL_STATE_KEY, this._state);
    habboMap.add(VoteResultStuffData.INTERNAL_RESULT_KEY, this._result.toString());
    roomObjectModelController.setStringToStringMap(RoomObjectVariableEnum.FURNITURE_DATA, habboMap);
  }
  initializeFromRoomObjectModel(roomObjectModel) {
    super.initializeFromRoomObjectModel(roomObjectModel);
    let stringToStringMap = roomObjectModel.getStringToStringMap(RoomObjectVariableEnum.FURNITURE_DATA);
    this._state = stringToStringMap?.getValue(VoteResultStuffData.INTERNAL_STATE_KEY) ?? "";
    this._result = parseInt(stringToStringMap?.getValue(VoteResultStuffData.INTERNAL_RESULT_KEY) ?? "0", 10);
  }
  getLegacyString() {
    return this._state;
  }
  setString(state) {
    this._state = state;
  }
  get result() {
    return this._result;
  }
  compare(stuffData) {
    return true;
  }
};
