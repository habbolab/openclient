var RoomWidgetCreditFurniRedeemMessage = class extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetCreditFurniRedeemMessage");
  }
  static REDEEM = "RWFCRM_REDEEM";
  _objectId;
  constructor(e, objectId) {
    super(e);
    this._objectId = objectId;
  }
  get objectId() {
    return this._objectId;
  }
};
