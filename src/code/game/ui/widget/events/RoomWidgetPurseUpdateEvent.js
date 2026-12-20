var RoomWidgetPurseUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(type, balance, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
    this.balance = balance;
  }
  static {
    __name(this, "RoomWidgetPurseUpdateEvent");
  }
  static CREDIT_BALANCE = "RWPUE_CREDIT_BALANCE";
  static PIXEL_BALANCE = "RWPUE_PIXEL_BALANCE";
  static SHELL_BALANCE = "RWPUE_SHELL_BALANCE";
};
