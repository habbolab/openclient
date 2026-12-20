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
    let t = roomWidgetMessage instanceof RoomWidgetPollMessage ? roomWidgetMessage : null;
    if (t == null || this._container?.roomSession == null) return null;
    switch (roomWidgetMessage.type) {
      case RoomWidgetPollMessage.START:
        this._container.roomSession.sendPollStartMessage(t.id);
        break;
      case RoomWidgetPollMessage.REJECT:
        this._container.roomSession.sendPollRejectMessage(t.id);
        break;
      case RoomWidgetPollMessage.ANSWER:
        this._container.roomSession.sendPollAnswerMessage(t.id, t.questionId, t.answers ?? []);
        break;
    }
    return null;
  }
  getProcessedEvents() {
    return [RoomSessionPollEvent.OFFER, RoomSessionPollEvent.ERROR, RoomSessionPollEvent.CONTENT];
  }
  processEvent(event) {
    if (this._container?.events == null) return;
    let t = event;
    if (t == null) return;
    let r = null;
    switch (event.type) {
      case RoomSessionPollEvent.OFFER:
        r = new RoomWidgetPollUpdateEvent(t.id, RoomWidgetPollUpdateEvent.OFFER);
        r.summary = t.summary;
        r.headline = t.headline;
        break;
      case RoomSessionPollEvent.ERROR:
        r = new RoomWidgetPollUpdateEvent(t.id, RoomWidgetPollUpdateEvent.ERROR);
        r.summary = t.summary;
        r.headline = t.headline;
        break;
      case RoomSessionPollEvent.CONTENT:
        r = new RoomWidgetPollUpdateEvent(t.id, RoomWidgetPollUpdateEvent.CONTENT);
        r.startMessage = t.startMessage;
        r.endMessage = t.endMessage;
        r.numQuestions = t.numQuestions;
        r.questionArray = t.questionArray ?? [];
        r.npsPoll = t.npsPoll;
        break;
    }
    if (r != null) {
      this._container.events.dispatchEvent?.(r);
    }
  }
  update() {}
};
