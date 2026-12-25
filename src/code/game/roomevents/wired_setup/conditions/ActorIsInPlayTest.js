var ActorIsInPlayTest = class extends DefaultConditionType {
  static {
    __name(this, "ActorIsInPlayTest");
  }
  get code() {
    return ConditionCodes.ACTOR_IS_IN_PLAY_TEST;
  }
  get negativeCode() {
    return ConditionCodes.NOT_ACTOR_IS_IN_PLAY_TEST;
  }
  advancedAlwaysVisible() {
    return true;
  }
};
