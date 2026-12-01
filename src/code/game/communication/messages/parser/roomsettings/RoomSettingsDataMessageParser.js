var RoomSettingsDataMessageParser = class {
  static {
    __name(this, "RoomSettingsDataMessageParser");
  }
  _data_ = null;
  parse(e) {
    this._data_ = new RoomSettingsData();
    this._data_.roomId = e.readInteger();
    this._data_.name = e.readString();
    this._data_.description = e.readString();
    this._data_.doorMode = e.readInteger();
    this._data_.categoryId = e.readInteger();
    this._data_.maximumVisitors = e.readInteger();
    this._data_.maximumVisitorsLimit = e.readInteger();
    this._data_.tags = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._data_.tags.push(e.readString());
    this._data_.tradeMode = e.readInteger();
    this._data_.allowPets = e.readInteger() === 1;
    this._data_.allowFoodConsume = e.readInteger() === 1;
    this._data_.allowWalkThrough = e.readInteger() === 1;
    this._data_.hideWalls = e.readInteger() === 1;
    this._data_.wallThickness = e.readInteger();
    this._data_.floorThickness = e.readInteger();
    this._data_.chatSettings = RoomChatSettings.fromFloodSensitivity(e.readInteger());
    this._data_.leaveOnDoorTileEnabled = e.readBoolean();
    this._data_.idleSleepEnabled = e.readBoolean();
    this._data_.idleSleepTimeoutSeconds = e.readInteger();
    this._data_.idleAutokickEnabled = e.readBoolean();
    this._data_.idleAutokickTimeoutSeconds = e.readInteger();
    this._data_.muteAllPets = e.readBoolean();
    this._data_.roomModerationSettings = new RoomModerationSettings(e);
    this._data_.hiddenByBc = e.readBoolean();
    return true;
  }
  flush() {
    this._data_ = null;
    return true;
  }
  get data() {
    return this._data_;
  }
};
