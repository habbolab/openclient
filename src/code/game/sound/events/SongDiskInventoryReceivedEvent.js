var SongDiskInventoryReceivedEvent = class extends FlashEvent {
  static {
    __name(this, "SongDiskInventoryReceivedEvent");
  }
  static SONG_DISK_INVENTORY_RECEIVED = "SDIR_SONG_DISK_INVENTORY_RECEIVENT_EVENT";
  constructor(type, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
  }
};
