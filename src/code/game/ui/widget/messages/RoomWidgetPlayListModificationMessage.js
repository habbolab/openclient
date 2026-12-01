var RoomWidgetPlayListModificationMessage = class extends RoomWidgetMessage {
  constructor(t, r = -1, a = -1) {
    super(t);
    this.slotNumber = r;
    this.diskId = a;
  }
  static {
    __name(this, "RoomWidgetPlayListModificationMessage");
  }
  static ADD_TO_PLAYLIST = "RWPLAM_ADD_TO_PLAYLIST";
  static REMOVE_FROM_PLAYLIST = "RWPLAM_REMOVE_FROM_PLAYLIST";
};
