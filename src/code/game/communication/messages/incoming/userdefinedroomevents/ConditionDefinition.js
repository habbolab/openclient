var ConditionDefinition = class extends Triggerable {
  static {
    __name(this, "ConditionDefinition");
  }
  constructor(wrapper) {
    super(wrapper);
  }
  readDefinitionSpecifics(wrapper) {
    this._quantifierCode = wrapper.readInteger();
  }
  readTypeSpecifics(wrapper) {
    this._quantifierType = wrapper.readByte();
    this._isInvert = wrapper.readBoolean();
  }
  get quantifierCode() {
    return this._quantifierCode;
  }
  set quantifierCode(quantifierCode) {
    this._quantifierCode = quantifierCode;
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
