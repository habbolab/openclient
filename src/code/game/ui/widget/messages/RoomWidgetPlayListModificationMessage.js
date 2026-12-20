var RoomWidgetPlayListModificationMessage = class extends RoomWidgetMessage {
  constructor(t, slotNumber = -1, diskId = -1) {
    super(t);
    this.slotNumber = slotNumber;
    this.diskId = diskId;
  }
  static {
    __name(this, "RoomWidgetPlayListModificationMessage");
  }
  static ADD_TO_PLAYLIST = "RWPLAM_ADD_TO_PLAYLIST";
  static REMOVE_FROM_PLAYLIST = "RWPLAM_REMOVE_FROM_PLAYLIST";
};
