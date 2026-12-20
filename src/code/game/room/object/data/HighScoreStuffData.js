var HighScoreStuffData = class HighScoreStuffData extends StuffDataBase {
  static {
    __name(this, "HighScoreStuffData");
  }
  static FORMAT_KEY = StuffDataType.HIGHSCORE_TYPE_KEY;
  _state = "";
  _scoreType = -1;
  _clearType = -1;
  _entries = [];
  get scoreType() {
    return this._scoreType;
  }
  get clearType() {
    return this._clearType;
  }
  get entries() {
    return this._entries;
  }
  initializeFromIncomingMessage(wrapper) {
    this._entries = [];
    this._state = wrapper.readString();
    this._scoreType = wrapper.readInteger();
    this._clearType = wrapper.readInteger();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let highScoreData = new HighScoreData();
      highScoreData.score = wrapper.readInteger();
      let count = wrapper.readInteger();
      for (let j = 0; j < count; j++) highScoreData.addUser(wrapper.readString());
      this._entries.push(highScoreData);
    }
  }
  initializeFromRoomObjectModel(roomObjectModel) {
    this._entries = [];
    super.initializeFromRoomObjectModel(roomObjectModel);
    this._scoreType = roomObjectModel.getNumber(RoomObjectVariableEnum.FURNITURE_HIGHSCORE_SCORE_TYPE);
    this._clearType = roomObjectModel.getNumber(RoomObjectVariableEnum.FURNITURE_HIGHSCORE_CLEAR_TYPE);
    let number = roomObjectModel.getNumber(RoomObjectVariableEnum.FURNITURE_HIGHSCORE_DATA_ENTRY_COUNT);
    for (let i = 0; i < number; i++) {
      let highScoreData = new HighScoreData();
      highScoreData.score = roomObjectModel.getNumber(
        RoomObjectVariableEnum.FURNITURE_HIGHSCORE_DATA_ENTRY_BASE_SCORE + i,
      );
      highScoreData.users =
        roomObjectModel.getStringArray(RoomObjectVariableEnum.FURNITURE_HIGHSCORE_DATA_ENTRY_BASE_USERS + i) ?? [];
      this._entries.push(highScoreData);
    }
  }
  writeRoomObjectModel(roomObjectModelController) {
    super.writeRoomObjectModel(roomObjectModelController);
    roomObjectModelController.setNumber(RoomObjectVariableEnum.FURNITURE_DATA_FORMAT, HighScoreStuffData.FORMAT_KEY);
    roomObjectModelController.setNumber(RoomObjectVariableEnum.FURNITURE_HIGHSCORE_SCORE_TYPE, this._scoreType);
    roomObjectModelController.setNumber(RoomObjectVariableEnum.FURNITURE_HIGHSCORE_CLEAR_TYPE, this._clearType);
    if (this._entries != null) {
      roomObjectModelController.setNumber(
        RoomObjectVariableEnum.FURNITURE_HIGHSCORE_DATA_ENTRY_COUNT,
        this._entries.length,
      );
      for (let i = 0; i < this._entries.length; i++) {
        let highScoreData = this._entries[i];
        roomObjectModelController.setNumber(
          RoomObjectVariableEnum.FURNITURE_HIGHSCORE_DATA_ENTRY_BASE_SCORE + i,
          highScoreData.score,
        );
        roomObjectModelController.setStringArray(
          RoomObjectVariableEnum.FURNITURE_HIGHSCORE_DATA_ENTRY_BASE_USERS + i,
          highScoreData.users,
        );
      }
    }
  }
  getLegacyString() {
    return this._state;
  }
};
