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
    for (let s of this._messageEvents) this._connection?.addMessageEvent(s);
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
  _r615c8051eb1749 = new Set();
  disposeRoomPlaylist = new Set();
  _roomItemPlaylist = null;
  _r5a184d9d655f80 = null;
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
  onSongFinishedPlayingEvent = __name((e) => {
    if (this.getSongIdPlayingAtPriority(this._playingPriority) === e.id) {
      if (
        this.getTopRequestPriority() === this._playingPriority &&
        this.getSongRequestCountAtPriority(this._playingPriority) === this._playingRequestCount
      ) {
        this.resetSongStartRequest(this._playingPriority);
      }
      let playingPriority = this._playingPriority;
      this.playSongWithHighestPriority();
      if (playingPriority >= HabboMusicPrioritiesEnum.PRIORITY_SONG_PLAY) {
        this._events.dispatchEvent?.(new NowPlayingEvent(NowPlayingEvent.USER_STOP_SONG, playingPriority, e.id, -1));
      }
    }
  }, "onSongFinishedPlayingEvent");
  dispose() {
    if (!this._disposed) {
      this._soundManager = null;
      this._pendingSongInfoRequests = [];
      if (this._connection != null)
        for (let e of this._messageEvents) {
          this._connection.removeMessageEvent(e);
          e.dispose();
        }
      this._messageEvents = [];
      this._connection = null;
      this._roomItemPlaylist?.dispose();
      this._roomItemPlaylist = null;
      this._r615c8051eb1749.clear();
      this._r5a184d9d655f80?.dispose();
      this._r5a184d9d655f80 = null;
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
  getRoomItemPlaylist(e = -1) {
    return this._r615c8051eb1749.has(e) ? this._roomItemPlaylist : (this._r5a184d9d655f80 ?? this._roomItemPlaylist);
  }
  static wrapMessageListener(e) {
    return (...t) => {
      e(t[0]);
    };
  }
  addSongStartRequest(e, t, r, a, s, o) {
    return e < 0 || e >= HabboMusicPrioritiesEnum.PRIORITY_COUNT
      ? false
      : ((this._songStartRequests[e] = new SongStartRequestData(t, r, a, s, o)),
        (this._songRequestCounts[e] += 1),
        true);
  }
  getSongStartRequest(e) {
    return this._songStartRequests[e] ?? null;
  }
  getSongIdRequestedAtPriority(e) {
    return e < 0 || e >= HabboMusicPrioritiesEnum.PRIORITY_COUNT ? -1 : (this._songStartRequests[e]?.songId ?? -1);
  }
  getSongRequestCountAtPriority(e) {
    return e < 0 || e >= HabboMusicPrioritiesEnum.PRIORITY_COUNT ? -1 : (this._songRequestCounts[e] ?? -1);
  }
  getTopRequestPriority() {
    for (let i = this._songStartRequests.length - 1; i >= 0; i--) if (this._songStartRequests[i] != null) return i;
    return -1;
  }
  resetSongStartRequest(e) {
    if (e >= 0 && e < HabboMusicPrioritiesEnum.PRIORITY_COUNT) {
      this._songStartRequests[e] = null;
    }
  }
  reRequestSongAtPriority(e) {
    if (e >= 0 && e < this._songRequestCounts.length) {
      this._songRequestCounts[e] += 1;
    }
  }
  processSongEntryForPlaying(e) {
    let songDataEntry = this.getSongDataEntry(e);
    return songDataEntry == null
      ? (this.addSongInfoRequest(e), false)
      : (songDataEntry.soundObject == null &&
          (songDataEntry.soundObject =
            this._soundManager?.loadTraxSong(songDataEntry.id, songDataEntry.songData) ?? null),
        songDataEntry.soundObject?.ready ?? false);
  }
  playSong(e, t, r = 0, a = 0, s = 0.5, o = 0.5) {
    return !this.addSongStartRequest(t, e, r, a, s, o) || !this.processSongEntryForPlaying(e)
      ? false
      : (t >= this._playingPriority && this.playSongObject(t, e), true);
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
  stop(e) {
    let t = e === this._playingPriority;
    let r = this.getTopRequestPriority() === e;
    this.resetSongStartRequest(e);
    if (t) {
      this.stopSongAtPriority(e);
    } else {
      if (r) {
        this.reRequestSongAtPriority(this._playingPriority);
      }
    }
  }
  stopSongAtPriority(e) {
    if (e === this._playingPriority && this._playingPriority >= 0) {
      let songIdPlayingAtPriority = this.getSongIdPlayingAtPriority(e);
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
  getSongDataEntry(e) {
    return this._songDataEntries.getValue(e) ?? null;
  }
  updateVolume(e) {
    for (let i = 0; i < HabboMusicPrioritiesEnum.PRIORITY_COUNT; i++) {
      let songIdPlayingAtPriority = this.getSongIdPlayingAtPriority(i);
      if (songIdPlayingAtPriority >= 0) {
        let songDataEntry = this.getSongDataEntry(songIdPlayingAtPriority);
        if (songDataEntry?.soundObject != null) {
          songDataEntry.soundObject.volume = e;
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
  addSongInfoRequest(e) {
    this.requestSong(e, true);
  }
  requestSongInfoWithoutSamples(e) {
    this.requestSong(e, false);
  }
  requestSong(e, t) {
    if (this._samplesRequestedBySong.getValue(e) == null) {
      this._samplesRequestedBySong.add(e, t);
      this._pendingSongInfoRequests.push(e);
    }
  }
  getSongInfo(e) {
    let songDataEntry = this.getSongDataEntry(e);
    if (songDataEntry == null) {
      this.requestSongInfoWithoutSamples(e);
    }
    return songDataEntry;
  }
  requestUserSongDisks() {
    this._connection?.send(new GetUserSongDisksMessageComposer());
  }
  getSongDiskInventorySize() {
    return this._songDiskInventory.length;
  }
  getSongDiskInventoryDiskId(e) {
    return this._songDiskInventory.getKey(e) ?? -1;
  }
  getSongDiskInventorySongId(e) {
    return this._songDiskInventory.getWithIndex(e) ?? -1;
  }
  getSongIdPlayingAtPriority(e) {
    return e !== this._playingPriority ? -1 : this._playingSongId;
  }
  samplesUnloaded(e) {
    for (let i = 0; i < this._songDataEntries.length; i++) {
      let withIndex = this._songDataEntries.getWithIndex(i);
      let soundObject = withIndex?.soundObject;
      if (withIndex != null && withIndex.id !== this._playingSongId && soundObject != null && soundObject.ready) {
        let sampleIds = soundObject.traxData.getSampleIds();
        for (let o of e)
          if (sampleIds.includes(o)) {
            withIndex.soundObject = null;
            soundObject.dispose();
          }
      }
    }
  }
  get samplesIdsInUse() {
    let e = [];
    for (let t of this._songStartRequests)
      if (t != null) {
        let value = this._songDataEntries.getValue(t.songId);
        if (value != null) {
          let soundObject = value.soundObject;
          if (soundObject != null) {
            e = e.concat(soundObject.traxData.getSampleIds());
          }
        }
      }
    return e;
  }
  sendNextSongRequestMessage = __name((e) => {
    if (!(this._pendingSongInfoRequests.length < 1 || this._connection == null)) {
      this._connection.send(new GetSongInfoMessageComposer(this._pendingSongInfoRequests));
      this._pendingSongInfoRequests = [];
    }
  }, "sendNextSongRequestMessage");
  onSongInfoMessage = __name((e) => {
    let t = e;
    let r = ClassUtils.getParserAs(t, TraxSongInfoMessageParser);
    if (r == null) return;
    let songs = r.songs;
    for (let s of songs) {
      let o = this.getSongDataEntry(s.id) == null;
      let d = this.areSamplesRequested(s.id);
      if (o) {
        let c = null;
        if (d) {
          c = this._soundManager?.loadTraxSong(s.id, s.data) ?? null;
        }
        let songDataEntry = new SongDataEntry(s.id, s.length, s.name, s.creator, c);
        songDataEntry.songData = s.data;
        this._songDataEntries.add(s.id, songDataEntry);
        let topRequestPriority = this.getTopRequestPriority();
        let songIdRequestedAtPriority = this.getSongIdRequestedAtPriority(topRequestPriority);
        for (
          c != null &&
            c.ready &&
            s.id === songIdRequestedAtPriority &&
            this.playSongObject(topRequestPriority, songIdRequestedAtPriority),
            this._events.dispatchEvent?.(
              new SongInfoReceivedEvent(SongInfoReceivedEvent.TRAX_SONG_INFO_RECEIVED, s.id),
            );
          this._pendingDiskSongIds.includes(s.id);
        ) {
          this._pendingDiskSongIds.splice(this._pendingDiskSongIds.indexOf(s.id), 1);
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
    let r = this.stopSongAtPriority(this._playingPriority);
    let songDataEntry = this.getSongDataEntry(playingSongId);
    if (songDataEntry == null) return false;
    let soundObject = songDataEntry.soundObject;
    if (soundObject == null || !soundObject.ready) return false;
    if (r) return true;
    soundObject.volume = this._soundManager?.traxVolume ?? 1;
    let o = HabboMusicController.SKIP_POSITION_SET;
    let d = 0;
    let c = 2;
    let f = 1;
    let songStartRequest = this.getSongStartRequest(playingPriority);
    if (songStartRequest != null) {
      o = songStartRequest.startPos;
      d = songStartRequest.playLength;
      c = songStartRequest.fadeInSeconds;
      f = songStartRequest.fadeOutSeconds;
    }
    return o >= songDataEntry.length / 1e3
      ? false
      : (o === HabboMusicController.SKIP_POSITION_SET && (o = 0),
        (soundObject.fadeInSeconds = c),
        (soundObject.fadeOutSeconds = f),
        (soundObject.position = o),
        soundObject.play(d),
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
  areSamplesRequested(e) {
    return this._samplesRequestedBySong.getValue(e) ?? false;
  }
  onSongDiskInventoryMessage = __name((e) => {
    let t = e;
    let r = ClassUtils.getParserAs(t, UserSongDisksInventoryMessageParser);
    if (r != null) {
      this._songDiskInventory.reset();
      for (let i = 0; i < r.songDiskCount; i++) {
        let diskId = r.getDiskId(i);
        let songId = r.getSongId(i);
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
  onSoundMachineInit = __name((e) => {
    this._r615c8051eb1749.add(e.objectId);
    this._roomItemPlaylist ??= new SoundMachinePlayListController(
      this._soundManager,
      this,
      this._events,
      this._roomEvents,
      this._connection,
    );
  }, "onSoundMachineInit");
  onSoundMachineDispose = __name((e) => {
    if (this._r615c8051eb1749.delete(e.objectId) && this._r615c8051eb1749.size === 0) {
      this._roomItemPlaylist?.dispose();
      this._roomItemPlaylist = null;
    }
  }, "onSoundMachineDispose");
  onJukeboxInit = __name((e) => {
    this.disposeRoomPlaylist.add(e.objectId);
    this._r5a184d9d655f80 ??= new JukeboxPlayListController(this._soundManager, this, this._events, this._connection);
    this._connection?.send(new GetNowPlayingMessageComposer());
  }, "onJukeboxInit");
  onJukeboxDispose = __name((e) => {
    if (this.disposeRoomPlaylist.delete(e.objectId) && this.disposeRoomPlaylist.size === 0) {
      this._r5a184d9d655f80?.dispose();
      this._r5a184d9d655f80 = null;
    }
  }, "onJukeboxDispose");
};
