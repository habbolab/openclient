var RoomWidgetEcotronBoxOpenMessage = class extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetEcotronBoxOpenMessage");
  }
  static OPEN_ECOTRONBOX = "RWEBOM_OPEN_ECOTRONBOX";
  _objectId;
  constructor(e, t) {
    super(e);
    this._objectId = t;
  }
  get objectId() {
    return this._objectId;
  }
};
