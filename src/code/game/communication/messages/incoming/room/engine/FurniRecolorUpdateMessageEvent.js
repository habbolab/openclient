var FurniRecolorUpdateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FurniRecolorUpdateMessageEvent");
  }
  constructor(callback) {
    super(callback, FurniRecolorUpdateMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: FurniRecolorUpdateMessageParser });
  }
};
