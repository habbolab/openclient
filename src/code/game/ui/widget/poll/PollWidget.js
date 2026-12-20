var PollWidget = class extends RoomWidgetBase {
  static {
    __name(this, "PollWidget");
  }
  _pollSessions;
  constructor(roomWidgetHandler, windowManagerComponent, assetLibraryCollection = null, localizationManager = null) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager);
    this._pollSessions = new HabboMap();
  }
  dispose() {
    if (!this.disposed) {
      if (this._pollSessions != null) {
        let length = this._pollSessions.length;
        for (let i = 0; i < length; i += 1) (this._pollSessions.getWithIndex(0) ?? null)?.dispose();
        this._pollSessions.dispose();
        this._pollSessions = null;
      }
      super.dispose();
    }
  }
  registerUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      eventDispatcher.addEventListener?.(RoomWidgetPollUpdateEvent.OFFER, this.showPollOffer);
      eventDispatcher.addEventListener?.(RoomWidgetPollUpdateEvent.ERROR, this.showPollError);
      eventDispatcher.addEventListener?.(RoomWidgetPollUpdateEvent.CONTENT, this.showPollContent);
      super.registerUpdateEvents(eventDispatcher);
    }
  }
  unregisterUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      eventDispatcher.removeEventListener?.(RoomWidgetPollUpdateEvent.OFFER, this.showPollOffer);
      eventDispatcher.removeEventListener?.(RoomWidgetPollUpdateEvent.ERROR, this.showPollError);
      eventDispatcher.removeEventListener?.(RoomWidgetPollUpdateEvent.CONTENT, this.showPollContent);
    }
  }
  showPollOffer = __name((e) => {
    let t = e;
    let r = t.id;
    let a = this._pollSessions?.getValue(r) ?? null;
    if (a == null) {
      a = new PollSession(r, this);
      this._pollSessions?.add(r, a);
    }
    a.showOffer(t.headline, t.summary);
  }, "showPollOffer");
  showPollError = __name((e) => {
    let t = e;
    this.windowManager?.alert("${win_error}", t.summary, 0, (r, a) => {
      r.dispose();
    });
  }, "showPollError");
  showPollContent = __name((e) => {
    let t = e;
    if (t == null) return;
    let value = this._pollSessions?.getValue(t.id) ?? null;
    value?.showContent(t.startMessage, t.endMessage, t.questionArray ?? [], t.npsPoll);
  }, "showPollContent");
  pollFinished(e) {
    let value = this._pollSessions?.getValue(e) ?? null;
    if (value != null) {
      value.showThanks();
      value.dispose();
      this._pollSessions?.remove(e);
    }
  }
  pollCancelled(e) {
    let value = this._pollSessions?.getValue(e) ?? null;
    if (value != null) {
      value.dispose();
      this._pollSessions?.remove(e);
    }
  }
};
