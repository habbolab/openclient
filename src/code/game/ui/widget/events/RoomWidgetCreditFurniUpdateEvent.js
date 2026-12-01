var RoomWidgetCreditFurniUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(t, r, a, s, o = false, d = false) {
    super(t, o, d);
    this.objectId = r;
    this.creditValue = a;
    this.isNftCredit = s;
  }
  static {
    __name(this, "RoomWidgetCreditFurniUpdateEvent");
  }
  static UPDATE_CREDIT_FURNI = "RWCFUE_CREDIT_FURNI_UPDATE";
};
