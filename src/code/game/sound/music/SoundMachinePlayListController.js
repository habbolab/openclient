var SoundMachinePlayListController = class SoundMachinePlayListController {
  constructor(soundManager, musicController, events, roomEvents, connection) {
    this._soundManager = soundManager;
    this._musicController = musicController;
    this._events = events;
    this._roomEvents = roomEvents;
    this._connection = connection;
    this._messageEvents = [
      new PlayListMessageEvent(SoundMachinePlayListController.wrapMessageListener(this.onPlayListMessage)),
      new PlayListSongAddedMessageEvent(
        SoundMachinePlayListController.wrapMessageListener(this.onPlayListSongAddedMessage),
      ),
    ];
    for (let messageEvent of this._messageEvents) this._connection?.addMessageEvent(messageEvent);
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
  set playPosition(position) {}
  dispose() {
    if (!this._disposed) {
      if (this._isPlaying) {
        this.stopPlaying();
      }
      this._soundManager = null;
      if (this._connection != null)
        for (let messageEvent of this._messageEvents) {
          this._connection.removeMessageEvent(messageEvent);
          messageEvent.dispose();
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
  onSoundMachinePlayEvent = __name((event) => {
    if (this.startPlaying !== event.objectId) {
      if (this._isPlaying) {
        this.stopPlaying();
      }
      this.startPlaying = event.objectId;
      this._playListEntries = [];
      this._r79855943fa67c6();
    }
  }, "onSoundMachinePlayEvent");
  onSoundMachineStopEvent = __name((event) => {
    if (this.startPlaying === event.objectId) {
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
  checkSongPlayState(songId) {
    if (this._nowPlayingSongId === songId) {
      this.playCurrentSongAndNotify(this._nowPlayingSongId);
      let nextEntry = this.getNextEntry();
      if (nextEntry != null) {
        this._musicController?.addSongInfoRequest(nextEntry.id);
      }
    }
  }
  stopPlaying() {
    this.startPlaying = -1;
    this._nowPlayingSongId = -1;
    this._isPlaying = false;
    this._musicController?.stop(HabboMusicPrioritiesEnum.PRIORITY_ROOM_PLAYLIST);
  }
  updateVolume(volume) {}
  addItem(songInfo, index = 0) {
    return -1;
  }
  moveItem(fromIndex, toIndex) {}
  removeItem(index) {}
  onSongFinishedPlayingEvent = __name((event) => {
    if (event.id === this._nowPlayingSongId) {
      this.playNextSong();
    }
  }, "onSongFinishedPlayingEvent");
  onSongInfoReceivedEvent = __name((event) => {
    if (this._playListEntries.length !== 0) {
      for (let i = 0; i < this._playListEntries.length; i++)
        if (this._playListEntries[i].id === event.id) {
          let songInfo = this._musicController?.getSongInfo(event.id);
          if (songInfo != null) {
            this._playListEntries[i] = songInfo;
          }
          return;
        }
    }
  }, "onSongInfoReceivedEvent");
  playNextSong() {
    let nextEntry = this.getNextEntry();
    if (nextEntry != null) {
      this._nowPlayingSongId = nextEntry.id;
      this.playCurrentSongAndNotify(this._nowPlayingSongId);
    }
  }
  playCurrentSongAndNotify(songId) {
    let entryWithId = this.getEntryWithId(songId);
    if (entryWithId == null) return;
    let startPlayHeadPos = entryWithId.startPlayHeadPos;
    entryWithId.startPlayHeadPos = 0;
    this._musicController?.playSong(songId, HabboMusicPrioritiesEnum.PRIORITY_ROOM_PLAYLIST, startPlayHeadPos, 0, 0, 0);
  }
  getNextEntry() {
    if (this._playListEntries.length === 0) return null;
    let nextIndex = 0;
    for (let i = 0; i < this._playListEntries.length; i++)
      if (this._playListEntries[i].id === this._nowPlayingSongId) {
        nextIndex = i + 1;
      }
    if (nextIndex >= this._playListEntries.length) {
      nextIndex = 0;
    }
    return this._playListEntries[nextIndex] ?? null;
  }
  getEntry(index) {
    return index < 0 || index >= this._playListEntries.length ? null : (this._playListEntries[index] ?? null);
  }
  getEntryWithId(songId) {
    for (let entry of this._playListEntries) if (entry.id === songId) return entry;
    return null;
  }
  static wrapMessageListener(listener) {
    return (...args) => {
      listener(args[0]);
    };
  }
  requestPlayList() {
    this._connection?.send(new GetSoundMachinePlayListMessageComposer());
  }
  convertParserPlayList(playList) {
    return playList.map((entry) => new SongDataEntry(entry.id, entry.length, entry.name, entry.creator, null));
  }
  onPlayListMessage = __name((event) => {
    let message = event;
    let parser = ClassUtils.getParserAs(message, PlayListMessageParser);
    if (parser == null || (parser.furniId !== -1 && parser.furniId !== this.startPlaying)) return;
    let syncCount = parser.synchronizationCount;
    let entries = this.convertParserPlayList(parser.playList);
    if (entries.length === 0) return;
    this._playListEntries = entries;
    let totalLength = 0;
    for (let entry of entries) totalLength += entry.length;
    if (syncCount < 0) {
      syncCount = 0;
    }
    syncCount = syncCount % totalLength;
    let currentEntry = null;
    for (let entry of entries)
      if (syncCount > entry.length) syncCount -= entry.length;
      else {
        this._nowPlayingSongId = entry.id;
        entry.startPlayHeadPos = syncCount / 1e3;
        currentEntry = entry;
        break;
      }
    this._events?.dispatchEvent?.(new PlayListStatusEvent(PlayListStatusEvent.PLAY_LIST_UPDATED));
    if (currentEntry != null && this._isPlaying) {
      this.playCurrentSongAndNotify(currentEntry.id);
    }
  }, "onPlayListMessage");
  onPlayListSongAddedMessage = __name((event) => {
    let message = event;
    let parser = ClassUtils.getParserAs(message, PlayListSongAddedMessageParser);
    if (parser == null) return;
    let entry = parser.entry;
    if (entry == null) return;
    let songDataEntry = new SongDataEntry(entry.id, entry.length, entry.name, entry.creator, null);
    this._playListEntries.push(songDataEntry);
    this._events?.dispatchEvent?.(new PlayListStatusEvent(PlayListStatusEvent.PLAY_LIST_UPDATED));
    if (this._isPlaying) {
      if (this._playListEntries.length === 1) {
        this.playCurrentSongAndNotify(songDataEntry.id);
      } else {
        this.checkSongPlayState(songDataEntry.id);
      }
    }
  }, "onPlayListSongAddedMessage");
};
