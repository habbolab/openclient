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
  set container(e) {
    this._container = e;
  }
  dispose() {
    this._disposed = true;
    this._container = null;
  }
  getWidgetMessages() {
    return [RoomWidgetPollMessage.ANSWER, RoomWidgetPollMessage.REJECT, RoomWidgetPollMessage.START];
  }
  processWidgetMessage(e) {
    let t = e instanceof RoomWidgetPollMessage ? e : null;
    if (t == null || this._container?.roomSession == null) return null;
    switch (e.type) {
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
  processEvent(e) {
    if (this._container?.events == null) return;
    let t = e;
    if (t == null) return;
    let r = null;
    switch (e.type) {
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
