var RoomWidgetSongUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(t, songId, songName, songAuthor, o = false, d = false) {
    super(t, o, d);
    this.songId = songId;
    this.songName = songName;
    this.songAuthor = songAuthor;
  }
  static {
    __name(this, "RoomWidgetSongUpdateEvent");
  }
  static SONG_DATA_RECEIVED = "RWSUE_DATA_RECEIVED";
  static SONG_PLAYING_CHANGED = "RWSUE_PLAYING_CHANGED";
};
