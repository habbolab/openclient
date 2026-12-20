var StuffTypeMatches = class extends DefaultConditionType {
  static {
    __name(this, "StuffTypeMatches");
  }
  get code() {
    return ConditionCodes.STUFF_TYPE_MATCHES;
  }
  get negativeCode() {
    return ConditionCodes.NOT_STUFF_TYPE_MATCHES;
  }
  furniSelectionTitle(selectionIndex) {
    return `wiredfurni.params.sources.furni.title.match.${selectionIndex}`;
  }
  advancedAlwaysVisible() {
    return true;
  }
};
