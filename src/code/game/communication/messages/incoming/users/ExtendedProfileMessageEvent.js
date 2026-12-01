var ExtendedProfileMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ExtendedProfileMessageEvent");
  }
  constructor(e) {
    super(e, ExtendedProfileMessageParser);
  }
  get data() {
    return this._parser.data;
  }
};
