var RoomWidgetPlayListEditorNowPlayingEvent = class extends RoomWidgetUpdateEvent {
  constructor(type, id, position, priority, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
    this.id = id;
    this.position = position;
    this.priority = priority;
  }
  static {
    __name(this, "RoomWidgetPlayListEditorNowPlayingEvent");
  }
  static NOW_PLAYING_SONG_CHANGED = "RWPLENPE_SONG_CHANGED";
  static USER_PLAY_SONG = "RWPLENPE_USER_PLAY_SONG";
  static USER_STOP_SONG = "RWPLENPW_USER_STOP_SONG";
};
