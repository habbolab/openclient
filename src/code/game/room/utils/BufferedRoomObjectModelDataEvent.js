var BufferedRoomObjectModelDataEvent = class extends FlashEvent {
  static {
    __name(this, "BufferedRoomObjectModelDataEvent");
  }
  static CAPTURE = "BROMDME_CAPTURE";
  static RESTORE = "BROMDME_RESTORE";
  _roomId;
  _objectId;
  _category;
  _roomObject;
  _dataType;
  _data;
  _restored = false;
  constructor(type, roomId, objectId, category, roomObject, dataType = null, data = null) {
    super(type);
    this._roomId = roomId | 0;
    this._objectId = objectId | 0;
    this._category = category | 0;
    this._roomObject = roomObject;
    this._dataType = dataType;
    this._data = data;
  }
  get roomId() {
    return this._roomId;
  }
  get objectId() {
    return this._objectId;
  }
  get category() {
    return this._category;
  }
  get roomObject() {
    return this._roomObject;
  }
  get dataType() {
    return this._dataType;
  }
  get data() {
    return this._data;
  }
  get restored() {
    return this._restored;
  }
  markRestored() {
    this._restored = true;
  }
};
