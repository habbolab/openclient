var JukeboxPlayListController = class JukeboxPlayListController {
  constructor(e, t, r, a) {
    this._soundManager = e;
    this._musicController = t;
    this._events = r;
    this._connection = a;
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
      for (let a = 0; a < r.songDisks.length; a++) {
        let s = r.songDisks.getWithIndex(a) ?? -1;
        let o = r.songDisks.getKey(a) ?? -1;
        let d = this._musicController?.getSongInfo(s);
        if (d == null) {
          d = new SongDataEntry(s, -1, "", "", null);
          if (!this._missingSongInfo.includes(s)) {
            this._missingSongInfo.push(s);
            this._musicController?.requestSongInfoWithoutSamples(s);
          }
        }
        d.diskId = o;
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
    for (let r = 0; r < this.length; r++) {
      let a = this._entries[r];
      if (a?.id === e.id) {
        let s = a.diskId;
        let o = this._musicController?.getSongInfo(e.id);
        if (o != null) {
          o.diskId = s;
          this._entries[r] = o;
        }
        break;
      }
    }
    let t = this._missingSongInfo.indexOf(e.id);
    if (t >= 0) {
      this._missingSongInfo.splice(t, 1);
    }
    if (this._missingSongInfo.length === 0) {
      this._events?.dispatchEvent?.(new PlayListStatusEvent(PlayListStatusEvent.PLAY_LIST_UPDATED));
    }
  }, "onSongInfoReceivedEvent");
};
