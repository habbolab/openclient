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
    let t = event;
    if (t == null) return;
    let r = null;
    switch (event.type) {
      case RoomSessionWordQuizEvent.QUESTION_ANSWERED: {
        r = new RoomWidgetWordQuizUpdateEvent(t.id, RoomWidgetWordQuizUpdateEvent.QUESTION_ANSWERED);
        r.value = t.value;
        r.userId = t.userId;
        r.answerCounts = t.answerCounts;
        let userData = this._container.roomSession.userDataManager.getUserData(t.userId);
        if (userData == null) return;
        let s =
          r.value === "0"
            ? AvatarAction.getGestureId(AvatarAction.GESTURE_SAD)
            : AvatarAction.getGestureId(AvatarAction.GESTURE_SMILE);
        this._container.roomEngine?.updateObjectUserGesture(
          this._container.roomSession.roomId,
          userData.roomObjectId,
          s,
        );
        break;
      }
      case RoomSessionWordQuizEvent.FINISHED:
        r = new RoomWidgetWordQuizUpdateEvent(t.id, RoomWidgetWordQuizUpdateEvent.FINISHED);
        r.pollId = t.pollId;
        r.questionId = t.questionId;
        r.answerCounts = t.answerCounts;
        break;
      case RoomSessionWordQuizEvent.NEW_QUESTION:
        r = new RoomWidgetWordQuizUpdateEvent(t.id, RoomWidgetWordQuizUpdateEvent.NEW_QUESTION);
        r.question = t.question;
        r.duration = t.duration;
        r.pollType = t.pollType;
        r.questionId = t.questionId;
        r.pollId = t.pollId;
        break;
    }
    if (r != null) {
      this._container.events.dispatchEvent?.(r);
    }
  }
  update() {}
};
