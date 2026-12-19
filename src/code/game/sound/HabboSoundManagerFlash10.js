var HabboSoundManagerFlash10 = class HabboSoundManagerFlash10 extends Component {
  static {
    __name(this, "HabboSoundManagerFlash10");
  }
  _communication = null;
  _connection = null;
  _roomEngine = null;
  _notifications = null;
  _genericVolume = 0;
  _rdc9f11e338ebd1 = 1;
  _r19899934b9bf68 = null;
  _traxVolume = 1;
  _furniVolume = 1;
  _genericSamples = new HabboMap();
  _loadingSongId = -1;
  _loadingTraxSequencer = null;
  _musicController = null;
  _traxSampleManager = null;
  _furniSamplePlaybackManager = null;
  _traxSongsToDownload = new HabboMap();
  _muted = false;
  _lastPlayTimes = new HabboMap();
  get musicController() {
    return this._musicController;
  }
  get _r9d1c425126fae4() {
    return this._rdc9f11e338ebd1;
  }
  set _r9d1c425126fae4(e) {
    this.updateVolumeSetting(this._genericVolume, this._furniVolume, this._traxVolume, e);
    this.storeVolumeSetting();
  }
  _rb49c2a1e344029(e) {
    return this._r19899934b9bf68?.playSample(e) ?? null;
  }
  get genericVolume() {
    return this._genericVolume;
  }
  set genericVolume(e) {
    this.updateVolumeSetting(e, this._furniVolume, this._traxVolume);
    this.storeVolumeSetting();
  }
  get traxVolume() {
    return this._traxVolume;
  }
  set traxVolume(e) {
    this.updateVolumeSetting(this._genericVolume, this._furniVolume, e);
    this.storeVolumeSetting();
  }
  get furniVolume() {
    return this._furniVolume;
  }
  set furniVolume(e) {
    this.updateVolumeSetting(this._genericVolume, e, this._traxVolume);
    this.storeVolumeSetting();
  }
  get loadingSongId() {
    return this._loadingSongId;
  }
  constructor(e, t = 0, r = null, a = true) {
    super(e, t, r);
    if (a) {
      this.queueInterface(new IIDHabboCommunicationManager(), (...s) => {
        this.onCommunicationManagerReady(s[0], s[1]);
      });
      this.queueInterface(new IIDRoomEngine(), (...s) => {
        this.onRoomEngineReady(s[0], s[1]);
      });
      this.queueInterface(new IIDHabboNotifications(), (...s) => {
        this.onNotificationsReady(s[0], s[1]);
      });
    }
    this.events.addEventListener?.(TraxSongLoadEvent.TRAX_LOAD_COMPLETE, this.onTraxLoadComplete);
    this.registerUpdateReceiver(this, 1);
  }
  dispose() {
    this._r19899934b9bf68?.dispose();
    this._r19899934b9bf68 = null;
    this._connection = null;
    this._musicController?.dispose();
    this._musicController = null;
    this._traxSampleManager?.dispose();
    this._traxSampleManager = null;
    this._genericSamples.dispose();
    this._lastPlayTimes.dispose();
    this._furniSamplePlaybackManager?.dispose();
    this._furniSamplePlaybackManager = null;
    if (this._communication != null) {
      this._communication.release(new IIDHabboCommunicationManager());
      this._communication = null;
    }
    if (this._roomEngine != null) {
      this._roomEngine.events.removeEventListener?.(
        RoomEngineObjectPlaySoundEvent.PLAY_SOUND,
        this.onRoomEngineObjectPlaySound,
      );
      this._roomEngine.events.removeEventListener?.(
        RoomEngineObjectPlaySoundEvent.PLAY_SOUND_AT_PITCH,
        this.onRoomEngineObjectPlaySound,
      );
      this._roomEngine.release(new IIDRoomEngine());
      this._roomEngine = null;
    }
    if (this._notifications != null) {
      this._notifications.release(new IIDHabboNotifications());
      this._notifications = null;
    }
    super.dispose();
  }
  playSound(e, t = 0) {
    let r = getTimer();
    let a = this._lastPlayTimes.getValue(e);
    if (a != null && r - a <= 200) return;
    let s = this._genericSamples.getValue(e);
    if (s == null) {
      let o = this.getSoundBySoundId(e);
      if (o != null) {
        s = new HabboSoundBase(o, t);
        this._genericSamples.add(e, s);
      }
    }
    if (s != null) {
      s.volume = this._genericVolume;
      this._lastPlayTimes.remove(e);
      this._lastPlayTimes.add(e, r);
      s.play();
    }
  }
  playSoundAtPitch(e, t) {
    let r = this.getSoundBySoundId(e);
    if (r == null) return null;
    let a = new HabboSoundWithPitch(r, t);
    a.volume = this._genericVolume;
    a.play();
    return a;
  }
  stopSound(e) {
    this._genericSamples.getValue(e)?.stop();
  }
  onSampleLoadError = __name(() => {
    this._loadingSongId = -1;
    this._loadingTraxSequencer = null;
  }, "onSampleLoadError");
  getSoundBySoundId(e) {
    let t = "";
    switch (e) {
      case HabboSoundTypesEnum.SOUND_CALL_FOR_HELP:
        t = "sound_call_for_help";
        break;
      case HabboSoundTypesEnum.SOUND_GUIDE_INVITATION:
        t = "sound_guide_received_invitation";
        break;
      case HabboSoundTypesEnum.SOUND_GUIDE_REQUEST:
        t = "sound_guide_help_requested";
        break;
      case HabboSoundTypesEnum.SOUND_MESSAGE_RECEIVED:
        t = "sound_console_new_message";
        break;
      case HabboSoundTypesEnum.SOUND_MESSAGE_SENT:
        t = "sound_console_message_sent";
        break;
      case HabboSoundTypesEnum.SOUND_DUCKET_BALANCE:
        t = "sound_catalogue_duckets";
        break;
      case HabboSoundTypesEnum.SOUND_CREDIT_BALANCE:
        t = "sound_catalogue_cash";
        break;
      case HabboSoundTypesEnum.SOUND_RESPECT:
        t = "sound_respect_received";
        break;
      case HabboSoundTypesEnum.CAMERA_SHUTTER:
        t = "sound_camera_shutter";
        break;
      case HabboSoundTypesEnum.GAMES_SW_GET_SNOWBALL:
      case HabboSoundTypesEnum.GAMES_SW_HIT1:
      case HabboSoundTypesEnum.GAMES_SW_HIT2:
      case HabboSoundTypesEnum.GAMES_SW_HIT3:
      case HabboSoundTypesEnum.GAMES_SW_MAKE_SNOWBALL:
      case HabboSoundTypesEnum.GAMES_SW_MISS:
      case HabboSoundTypesEnum.GAMES_SW_THROW:
      case HabboSoundTypesEnum.GAMES_SW_WALK:
      case HabboSoundTypesEnum.GAMES_IG_COUNTDOWN:
      case HabboSoundTypesEnum.GAMES_IG_WINNING:
      case HabboSoundTypesEnum.GAMES_IG_LOSING:
      case HabboSoundTypesEnum.FURNITURE_SOUND_CUCKOO_CLOCK:
        t = e;
        break;
      default:
        return null;
    }
    return this.getSoundByAssetName(t);
  }
  getSoundByAssetName(e) {
    return this.assets.getAssetByName(e)?.content ?? null;
  }
  loadTraxSong(e, t) {
    if (this._loadingTraxSequencer != null) return this.addTraxSongForDownload(e, t);
    let r = this.createTraxInstance(e, t);
    if (!r.ready) {
      this._loadingTraxSequencer = r;
      this._loadingSongId = e;
    }
    return r;
  }
  addTraxSongForDownload(e, t) {
    let r = this.createTraxInstance(e, t, false);
    if (!r.ready) {
      this._traxSongsToDownload.add(e, r);
    }
    return r;
  }
  createTraxInstance(e, t, r = true) {
    let a = new TraxData(t);
    let s = new TraxSequencer(e, a, this._traxSampleManager?.traxSamples ?? new HabboMap(), this.events);
    s.volume = this._genericVolume;
    this.validateSampleAvailability(s, r);
    return s;
  }
  validateSampleAvailability(e, t) {
    let r = e.traxData.getSampleIds();
    let a = false;
    for (let s of r)
      if (this._traxSampleManager?.traxSamples.getValue(s) == null) {
        if (t) {
          this._traxSampleManager?.loadSample(s);
        }
        a = true;
      }
    e.ready = !a;
  }
  notifyPlayedSong(e, t) {
    this._notifications?.addSongPlayingNotification(e, t);
  }
  onCommunicationManagerReady = __name((e = null, t = null) => {
    if (t != null) {
      this._communication = t;
      let r = this._communication.connection;
      if (r != null) {
        this.onConnectionReady(r);
        this.init();
      }
    }
  }, "onCommunicationManagerReady");
  onRoomEngineReady = __name((e = null, t = null) => {
    if (t != null) {
      this._roomEngine = t;
      this.init();
    }
  }, "onRoomEngineReady");
  onNotificationsReady = __name((e = null, t = null) => {
    if (t != null) {
      this._notifications = t;
    }
  }, "onNotificationsReady");
  onConnectionReady(e) {
    if (!this.disposed) {
      this._connection = e;
      this.init();
    }
  }
  static wrapMessageListener(e) {
    return (...t) => {
      e(t[0]);
    };
  }
  init() {
    if (!(this._connection == null || this._roomEngine == null || this._musicController != null)) {
      this._musicController = new HabboMusicController(this, this.events, this._roomEngine.events, this._connection);
      this._traxSampleManager = new TraxSampleManager(this, this.onSampleLoadError);
      this._furniSamplePlaybackManager = new FurniSamplePlaybackManager(this, this._roomEngine.events);
      this._r19899934b9bf68 = new TraxSamplePlaybackManager(this, this._roomEngine, this._connection);
      this._roomEngine.events.addEventListener?.(
        RoomEngineObjectPlaySoundEvent.PLAY_SOUND,
        this.onRoomEngineObjectPlaySound,
      );
      this._roomEngine.events.addEventListener?.(
        RoomEngineObjectPlaySoundEvent.PLAY_SOUND_AT_PITCH,
        this.onRoomEngineObjectPlaySound,
      );
      this._connection.addMessageEvent(
        new AccountPreferencesEvent(HabboSoundManagerFlash10.wrapMessageListener(this.onSoundSettingsEvent)),
      );
      this._connection.send(new GetSoundSettingsComposer());
    }
  }
  setMusicController(e) {
    this._musicController = e;
  }
  onTraxLoadComplete = __name((e) => {
    let t = e;
    if (this._loadingTraxSequencer != null) {
      this._loadingTraxSequencer.ready = true;
      this._musicController?.onSongLoaded(t.id);
      this._loadingTraxSequencer = null;
      this._loadingSongId = -1;
    }
  }, "onTraxLoadComplete");
  storeVolumeSetting() {
    if (this._connection != null) {
      this._connection.send(
        new SetSoundSettingsComposer(
          Math.floor(this._traxVolume * 100),
          Math.floor(this._furniVolume * 100),
          Math.floor(this._genericVolume * 100),
          Math.trunc(this._rdc9f11e338ebd1 * 100),
        ),
      );
    }
  }
  updateVolumeSetting(e, t, r, a = -1) {
    if (a >= 0) {
      this._rdc9f11e338ebd1 = Math.max(0, Math.min(1, a));
    }
    this._r19899934b9bf68?.updateVolume(this._muted ? 0 : this._rdc9f11e338ebd1);
    if (this._muted) {
      this._genericVolume = 0;
      this._furniVolume = 0;
      this._traxVolume = 0;
      this._musicController?.updateVolume(0);
      this._furniSamplePlaybackManager?.updateVolume(0);
    } else {
      this._genericVolume = e;
      this._furniVolume = t;
      this._traxVolume = r;
      this._musicController?.updateVolume(r);
      this._furniSamplePlaybackManager?.updateVolume(t);
    }
  }
  onSoundSettingsEvent = __name((e) => {
    let t = e;
    let r = ClassUtils.getParserAs(t, AccountPreferencesParser);
    if (r == null) return;
    let a = r.uiVolume;
    if (a === 1) {
      a = 100;
    }
    this.updateVolumeSetting(
      a / 100,
      r.furniVolume / 100,
      r.traxVolume / 100,
      r._r9d1c425126fae4 < 0 ? -1 : r._r9d1c425126fae4 / 100,
    );
  }, "onSoundSettingsEvent");
  loadNextSong() {
    if (this._loadingTraxSequencer == null && this._traxSongsToDownload.length > 0) {
      let e = this._traxSongsToDownload.getKey(0) ?? -1;
      let t = this._traxSongsToDownload.remove(e);
      if (t != null && !t.disposed) {
        this.validateSampleAvailability(t, true);
        if (t.ready) {
          this.events.dispatchEvent?.(new TraxSongLoadEvent(TraxSongLoadEvent.TRAX_LOAD_COMPLETE, e));
        } else {
          this._loadingTraxSequencer = t;
          this._loadingSongId = e;
        }
      }
    }
  }
  onRoomEngineObjectPlaySound = __name((e) => {
    let t = e;
    if (e.type === RoomEngineObjectPlaySoundEvent.PLAY_SOUND) {
      this.playSound(t.soundId);
    }
    if (e.type === RoomEngineObjectPlaySoundEvent.PLAY_SOUND_AT_PITCH) {
      this.playSoundAtPitch(t.soundId, t.pitch)?.disposeWhenComplete();
    }
  }, "onRoomEngineObjectPlaySound");
  update(e) {
    this._traxSampleManager?.update(e);
    this._r19899934b9bf68?.update();
    this.loadNextSong();
  }
  mute(e) {
    this._muted = e;
    this.updateVolumeSetting(this._genericVolume, this._furniVolume, this._traxVolume);
  }
  previewVolume(e, t, r, a = -1) {
    this.updateVolumeSetting(e, t, r, a);
  }
};
