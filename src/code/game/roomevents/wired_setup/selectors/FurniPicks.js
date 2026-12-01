var FurniPicks = class extends DefaultSelectorType {
  static {
    __name(this, "FurniPicks");
  }
  get code() {
    return SelectorCodes.FURNI_PICKS;
  }
  get forceFurniSelection() {
    return true;
  }
};
