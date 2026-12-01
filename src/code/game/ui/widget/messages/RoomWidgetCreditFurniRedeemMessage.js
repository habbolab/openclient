var RoomWidgetCreditFurniRedeemMessage = class extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetCreditFurniRedeemMessage");
  }
  static REDEEM = "RWFCRM_REDEEM";
  _objectId;
  constructor(e, t) {
    super(e);
    this._objectId = t;
  }
  get objectId() {
    return this._objectId;
  }
};
