var RoomWidgetPlayListEditorEvent = class extends RoomWidgetUpdateEvent {
  constructor(type, furniId = -1, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
    this.furniId = furniId;
  }
  static {
    __name(this, "RoomWidgetPlayListEditorEvent");
  }
  static HIDE_PLAYLIST_EDITOR = "RWPLEE_HIDE_PLAYLIST_EDITOR";
  static INVENTORY_UPDATED = "RWPLEE_INVENTORY_UPDATED";
  static PLAY_LIST_FULL = "RWPLEE_PLAY_LIST_FULL";
  static PLAY_LIST_UPDATED = "RWPLEE_PLAY_LIST_UPDATED";
  static SHOW_PLAYLIST_EDITOR = "RWPLEE_SHOW_PLAYLIST_EDITOR";
  static SONG_DISK_INVENTORY_UPDATED = "RWPLEE_SONG_DISK_INVENTORY_UPDATED";
};
