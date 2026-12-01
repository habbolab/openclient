var WordQuizHandler = class extends BaseHandler {
  static {
    __name(this, "WordQuizHandler");
  }
  constructor(e, t) {
    super(e, t);
    e.addMessageEvent(new QuestionEvent((r) => this.onQuestionStatus(r)));
    e.addMessageEvent(new QuestionAnsweredEvent((r) => this.onQuestionAnsweredEvent(r)));
    e.addMessageEvent(new QuestionFinishedEvent((r) => this.onQuestionFinishedEvent(r)));
  }
  onQuestionStatus(e) {
    let t = this.listener?.getSession(this._sessionRoomId);
    let r = e.getParser();
    if (t == null || r == null) return;
    let a = new RoomSessionWordQuizEvent(RoomSessionWordQuizEvent.NEW_QUESTION, t, r.pollId);
    a.question = r.question;
    a.duration = r.duration;
    a.pollType = r.pollType;
    a.questionId = r.questionId;
    a.pollId = r.pollId;
    this.dispatch(a);
  }
  onQuestionAnsweredEvent(e) {
    let t = this.listener?.getSession(this._sessionRoomId);
    let r = e.getParser();
    if (t == null || r == null) return;
    let a = new RoomSessionWordQuizEvent(RoomSessionWordQuizEvent.QUESTION_ANSWERED, t, r.userId);
    a.value = r.value;
    a.userId = r.userId;
    if (r.answerCounts != null) {
      a.answerCounts = r.answerCounts;
    }
    this.dispatch(a);
  }
  onQuestionFinishedEvent(e) {
    let t = this.listener?.getSession(this._sessionRoomId);
    let r = e.getParser();
    if (t == null || r == null) return;
    let a = new RoomSessionWordQuizEvent(RoomSessionWordQuizEvent.FINISHED, t);
    a.questionId = r.questionId;
    if (r.answerCounts != null) {
      a.answerCounts = r.answerCounts;
    }
    this.dispatch(a);
  }
};
