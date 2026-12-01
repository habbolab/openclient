var SongDiskInventoryReceivedEvent = class extends FlashEvent {
  static {
    __name(this, "SongDiskInventoryReceivedEvent");
  }
  static SONG_DISK_INVENTORY_RECEIVED = "SDIR_SONG_DISK_INVENTORY_RECEIVENT_EVENT";
  constructor(e, t = false, r = false) {
    super(e, t, r);
  }
};
