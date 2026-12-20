var RoomSessionHandler = class RoomSessionHandler extends BaseHandler {
  static {
    __name(this, "RoomSessionHandler");
  }
  static SESSION_STATE_CONNECTED = "RS_CONNECTED";
  static SESSION_STATE_READY = "RS_READY";
  static SESSION_STATE_DISCONNECTED = "RS_DISCONNECTED";
  constructor(connection, roomHandlerListener) {
    super(connection, roomHandlerListener);
    connection.addMessageEvent(new OpenConnectionMessageEvent((event) => this.onRoomConnected(event)));
    connection.addMessageEvent(new FlatAccessibleMessageEvent((event) => this.onFlatAccessible(event)));
    connection.addMessageEvent(new RoomReadyMessageEvent((event) => this.onRoomReady(event)));
    connection.addMessageEvent(new CloseConnectionMessageEvent((event) => this.onRoomDisconnected(event)));
    connection.addMessageEvent(new FlatAccessDeniedMessageEvent((event) => this.onFlatAccessDenied(event)));
    connection.addMessageEvent(new RoomQueueStatusMessageEvent((event) => this.onRoomQueueStatus(event)));
    connection.addMessageEvent(new YouAreSpectatorMessageEvent((event) => this.onYouAreSpectator(event)));
  }
  onRoomConnected(openConnectionMessageEvent) {
    let parser = openConnectionMessageEvent.getParser();
    if (parser != null) {
      this.listener?.sessionUpdate(parser.flatId, RoomSessionHandler.SESSION_STATE_CONNECTED);
    }
  }
  onFlatAccessible(flatAccessibleMessageEvent) {
    let parser = flatAccessibleMessageEvent.getParser();
    let userName = parser?.userName;
    if (parser == null || userName == null || userName.length === 0) return;
    let session = this.listener?.getSession(parser.flatId);
    if (session != null) {
      this.dispatch(new RoomSessionDoorbellEvent(RoomSessionDoorbellEvent.ACCEPTED, session, userName));
    }
  }
  onRoomReady(roomReadyMessageEvent) {
    let parser = roomReadyMessageEvent.getParser();
    if (parser == null) return;
    let roomId = parser.roomId;
    ErrorReportStorage.addDebugData("RoomID", `Room id: ${roomId}`);
    this.listener?.sessionReinitialize(roomId, roomId);
    this.listener?.sessionUpdate(roomId, RoomSessionHandler.SESSION_STATE_READY);
  }
  onFlatAccessDenied(flatAccessDeniedMessageEvent) {
    let parser = flatAccessDeniedMessageEvent.getParser();
    if (parser == null) return;
    let userName = parser.userName;
    if (userName == null || userName.length === 0) {
      this.listener?.sessionUpdate(parser.flatId, RoomSessionHandler.SESSION_STATE_DISCONNECTED);
      return;
    }
    let session = this.listener?.getSession(parser.flatId);
    if (session != null) {
      this.dispatch(new RoomSessionDoorbellEvent(RoomSessionDoorbellEvent.REJECTED, session, userName));
    }
  }
  onRoomDisconnected(messageEvent) {
    ErrorReportStorage.addDebugData("RoomID", "");
    this.listener?.sessionUpdate(this._sessionRoomId, RoomSessionHandler.SESSION_STATE_DISCONNECTED);
  }
  onRoomQueueStatus(roomQueueStatusMessageEvent) {
    let parser = roomQueueStatusMessageEvent.getParser();
    let session = parser == null ? null : this.listener?.getSession(parser.flatId);
    if (parser == null || session == null) return;
    let activeTarget = parser.activeTarget;
    for (let target of parser.getQueueSetTargets()) {
      let queueSet = parser.getQueueSet(target);
      if (queueSet == null) continue;
      let roomSessionQueueEvent = new RoomSessionQueueEvent(
        session,
        queueSet.name,
        queueSet.target,
        queueSet.target === activeTarget,
      );
      for (let queueType of queueSet.queueTypes)
        roomSessionQueueEvent.addQueue(queueType, queueSet.getQueueSize(queueType));
      this.dispatch(roomSessionQueueEvent);
    }
  }
  onYouAreSpectator(youAreSpectatorMessageEvent) {
    let parser = youAreSpectatorMessageEvent.getParser();
    let session = parser == null ? null : this.listener?.getSession(parser.flatId);
    if (session != null) {
      session.isSpectatorMode = true;
    }
  }
};
