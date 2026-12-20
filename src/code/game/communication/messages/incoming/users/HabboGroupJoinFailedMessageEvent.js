var HabboGroupJoinFailedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "HabboGroupJoinFailedMessageEvent");
  }
  constructor(callback) {
    super(callback, HabboGroupJoinFailedMessageParser);
  }
  get reason() {
    return this._parser.reason;
  }
};
