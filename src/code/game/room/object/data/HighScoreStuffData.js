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
  initializeFromIncomingMessage(e) {
    this._entries = [];
    this._state = e.readString();
    this._scoreType = e.readInteger();
    this._clearType = e.readInteger();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = new HighScoreData();
      a.score = e.readInteger();
      let s = e.readInteger();
      for (let o = 0; o < s; o++) a.addUser(e.readString());
      this._entries.push(a);
    }
  }
  initializeFromRoomObjectModel(e) {
    this._entries = [];
    super.initializeFromRoomObjectModel(e);
    this._scoreType = e.getNumber(RoomObjectVariableEnum.FURNITURE_HIGHSCORE_SCORE_TYPE);
    this._clearType = e.getNumber(RoomObjectVariableEnum.FURNITURE_HIGHSCORE_CLEAR_TYPE);
    let t = e.getNumber(RoomObjectVariableEnum.FURNITURE_HIGHSCORE_DATA_ENTRY_COUNT);
    for (let r = 0; r < t; r++) {
      let a = new HighScoreData();
      a.score = e.getNumber(RoomObjectVariableEnum.FURNITURE_HIGHSCORE_DATA_ENTRY_BASE_SCORE + r);
      a.users = e.getStringArray(RoomObjectVariableEnum.FURNITURE_HIGHSCORE_DATA_ENTRY_BASE_USERS + r) ?? [];
      this._entries.push(a);
    }
  }
  writeRoomObjectModel(e) {
    super.writeRoomObjectModel(e);
    e.setNumber(RoomObjectVariableEnum.FURNITURE_DATA_FORMAT, HighScoreStuffData.FORMAT_KEY);
    e.setNumber(RoomObjectVariableEnum.FURNITURE_HIGHSCORE_SCORE_TYPE, this._scoreType);
    e.setNumber(RoomObjectVariableEnum.FURNITURE_HIGHSCORE_CLEAR_TYPE, this._clearType);
    if (this._entries != null) {
      e.setNumber(RoomObjectVariableEnum.FURNITURE_HIGHSCORE_DATA_ENTRY_COUNT, this._entries.length);
      for (let t = 0; t < this._entries.length; t++) {
        let r = this._entries[t];
        e.setNumber(RoomObjectVariableEnum.FURNITURE_HIGHSCORE_DATA_ENTRY_BASE_SCORE + t, r.score);
        e.setStringArray(RoomObjectVariableEnum.FURNITURE_HIGHSCORE_DATA_ENTRY_BASE_USERS + t, r.users);
      }
    }
  }
  getLegacyString() {
    return this._state;
  }
};
