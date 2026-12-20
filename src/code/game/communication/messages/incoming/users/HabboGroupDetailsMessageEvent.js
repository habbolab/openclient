var HabboGroupDetailsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "HabboGroupDetailsMessageEvent");
  }
  constructor(callback) {
    super(callback, HabboGroupDetailsMessageParser);
  }
  get data() {
    return this._parser.data;
  }
};
