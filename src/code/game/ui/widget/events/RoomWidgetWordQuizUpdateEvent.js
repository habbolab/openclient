var RoomWidgetWordQuizUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(id, type, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
    this.id = id;
  }
  static {
    __name(this, "RoomWidgetWordQuizUpdateEvent");
  }
  static QUESTION_ANSWERED = "RWPUW_QUESTION_ANSWERED";
  static FINISHED = "RWPUW_QUESION_FINSIHED";
  static NEW_QUESTION = "RWPUW_NEW_QUESTION";
  pollType = null;
  pollId = -1;
  questionId = -1;
  duration = -1;
  question = null;
  userId = -1;
  value;
  answerCounts;
};
