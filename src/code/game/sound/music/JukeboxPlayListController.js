var JukeboxPlayListController = class JukeboxPlayListController {
  constructor(soundManager, musicController, events, connection) {
    this._soundManager = soundManager;
    this._musicController = musicController;
    this._events = events;
    this._connection = connection;
    this._messageEvents = [
      new NowPlayingMessageEvent(JukeboxPlayListController.wrapMessageListener(this.onNowPlayingMessage)),
      new JukeboxSongDisksMessageEvent(JukeboxPlayListController.wrapMessageListener(this.onJukeboxSongDisksMessage)),
      new JukeboxPlayListFullMessageEvent(
        JukeboxPlayListController.wrapMessageListener(this.onJukeboxPlayListFullMessage),
      ),
    ];
    for (let s of this._messageEvents) this._connection?.addMessageEvent(s);
    this._events?.addEventListener?.(SoundCompleteEvent.TRAX_SONG_COMPLETE, this.onSongFinishedPlayingEvent);
    this._musicController?.events.addEventListener?.(
      SongInfoReceivedEvent.TRAX_SONG_INFO_RECEIVED,
      this.onSongInfoReceivedEvent,
    );
  }
  static {
    __name(this, "JukeboxPlayListController");
  }
  _disposed = false;
  _isPlaying = false;
  _entries = [];
  _nowPlayingSongId = -1;
  _missingSongInfo = [];
  _messageEvents;
  _playPosition = -1;
  get priority() {
    return HabboMusicPrioritiesEnum.PRIORITY_ROOM_PLAYLIST;
  }
  get nowPlayingSongId() {
    return this._nowPlayingSongId;
  }
  get playPosition() {
    return this._playPosition;
  }
  get disposed() {
    return this._disposed;
  }
  get isPlaying() {
    return this._isPlaying;
  }
  get length() {
    return this._entries.length;
  }
  dispose() {
    if (!this._disposed) {
      if (this._isPlaying) {
        this.stopPlaying();
      }
      this._musicController?.events.removeEventListener?.(
        SongInfoReceivedEvent.TRAX_SONG_INFO_RECEIVED,
        this.onSongInfoReceivedEvent,
      );
      this._musicController = null;
      this._soundManager = null;
      if (this._connection != null)
        for (let e of this._messageEvents) {
          this._connection.removeMessageEvent(e);
          e.dispose();
        }
      this._messageEvents = [];
      this._connection = null;
      this._events?.removeEventListener?.(SoundCompleteEvent.TRAX_SONG_COMPLETE, this.onSongFinishedPlayingEvent);
      this._events = null;
      this._disposed = true;
    }
  }
  stopPlaying() {
    this._musicController?.stop(this.priority);
    this._nowPlayingSongId = -1;
    this._playPosition = -1;
    this._isPlaying = false;
  }
  requestPlayList() {
    this._connection?.send(new GetJukeboxPlayListMessageComposer());
  }
  getEntry(e) {
    return e < 0 || e >= this._entries.length ? null : (this._entries[e] ?? null);
  }
  static wrapMessageListener(e) {
    return (...t) => {
      e(t[0]);
    };
  }
  onSongFinishedPlayingEvent = __name((e) => {}, "onSongFinishedPlayingEvent");
  onNowPlayingMessage = __name((e) => {
    let t = e;
    let r = ClassUtils.getParserAs(t, NowPlayingMessageParser);
    if (r != null) {
      if (r.currentSongId >= 0) {
        this._isPlaying = true;
        this._musicController?.playSong(
          r.currentSongId,
          HabboMusicPrioritiesEnum.PRIORITY_ROOM_PLAYLIST,
          r.syncCount / 1e3,
          0,
          1,
          1,
        );
        this._nowPlayingSongId = r.currentSongId;
      } else {
        if (this._isPlaying) {
          this.stopPlaying();
        }
      }
      if (r.nextSongId >= 0) {
        this._musicController?.addSongInfoRequest(r.nextSongId);
      }
      this._playPosition = r.currentPosition;
      this._soundManager?.events.dispatchEvent?.(
        new NowPlayingEvent(
          NowPlayingEvent.NOW_PLAYING_SONG_CHANGED,
          HabboMusicPrioritiesEnum.PRIORITY_ROOM_PLAYLIST,
          r.currentSongId,
          r.currentPosition,
        ),
      );
    }
  }, "onNowPlayingMessage");
  onJukeboxSongDisksMessage = __name((e) => {
    let t = e;
    let r = ClassUtils.getParserAs(t, JukeboxSongDisksMessageParser);
    if (r != null) {
      this._entries = [];
      for (let i = 0; i < r.songDisks.length; i++) {
        let withIndex = r.songDisks.getWithIndex(i) ?? -1;
        let key = r.songDisks.getKey(i) ?? -1;
        let d = this._musicController?.getSongInfo(withIndex);
        if (d == null) {
          d = new SongDataEntry(withIndex, -1, "", "", null);
          if (!this._missingSongInfo.includes(withIndex)) {
            this._missingSongInfo.push(withIndex);
            this._musicController?.requestSongInfoWithoutSamples(withIndex);
          }
        }
        d.diskId = key;
        this._entries.push(d);
      }
      if (this._missingSongInfo.length === 0) {
        this._events?.dispatchEvent?.(new PlayListStatusEvent(PlayListStatusEvent.PLAY_LIST_UPDATED));
      }
    }
  }, "onJukeboxSongDisksMessage");
  onJukeboxPlayListFullMessage = __name((e) => {
    this._events?.dispatchEvent?.(new PlayListStatusEvent(PlayListStatusEvent.PLAY_LIST_FULL));
  }, "onJukeboxPlayListFullMessage");
  onSongInfoReceivedEvent = __name((e) => {
    for (let i = 0; i < this.length; i++) {
      let a = this._entries[i];
      if (a?.id === e.id) {
        let diskId = a.diskId;
        let songInfo = this._musicController?.getSongInfo(e.id);
        if (songInfo != null) {
          songInfo.diskId = diskId;
          this._entries[i] = songInfo;
        }
        break;
      }
    }
    let index = this._missingSongInfo.indexOf(e.id);
    if (index >= 0) {
      this._missingSongInfo.splice(index, 1);
    }
    if (this._missingSongInfo.length === 0) {
      this._events?.dispatchEvent?.(new PlayListStatusEvent(PlayListStatusEvent.PLAY_LIST_UPDATED));
    }
  }, "onSongInfoReceivedEvent");
};
