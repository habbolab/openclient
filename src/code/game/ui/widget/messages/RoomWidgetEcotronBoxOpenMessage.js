var RoomWidgetEcotronBoxOpenMessage = class extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetEcotronBoxOpenMessage");
  }
  static OPEN_ECOTRONBOX = "RWEBOM_OPEN_ECOTRONBOX";
  _objectId;
  constructor(type, objectId) {
    super(type);
    this._objectId = objectId;
  }
  get objectId() {
    return this._objectId;
  }
};
