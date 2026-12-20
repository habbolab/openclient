var RoomWidgetDimmerChangeStateMessage = class RoomWidgetDimmerChangeStateMessage extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetDimmerChangeStateMessage");
  }
  static CHANGE_STATE = "RWCDSM_CHANGE_STATE";
  _objectId;
  constructor(objectId) {
    super(RoomWidgetDimmerChangeStateMessage.CHANGE_STATE);
    this._objectId = objectId;
  }
  get objectId() {
    return this._objectId;
  }
};
