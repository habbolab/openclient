var HabboGroupDetailsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "HabboGroupDetailsMessageEvent");
  }
  constructor(e) {
    super(e, HabboGroupDetailsMessageParser);
  }
  get data() {
    return this._parser.data;
  }
};
