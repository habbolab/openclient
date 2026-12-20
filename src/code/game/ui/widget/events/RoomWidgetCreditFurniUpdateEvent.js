var RoomWidgetCreditFurniUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(t, objectId, creditValue, isNftCredit, o = false, d = false) {
    super(t, o, d);
    this.objectId = objectId;
    this.creditValue = creditValue;
    this.isNftCredit = isNftCredit;
  }
  static {
    __name(this, "RoomWidgetCreditFurniUpdateEvent");
  }
  static UPDATE_CREDIT_FURNI = "RWCFUE_CREDIT_FURNI_UPDATE";
};
