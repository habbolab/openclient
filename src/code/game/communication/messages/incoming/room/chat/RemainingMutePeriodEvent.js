var RemainingMutePeriodEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RemainingMutePeriodEvent");
  }
  constructor(e) {
    super(e, RemainingMutePeriodParser);
  }
  get secondsRemaining() {
    return this._parser.secondsRemaining;
  }
};
