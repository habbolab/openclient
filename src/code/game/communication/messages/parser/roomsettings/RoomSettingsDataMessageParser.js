var RoomSettingsDataMessageParser = class {
  static {
    __name(this, "RoomSettingsDataMessageParser");
  }
  _data_ = null;
  parse(wrapper) {
    this._data_ = new RoomSettingsData();
    this._data_.roomId = wrapper.readInteger();
    this._data_.name = wrapper.readString();
    this._data_.description = wrapper.readString();
    this._data_.doorMode = wrapper.readInteger();
    this._data_.categoryId = wrapper.readInteger();
    this._data_.maximumVisitors = wrapper.readInteger();
    this._data_.maximumVisitorsLimit = wrapper.readInteger();
    this._data_.tags = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._data_.tags.push(wrapper.readString());
    this._data_.tradeMode = wrapper.readInteger();
    this._data_.allowPets = wrapper.readInteger() === 1;
    this._data_.allowFoodConsume = wrapper.readInteger() === 1;
    this._data_.allowWalkThrough = wrapper.readInteger() === 1;
    this._data_.hideWalls = wrapper.readInteger() === 1;
    this._data_.wallThickness = wrapper.readInteger();
    this._data_.floorThickness = wrapper.readInteger();
    this._data_.chatSettings = RoomChatSettings.fromFloodSensitivity(wrapper.readInteger());
    this._data_.leaveOnDoorTileEnabled = wrapper.readBoolean();
    this._data_.idleSleepEnabled = wrapper.readBoolean();
    this._data_.idleSleepTimeoutSeconds = wrapper.readInteger();
    this._data_.idleAutokickEnabled = wrapper.readBoolean();
    this._data_.idleAutokickTimeoutSeconds = wrapper.readInteger();
    this._data_.muteAllPets = wrapper.readBoolean();
    this._data_.roomModerationSettings = new RoomModerationSettings(wrapper);
    this._data_.hiddenByBc = wrapper.readBoolean();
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
