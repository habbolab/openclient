var RoomWidgetPurseUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(t, r, a = false, s = false) {
    super(t, a, s);
    this.balance = r;
  }
  static {
    __name(this, "RoomWidgetPurseUpdateEvent");
  }
  static CREDIT_BALANCE = "RWPUE_CREDIT_BALANCE";
  static PIXEL_BALANCE = "RWPUE_PIXEL_BALANCE";
  static SHELL_BALANCE = "RWPUE_SHELL_BALANCE";
};
