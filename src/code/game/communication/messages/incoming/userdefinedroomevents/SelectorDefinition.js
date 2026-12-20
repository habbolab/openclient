var SelectorDefinition = class extends Triggerable {
  static {
    __name(this, "SelectorDefinition");
  }
  constructor(wrapper) {
    super(wrapper);
  }
  readDefinitionSpecifics(wrapper) {
    this._isFilter = wrapper.readBoolean();
    this._isInvert = wrapper.readBoolean();
  }
  set isFilter(isFilter) {
    this._isFilter = isFilter;
  }
  set isInvert(isInvert) {
    this._isInvert = isInvert;
  }
  get isFilter() {
    return this._isFilter;
  }
  get isInvert() {
    return this._isInvert;
  }
};
