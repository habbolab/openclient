var WordQuizHandler = class extends BaseHandler {
  static {
    __name(this, "WordQuizHandler");
  }
  constructor(connection, roomHandlerListener) {
    super(connection, roomHandlerListener);
    connection.addMessageEvent(new QuestionEvent((event) => this.onQuestionStatus(event)));
    connection.addMessageEvent(new QuestionAnsweredEvent((event) => this.onQuestionAnsweredEvent(event)));
    connection.addMessageEvent(new QuestionFinishedEvent((event) => this.onQuestionFinishedEvent(event)));
  }
  onQuestionStatus(questionEvent) {
    let session = this.listener?.getSession(this._sessionRoomId);
    let parser = questionEvent.getParser();
    if (session == null || parser == null) return;
    let roomSessionWordQuizEvent = new RoomSessionWordQuizEvent(
      RoomSessionWordQuizEvent.NEW_QUESTION,
      session,
      parser.pollId,
    );
    roomSessionWordQuizEvent.question = parser.question;
    roomSessionWordQuizEvent.duration = parser.duration;
    roomSessionWordQuizEvent.pollType = parser.pollType;
    roomSessionWordQuizEvent.questionId = parser.questionId;
    roomSessionWordQuizEvent.pollId = parser.pollId;
    this.dispatch(roomSessionWordQuizEvent);
  }
  onQuestionAnsweredEvent(questionAnsweredEvent) {
    let session = this.listener?.getSession(this._sessionRoomId);
    let parser = questionAnsweredEvent.getParser();
    if (session == null || parser == null) return;
    let roomSessionWordQuizEvent = new RoomSessionWordQuizEvent(
      RoomSessionWordQuizEvent.QUESTION_ANSWERED,
      session,
      parser.userId,
    );
    roomSessionWordQuizEvent.value = parser.value;
    roomSessionWordQuizEvent.userId = parser.userId;
    if (parser.answerCounts != null) {
      roomSessionWordQuizEvent.answerCounts = parser.answerCounts;
    }
    this.dispatch(roomSessionWordQuizEvent);
  }
  onQuestionFinishedEvent(questionFinishedEvent) {
    let session = this.listener?.getSession(this._sessionRoomId);
    let parser = questionFinishedEvent.getParser();
    if (session == null || parser == null) return;
    let roomSessionWordQuizEvent = new RoomSessionWordQuizEvent(RoomSessionWordQuizEvent.FINISHED, session);
    roomSessionWordQuizEvent.questionId = parser.questionId;
    if (parser.answerCounts != null) {
      roomSessionWordQuizEvent.answerCounts = parser.answerCounts;
    }
    this.dispatch(roomSessionWordQuizEvent);
  }
};
