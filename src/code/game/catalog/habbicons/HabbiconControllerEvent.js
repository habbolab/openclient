var HabbiconControllerEvent = class HabbiconControllerEvent extends FlashEvent {
  static {
    __name(this, "HabbiconControllerEvent");
  }
  static OWNED_HABBICONS_UPDATED = "hce_owned_habbicons_updated";
  static UNSEEN_HABBICONS_UPDATED = "hce_unseen_habbicons_updated";
  static SHOP_DATA_UPDATED = "hce_shop_data_updated";
  static HABBICON_STATUS_CHANGED = "hce_habbicon_status_changed";
  static RECENT_HABBICONS_UPDATED = "hce_recent_habbicons_updated";
  static ROOM_USE_HABBICON = "hce_room_use_habbicon";
  habbiconId;
  collectionId;
  roomIndex;
  constructor(type, habbiconId = 0, collectionId = 0, roomIndex = 0) {
    super(type);
    this.habbiconId = habbiconId;
    this.collectionId = collectionId;
    this.roomIndex = roomIndex;
  }
  clone() {
    return new HabbiconControllerEvent(this.type, this.habbiconId, this.collectionId, this.roomIndex);
  }
};
