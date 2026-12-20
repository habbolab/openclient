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
  trackEventLogOncePerSession(category, type, action) {
    this._habboTracking?.trackEventLogOncePerSession(category, type, action);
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
  sendChatMessage(text, styleId = 0) {
    if (this._connection != null) {
      if (this._isGameSession) {
        this._connection.send(new Game2GameChatMessageComposer(text));
        return;
      }
      text = text.replace(/&#[0-9]+;/g, "");
      this._connection.send(new ChatMessageComposer(text, styleId, this._chatTrackingId));
      this._chatSendTimes.add(this._chatTrackingId, getTimer());
      this._chatTrackingId++;
    }
  }
  sendChangeMottoMessage(motto) {
    this._connection?.send(new ChangeMottoMessageComposer(motto));
  }
  receivedChatWithTrackingId(chatTrackingId) {
    let sendTime = this._chatSendTimes.remove(chatTrackingId);
    if (sendTime != null) {
      let timer = getTimer();
      if (timer - sendTime > RoomSession.CHAT_LAG_THRESHOLD_MS) {
        this._habboTracking?.chatLagDetected(timer);
      }
    }
  }
  sendShoutMessage(text, styleId = 0) {
    this._connection?.send(new ShoutMessageComposer(text, styleId));
  }
  sendWhisperMessage(recipientName, text, styleId = 0) {
    this._connection?.send(new WhisperMessageComposer(recipientName, text, styleId));
  }
  sendChatTypingMessage(isTyping) {
    if (this._connection != null) {
      this._connection.send(isTyping ? new StartTypingMessageComposer() : new CancelTypingMessageComposer());
    }
  }
  sendAvatarExpressionMessage(typeCode) {
    this._connection?.send(new AvatarExpressionMessageComposer(typeCode));
  }
  sendSignMessage(signId) {
    if (signId >= 0 && signId <= 17) {
      this._connection?.send(new SignMessageComposer(signId));
    }
  }
  sendDanceMessage(style) {
    this._connection?.send(new DanceMessageComposer(style));
  }
  sendChangePostureMessage(posture) {
    this._connection?.send(new ChangePostureMessageComposer(posture));
  }
  sendCreditFurniRedeemMessage(objectId) {
    this._connection?.send(new CreditFurniRedeemMessageComposer(objectId));
  }
  sendPresentOpenMessage(objectId) {
    this._connection?.send(new PresentOpenMessageComposer(objectId));
  }
  sendOpenPetPackageMessage(objectId, petName) {
    this._connection?.send(new OpenPetPackageMessageComposer(objectId, petName));
  }
  sendRoomDimmerGetPresetsMessage(objectId) {
    this._connection?.send(new RoomDimmerGetPresetsMessageComposer(objectId));
  }
  sendRoomDimmerSavePresetMessage(
    presetNumber,
    effectTypeId,
    presetColor,
    presetBrightness,
    applyPreset,
    objectId,
    lighting = false,
  ) {
    let paddedHexColor = `000000${presetColor.toString(16).toUpperCase()}`;
    let hexColor = `#${paddedHexColor.substring(paddedHexColor.length - 6)}`;
    this._connection?.send(
      new RoomDimmerSavePresetMessageComposer(
        presetNumber,
        effectTypeId,
        hexColor,
        presetBrightness,
        applyPreset,
        objectId,
        lighting,
      ),
    );
  }
  sendRoomDimmerChangeStateMessage(objectId) {
    this._connection?.send(new RoomDimmerChangeStateMessageComposer(objectId));
  }
  sendConversionPoint(category, type, action, extraString = null, extraInt = 0) {
    this._connection?.send(new EventLogMessageComposer(category, type, action, extraString ?? void 0, extraInt));
  }
  sendPollStartMessage(pollId) {
    this._connection?.send(new PollStartComposer(pollId));
  }
  sendPollRejectMessage(pollId) {
    this._connection?.send(new PollRejectComposer(pollId));
  }
  sendPollAnswerMessage(pollId, questionId, answers) {
    this._connection?.send(new PollAnswerComposer(pollId, questionId, answers));
  }
  sendPeerUsersClassificationMessage(classificationData) {
    this._connection?.send(new PeerUsersClassificationMessageComposer(classificationData));
  }
  sendRoomUsersClassificationMessage(classificationData) {
    this._connection?.send(new RoomUsersClassificationMessageComposer(classificationData));
  }
  sendVisitFlatMessage(roomId) {
    this._connection?.send(new OpenFlatConnectionMessageComposer(roomId));
  }
  sendVisitUserMessage(username) {
    this._connection?.send(new VisitUserMessageComposer(username));
  }
  ambassadorAlert(userId) {
    this._connection?.send(new AmbassadorAlertMessageComposer(userId));
  }
  kickUser(userId) {
    this._connection?.send(new KickUserMessageComposer(userId));
  }
  banUserWithDuration(userId, banType) {
    this._connection?.send(new BanUserWithDurationMessageComposer(userId, banType, this.roomId));
  }
  muteUser(userId, muteMinutes) {
    this._connection?.send(new MuteUserMessageComposer(userId, muteMinutes, this.roomId));
  }
  unmuteUser(userId) {
    this._connection?.send(new UnmuteUserMessageComposer(userId, this.roomId));
  }
  assignRights(userId) {
    this._connection?.send(new AssignRightsMessageComposer(userId));
  }
  removeRights(userId) {
    this._connection?.send(new RemoveRightsMessageComposer([userId]));
  }
  letUserIn(userName, canEnter) {
    this._connection?.send(new LetUserInMessageComposer(userName, canEnter));
  }
  pickUpPet(petId) {
    this._connection?.send(new RemovePetFromFlatMessageComposer(petId));
  }
  mountPet(petId) {
    this._connection?.send(new MountPetMessageComposer(petId, true));
  }
  togglePetRidingPermission(petId) {
    this._connection?.send(new TogglePetRidingPermissionMessageComposer(petId));
  }
  togglePetBreedingPermission(petId) {
    this._connection?.send(new TogglePetBreedingPermissionMessageComposer(petId));
  }
  dismountPet(petId) {
    this._connection?.send(new MountPetMessageComposer(petId, false));
  }
  removeSaddleFromPet(petId) {
    this._connection?.send(new RemoveSaddleFromPetMessageComposer(petId));
  }
  harvestPet(petId) {
    this._connection?.send(new HarvestPetMessageComposer(petId));
  }
  compostPlant(petId) {
    this._connection?.send(new CompostPlantMessageComposer(petId));
  }
  requestPetCommands(petId) {
    this._connection?.send(new GetPetCommandsMessageComposer(petId));
  }
  useProductForPet(roomObjectId, petId) {
    this._connection?.send(new CustomizePetWithFurniComposer(roomObjectId, petId));
  }
  plantSeed(objectId) {
    this._connection?.send(new UseFurnitureMessageComposer(objectId));
  }
  sendScriptProceed() {
    this._connection?.send(new NewUserExperienceScriptProceedComposer());
  }
  quit() {
    this._connection?.send(new QuitMessageComposer());
  }
  changeQueue(targetQueue) {
    this._connection?.send(new ChangeQueueMessageComposer(targetQueue));
  }
  sendUpdateClothingChangeFurniture(objectId, gender, clothingFigure) {
    if (this._connection == null) return;
    let setClothingChangeDataMessageComposer = new SetClothingChangeDataMessageComposer(
      objectId,
      gender,
      clothingFigure,
    );
    this._connection.send(setClothingChangeDataMessageComposer);
    setClothingChangeDataMessageComposer.dispose();
  }
  get roomControllerLevel() {
    return this._playTestMode ? RoomControllerLevelEnum.NOT_CONTROLLER : this._roomControllerLevel;
  }
  set roomControllerLevel(roomControllerLevel) {
    this._roomControllerLevel =
      roomControllerLevel >= RoomControllerLevelEnum.NOT_CONTROLLER &&
      roomControllerLevel <= RoomControllerLevelEnum.MODERATOR
        ? roomControllerLevel
        : RoomControllerLevelEnum.NOT_CONTROLLER;
  }
  get isPrivateRoom() {
    return true;
  }
  get isNoobRoom() {
    return this._doorMode === RoomSettingsData.DOORMODE_NOOBS_ONLY;
  }
};
