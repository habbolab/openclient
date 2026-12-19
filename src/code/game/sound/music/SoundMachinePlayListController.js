var SoundMachinePlayListController = class SoundMachinePlayListController {
  constructor(e, t, r, a, s) {
    this._soundManager = e;
    this._musicController = t;
    this._events = r;
    this._roomEvents = a;
    this._connection = s;
    this._messageEvents = [
      new PlayListMessageEvent(SoundMachinePlayListController.wrapMessageListener(this.onPlayListMessage)),
      new PlayListSongAddedMessageEvent(
        SoundMachinePlayListController.wrapMessageListener(this.onPlayListSongAddedMessage),
      ),
    ];
    for (let o of this._messageEvents) this._connection?.addMessageEvent(o);
    this._events?.addEventListener?.(SoundCompleteEvent.TRAX_SONG_COMPLETE, this.onSongFinishedPlayingEvent);
    this._events?.addEventListener?.(SongInfoReceivedEvent.TRAX_SONG_INFO_RECEIVED, this.onSongInfoReceivedEvent);
    this._roomEvents?.addEventListener?.(
      RoomEngineSoundMachineEvent.SOUND_MACHINE_SWITCHED_ON,
      this.onSoundMachinePlayEvent,
    );
    this._roomEvents?.addEventListener?.(
      RoomEngineSoundMachineEvent.SOUND_MACHINE_SWITCHED_OFF,
      this.onSoundMachineStopEvent,
    );
    this._roomEvents?.addEventListener?.(
      RoomEngineSoundMachineEvent.SOUND_MACHINE_DISPOSE,
      this.onSoundMachineStopEvent,
    );
  }
  static {
    __name(this, "SoundMachinePlayListController");
  }
  _nowPlayingSongId = -1;
  _playListEntries = [];
  startPlaying = -1;
  _isPlaying = false;
  _disposed = false;
  _messageEvents;
  get disposed() {
    return this._disposed;
  }
  get priority() {
    return HabboMusicPrioritiesEnum.PRIORITY_ROOM_PLAYLIST;
  }
  get length() {
    return this._playListEntries.length;
  }
  get playPosition() {
    return -1;
  }
  get nowPlayingSongId() {
    return this._nowPlayingSongId;
  }
  get isPlaying() {
    return this._isPlaying;
  }
  set playPosition(e) {}
  dispose() {
    if (!this._disposed) {
      if (this._isPlaying) {
        this.stopPlaying();
      }
      this._soundManager = null;
      if (this._connection != null)
        for (let e of this._messageEvents) {
          this._connection.removeMessageEvent(e);
          e.dispose();
        }
      this._messageEvents = [];
      this._connection = null;
      this._playListEntries = [];
      this._musicController = null;
      this._events?.removeEventListener?.(SoundCompleteEvent.TRAX_SONG_COMPLETE, this.onSongFinishedPlayingEvent);
      this._events?.removeEventListener?.(SongInfoReceivedEvent.TRAX_SONG_INFO_RECEIVED, this.onSongInfoReceivedEvent);
      this._events = null;
      this._roomEvents?.removeEventListener?.(
        RoomEngineSoundMachineEvent.SOUND_MACHINE_SWITCHED_ON,
        this.onSoundMachinePlayEvent,
      );
      this._roomEvents?.removeEventListener?.(
        RoomEngineSoundMachineEvent.SOUND_MACHINE_SWITCHED_OFF,
        this.onSoundMachineStopEvent,
      );
      this._roomEvents?.removeEventListener?.(
        RoomEngineSoundMachineEvent.SOUND_MACHINE_DISPOSE,
        this.onSoundMachineStopEvent,
      );
      this._roomEvents = null;
      this._disposed = true;
    }
  }
  onSoundMachinePlayEvent = __name((e) => {
    if (this.startPlaying !== e.objectId) {
      if (this._isPlaying) {
        this.stopPlaying();
      }
      this.startPlaying = e.objectId;
      this._playListEntries = [];
      this._r79855943fa67c6();
    }
  }, "onSoundMachinePlayEvent");
  onSoundMachineStopEvent = __name((e) => {
    if (this.startPlaying === e.objectId) {
      this.stopPlaying();
    }
  }, "onSoundMachineStopEvent");
  _r79855943fa67c6() {
    if (!this._isPlaying) {
      if (this._playListEntries.length === 0) {
        this._isPlaying = true;
        this.requestPlayList();
        return;
      }
      this.stopPlaying();
      this._nowPlayingSongId = -1;
      this._isPlaying = true;
      this.playNextSong();
    }
  }
  checkSongPlayState(e) {
    if (this._nowPlayingSongId === e) {
      this.playCurrentSongAndNotify(this._nowPlayingSongId);
      let t = this.getNextEntry();
      if (t != null) {
        this._musicController?.addSongInfoRequest(t.id);
      }
    }
  }
  stopPlaying() {
    this.startPlaying = -1;
    this._nowPlayingSongId = -1;
    this._isPlaying = false;
    this._musicController?.stop(HabboMusicPrioritiesEnum.PRIORITY_ROOM_PLAYLIST);
  }
  updateVolume(e) {}
  addItem(e, t = 0) {
    return -1;
  }
  moveItem(e, t) {}
  removeItem(e) {}
  onSongFinishedPlayingEvent = __name((e) => {
    if (e.id === this._nowPlayingSongId) {
      this.playNextSong();
    }
  }, "onSongFinishedPlayingEvent");
  onSongInfoReceivedEvent = __name((e) => {
    if (this._playListEntries.length !== 0) {
      for (let t = 0; t < this._playListEntries.length; t++)
        if (this._playListEntries[t].id === e.id) {
          let a = this._musicController?.getSongInfo(e.id);
          if (a != null) {
            this._playListEntries[t] = a;
          }
          return;
        }
    }
  }, "onSongInfoReceivedEvent");
  playNextSong() {
    let e = this.getNextEntry();
    if (e != null) {
      this._nowPlayingSongId = e.id;
      this.playCurrentSongAndNotify(this._nowPlayingSongId);
    }
  }
  playCurrentSongAndNotify(e) {
    let t = this.getEntryWithId(e);
    if (t == null) return;
    let r = t.startPlayHeadPos;
    t.startPlayHeadPos = 0;
    this._musicController?.playSong(e, HabboMusicPrioritiesEnum.PRIORITY_ROOM_PLAYLIST, r, 0, 0, 0);
  }
  getNextEntry() {
    if (this._playListEntries.length === 0) return null;
    let e = 0;
    for (let t = 0; t < this._playListEntries.length; t++)
      if (this._playListEntries[t].id === this._nowPlayingSongId) {
        e = t + 1;
      }
    if (e >= this._playListEntries.length) {
      e = 0;
    }
    return this._playListEntries[e] ?? null;
  }
  getEntry(e) {
    return e < 0 || e >= this._playListEntries.length ? null : (this._playListEntries[e] ?? null);
  }
  getEntryWithId(e) {
    for (let t of this._playListEntries) if (t.id === e) return t;
    return null;
  }
  static wrapMessageListener(e) {
    return (...t) => {
      e(t[0]);
    };
  }
  requestPlayList() {
    this._connection?.send(new GetSoundMachinePlayListMessageComposer());
  }
  convertParserPlayList(e) {
    return e.map((t) => new SongDataEntry(t.id, t.length, t.name, t.creator, null));
  }
  onPlayListMessage = __name((e) => {
    let t = e;
    let r = ClassUtils.getParserAs(t, PlayListMessageParser);
    if (r == null || (r.furniId !== -1 && r.furniId !== this.startPlaying)) return;
    let a = r.synchronizationCount;
    let s = this.convertParserPlayList(r.playList);
    if (s.length === 0) return;
    this._playListEntries = s;
    let o = 0;
    for (let c of s) o += c.length;
    if (a < 0) {
      a = 0;
    }
    a = a % o;
    let d = null;
    for (let c of s)
      if (a > c.length) a -= c.length;
      else {
        this._nowPlayingSongId = c.id;
        c.startPlayHeadPos = a / 1e3;
        d = c;
        break;
      }
    this._events?.dispatchEvent?.(new PlayListStatusEvent(PlayListStatusEvent.PLAY_LIST_UPDATED));
    if (d != null && this._isPlaying) {
      this.playCurrentSongAndNotify(d.id);
    }
  }, "onPlayListMessage");
  onPlayListSongAddedMessage = __name((e) => {
    let t = e;
    let r = ClassUtils.getParserAs(t, PlayListSongAddedMessageParser);
    if (r == null) return;
    let a = r.entry;
    if (a == null) return;
    let s = new SongDataEntry(a.id, a.length, a.name, a.creator, null);
    this._playListEntries.push(s);
    this._events?.dispatchEvent?.(new PlayListStatusEvent(PlayListStatusEvent.PLAY_LIST_UPDATED));
    if (this._isPlaying) {
      if (this._playListEntries.length === 1) {
        this.playCurrentSongAndNotify(s.id);
      } else {
        this.checkSongPlayState(s.id);
      }
    }
  }, "onPlayListSongAddedMessage");
};
