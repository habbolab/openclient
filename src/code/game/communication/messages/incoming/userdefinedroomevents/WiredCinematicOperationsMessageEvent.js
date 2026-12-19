var WiredCinematicOperationsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredCinematicOperationsMessageEvent");
  }
  constructor(e) {
    super(e, WiredCinematicOperationsMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: WiredCinematicOperationsMessageParser });
  }
};
