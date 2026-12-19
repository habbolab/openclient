var GroupSearchResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GroupSearchResultMessageEvent");
  }
  constructor(e) {
    super(e, GroupSearchResultMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: GroupSearchResultMessageParser });
  }
};
