var GroupDetailsChangedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GroupDetailsChangedMessageEvent");
  }
  constructor(callback) {
    super(callback, GroupDetailsChangedMessageParser);
  }
  get groupId() {
    return this._parser.groupId;
  }
};
