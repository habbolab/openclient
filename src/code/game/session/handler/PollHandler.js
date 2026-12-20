var PollHandler = class extends BaseHandler {
  static {
    __name(this, "PollHandler");
  }
  constructor(connection, roomHandlerListener) {
    super(connection, roomHandlerListener);
    connection.addMessageEvent(new PollContentsEvent((event) => this.onPollContentsEvent(event)));
    connection.addMessageEvent(new PollOfferEvent((event) => this.onPollOfferEvent(event)));
    connection.addMessageEvent(new PollErrorEvent((event) => this.onPollErrorEvent(event)));
  }
  onPollOfferEvent(pollOfferEvent) {
    let session = this.listener?.getSession(this._sessionRoomId);
    let parser = pollOfferEvent.getParser();
    if (session == null || parser == null) return;
    let roomSessionPollEvent = new RoomSessionPollEvent(RoomSessionPollEvent.OFFER, session, parser.id);
    roomSessionPollEvent.headline = parser.headline;
    roomSessionPollEvent.summary = parser.summary;
    this.dispatch(roomSessionPollEvent);
  }
  onPollErrorEvent(pollErrorEvent) {
    let session = this.listener?.getSession(this._sessionRoomId);
    if (session == null || pollErrorEvent.getParser() == null) return;
    let roomSessionPollEvent = new RoomSessionPollEvent(RoomSessionPollEvent.ERROR, session, -1);
    roomSessionPollEvent.headline = "???";
    roomSessionPollEvent.summary = "???";
    this.dispatch(roomSessionPollEvent);
  }
  onPollContentsEvent(pollContentsEvent) {
    let session = this.listener?.getSession(this._sessionRoomId);
    let parser = pollContentsEvent.getParser();
    if (session == null || parser == null) return;
    let roomSessionPollEvent = new RoomSessionPollEvent(RoomSessionPollEvent.CONTENT, session, parser.id);
    roomSessionPollEvent.startMessage = parser.startMessage;
    roomSessionPollEvent.endMessage = parser.endMessage;
    roomSessionPollEvent.numQuestions = parser.numQuestions;
    roomSessionPollEvent.questionArray = parser.questionArray;
    roomSessionPollEvent.npsPoll = parser.npsPoll;
    this.dispatch(roomSessionPollEvent);
  }
};
