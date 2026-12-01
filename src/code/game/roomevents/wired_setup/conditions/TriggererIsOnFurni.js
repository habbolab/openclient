var TriggererIsOnFurni = class extends DefaultConditionType {
  static {
    __name(this, "TriggererIsOnFurni");
  }
  get code() {
    return ConditionCodes.TRIGGERER_IS_ON_FURNI;
  }
  get negativeCode() {
    return ConditionCodes.NOT_TRIGGERER_IS_ON_FURNI;
  }
};
