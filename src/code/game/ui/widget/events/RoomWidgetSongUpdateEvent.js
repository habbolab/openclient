var RoomWidgetSongUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(t, r, a, s, o = false, d = false) {
    super(t, o, d);
    this.songId = r;
    this.songName = a;
    this.songAuthor = s;
  }
  static {
    __name(this, "RoomWidgetSongUpdateEvent");
  }
  static SONG_DATA_RECEIVED = "RWSUE_DATA_RECEIVED";
  static SONG_PLAYING_CHANGED = "RWSUE_PLAYING_CHANGED";
};
