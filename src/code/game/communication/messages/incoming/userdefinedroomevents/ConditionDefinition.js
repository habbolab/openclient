var ConditionDefinition = class extends Triggerable {
  static {
    __name(this, "ConditionDefinition");
  }
  constructor(e) {
    super(e);
  }
  readDefinitionSpecifics(e) {
    this._quantifierCode = e.readInteger();
  }
  readTypeSpecifics(e) {
    this._quantifierType = e.readByte();
    this._isInvert = e.readBoolean();
  }
  get quantifierCode() {
    return this._quantifierCode;
  }
  set quantifierCode(e) {
    this._quantifierCode = e;
  }
  get quantifierType() {
    return this._quantifierType;
  }
  get isInvert() {
    return this._isInvert;
  }
  get usingCustomInputSources() {
    return super.usingCustomInputSources || this.quantifierCode !== 0;
  }
};
