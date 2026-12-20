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
  initializeFromIncomingMessage(wrapper) {
    this._state = wrapper.readString();
    this._hits = wrapper.readInteger();
    this._target = wrapper.readInteger();
    super.initializeFromIncomingMessage(wrapper);
  }
  writeRoomObjectModel(roomObjectModelController) {
    super.writeRoomObjectModel(roomObjectModelController);
    roomObjectModelController.setNumber(RoomObjectVariableEnum.FURNITURE_DATA_FORMAT, CrackableStuffData.FORMAT_KEY);
    roomObjectModelController.setString(CrackableStuffData.INTERNAL_STATE_KEY, this._state);
    roomObjectModelController.setNumber(CrackableStuffData.INTERNAL_HIT_KEY, this._hits);
    roomObjectModelController.setNumber(CrackableStuffData.INTERNAL_TARGET_KEY, this._target);
  }
  initializeFromRoomObjectModel(roomObjectModel) {
    super.initializeFromRoomObjectModel(roomObjectModel);
    this._state = roomObjectModel.getString(CrackableStuffData.INTERNAL_STATE_KEY);
    this._hits = roomObjectModel.getNumber(CrackableStuffData.INTERNAL_HIT_KEY);
    this._target = roomObjectModel.getNumber(CrackableStuffData.INTERNAL_TARGET_KEY);
  }
  getLegacyString() {
    return this._state;
  }
  setString(state) {
    this._state = state;
  }
  get hits() {
    return this._hits;
  }
  get target() {
    return this._target;
  }
  compare(stuffData) {
    return true;
  }
};
