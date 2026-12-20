var GroupSearchResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GroupSearchResultMessageEvent");
  }
  constructor(callback) {
    super(callback, GroupSearchResultMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: GroupSearchResultMessageParser });
  }
};
