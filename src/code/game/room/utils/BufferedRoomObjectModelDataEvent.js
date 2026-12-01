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
  constructor(e, t, r, a, s, o = null, d = null) {
    super(e);
    this._roomId = t | 0;
    this._objectId = r | 0;
    this._category = a | 0;
    this._roomObject = s;
    this._dataType = o;
    this._data = d;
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
