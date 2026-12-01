var PollHandler = class extends BaseHandler {
  static {
    __name(this, "PollHandler");
  }
  constructor(e, t) {
    super(e, t);
    e.addMessageEvent(new PollContentsEvent((r) => this.onPollContentsEvent(r)));
    e.addMessageEvent(new PollOfferEvent((r) => this.onPollOfferEvent(r)));
    e.addMessageEvent(new PollErrorEvent((r) => this.onPollErrorEvent(r)));
  }
  onPollOfferEvent(e) {
    let t = this.listener?.getSession(this._sessionRoomId);
    let r = e.getParser();
    if (t == null || r == null) return;
    let a = new RoomSessionPollEvent(RoomSessionPollEvent.OFFER, t, r.id);
    a.headline = r.headline;
    a.summary = r.summary;
    this.dispatch(a);
  }
  onPollErrorEvent(e) {
    let t = this.listener?.getSession(this._sessionRoomId);
    if (t == null || e.getParser() == null) return;
    let r = new RoomSessionPollEvent(RoomSessionPollEvent.ERROR, t, -1);
    r.headline = "???";
    r.summary = "???";
    this.dispatch(r);
  }
  onPollContentsEvent(e) {
    let t = this.listener?.getSession(this._sessionRoomId);
    let r = e.getParser();
    if (t == null || r == null) return;
    let a = new RoomSessionPollEvent(RoomSessionPollEvent.CONTENT, t, r.id);
    a.startMessage = r.startMessage;
    a.endMessage = r.endMessage;
    a.numQuestions = r.numQuestions;
    a.questionArray = r.questionArray;
    a.npsPoll = r.npsPoll;
    this.dispatch(a);
  }
};
