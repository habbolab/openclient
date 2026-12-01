var FurniRecolorUpdateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FurniRecolorUpdateMessageEvent");
  }
  constructor(e) {
    super(e, FurniRecolorUpdateMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: FurniRecolorUpdateMessageParser });
  }
};
