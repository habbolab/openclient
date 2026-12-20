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
    for (let messageEvent of this._messageEvents) this._connection?.addMessageEvent(messageEvent);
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
        for (let messageEvent of this._messageEvents) {
          this._connection.removeMessageEvent(messageEvent);
          messageEvent.dispose();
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
  getEntry(index) {
    return index < 0 || index >= this._entries.length ? null : (this._entries[index] ?? null);
  }
  static wrapMessageListener(listener) {
    return (...args) => {
      listener(args[0]);
    };
  }
  onSongFinishedPlayingEvent = __name((event) => {}, "onSongFinishedPlayingEvent");
  onNowPlayingMessage = __name((event) => {
    let message = event;
    let parser = ClassUtils.getParserAs(message, NowPlayingMessageParser);
    if (parser != null) {
      if (parser.currentSongId >= 0) {
        this._isPlaying = true;
        this._musicController?.playSong(
          parser.currentSongId,
          HabboMusicPrioritiesEnum.PRIORITY_ROOM_PLAYLIST,
          parser.syncCount / 1e3,
          0,
          1,
          1,
        );
        this._nowPlayingSongId = parser.currentSongId;
      } else {
        if (this._isPlaying) {
          this.stopPlaying();
        }
      }
      if (parser.nextSongId >= 0) {
        this._musicController?.addSongInfoRequest(parser.nextSongId);
      }
      this._playPosition = parser.currentPosition;
      this._soundManager?.events.dispatchEvent?.(
        new NowPlayingEvent(
          NowPlayingEvent.NOW_PLAYING_SONG_CHANGED,
          HabboMusicPrioritiesEnum.PRIORITY_ROOM_PLAYLIST,
          parser.currentSongId,
          parser.currentPosition,
        ),
      );
    }
  }, "onNowPlayingMessage");
  onJukeboxSongDisksMessage = __name((event) => {
    let message = event;
    let parser = ClassUtils.getParserAs(message, JukeboxSongDisksMessageParser);
    if (parser != null) {
      this._entries = [];
      for (let i = 0; i < parser.songDisks.length; i++) {
        let withIndex = parser.songDisks.getWithIndex(i) ?? -1;
        let key = parser.songDisks.getKey(i) ?? -1;
        let entry = this._musicController?.getSongInfo(withIndex);
        if (entry == null) {
          entry = new SongDataEntry(withIndex, -1, "", "", null);
          if (!this._missingSongInfo.includes(withIndex)) {
            this._missingSongInfo.push(withIndex);
            this._musicController?.requestSongInfoWithoutSamples(withIndex);
          }
        }
        entry.diskId = key;
        this._entries.push(entry);
      }
      if (this._missingSongInfo.length === 0) {
        this._events?.dispatchEvent?.(new PlayListStatusEvent(PlayListStatusEvent.PLAY_LIST_UPDATED));
      }
    }
  }, "onJukeboxSongDisksMessage");
  onJukeboxPlayListFullMessage = __name((event) => {
    this._events?.dispatchEvent?.(new PlayListStatusEvent(PlayListStatusEvent.PLAY_LIST_FULL));
  }, "onJukeboxPlayListFullMessage");
  onSongInfoReceivedEvent = __name((event) => {
    for (let i = 0; i < this.length; i++) {
      let entry = this._entries[i];
      if (entry?.id === event.id) {
        let diskId = entry.diskId;
        let songInfo = this._musicController?.getSongInfo(event.id);
        if (songInfo != null) {
          songInfo.diskId = diskId;
          this._entries[i] = songInfo;
        }
        break;
      }
    }
    let index = this._missingSongInfo.indexOf(event.id);
    if (index >= 0) {
      this._missingSongInfo.splice(index, 1);
    }
    if (this._missingSongInfo.length === 0) {
      this._events?.dispatchEvent?.(new PlayListStatusEvent(PlayListStatusEvent.PLAY_LIST_UPDATED));
    }
  }, "onSongInfoReceivedEvent");
};
