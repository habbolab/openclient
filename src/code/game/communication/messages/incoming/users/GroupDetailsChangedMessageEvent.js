var GroupDetailsChangedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GroupDetailsChangedMessageEvent");
  }
  constructor(e) {
    super(e, GroupDetailsChangedMessageParser);
  }
  get groupId() {
    return this._parser.groupId;
  }
};
