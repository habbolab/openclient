var RoomWidgetCreditFurniRedeemMessage = class extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetCreditFurniRedeemMessage");
  }
  static REDEEM = "RWFCRM_REDEEM";
  _objectId;
  constructor(type, objectId) {
    super(type);
    this._objectId = objectId;
  }
  get objectId() {
    return this._objectId;
  }
};
