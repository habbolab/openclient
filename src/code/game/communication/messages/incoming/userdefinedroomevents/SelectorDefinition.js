var SelectorDefinition = class extends Triggerable {
  static {
    __name(this, "SelectorDefinition");
  }
  constructor(e) {
    super(e);
  }
  readDefinitionSpecifics(e) {
    this._isFilter = e.readBoolean();
    this._isInvert = e.readBoolean();
  }
  set isFilter(e) {
    this._isFilter = e;
  }
  set isInvert(e) {
    this._isInvert = e;
  }
  get isFilter() {
    return this._isFilter;
  }
  get isInvert() {
    return this._isInvert;
  }
};
