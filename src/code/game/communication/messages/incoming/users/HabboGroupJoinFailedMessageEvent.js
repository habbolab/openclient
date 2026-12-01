var HabboGroupJoinFailedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "HabboGroupJoinFailedMessageEvent");
  }
  constructor(e) {
    super(e, HabboGroupJoinFailedMessageParser);
  }
  get reason() {
    return this._parser.reason;
  }
};
