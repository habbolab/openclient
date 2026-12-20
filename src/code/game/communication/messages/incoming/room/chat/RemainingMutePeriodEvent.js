var RemainingMutePeriodEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RemainingMutePeriodEvent");
  }
  constructor(callback) {
    super(callback, RemainingMutePeriodParser);
  }
  get secondsRemaining() {
    return this._parser.secondsRemaining;
  }
};
