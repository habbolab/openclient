var ExtendedProfileMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ExtendedProfileMessageEvent");
  }
  constructor(callback) {
    super(callback, ExtendedProfileMessageParser);
  }
  get data() {
    return this._parser.data;
  }
};
