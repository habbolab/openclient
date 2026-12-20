var QuestCompletedEvent = class QuestCompletedEvent extends FlashEvent {
  constructor(type, questData, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
    this._questData = questData;
  }
  static {
    __name(this, "QuestCompletedEvent");
  }
  static QUEST_SEASONAL = "qce_seasonal";
  get questData() {
    return this._questData;
  }
  clone() {
    return new QuestCompletedEvent(this.type, this._questData, this.bubbles, this.cancelable);
  }
};
