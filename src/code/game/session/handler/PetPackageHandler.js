var PetPackageHandler = class extends BaseHandler {
  static {
    __name(this, "PetPackageHandler");
  }
  constructor(connection, roomHandlerListener) {
    super(connection, roomHandlerListener);
    connection.addMessageEvent(
      new OpenPetPackageRequestedMessageEvent((event) => this.onOpenPetPackageRequested(event)),
    );
    connection.addMessageEvent(new OpenPetPackageResultMessageEvent((event) => this.onOpenPetPackageResult(event)));
  }
  onOpenPetPackageRequested(messageEvent) {
    let parser = messageEvent.getParser();
    let session = parser == null ? null : this.listener?.getSession(this._sessionRoomId);
    if (!(parser == null || session == null)) {
      this.dispatch(
        new RoomSessionPetPackageEvent(
          RoomSessionPetPackageEvent.ROOM_SESSION_OPEN_PET_PACKAGE_REQUESTED,
          session,
          parser.objectId,
          parser.figureData,
          0,
          null,
        ),
      );
    }
  }
  onOpenPetPackageResult(messageEvent) {
    let parser = messageEvent.getParser();
    let session = parser == null ? null : this.listener?.getSession(this._sessionRoomId);
    if (!(parser == null || session == null)) {
      this.dispatch(
        new RoomSessionPetPackageEvent(
          RoomSessionPetPackageEvent.ROOM_SESSION_OPEN_PET_PACKAGE_RESULT,
          session,
          parser.objectId,
          null,
          parser.nameValidationStatus,
          parser.nameValidationInfo,
        ),
      );
    }
  }
};
