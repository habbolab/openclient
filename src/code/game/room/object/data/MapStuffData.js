var MapStuffData = class MapStuffData extends StuffDataBase {
  static {
    __name(this, "MapStuffData");
  }
  static FORMAT_KEY = StuffDataType.MAP_TYPE_KEY;
  static STATE_DEFAULT_KEY = "state";
  static RARITY_KEY = "rarity";
  _data = null;
  constructor(e = null) {
    super();
    if (e != null) {
      this._data = e;
    }
  }
  initializeFromIncomingMessage(e) {
    this._data = new HabboMap();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = e.readString();
      let s = e.readString();
      this._data.add(a, s);
    }
    super.initializeFromIncomingMessage(e);
  }
  initializeFromRoomObjectModel(e) {
    super.initializeFromRoomObjectModel(e);
    this._data = e.getStringToStringMap(RoomObjectVariableEnum.FURNITURE_DATA);
  }
  writeRoomObjectModel(e) {
    super.writeRoomObjectModel(e);
    e.setNumber(RoomObjectVariableEnum.FURNITURE_DATA_FORMAT, MapStuffData.FORMAT_KEY);
    e.setStringToStringMap(RoomObjectVariableEnum.FURNITURE_DATA, this._data ?? new HabboMap());
  }
  getLegacyString() {
    return this._data?.getValue(MapStuffData.STATE_DEFAULT_KEY) ?? "";
  }
  getValue(e) {
    return this._data?.getValue(e) ?? null;
  }
  compare(e) {
    return false;
  }
  get rarityLevel() {
    let e = this._data?.getValue(MapStuffData.RARITY_KEY);
    return e != null && e !== "" ? parseInt(e, 10) : -1;
  }
  get contentsCount() {
    let e = this._data?.getValue("contents_count");
    return e != null && e !== "" ? parseInt(e, 10) : 0;
  }
  get chestName() {
    return this._data?.getValue("chest_name") ?? "";
  }
};
