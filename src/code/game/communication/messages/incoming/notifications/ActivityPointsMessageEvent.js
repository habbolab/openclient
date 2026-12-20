var ActivityPointsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ActivityPointsMessageEvent");
  }
  get points() {
    return this._parser.points;
  }
  constructor(callback) {
    super(callback, ActivityPointsMessageParser);
  }
};
