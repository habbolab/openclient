var PollWidget = class extends RoomWidgetBase {
  static {
    __name(this, "PollWidget");
  }
  _pollSessions;
  constructor(e, t, r = null, a = null) {
    super(e, t, r, a);
    this._pollSessions = new HabboMap();
  }
  dispose() {
    if (!this.disposed) {
      if (this._pollSessions != null) {
        let e = this._pollSessions.length;
        for (let t = 0; t < e; t += 1) (this._pollSessions.getWithIndex(0) ?? null)?.dispose();
        this._pollSessions.dispose();
        this._pollSessions = null;
      }
      super.dispose();
    }
  }
  registerUpdateEvents(e) {
    if (e != null) {
      e.addEventListener?.(RoomWidgetPollUpdateEvent.OFFER, this.showPollOffer);
      e.addEventListener?.(RoomWidgetPollUpdateEvent.ERROR, this.showPollError);
      e.addEventListener?.(RoomWidgetPollUpdateEvent.CONTENT, this.showPollContent);
      super.registerUpdateEvents(e);
    }
  }
  unregisterUpdateEvents(e) {
    if (e != null) {
      e.removeEventListener?.(RoomWidgetPollUpdateEvent.OFFER, this.showPollOffer);
      e.removeEventListener?.(RoomWidgetPollUpdateEvent.ERROR, this.showPollError);
      e.removeEventListener?.(RoomWidgetPollUpdateEvent.CONTENT, this.showPollContent);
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
    let r = this._pollSessions?.getValue(t.id) ?? null;
    r?.showContent(t.startMessage, t.endMessage, t.questionArray ?? [], t.npsPoll);
  }, "showPollContent");
  pollFinished(e) {
    let t = this._pollSessions?.getValue(e) ?? null;
    if (t != null) {
      t.showThanks();
      t.dispose();
      this._pollSessions?.remove(e);
    }
  }
  pollCancelled(e) {
    let t = this._pollSessions?.getValue(e) ?? null;
    if (t != null) {
      t.dispose();
      this._pollSessions?.remove(e);
    }
  }
};
