var RoomSessionHandler = class RoomSessionHandler extends BaseHandler {
  static {
    __name(this, "RoomSessionHandler");
  }
  static SESSION_STATE_CONNECTED = "RS_CONNECTED";
  static SESSION_STATE_READY = "RS_READY";
  static SESSION_STATE_DISCONNECTED = "RS_DISCONNECTED";
  constructor(e, t) {
    super(e, t);
    e.addMessageEvent(new OpenConnectionMessageEvent((r) => this.onRoomConnected(r)));
    e.addMessageEvent(new FlatAccessibleMessageEvent((r) => this.onFlatAccessible(r)));
    e.addMessageEvent(new RoomReadyMessageEvent((r) => this.onRoomReady(r)));
    e.addMessageEvent(new CloseConnectionMessageEvent((r) => this.onRoomDisconnected(r)));
    e.addMessageEvent(new FlatAccessDeniedMessageEvent((r) => this.onFlatAccessDenied(r)));
    e.addMessageEvent(new RoomQueueStatusMessageEvent((r) => this.onRoomQueueStatus(r)));
    e.addMessageEvent(new YouAreSpectatorMessageEvent((r) => this.onYouAreSpectator(r)));
  }
  onRoomConnected(e) {
    let t = e.getParser();
    if (t != null) {
      this.listener?.sessionUpdate(t.flatId, RoomSessionHandler.SESSION_STATE_CONNECTED);
    }
  }
  onFlatAccessible(e) {
    let t = e.getParser();
    let r = t?.userName;
    if (t == null || r == null || r.length === 0) return;
    let a = this.listener?.getSession(t.flatId);
    if (a != null) {
      this.dispatch(new RoomSessionDoorbellEvent(RoomSessionDoorbellEvent.ACCEPTED, a, r));
    }
  }
  onRoomReady(e) {
    let t = e.getParser();
    if (t == null) return;
    let r = t.roomId;
    ErrorReportStorage.addDebugData("RoomID", `Room id: ${r}`);
    this.listener?.sessionReinitialize(r, r);
    this.listener?.sessionUpdate(r, RoomSessionHandler.SESSION_STATE_READY);
  }
  onFlatAccessDenied(e) {
    let t = e.getParser();
    if (t == null) return;
    let r = t.userName;
    if (r == null || r.length === 0) {
      this.listener?.sessionUpdate(t.flatId, RoomSessionHandler.SESSION_STATE_DISCONNECTED);
      return;
    }
    let a = this.listener?.getSession(t.flatId);
    if (a != null) {
      this.dispatch(new RoomSessionDoorbellEvent(RoomSessionDoorbellEvent.REJECTED, a, r));
    }
  }
  onRoomDisconnected(e) {
    ErrorReportStorage.addDebugData("RoomID", "");
    this.listener?.sessionUpdate(this._sessionRoomId, RoomSessionHandler.SESSION_STATE_DISCONNECTED);
  }
  onRoomQueueStatus(e) {
    let t = e.getParser();
    let r = t == null ? null : this.listener?.getSession(t.flatId);
    if (t == null || r == null) return;
    let a = t.activeTarget;
    for (let s of t.getQueueSetTargets()) {
      let o = t.getQueueSet(s);
      if (o == null) continue;
      let d = new RoomSessionQueueEvent(r, o.name, o.target, o.target === a);
      for (let c of o.queueTypes) d.addQueue(c, o.getQueueSize(c));
      this.dispatch(d);
    }
  }
  onYouAreSpectator(e) {
    let t = e.getParser();
    let r = t == null ? null : this.listener?.getSession(t.flatId);
    if (r != null) {
      r.isSpectatorMode = true;
    }
  }
};
