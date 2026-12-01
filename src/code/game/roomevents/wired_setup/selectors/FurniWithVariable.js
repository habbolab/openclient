var FurniWithVariable = class extends WithVariable {
  static {
    __name(this, "FurniWithVariable");
  }
  get code() {
    return SelectorCodes.FURNI_WITH_VARIABLE;
  }
  get variableSource() {
    return WiredInputSourcePicker.FURNI_SOURCE;
  }
};
