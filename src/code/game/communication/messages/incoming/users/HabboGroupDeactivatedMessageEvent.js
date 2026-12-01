var HabboGroupDeactivatedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "HabboGroupDeactivatedMessageEvent");
  }
  constructor(e) {
    super(e, HabboGroupDeactivatedMessageParser);
  }
  get groupId() {
    return this._parser.groupId;
  }
};
