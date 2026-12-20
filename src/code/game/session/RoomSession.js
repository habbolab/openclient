var RoomSession = class RoomSession {
  static {
    __name(this, "RoomSession");
  }
  static CHAT_LAG_THRESHOLD_MS = 2500;
  _connection = null;
  _roomId = 0;
  _password = "";
  _skipOpc = false;
  _roomResources = "";
  _openConnectionComposer = null;
  _state = RoomSessionEvent.CREATED;
  _userDataManager = new UserDataManager();
  _ownUserRoomId = -1;
  _isRoomOwner = false;
  _roomControllerLevel = RoomControllerLevelEnum.NOT_CONTROLLER;
  _playTestMode = false;
  _tradeMode = RoomTradingLevelEnum.NO_TRADING;
  _isGuildRoom = false;
  _isSpectatorMode = false;
  isHanditemControlBlocked = false;
  _arePetsAllowed = false;
  _doorMode = 0;
  _chatSendTimes = new HabboMap();
  _chatTrackingId = 0;
  _habboTracking = null;
  _isUserDecorating = false;
  _isGameSession = false;
  _isNuxNotComplete = false;
  _roomModerationSettings = null;
  set connection(connection) {
    if (connection != null) {
      this._connection = connection;
      if (this._userDataManager != null) {
        this._userDataManager.connection = connection;
      }
    }
  }
  get roomId() {
    return this._roomId;
  }
  set roomId(roomId) {
    this._roomId = roomId;
  }
  get roomPassword() {
    return this._password;
  }
  set roomPassword(password) {
    this._password = password;
  }
  get roomResources() {
    return this._roomResources;
  }
  set roomResources(roomResources) {
    this._roomResources = roomResources;
  }
  get openConnectionComposer() {
    return this._openConnectionComposer;
  }
  set openConnectionComposer(openConnectionComposer) {
    this._openConnectionComposer = openConnectionComposer;
  }
  get state() {
    return this._state;
  }
  get habboTracking() {
    return this._habboTracking;
  }
  set habboTracking(habboTracking) {
    this._habboTracking = habboTracking;
  }
  get isGameSession() {
    return this._isGameSession;
  }
  set isGameSession(isGameSession) {
    this._isGameSession = isGameSession;
  }
  get roomModerationSettings() {
    return this._roomModerationSettings;
  }
  set roomModerationSettings(roomModerationSettings) {
    this._roomModerationSettings = roomModerationSettings;
  }
  get playTestMode() {
    return this._playTestMode;
  }
  set playTestMode(playTestMode) {
    this._playTestMode = playTestMode;
  }
  get userDataManager() {
    return this._userDataManager;
  }
  get ownUserRoomId() {
    return this._ownUserRoomId;
  }
  set ownUserRoomId(ownUserRoomId) {
    this._ownUserRoomId = ownUserRoomId;
  }
  get isRoomOwner() {
    return this._isRoomOwner;
  }
  set isRoomOwner(isRoomOwner) {
    this._isRoomOwner = isRoomOwner;
  }
  get tradeMode() {
    return this._tradeMode;
  }
  set tradeMode(tradeMode) {
    this._tradeMode = tradeMode;
  }
  get isGuildRoom() {
    return this._isGuildRoom;
  }
  set isGuildRoom(isGuildRoom) {
    this._isGuildRoom = isGuildRoom;
  }
  get doorMode() {
    return this._doorMode;
  }
  set doorMode(doorMode) {
    this._doorMode = doorMode;
  }
  get isSpectatorMode() {
    return this._isSpectatorMode;
  }
  set isSpectatorMode(isSpectatorMode) {
    this._isSpectatorMode = isSpectatorMode;
  }
  get arePetsAllowed() {
    return this._arePetsAllowed;
  }
  set arePetsAllowed(arePetsAllowed) {
    this._arePetsAllowed = arePetsAllowed;
  }
  get areBotsAllowed() {
    return this._isRoomOwner;
  }
  get isUserDecorating() {
    return this._isUserDecorating;
  }
  set isUserDecorating(isUserDecorating) {
    this._isUserDecorating = isUserDecorating;
  }
  get isNuxNotComplete() {
    return this._isNuxNotComplete;
  }
  set isNuxNotComplete(isNuxNotComplete) {
    this._isNuxNotComplete = isNuxNotComplete;
  }
  set skipOpc(skipOpc) {
    this._skipOpc = skipOpc;
  }
  dispose() {
    this._connection = null;
    this._userDataManager?.dispose();
    this._userDataManager = null;
    this._chatSendTimes.dispose();
    this._openConnectionComposer?.dispose();
    this._openConnectionComposer = null;
    this._roomModerationSettings = null;
  }
  trackEventLogOncePerSession(e, t, r) {
    this._habboTracking?.trackEventLogOncePerSession(e, t, r);
  }
  start() {
    return this._state !== RoomSessionEvent.CREATED || this._connection == null
      ? false
      : ((this._state = RoomSessionEvent.STARTED),
        this._skipOpc
          ? true
          : this._openConnectionComposer != null
            ? this.sendPredefinedOpenConnection()
            : this.sendOpenFlatConnectionMessage());
  }
  reset(roomId) {
    this._ownUserRoomId = -1;
    this._userDataManager?._r3cc072a2aaaf13();
    if (roomId !== this._roomId) {
      this._roomId = roomId;
      this.isHanditemControlBlocked = false;
      this._isRoomOwner = false;
      this._roomControllerLevel = RoomControllerLevelEnum.NOT_CONTROLLER;
      this._tradeMode = RoomTradingLevelEnum.NO_TRADING;
      this._isSpectatorMode = false;
    }
  }
  sendOpenFlatConnectionMessage() {
    return this._connection == null
      ? false
      : (this._connection.send(new OpenFlatConnectionMessageComposer(this._roomId, this._password)), true);
  }
  sendPredefinedOpenConnection() {
    return this._connection == null || this._openConnectionComposer == null
      ? false
      : (this._connection.send(this._openConnectionComposer), (this._openConnectionComposer = null), true);
  }
  sendChatMessage(e, t = 0) {
    if (this._connection != null) {
      if (this._isGameSession) {
        this._connection.send(new Game2GameChatMessageComposer(e));
        return;
      }
      e = e.replace(/&#[0-9]+;/g, "");
      this._connection.send(new ChatMessageComposer(e, t, this._chatTrackingId));
      this._chatSendTimes.add(this._chatTrackingId, getTimer());
      this._chatTrackingId++;
    }
  }
  sendChangeMottoMessage(e) {
    this._connection?.send(new ChangeMottoMessageComposer(e));
  }
  receivedChatWithTrackingId(e) {
    let t = this._chatSendTimes.remove(e);
    if (t != null) {
      let timer = getTimer();
      if (timer - t > RoomSession.CHAT_LAG_THRESHOLD_MS) {
        this._habboTracking?.chatLagDetected(timer);
      }
    }
  }
  sendShoutMessage(e, t = 0) {
    this._connection?.send(new ShoutMessageComposer(e, t));
  }
  sendWhisperMessage(e, t, r = 0) {
    this._connection?.send(new WhisperMessageComposer(e, t, r));
  }
  sendChatTypingMessage(e) {
    if (this._connection != null) {
      this._connection.send(e ? new StartTypingMessageComposer() : new CancelTypingMessageComposer());
    }
  }
  sendAvatarExpressionMessage(e) {
    this._connection?.send(new AvatarExpressionMessageComposer(e));
  }
  sendSignMessage(e) {
    if (e >= 0 && e <= 17) {
      this._connection?.send(new SignMessageComposer(e));
    }
  }
  sendDanceMessage(e) {
    this._connection?.send(new DanceMessageComposer(e));
  }
  sendChangePostureMessage(e) {
    this._connection?.send(new ChangePostureMessageComposer(e));
  }
  sendCreditFurniRedeemMessage(e) {
    this._connection?.send(new CreditFurniRedeemMessageComposer(e));
  }
  sendPresentOpenMessage(e) {
    this._connection?.send(new PresentOpenMessageComposer(e));
  }
  sendOpenPetPackageMessage(e, t) {
    this._connection?.send(new OpenPetPackageMessageComposer(e, t));
  }
  sendRoomDimmerGetPresetsMessage(e) {
    this._connection?.send(new RoomDimmerGetPresetsMessageComposer(e));
  }
  sendRoomDimmerSavePresetMessage(e, t, r, a, s, o, d = false) {
    let c = `000000${r.toString(16).toUpperCase()}`;
    let f = `#${c.substring(c.length - 6)}`;
    this._connection?.send(new RoomDimmerSavePresetMessageComposer(e, t, f, a, s, o, d));
  }
  sendRoomDimmerChangeStateMessage(e) {
    this._connection?.send(new RoomDimmerChangeStateMessageComposer(e));
  }
  sendConversionPoint(e, t, r, a = null, s = 0) {
    this._connection?.send(new EventLogMessageComposer(e, t, r, a ?? void 0, s));
  }
  sendPollStartMessage(e) {
    this._connection?.send(new PollStartComposer(e));
  }
  sendPollRejectMessage(e) {
    this._connection?.send(new PollRejectComposer(e));
  }
  sendPollAnswerMessage(e, t, r) {
    this._connection?.send(new PollAnswerComposer(e, t, r));
  }
  sendPeerUsersClassificationMessage(e) {
    this._connection?.send(new PeerUsersClassificationMessageComposer(e));
  }
  sendRoomUsersClassificationMessage(e) {
    this._connection?.send(new RoomUsersClassificationMessageComposer(e));
  }
  sendVisitFlatMessage(e) {
    this._connection?.send(new OpenFlatConnectionMessageComposer(e));
  }
  sendVisitUserMessage(e) {
    this._connection?.send(new VisitUserMessageComposer(e));
  }
  ambassadorAlert(e) {
    this._connection?.send(new AmbassadorAlertMessageComposer(e));
  }
  kickUser(e) {
    this._connection?.send(new KickUserMessageComposer(e));
  }
  banUserWithDuration(e, t) {
    this._connection?.send(new BanUserWithDurationMessageComposer(e, t, this.roomId));
  }
  muteUser(e, t) {
    this._connection?.send(new MuteUserMessageComposer(e, t, this.roomId));
  }
  unmuteUser(e) {
    this._connection?.send(new UnmuteUserMessageComposer(e, this.roomId));
  }
  assignRights(e) {
    this._connection?.send(new AssignRightsMessageComposer(e));
  }
  removeRights(e) {
    this._connection?.send(new RemoveRightsMessageComposer([e]));
  }
  letUserIn(e, t) {
    this._connection?.send(new LetUserInMessageComposer(e, t));
  }
  pickUpPet(e) {
    this._connection?.send(new RemovePetFromFlatMessageComposer(e));
  }
  mountPet(e) {
    this._connection?.send(new MountPetMessageComposer(e, true));
  }
  togglePetRidingPermission(e) {
    this._connection?.send(new TogglePetRidingPermissionMessageComposer(e));
  }
  togglePetBreedingPermission(e) {
    this._connection?.send(new TogglePetBreedingPermissionMessageComposer(e));
  }
  dismountPet(e) {
    this._connection?.send(new MountPetMessageComposer(e, false));
  }
  removeSaddleFromPet(e) {
    this._connection?.send(new RemoveSaddleFromPetMessageComposer(e));
  }
  harvestPet(e) {
    this._connection?.send(new HarvestPetMessageComposer(e));
  }
  compostPlant(e) {
    this._connection?.send(new CompostPlantMessageComposer(e));
  }
  requestPetCommands(e) {
    this._connection?.send(new GetPetCommandsMessageComposer(e));
  }
  useProductForPet(e, t) {
    this._connection?.send(new CustomizePetWithFurniComposer(e, t));
  }
  plantSeed(e) {
    this._connection?.send(new UseFurnitureMessageComposer(e));
  }
  sendScriptProceed() {
    this._connection?.send(new NewUserExperienceScriptProceedComposer());
  }
  quit() {
    this._connection?.send(new QuitMessageComposer());
  }
  changeQueue(e) {
    this._connection?.send(new ChangeQueueMessageComposer(e));
  }
  sendUpdateClothingChangeFurniture(e, t, r) {
    if (this._connection == null) return;
    let setClothingChangeDataMessageComposer = new SetClothingChangeDataMessageComposer(e, t, r);
    this._connection.send(setClothingChangeDataMessageComposer);
    setClothingChangeDataMessageComposer.dispose();
  }
  get roomControllerLevel() {
    return this._playTestMode ? RoomControllerLevelEnum.NOT_CONTROLLER : this._roomControllerLevel;
  }
  set roomControllerLevel(e) {
    this._roomControllerLevel =
      e >= RoomControllerLevelEnum.NOT_CONTROLLER && e <= RoomControllerLevelEnum.MODERATOR
        ? e
        : RoomControllerLevelEnum.NOT_CONTROLLER;
  }
  get isPrivateRoom() {
    return true;
  }
  get isNoobRoom() {
    return this._doorMode === RoomSettingsData.DOORMODE_NOOBS_ONLY;
  }
};
