var CrackableStuffData = class CrackableStuffData extends StuffDataBase {
  static {
    __name(this, "CrackableStuffData");
  }
  static FORMAT_KEY = StuffDataType.CRACKABLE_TYPE_KEY;
  static INTERNAL_STATE_KEY = "furniture_crackable_state";
  static INTERNAL_HIT_KEY = "furniture_crackable_hits";
  static INTERNAL_TARGET_KEY = "furniture_crackable_target";
  _state = "";
  _hits = 0;
  _target = 0;
  initializeFromIncomingMessage(e) {
    this._state = e.readString();
    this._hits = e.readInteger();
    this._target = e.readInteger();
    super.initializeFromIncomingMessage(e);
  }
  writeRoomObjectModel(e) {
    super.writeRoomObjectModel(e);
    e.setNumber(RoomObjectVariableEnum.FURNITURE_DATA_FORMAT, CrackableStuffData.FORMAT_KEY);
    e.setString(CrackableStuffData.INTERNAL_STATE_KEY, this._state);
    e.setNumber(CrackableStuffData.INTERNAL_HIT_KEY, this._hits);
    e.setNumber(CrackableStuffData.INTERNAL_TARGET_KEY, this._target);
  }
  initializeFromRoomObjectModel(e) {
    super.initializeFromRoomObjectModel(e);
    this._state = e.getString(CrackableStuffData.INTERNAL_STATE_KEY);
    this._hits = e.getNumber(CrackableStuffData.INTERNAL_HIT_KEY);
    this._target = e.getNumber(CrackableStuffData.INTERNAL_TARGET_KEY);
  }
  getLegacyString() {
    return this._state;
  }
  setString(e) {
    this._state = e;
  }
  get hits() {
    return this._hits;
  }
  get target() {
    return this._target;
  }
  compare(e) {
    return true;
  }
};
