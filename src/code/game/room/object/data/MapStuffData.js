var MapStuffData = class MapStuffData extends StuffDataBase {
  static {
    __name(this, "MapStuffData");
  }
  static FORMAT_KEY = StuffDataType.MAP_TYPE_KEY;
  static STATE_DEFAULT_KEY = "state";
  static RARITY_KEY = "rarity";
  _data = null;
  constructor(data = null) {
    super();
    if (data != null) {
      this._data = data;
    }
  }
  initializeFromIncomingMessage(wrapper) {
    this._data = new HabboMap();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let key = wrapper.readString();
      let value = wrapper.readString();
      this._data.add(key, value);
    }
    super.initializeFromIncomingMessage(wrapper);
  }
  initializeFromRoomObjectModel(roomObjectModel) {
    super.initializeFromRoomObjectModel(roomObjectModel);
    this._data = roomObjectModel.getStringToStringMap(RoomObjectVariableEnum.FURNITURE_DATA);
  }
  writeRoomObjectModel(roomObjectModelController) {
    super.writeRoomObjectModel(roomObjectModelController);
    roomObjectModelController.setNumber(RoomObjectVariableEnum.FURNITURE_DATA_FORMAT, MapStuffData.FORMAT_KEY);
    roomObjectModelController.setStringToStringMap(RoomObjectVariableEnum.FURNITURE_DATA, this._data ?? new HabboMap());
  }
  getLegacyString() {
    return this._data?.getValue(MapStuffData.STATE_DEFAULT_KEY) ?? "";
  }
  getValue(key) {
    return this._data?.getValue(key) ?? null;
  }
  compare(stuffData) {
    return false;
  }
  get rarityLevel() {
    let value = this._data?.getValue(MapStuffData.RARITY_KEY);
    return value != null && value !== "" ? parseInt(value, 10) : -1;
  }
  get contentsCount() {
    let value = this._data?.getValue("contents_count");
    return value != null && value !== "" ? parseInt(value, 10) : 0;
  }
  get chestName() {
    return this._data?.getValue("chest_name") ?? "";
  }
};
