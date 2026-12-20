var WiredFurniTransparencyMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredFurniTransparencyMessageEvent");
  }
  constructor(callback) {
    super(callback, WiredFurniTransparencyMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: WiredFurniTransparencyMessageParser });
  }
};
