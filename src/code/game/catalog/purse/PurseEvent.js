var PurseEvent = class PurseEvent extends FlashEvent {
  static {
    __name(this, "PurseEvent");
  }
  static ACTIVITY_POINT_BALANCE = "catalog_purse_activity_point_balance";
  static CREDIT_BALANCE = "catalog_purse_credit_balance";
  static EMERALD_BALANCE = "catalog_purse_emerald_balance";
  static SILVER_BALANCE = "catalog_purse_silver_balance";
  _balance;
  _activityPointType;
  constructor(type, balance, activityPointType, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
    this._balance = balance;
    this._activityPointType = activityPointType;
  }
  get balance() {
    return this._balance;
  }
  get activityPointType() {
    return this._activityPointType;
  }
  clone() {
    return new PurseEvent(this.type, this._balance, this._activityPointType, this.bubbles, this.cancelable);
  }
};
