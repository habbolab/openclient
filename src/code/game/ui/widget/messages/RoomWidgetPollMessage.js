var RoomWidgetPollMessage = class extends RoomWidgetMessage {
  constructor(type, id) {
    super(type);
    this.id = id;
  }
  static {
    __name(this, "RoomWidgetPollMessage");
  }
  static ANSWER = "RWPM_ANSWER";
  static REJECT = "RWPM_REJECT";
  static START = "RWPM_START";
  questionId = 0;
  answers = null;
};
