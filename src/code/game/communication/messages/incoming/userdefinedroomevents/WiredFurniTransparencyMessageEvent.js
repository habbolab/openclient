var WiredFurniTransparencyMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredFurniTransparencyMessageEvent");
  }
  constructor(e) {
    super(e, WiredFurniTransparencyMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: WiredFurniTransparencyMessageParser });
  }
};
