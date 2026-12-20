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
  showPollOffer = __name((event) => {
    let offerEvent = event;
    let pollId = offerEvent.id;
    let session = this._pollSessions?.getValue(pollId) ?? null;
    if (session == null) {
      session = new PollSession(pollId, this);
      this._pollSessions?.add(pollId, session);
    }
    session.showOffer(offerEvent.headline, offerEvent.summary);
  }, "showPollOffer");
  showPollError = __name((event) => {
    let errorEvent = event;
    this.windowManager?.alert("${win_error}", errorEvent.summary, 0, (alertDialog, dialogEvent) => {
      alertDialog.dispose();
    });
  }, "showPollError");
  showPollContent = __name((event) => {
    let contentEvent = event;
    if (contentEvent == null) return;
    let value = this._pollSessions?.getValue(contentEvent.id) ?? null;
    value?.showContent(
      contentEvent.startMessage,
      contentEvent.endMessage,
      contentEvent.questionArray ?? [],
      contentEvent.npsPoll,
    );
  }, "showPollContent");
  pollFinished(pollId) {
    let value = this._pollSessions?.getValue(pollId) ?? null;
    if (value != null) {
      value.showThanks();
      value.dispose();
      this._pollSessions?.remove(pollId);
    }
  }
  pollCancelled(pollId) {
    let value = this._pollSessions?.getValue(pollId) ?? null;
    if (value != null) {
      value.dispose();
      this._pollSessions?.remove(pollId);
    }
  }
};
