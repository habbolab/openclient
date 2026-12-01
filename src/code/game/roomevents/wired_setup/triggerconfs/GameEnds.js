var GameEnds = class extends DefaultTriggerConf {
  static {
    __name(this, "GameEnds");
  }
  get code() {
    return TriggerConfCodes.GAME_ENDS;
  }
};
