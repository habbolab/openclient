var PetPackageHandler = class extends BaseHandler {
  static {
    __name(this, "PetPackageHandler");
  }
  constructor(e, t) {
    super(e, t);
    e.addMessageEvent(new OpenPetPackageRequestedMessageEvent((r) => this.onOpenPetPackageRequested(r)));
    e.addMessageEvent(new OpenPetPackageResultMessageEvent((r) => this.onOpenPetPackageResult(r)));
  }
  onOpenPetPackageRequested(e) {
    let t = e.getParser();
    let r = t == null ? null : this.listener?.getSession(this._sessionRoomId);
    if (!(t == null || r == null)) {
      this.dispatch(
        new RoomSessionPetPackageEvent(
          RoomSessionPetPackageEvent.ROOM_SESSION_OPEN_PET_PACKAGE_REQUESTED,
          r,
          t.objectId,
          t.figureData,
          0,
          null,
        ),
      );
    }
  }
  onOpenPetPackageResult(e) {
    let t = e.getParser();
    let r = t == null ? null : this.listener?.getSession(this._sessionRoomId);
    if (!(t == null || r == null)) {
      this.dispatch(
        new RoomSessionPetPackageEvent(
          RoomSessionPetPackageEvent.ROOM_SESSION_OPEN_PET_PACKAGE_RESULT,
          r,
          t.objectId,
          null,
          t.nameValidationStatus,
          t.nameValidationInfo,
        ),
      );
    }
  }
};
