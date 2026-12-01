var RoomObjectRoomAdUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(t, r, a, s = -1, o = null) {
    super(null, null);
    this._type = t;
    this._asset = r;
    this._clickUrl = a;
    this._objectId = s;
    this._bitmapData = o;
  }
  static {
    __name(this, "RoomObjectRoomAdUpdateMessage");
  }
  static ROOM_AD_ACTIVATE = "RORUM_ROOM_AD_ACTIVATE";
  static ROOM_BILLBOARD_IMAGE_LOADED = "RORUM_ROOM_BILLBOARD_IMAGE_LOADED";
  static ROOM_BILLBOARD_LOADING_FAILED = "RORUM_ROOM_BILLBOARD_IMAGE_LOADING_FAILED";
  get type() {
    return this._type;
  }
  get asset() {
    return this._asset;
  }
  get clickUrl() {
    return this._clickUrl;
  }
  get objectId() {
    return this._objectId;
  }
  get bitmapData() {
    return this._bitmapData;
  }
};
