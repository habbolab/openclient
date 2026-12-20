var FigureUpdateEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FigureUpdateEvent");
  }
  constructor(callback) {
    super(callback, FigureUpdateParser);
  }
  get figure() {
    return this._parser.figure;
  }
  get gender() {
    return this._parser.gender;
  }
};
