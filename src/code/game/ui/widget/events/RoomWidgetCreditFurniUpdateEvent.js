var RoomWidgetCreditFurniUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(type, objectId, creditValue, isNftCredit, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
    this.objectId = objectId;
    this.creditValue = creditValue;
    this.isNftCredit = isNftCredit;
  }
  static {
    __name(this, "RoomWidgetCreditFurniUpdateEvent");
  }
  static UPDATE_CREDIT_FURNI = "RWCFUE_CREDIT_FURNI_UPDATE";
};
