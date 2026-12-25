var HabboMusicController = class HabboMusicController {
  constructor(soundManager, events, roomEvents, connection) {
    this._soundManager = soundManager;
    this._events = events;
    this._roomEvents = roomEvents;
    this._connection = connection;
    this._messageEvents.push(
      new TraxSongInfoMessageEvent(HabboMusicController.wrapMessageListener(this.onSongInfoMessage)),
    );
    this._messageEvents.push(
      new UserSongDisksInventoryMessageEvent(HabboMusicController.wrapMessageListener(this.onSongDiskInventoryMessage)),
    );
    for (let messageEvent of this._messageEvents) this._connection?.addMessageEvent(messageEvent);
    this._roomEvents?.addEventListener?.(RoomEngineSoundMachineEvent.JUKEBOX_INIT, this.onJukeboxInit);
    this._roomEvents?.addEventListener?.(RoomEngineSoundMachineEvent.JUKEBOX_DISPOSE, this.onJukeboxDispose);
    this._roomEvents?.addEventListener?.(RoomEngineSoundMachineEvent.SOUND_MACHINE_INIT, this.onSoundMachineInit);
    this._roomEvents?.addEventListener?.(RoomEngineSoundMachineEvent.SOUND_MACHINE_DISPOSE, this.onSoundMachineDispose);
    this._songRequestTimer = new Timer(1e3);
    this._songRequestTimer.start();
    this._songRequestTimer.addEventListener(TimerEvent.TIMER, this.sendNextSongRequestMessage);
    this._events.addEventListener?.(SoundCompleteEvent.TRAX_SONG_COMPLETE, this.onSongFinishedPlayingEvent);
    for (let i = 0; i < HabboMusicPrioritiesEnum.PRIORITY_COUNT; i++) {
      this._songStartRequests[i] = null;
      this._songRequestCounts[i] = 0;
    }
  }
  static {
    __name(this, "HabboMusicController");
  }
  static SKIP_POSITION_SET = -1;
  static MAXIMUM_NOTIFY_PRIORITY = HabboMusicPrioritiesEnum.PRIORITY_ROOM_PLAYLIST;
  _songDataEntries = new HabboMap();
  _samplesRequestedBySong = new HabboMap();
  _pendingSongInfoRequests = [];
  _soundMachineObjectIds = new Set();
  disposeRoomPlaylist = new Set();
  _roomItemPlaylist = null;
  _jukeboxPlaylist = null;
  _disposed = false;
  _songStartRequests = [];
  _songRequestCounts = [];
  _playingPriority = -1;
  _playingSongId = -1;
  _playingRequestCount = -1;
  _songRequestTimer;
  _songDiskInventory = new HabboMap();
  _pendingDiskSongIds = [];
  _messageEvents = [];
  _previouslyNotifiedSongId = -1;
  _previousNotificationTime = -1;
  get disposed() {
    return this._disposed;
  }
  get events() {
    return this._events;
  }
  onSongFinishedPlayingEvent = __name((event) => {
    if (this.getSongIdPlayingAtPriority(this._playingPriority) === event.id) {
      if (
        this.getTopRequestPriority() === this._playingPriority &&
        this.getSongRequestCountAtPriority(this._playingPriority) === this._playingRequestCount
      ) {
        this.resetSongStartRequest(this._playingPriority);
      }
      let playingPriority = this._playingPriority;
      this.playSongWithHighestPriority();
      if (playingPriority >= HabboMusicPrioritiesEnum.PRIORITY_SONG_PLAY) {
        this._events.dispatchEvent?.(
          new NowPlayingEvent(NowPlayingEvent.USER_STOP_SONG, playingPriority, event.id, -1),
        );
      }
    }
  }, "onSongFinishedPlayingEvent");
  dispose() {
    if (!this._disposed) {
      this._soundManager = null;
      this._pendingSongInfoRequests = [];
      if (this._connection != null)
        for (let messageEvent of this._messageEvents) {
          this._connection.removeMessageEvent(messageEvent);
          messageEvent.dispose();
        }
      this._messageEvents = [];
      this._connection = null;
      this._roomItemPlaylist?.dispose();
      this._roomItemPlaylist = null;
      this._soundMachineObjectIds.clear();
      this._jukeboxPlaylist?.dispose();
      this._jukeboxPlaylist = null;
      this.disposeRoomPlaylist.clear();
      for (let i = 0; i < this._songDataEntries.length; i++) {
        let withIndex = this._songDataEntries.getWithIndex(i);
        let soundObject = withIndex?.soundObject;
        soundObject?.stop();
        if (withIndex != null) {
          withIndex.soundObject = null;
        }
      }
      this._songDataEntries.dispose();
      this._samplesRequestedBySong.dispose();
      this._songRequestTimer.stop();
      this._songRequestTimer.removeEventListener(TimerEvent.TIMER, this.sendNextSongRequestMessage);
      this._roomEvents?.removeEventListener?.(RoomEngineSoundMachineEvent.JUKEBOX_INIT, this.onJukeboxInit);
      this._roomEvents?.removeEventListener?.(RoomEngineSoundMachineEvent.JUKEBOX_DISPOSE, this.onJukeboxDispose);
      this._roomEvents?.removeEventListener?.(RoomEngineSoundMachineEvent.SOUND_MACHINE_INIT, this.onSoundMachineInit);
      this._roomEvents?.removeEventListener?.(
        RoomEngineSoundMachineEvent.SOUND_MACHINE_DISPOSE,
        this.onSoundMachineDispose,
      );
      this._songDiskInventory.dispose();
      this._disposed = true;
    }
  }
  getRoomItemPlaylist(objectId = -1) {
    return this._soundMachineObjectIds.has(objectId)
      ? this._roomItemPlaylist
      : (this._jukeboxPlaylist ?? this._roomItemPlaylist);
  }
  static wrapMessageListener(listener) {
    return (...args) => {
      listener(args[0]);
    };
  }
  addSongStartRequest(priority, songId, startPos, playLength, fadeInSeconds, fadeOutSeconds) {
    return priority < 0 || priority >= HabboMusicPrioritiesEnum.PRIORITY_COUNT
      ? false
      : ((this._songStartRequests[priority] = new SongStartRequestData(
          songId,
          startPos,
          playLength,
          fadeInSeconds,
          fadeOutSeconds,
        )),
        (this._songRequestCounts[priority] += 1),
        true);
  }
  getSongStartRequest(priority) {
    return this._songStartRequests[priority] ?? null;
  }
  getSongIdRequestedAtPriority(priority) {
    return priority < 0 || priority >= HabboMusicPrioritiesEnum.PRIORITY_COUNT
      ? -1
      : (this._songStartRequests[priority]?.songId ?? -1);
  }
  getSongRequestCountAtPriority(priority) {
    return priority < 0 || priority >= HabboMusicPrioritiesEnum.PRIORITY_COUNT
      ? -1
      : (this._songRequestCounts[priority] ?? -1);
  }
  getTopRequestPriority() {
    for (let i = this._songStartRequests.length - 1; i >= 0; i--) if (this._songStartRequests[i] != null) return i;
    return -1;
  }
  resetSongStartRequest(priority) {
    if (priority >= 0 && priority < HabboMusicPrioritiesEnum.PRIORITY_COUNT) {
      this._songStartRequests[priority] = null;
    }
  }
  reRequestSongAtPriority(priority) {
    if (priority >= 0 && priority < this._songRequestCounts.length) {
      this._songRequestCounts[priority] += 1;
    }
  }
  processSongEntryForPlaying(songId) {
    let songDataEntry = this.getSongDataEntry(songId);
    return songDataEntry == null
      ? (this.addSongInfoRequest(songId), false)
      : (songDataEntry.soundObject == null &&
          (songDataEntry.soundObject =
            this._soundManager?.loadTraxSong(songDataEntry.id, songDataEntry.songData) ?? null),
        songDataEntry.soundObject?.ready ?? false);
  }
  playSong(songId, priority, startPos = 0, playLength = 0, fadeInSeconds = 0.5, fadeOutSeconds = 0.5) {
    return !this.addSongStartRequest(priority, songId, startPos, playLength, fadeInSeconds, fadeOutSeconds) ||
      !this.processSongEntryForPlaying(songId)
      ? false
      : (priority >= this._playingPriority && this.playSongObject(priority, songId), true);
  }
  playSongWithHighestPriority() {
    this._playingPriority = -1;
    this._playingSongId = -1;
    this._playingRequestCount = -1;
    let topRequestPriority = this.getTopRequestPriority();
    for (let i = topRequestPriority; i >= 0; i--) {
      let songIdRequestedAtPriority = this.getSongIdRequestedAtPriority(i);
      if (songIdRequestedAtPriority >= 0 && this.playSongObject(i, songIdRequestedAtPriority)) return;
    }
  }
  stop(priority) {
    let isPlayingPriority = priority === this._playingPriority;
    let isTopRequest = this.getTopRequestPriority() === priority;
    this.resetSongStartRequest(priority);
    if (isPlayingPriority) {
      this.stopSongAtPriority(priority);
    } else {
      if (isTopRequest) {
        this.reRequestSongAtPriority(this._playingPriority);
      }
    }
  }
  stopSongAtPriority(priority) {
    if (priority === this._playingPriority && this._playingPriority >= 0) {
      let songIdPlayingAtPriority = this.getSongIdPlayingAtPriority(priority);
      if (songIdPlayingAtPriority >= 0) {
        let songDataEntry = this.getSongDataEntry(songIdPlayingAtPriority);
        this.stopSongDataEntry(songDataEntry);
        return true;
      }
    }
    return false;
  }
  stopSongDataEntry(songDataEntry) {
    songDataEntry?.soundObject?.stop();
  }
  getSongDataEntry(songId) {
    return this._songDataEntries.getValue(songId) ?? null;
  }
  updateVolume(volume) {
    for (let i = 0; i < HabboMusicPrioritiesEnum.PRIORITY_COUNT; i++) {
      let songIdPlayingAtPriority = this.getSongIdPlayingAtPriority(i);
      if (songIdPlayingAtPriority >= 0) {
        let songDataEntry = this.getSongDataEntry(songIdPlayingAtPriority);
        if (songDataEntry?.soundObject != null) {
          songDataEntry.soundObject.volume = volume;
        }
      }
    }
  }
  onSongLoaded(event) {
    let topRequestPriority = this.getTopRequestPriority();
    if (topRequestPriority >= 0) {
      let songIdRequestedAtPriority = this.getSongIdRequestedAtPriority(topRequestPriority);
      if (event === songIdRequestedAtPriority) {
        this.playSongObject(topRequestPriority, event);
      }
    }
  }
  addSongInfoRequest(songId) {
    this.requestSong(songId, true);
  }
  requestSongInfoWithoutSamples(songId) {
    this.requestSong(songId, false);
  }
  requestSong(songId, withSamples) {
    if (this._samplesRequestedBySong.getValue(songId) == null) {
      this._samplesRequestedBySong.add(songId, withSamples);
      this._pendingSongInfoRequests.push(songId);
    }
  }
  getSongInfo(songId) {
    let songDataEntry = this.getSongDataEntry(songId);
    if (songDataEntry == null) {
      this.requestSongInfoWithoutSamples(songId);
    }
    return songDataEntry;
  }
  requestUserSongDisks() {
    this._connection?.send(new GetUserSongDisksMessageComposer());
  }
  getSongDiskInventorySize() {
    return this._songDiskInventory.length;
  }
  getSongDiskInventoryDiskId(index) {
    return this._songDiskInventory.getKey(index) ?? -1;
  }
  getSongDiskInventorySongId(index) {
    return this._songDiskInventory.getWithIndex(index) ?? -1;
  }
  getSongIdPlayingAtPriority(priority) {
    return priority !== this._playingPriority ? -1 : this._playingSongId;
  }
  samplesUnloaded(unloadedSampleIds) {
    for (let i = 0; i < this._songDataEntries.length; i++) {
      let withIndex = this._songDataEntries.getWithIndex(i);
      let soundObject = withIndex?.soundObject;
      if (withIndex != null && withIndex.id !== this._playingSongId && soundObject != null && soundObject.ready) {
        let sampleIds = soundObject.traxData.getSampleIds();
        for (let sampleId of unloadedSampleIds)
          if (sampleIds.includes(sampleId)) {
            withIndex.soundObject = null;
            soundObject.dispose();
          }
      }
    }
  }
  get samplesIdsInUse() {
    let sampleIds = [];
    for (let songStartRequest of this._songStartRequests)
      if (songStartRequest != null) {
        let value = this._songDataEntries.getValue(songStartRequest.songId);
        if (value != null) {
          let soundObject = value.soundObject;
          if (soundObject != null) {
            sampleIds = sampleIds.concat(soundObject.traxData.getSampleIds());
          }
        }
      }
    return sampleIds;
  }
  sendNextSongRequestMessage = __name((event) => {
    if (!(this._pendingSongInfoRequests.length < 1 || this._connection == null)) {
      this._connection.send(new GetSongInfoMessageComposer(this._pendingSongInfoRequests));
      this._pendingSongInfoRequests = [];
    }
  }, "sendNextSongRequestMessage");
  onSongInfoMessage = __name((event) => {
    let message = event;
    let parser = ClassUtils.getParserAs(message, TraxSongInfoMessageParser);
    if (parser == null) return;
    let songs = parser.songs;
    for (let song of songs) {
      let isNewSong = this.getSongDataEntry(song.id) == null;
      let samplesRequested = this.areSamplesRequested(song.id);
      if (isNewSong) {
        let soundObject = null;
        if (samplesRequested) {
          soundObject = this._soundManager?.loadTraxSong(song.id, song.data) ?? null;
        }
        let songDataEntry = new SongDataEntry(song.id, song.length, song.name, song.creator, soundObject);
        songDataEntry.songData = song.data;
        this._songDataEntries.add(song.id, songDataEntry);
        let topRequestPriority = this.getTopRequestPriority();
        let songIdRequestedAtPriority = this.getSongIdRequestedAtPriority(topRequestPriority);
        for (
          soundObject != null &&
            soundObject.ready &&
            song.id === songIdRequestedAtPriority &&
            this.playSongObject(topRequestPriority, songIdRequestedAtPriority),
            this._events.dispatchEvent?.(
              new SongInfoReceivedEvent(SongInfoReceivedEvent.TRAX_SONG_INFO_RECEIVED, song.id),
            );
          this._pendingDiskSongIds.includes(song.id);
        ) {
          this._pendingDiskSongIds.splice(this._pendingDiskSongIds.indexOf(song.id), 1);
          if (this._pendingDiskSongIds.length === 0) {
            this._events.dispatchEvent?.(
              new SongDiskInventoryReceivedEvent(SongDiskInventoryReceivedEvent.SONG_DISK_INVENTORY_RECEIVED),
            );
          }
        }
      }
    }
  }, "onSongInfoMessage");
  playSongObject(playingPriority, playingSongId) {
    if (playingSongId === -1 || playingPriority < 0 || playingPriority >= HabboMusicPrioritiesEnum.PRIORITY_COUNT)
      return false;
    let stoppedSong = this.stopSongAtPriority(this._playingPriority);
    let songDataEntry = this.getSongDataEntry(playingSongId);
    if (songDataEntry == null) return false;
    let soundObject = songDataEntry.soundObject;
    if (soundObject == null || !soundObject.ready) return false;
    if (stoppedSong) return true;
    soundObject.volume = this._soundManager?.traxVolume ?? 1;
    let startPos = HabboMusicController.SKIP_POSITION_SET;
    let playLength = 0;
    let fadeInSeconds = 2;
    let fadeOutSeconds = 1;
    let songStartRequest = this.getSongStartRequest(playingPriority);
    if (songStartRequest != null) {
      startPos = songStartRequest.startPos;
      playLength = songStartRequest.playLength;
      fadeInSeconds = songStartRequest.fadeInSeconds;
      fadeOutSeconds = songStartRequest.fadeOutSeconds;
    }
    return startPos >= songDataEntry.length / 1e3
      ? false
      : (startPos === HabboMusicController.SKIP_POSITION_SET && (startPos = 0),
        (soundObject.fadeInSeconds = fadeInSeconds),
        (soundObject.fadeOutSeconds = fadeOutSeconds),
        (soundObject.position = startPos),
        soundObject.play(playLength),
        (this._playingPriority = playingPriority),
        (this._playingRequestCount = this.getSongRequestCountAtPriority(playingPriority)),
        (this._playingSongId = playingSongId),
        this._playingPriority <= HabboMusicController.MAXIMUM_NOTIFY_PRIORITY && this.notifySongPlaying(songDataEntry),
        playingPriority > HabboMusicPrioritiesEnum.PRIORITY_ROOM_PLAYLIST &&
          this._events.dispatchEvent?.(
            new NowPlayingEvent(NowPlayingEvent.USER_PLAY_SONG, playingPriority, songDataEntry.id, -1),
          ),
        true);
  }
  notifySongPlaying(songDataEntry) {
    let timer = getTimer();
    if (
      songDataEntry.length >= 8e3 &&
      (this._previouslyNotifiedSongId !== songDataEntry.id || timer > this._previousNotificationTime + 8e3)
    ) {
      this._soundManager?.notifyPlayedSong(songDataEntry.name, songDataEntry.creator);
      this._previouslyNotifiedSongId = songDataEntry.id;
      this._previousNotificationTime = timer;
    }
  }
  areSamplesRequested(songId) {
    return this._samplesRequestedBySong.getValue(songId) ?? false;
  }
  onSongDiskInventoryMessage = __name((event) => {
    let message = event;
    let parser = ClassUtils.getParserAs(message, UserSongDisksInventoryMessageParser);
    if (parser != null) {
      this._songDiskInventory.reset();
      for (let i = 0; i < parser.songDiskCount; i++) {
        let diskId = parser.getDiskId(i);
        let songId = parser.getSongId(i);
        this._songDiskInventory.add(diskId, songId);
        if (this._songDataEntries.getValue(songId) == null) {
          this._pendingDiskSongIds.push(songId);
          this.requestSongInfoWithoutSamples(songId);
        }
      }
      if (this._pendingDiskSongIds.length === 0) {
        this._events.dispatchEvent?.(
          new SongDiskInventoryReceivedEvent(SongDiskInventoryReceivedEvent.SONG_DISK_INVENTORY_RECEIVED),
        );
      }
    }
  }, "onSongDiskInventoryMessage");
  onSoundMachineInit = __name((event) => {
    this._soundMachineObjectIds.add(event.objectId);
    this._roomItemPlaylist ??= new SoundMachinePlayListController(
      this._soundManager,
      this,
      this._events,
      this._roomEvents,
      this._connection,
    );
  }, "onSoundMachineInit");
  onSoundMachineDispose = __name((event) => {
    if (this._soundMachineObjectIds.delete(event.objectId) && this._soundMachineObjectIds.size === 0) {
      this._roomItemPlaylist?.dispose();
      this._roomItemPlaylist = null;
    }
  }, "onSoundMachineDispose");
  onJukeboxInit = __name((event) => {
    this.disposeRoomPlaylist.add(event.objectId);
    this._jukeboxPlaylist ??= new JukeboxPlayListController(this._soundManager, this, this._events, this._connection);
    this._connection?.send(new GetNowPlayingMessageComposer());
  }, "onJukeboxInit");
  onJukeboxDispose = __name((event) => {
    if (this.disposeRoomPlaylist.delete(event.objectId) && this.disposeRoomPlaylist.size === 0) {
      this._jukeboxPlaylist?.dispose();
      this._jukeboxPlaylist = null;
    }
  }, "onJukeboxDispose");
};
