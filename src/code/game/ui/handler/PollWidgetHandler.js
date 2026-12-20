var PollWidgetHandler = class {
  static {
    __name(this, "PollWidgetHandler");
  }
  _disposed = false;
  _container = null;
  get disposed() {
    return this._disposed;
  }
  get type() {
    return RoomWidgetEnum.POLL;
  }
  set container(container) {
    this._container = container;
  }
  dispose() {
    this._disposed = true;
    this._container = null;
  }
  getWidgetMessages() {
    return [RoomWidgetPollMessage.ANSWER, RoomWidgetPollMessage.REJECT, RoomWidgetPollMessage.START];
  }
  processWidgetMessage(roomWidgetMessage) {
    let pollMessage = roomWidgetMessage instanceof RoomWidgetPollMessage ? roomWidgetMessage : null;
    if (pollMessage == null || this._container?.roomSession == null) return null;
    switch (roomWidgetMessage.type) {
      case RoomWidgetPollMessage.START:
        this._container.roomSession.sendPollStartMessage(pollMessage.id);
        break;
      case RoomWidgetPollMessage.REJECT:
        this._container.roomSession.sendPollRejectMessage(pollMessage.id);
        break;
      case RoomWidgetPollMessage.ANSWER:
        this._container.roomSession.sendPollAnswerMessage(
          pollMessage.id,
          pollMessage.questionId,
          pollMessage.answers ?? [],
        );
        break;
    }
    return null;
  }
  getProcessedEvents() {
    return [RoomSessionPollEvent.OFFER, RoomSessionPollEvent.ERROR, RoomSessionPollEvent.CONTENT];
  }
  processEvent(event) {
    if (this._container?.events == null) return;
    let pollEvent = event;
    if (pollEvent == null) return;
    let updateEvent = null;
    switch (event.type) {
      case RoomSessionPollEvent.OFFER:
        updateEvent = new RoomWidgetPollUpdateEvent(pollEvent.id, RoomWidgetPollUpdateEvent.OFFER);
        updateEvent.summary = pollEvent.summary;
        updateEvent.headline = pollEvent.headline;
        break;
      case RoomSessionPollEvent.ERROR:
        updateEvent = new RoomWidgetPollUpdateEvent(pollEvent.id, RoomWidgetPollUpdateEvent.ERROR);
        updateEvent.summary = pollEvent.summary;
        updateEvent.headline = pollEvent.headline;
        break;
      case RoomSessionPollEvent.CONTENT:
        updateEvent = new RoomWidgetPollUpdateEvent(pollEvent.id, RoomWidgetPollUpdateEvent.CONTENT);
        updateEvent.startMessage = pollEvent.startMessage;
        updateEvent.endMessage = pollEvent.endMessage;
        updateEvent.numQuestions = pollEvent.numQuestions;
        updateEvent.questionArray = pollEvent.questionArray ?? [];
        updateEvent.npsPoll = pollEvent.npsPoll;
        break;
    }
    if (updateEvent != null) {
      this._container.events.dispatchEvent?.(updateEvent);
    }
  }
  update() {}
};
