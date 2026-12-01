var FigureUpdateEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FigureUpdateEvent");
  }
  constructor(e) {
    super(e, FigureUpdateParser);
  }
  get figure() {
    return this._parser.figure;
  }
  get gender() {
    return this._parser.gender;
  }
};
