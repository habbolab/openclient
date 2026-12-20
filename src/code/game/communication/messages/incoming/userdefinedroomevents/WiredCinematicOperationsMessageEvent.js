var WiredCinematicOperationsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredCinematicOperationsMessageEvent");
  }
  constructor(callback) {
    super(callback, WiredCinematicOperationsMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: WiredCinematicOperationsMessageParser });
  }
};
