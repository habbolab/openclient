var HabboActivityPointNotificationMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "HabboActivityPointNotificationMessageEvent");
  }
  get amount() {
    return this._parser.amount;
  }
  get change() {
    return this._parser.change;
  }
  get type() {
    return this._parser.type;
  }
  constructor(callback) {
    super(callback, HabboActivityPointNotificationMessageParser);
  }
};
