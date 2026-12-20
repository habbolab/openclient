var PlayListStatusEvent = class extends FlashEvent {
  static {
    __name(this, "PlayListStatusEvent");
  }
  static PLAY_LIST_UPDATED = "PLUE_PLAY_LIST_UPDATED";
  static PLAY_LIST_FULL = "PLUE_PLAY_LIST_FULL";
  constructor(type, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
  }
};
