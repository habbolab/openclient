var HabboSoundManagerFlash10 = class HabboSoundManagerFlash10 extends Component {
  static {
    __name(this, "HabboSoundManagerFlash10");
  }
  _communication = null;
  _connection = null;
  _roomEngine = null;
  _notifications = null;
  _genericVolume = 0;
  _masterVolume = 1;
  _traxSamplePlaybackManager = null;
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
  get masterVolume() {
    return this._masterVolume;
  }
  set masterVolume(volume) {
    this.updateVolumeSetting(this._genericVolume, this._furniVolume, this._traxVolume, volume);
    this.storeVolumeSetting();
  }
  playTraxSample(sampleId) {
    return this._traxSamplePlaybackManager?.playSample(sampleId) ?? null;
  }
  get genericVolume() {
    return this._genericVolume;
  }
  set genericVolume(volume) {
    this.updateVolumeSetting(volume, this._furniVolume, this._traxVolume);
    this.storeVolumeSetting();
  }
  get traxVolume() {
    return this._traxVolume;
  }
  set traxVolume(volume) {
    this.updateVolumeSetting(this._genericVolume, this._furniVolume, volume);
    this.storeVolumeSetting();
  }
  get furniVolume() {
    return this._furniVolume;
  }
  set furniVolume(volume) {
    this.updateVolumeSetting(this._genericVolume, volume, this._traxVolume);
    this.storeVolumeSetting();
  }
  get loadingSongId() {
    return this._loadingSongId;
  }
  constructor(context, flags = 0, assetLibraryCollection = null, queueInterfaces = true) {
    super(context, flags, assetLibraryCollection);
    if (queueInterfaces) {
      this.queueInterface(new IIDHabboCommunicationManager(), (...args) => {
        this.onCommunicationManagerReady(args[0], args[1]);
      });
      this.queueInterface(new IIDRoomEngine(), (...args) => {
        this.onRoomEngineReady(args[0], args[1]);
      });
      this.queueInterface(new IIDHabboNotifications(), (...args) => {
        this.onNotificationsReady(args[0], args[1]);
      });
    }
    this.events.addEventListener?.(TraxSongLoadEvent.TRAX_LOAD_COMPLETE, this.onTraxLoadComplete);
    this.registerUpdateReceiver(this, 1);
  }
  dispose() {
    this._traxSamplePlaybackManager?.dispose();
    this._traxSamplePlaybackManager = null;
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
  playSound(soundId, loopCount = 0) {
    let timer = getTimer();
    let value = this._lastPlayTimes.getValue(soundId);
    if (value != null && timer - value <= 200) return;
    let sound = this._genericSamples.getValue(soundId);
    if (sound == null) {
      let soundBySoundId = this.getSoundBySoundId(soundId);
      if (soundBySoundId != null) {
        sound = new HabboSoundBase(soundBySoundId, loopCount);
        this._genericSamples.add(soundId, sound);
      }
    }
    if (sound != null) {
      sound.volume = this._genericVolume;
      this._lastPlayTimes.remove(soundId);
      this._lastPlayTimes.add(soundId, timer);
      sound.play();
    }
  }
  playSoundAtPitch(soundId, pitch) {
    let soundBySoundId = this.getSoundBySoundId(soundId);
    if (soundBySoundId == null) return null;
    let habboSoundWithPitch = new HabboSoundWithPitch(soundBySoundId, pitch);
    habboSoundWithPitch.volume = this._genericVolume;
    habboSoundWithPitch.play();
    return habboSoundWithPitch;
  }
  stopSound(soundId) {
    this._genericSamples.getValue(soundId)?.stop();
  }
  onSampleLoadError = __name(() => {
    this._loadingSongId = -1;
    this._loadingTraxSequencer = null;
  }, "onSampleLoadError");
  getSoundBySoundId(soundId) {
    let assetName = "";
    switch (soundId) {
      case HabboSoundTypesEnum.SOUND_CALL_FOR_HELP:
        assetName = "sound_call_for_help";
        break;
      case HabboSoundTypesEnum.SOUND_GUIDE_INVITATION:
        assetName = "sound_guide_received_invitation";
        break;
      case HabboSoundTypesEnum.SOUND_GUIDE_REQUEST:
        assetName = "sound_guide_help_requested";
        break;
      case HabboSoundTypesEnum.SOUND_MESSAGE_RECEIVED:
        assetName = "sound_console_new_message";
        break;
      case HabboSoundTypesEnum.SOUND_MESSAGE_SENT:
        assetName = "sound_console_message_sent";
        break;
      case HabboSoundTypesEnum.SOUND_DUCKET_BALANCE:
        assetName = "sound_catalogue_duckets";
        break;
      case HabboSoundTypesEnum.SOUND_CREDIT_BALANCE:
        assetName = "sound_catalogue_cash";
        break;
      case HabboSoundTypesEnum.SOUND_RESPECT:
        assetName = "sound_respect_received";
        break;
      case HabboSoundTypesEnum.CAMERA_SHUTTER:
        assetName = "sound_camera_shutter";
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
        assetName = soundId;
        break;
      default:
        return null;
    }
    return this.getSoundByAssetName(assetName);
  }
  getSoundByAssetName(assetName) {
    return this.assets.getAssetByName(assetName)?.content ?? null;
  }
  loadTraxSong(loadingSongId, songData) {
    if (this._loadingTraxSequencer != null) return this.addTraxSongForDownload(loadingSongId, songData);
    let traxInstance = this.createTraxInstance(loadingSongId, songData);
    if (!traxInstance.ready) {
      this._loadingTraxSequencer = traxInstance;
      this._loadingSongId = loadingSongId;
    }
    return traxInstance;
  }
  addTraxSongForDownload(songId, songData) {
    let traxInstance = this.createTraxInstance(songId, songData, false);
    if (!traxInstance.ready) {
      this._traxSongsToDownload.add(songId, traxInstance);
    }
    return traxInstance;
  }
  createTraxInstance(songId, songData, loadMissingSamples = true) {
    let traxData = new TraxData(songData);
    let traxSequencer = new TraxSequencer(
      songId,
      traxData,
      this._traxSampleManager?.traxSamples ?? new HabboMap(),
      this.events,
    );
    traxSequencer.volume = this._genericVolume;
    this.validateSampleAvailability(traxSequencer, loadMissingSamples);
    return traxSequencer;
  }
  validateSampleAvailability(traxSequencer, loadMissingSamples) {
    let sampleIds = traxSequencer.traxData.getSampleIds();
    let missingSamples = false;
    for (let sampleId of sampleIds)
      if (this._traxSampleManager?.traxSamples.getValue(sampleId) == null) {
        if (loadMissingSamples) {
          this._traxSampleManager?.loadSample(sampleId);
        }
        missingSamples = true;
      }
    traxSequencer.ready = !missingSamples;
  }
  notifyPlayedSong(songName, songAuthor) {
    this._notifications?.addSongPlayingNotification(songName, songAuthor);
  }
  onCommunicationManagerReady = __name((iid = null, communication = null) => {
    if (communication != null) {
      this._communication = communication;
      let connection = this._communication.connection;
      if (connection != null) {
        this.onConnectionReady(connection);
        this.init();
      }
    }
  }, "onCommunicationManagerReady");
  onRoomEngineReady = __name((iid = null, roomEngine = null) => {
    if (roomEngine != null) {
      this._roomEngine = roomEngine;
      this.init();
    }
  }, "onRoomEngineReady");
  onNotificationsReady = __name((iid = null, notifications = null) => {
    if (notifications != null) {
      this._notifications = notifications;
    }
  }, "onNotificationsReady");
  onConnectionReady(connection) {
    if (!this.disposed) {
      this._connection = connection;
      this.init();
    }
  }
  static wrapMessageListener(listener) {
    return (...args) => {
      listener(args[0]);
    };
  }
  init() {
    if (!(this._connection == null || this._roomEngine == null || this._musicController != null)) {
      this._musicController = new HabboMusicController(this, this.events, this._roomEngine.events, this._connection);
      this._traxSampleManager = new TraxSampleManager(this, this.onSampleLoadError);
      this._furniSamplePlaybackManager = new FurniSamplePlaybackManager(this, this._roomEngine.events);
      this._traxSamplePlaybackManager = new TraxSamplePlaybackManager(this, this._roomEngine, this._connection);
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
  setMusicController(musicController) {
    this._musicController = musicController;
  }
  onTraxLoadComplete = __name((event) => {
    let traxLoadEvent = event;
    if (this._loadingTraxSequencer != null) {
      this._loadingTraxSequencer.ready = true;
      this._musicController?.onSongLoaded(traxLoadEvent.id);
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
          Math.trunc(this._masterVolume * 100),
        ),
      );
    }
  }
  updateVolumeSetting(genericVolume, furniVolume, traxVolume, masterVolume = -1) {
    if (masterVolume >= 0) {
      this._masterVolume = Math.max(0, Math.min(1, masterVolume));
    }
    this._traxSamplePlaybackManager?.updateVolume(this._muted ? 0 : this._masterVolume);
    if (this._muted) {
      this._genericVolume = 0;
      this._furniVolume = 0;
      this._traxVolume = 0;
      this._musicController?.updateVolume(0);
      this._furniSamplePlaybackManager?.updateVolume(0);
    } else {
      this._genericVolume = genericVolume;
      this._furniVolume = furniVolume;
      this._traxVolume = traxVolume;
      this._musicController?.updateVolume(traxVolume);
      this._furniSamplePlaybackManager?.updateVolume(furniVolume);
    }
  }
  onSoundSettingsEvent = __name((event) => {
    let messageEvent = event;
    let parser = ClassUtils.getParserAs(messageEvent, AccountPreferencesParser);
    if (parser == null) return;
    let uiVolume = parser.uiVolume;
    if (uiVolume === 1) {
      uiVolume = 100;
    }
    this.updateVolumeSetting(
      uiVolume / 100,
      parser.furniVolume / 100,
      parser.traxVolume / 100,
      parser.masterVolume < 0 ? -1 : parser.masterVolume / 100,
    );
  }, "onSoundSettingsEvent");
  loadNextSong() {
    if (this._loadingTraxSequencer == null && this._traxSongsToDownload.length > 0) {
      let key = this._traxSongsToDownload.getKey(0) ?? -1;
      let traxSequencer = this._traxSongsToDownload.remove(key);
      if (traxSequencer != null && !traxSequencer.disposed) {
        this.validateSampleAvailability(traxSequencer, true);
        if (traxSequencer.ready) {
          this.events.dispatchEvent?.(new TraxSongLoadEvent(TraxSongLoadEvent.TRAX_LOAD_COMPLETE, key));
        } else {
          this._loadingTraxSequencer = traxSequencer;
          this._loadingSongId = key;
        }
      }
    }
  }
  onRoomEngineObjectPlaySound = __name((event) => {
    let playSoundEvent = event;
    if (event.type === RoomEngineObjectPlaySoundEvent.PLAY_SOUND) {
      this.playSound(playSoundEvent.soundId);
    }
    if (event.type === RoomEngineObjectPlaySoundEvent.PLAY_SOUND_AT_PITCH) {
      this.playSoundAtPitch(playSoundEvent.soundId, playSoundEvent.pitch)?.disposeWhenComplete();
    }
  }, "onRoomEngineObjectPlaySound");
  update(deltaTime) {
    this._traxSampleManager?.update(deltaTime);
    this._traxSamplePlaybackManager?.update();
    this.loadNextSong();
  }
  mute(muted) {
    this._muted = muted;
    this.updateVolumeSetting(this._genericVolume, this._furniVolume, this._traxVolume);
  }
  previewVolume(genericVolume, furniVolume, traxVolume, masterVolume = -1) {
    this.updateVolumeSetting(genericVolume, furniVolume, traxVolume, masterVolume);
  }
};
