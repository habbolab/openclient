var HabboGroupDeactivatedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "HabboGroupDeactivatedMessageEvent");
  }
  constructor(callback) {
    super(callback, HabboGroupDeactivatedMessageParser);
  }
  get groupId() {
    return this._parser.groupId;
  }
};
