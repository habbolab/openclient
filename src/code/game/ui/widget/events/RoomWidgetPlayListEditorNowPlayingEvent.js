var RoomWidgetPlayListEditorNowPlayingEvent = class extends RoomWidgetUpdateEvent {
  constructor(t, r, a, s, o = false, d = false) {
    super(t, o, d);
    this.id = r;
    this.position = a;
    this.priority = s;
  }
  static {
    __name(this, "RoomWidgetPlayListEditorNowPlayingEvent");
  }
  static NOW_PLAYING_SONG_CHANGED = "RWPLENPE_SONG_CHANGED";
  static USER_PLAY_SONG = "RWPLENPE_USER_PLAY_SONG";
  static USER_STOP_SONG = "RWPLENPW_USER_STOP_SONG";
};
