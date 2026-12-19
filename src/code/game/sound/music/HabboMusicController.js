var HabboMusicController = class HabboMusicController {
  constructor(e, t, r, a) {
    this._soundManager = e;
    this._events = t;
    this._roomEvents = r;
    this._connection = a;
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
    for (let s = 0; s < HabboMusicPrioritiesEnum.PRIORITY_COUNT; s++) {
      this._songStartRequests[s] = null;
      this._songRequestCounts[s] = 0;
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
      let t = this._playingPriority;
      this.playSongWithHighestPriority();
      if (t >= HabboMusicPrioritiesEnum.PRIORITY_SONG_PLAY) {
        this._events.dispatchEvent?.(new NowPlayingEvent(NowPlayingEvent.USER_STOP_SONG, t, e.id, -1));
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
      for (let e = 0; e < this._songDataEntries.length; e++) {
        let t = this._songDataEntries.getWithIndex(e);
        let r = t?.soundObject;
        r?.stop();
        if (t != null) {
          t.soundObject = null;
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
    for (let e = this._songStartRequests.length - 1; e >= 0; e--) if (this._songStartRequests[e] != null) return e;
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
    let t = this.getSongDataEntry(e);
    return t == null
      ? (this.addSongInfoRequest(e), false)
      : (t.soundObject == null && (t.soundObject = this._soundManager?.loadTraxSong(t.id, t.songData) ?? null),
        t.soundObject?.ready ?? false);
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
    let e = this.getTopRequestPriority();
    for (let t = e; t >= 0; t--) {
      let r = this.getSongIdRequestedAtPriority(t);
      if (r >= 0 && this.playSongObject(t, r)) return;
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
      let t = this.getSongIdPlayingAtPriority(e);
      if (t >= 0) {
        let r = this.getSongDataEntry(t);
        this.stopSongDataEntry(r);
        return true;
      }
    }
    return false;
  }
  stopSongDataEntry(e) {
    e?.soundObject?.stop();
  }
  getSongDataEntry(e) {
    return this._songDataEntries.getValue(e) ?? null;
  }
  updateVolume(e) {
    for (let t = 0; t < HabboMusicPrioritiesEnum.PRIORITY_COUNT; t++) {
      let r = this.getSongIdPlayingAtPriority(t);
      if (r >= 0) {
        let a = this.getSongDataEntry(r);
        if (a?.soundObject != null) {
          a.soundObject.volume = e;
        }
      }
    }
  }
  onSongLoaded(e) {
    let t = this.getTopRequestPriority();
    if (t >= 0) {
      let r = this.getSongIdRequestedAtPriority(t);
      if (e === r) {
        this.playSongObject(t, e);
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
    let t = this.getSongDataEntry(e);
    if (t == null) {
      this.requestSongInfoWithoutSamples(e);
    }
    return t;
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
    for (let t = 0; t < this._songDataEntries.length; t++) {
      let r = this._songDataEntries.getWithIndex(t);
      let a = r?.soundObject;
      if (r != null && r.id !== this._playingSongId && a != null && a.ready) {
        let s = a.traxData.getSampleIds();
        for (let o of e)
          if (s.includes(o)) {
            r.soundObject = null;
            a.dispose();
          }
      }
    }
  }
  get samplesIdsInUse() {
    let e = [];
    for (let t of this._songStartRequests)
      if (t != null) {
        let r = this._songDataEntries.getValue(t.songId);
        if (r != null) {
          let a = r.soundObject;
          if (a != null) {
            e = e.concat(a.traxData.getSampleIds());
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
    let a = r.songs;
    for (let s of a) {
      let o = this.getSongDataEntry(s.id) == null;
      let d = this.areSamplesRequested(s.id);
      if (o) {
        let c = null;
        if (d) {
          c = this._soundManager?.loadTraxSong(s.id, s.data) ?? null;
        }
        let f = new SongDataEntry(s.id, s.length, s.name, s.creator, c);
        f.songData = s.data;
        this._songDataEntries.add(s.id, f);
        let l = this.getTopRequestPriority();
        let b = this.getSongIdRequestedAtPriority(l);
        for (
          c != null && c.ready && s.id === b && this.playSongObject(l, b),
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
  playSongObject(e, t) {
    if (t === -1 || e < 0 || e >= HabboMusicPrioritiesEnum.PRIORITY_COUNT) return false;
    let r = this.stopSongAtPriority(this._playingPriority);
    let a = this.getSongDataEntry(t);
    if (a == null) return false;
    let s = a.soundObject;
    if (s == null || !s.ready) return false;
    if (r) return true;
    s.volume = this._soundManager?.traxVolume ?? 1;
    let o = HabboMusicController.SKIP_POSITION_SET;
    let d = 0;
    let c = 2;
    let f = 1;
    let l = this.getSongStartRequest(e);
    if (l != null) {
      o = l.startPos;
      d = l.playLength;
      c = l.fadeInSeconds;
      f = l.fadeOutSeconds;
    }
    return o >= a.length / 1e3
      ? false
      : (o === HabboMusicController.SKIP_POSITION_SET && (o = 0),
        (s.fadeInSeconds = c),
        (s.fadeOutSeconds = f),
        (s.position = o),
        s.play(d),
        (this._playingPriority = e),
        (this._playingRequestCount = this.getSongRequestCountAtPriority(e)),
        (this._playingSongId = t),
        this._playingPriority <= HabboMusicController.MAXIMUM_NOTIFY_PRIORITY && this.notifySongPlaying(a),
        e > HabboMusicPrioritiesEnum.PRIORITY_ROOM_PLAYLIST &&
          this._events.dispatchEvent?.(new NowPlayingEvent(NowPlayingEvent.USER_PLAY_SONG, e, a.id, -1)),
        true);
  }
  notifySongPlaying(e) {
    let r = getTimer();
    if (e.length >= 8e3 && (this._previouslyNotifiedSongId !== e.id || r > this._previousNotificationTime + 8e3)) {
      this._soundManager?.notifyPlayedSong(e.name, e.creator);
      this._previouslyNotifiedSongId = e.id;
      this._previousNotificationTime = r;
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
      for (let a = 0; a < r.songDiskCount; a++) {
        let s = r.getDiskId(a);
        let o = r.getSongId(a);
        this._songDiskInventory.add(s, o);
        if (this._songDataEntries.getValue(o) == null) {
          this._pendingDiskSongIds.push(o);
          this.requestSongInfoWithoutSamples(o);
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
