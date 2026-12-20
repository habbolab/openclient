var WordQuizWidgetHandler = class {
  static {
    __name(this, "WordQuizWidgetHandler");
  }
  _disposed = false;
  _container = null;
  get disposed() {
    return this._disposed;
  }
  get type() {
    return RoomWidgetEnum.WORD_QUIZZ;
  }
  set container(container) {
    this._container = container;
  }
  get containerRef() {
    return this._container;
  }
  get roomSession() {
    return this._container?.roomSession ?? null;
  }
  get roomEngine() {
    return this._container?.roomEngine ?? null;
  }
  dispose() {
    this._disposed = true;
    this._container = null;
  }
  getWidgetMessages() {
    return [
      RoomWidgetWordQuizUpdateEvent.QUESTION_ANSWERED,
      RoomWidgetWordQuizUpdateEvent.FINISHED,
      RoomWidgetWordQuizUpdateEvent.NEW_QUESTION,
    ];
  }
  processWidgetMessage(roomWidgetMessage) {
    return null;
  }
  getProcessedEvents() {
    return [
      RoomSessionWordQuizEvent.QUESTION_ANSWERED,
      RoomSessionWordQuizEvent.FINISHED,
      RoomSessionWordQuizEvent.NEW_QUESTION,
    ];
  }
  processEvent(event) {
    if (this._container?.events == null || this._container.roomSession == null) return;
    let quizEvent = event;
    if (quizEvent == null) return;
    let updateEvent = null;
    switch (event.type) {
      case RoomSessionWordQuizEvent.QUESTION_ANSWERED: {
        updateEvent = new RoomWidgetWordQuizUpdateEvent(quizEvent.id, RoomWidgetWordQuizUpdateEvent.QUESTION_ANSWERED);
        updateEvent.value = quizEvent.value;
        updateEvent.userId = quizEvent.userId;
        updateEvent.answerCounts = quizEvent.answerCounts;
        let userData = this._container.roomSession.userDataManager.getUserData(quizEvent.userId);
        if (userData == null) return;
        let gestureId =
          updateEvent.value === "0"
            ? AvatarAction.getGestureId(AvatarAction.GESTURE_SAD)
            : AvatarAction.getGestureId(AvatarAction.GESTURE_SMILE);
        this._container.roomEngine?.updateObjectUserGesture(
          this._container.roomSession.roomId,
          userData.roomObjectId,
          gestureId,
        );
        break;
      }
      case RoomSessionWordQuizEvent.FINISHED:
        updateEvent = new RoomWidgetWordQuizUpdateEvent(quizEvent.id, RoomWidgetWordQuizUpdateEvent.FINISHED);
        updateEvent.pollId = quizEvent.pollId;
        updateEvent.questionId = quizEvent.questionId;
        updateEvent.answerCounts = quizEvent.answerCounts;
        break;
      case RoomSessionWordQuizEvent.NEW_QUESTION:
        updateEvent = new RoomWidgetWordQuizUpdateEvent(quizEvent.id, RoomWidgetWordQuizUpdateEvent.NEW_QUESTION);
        updateEvent.question = quizEvent.question;
        updateEvent.duration = quizEvent.duration;
        updateEvent.pollType = quizEvent.pollType;
        updateEvent.questionId = quizEvent.questionId;
        updateEvent.pollId = quizEvent.pollId;
        break;
    }
    if (updateEvent != null) {
      this._container.events.dispatchEvent?.(updateEvent);
    }
  }
  update() {}
};
