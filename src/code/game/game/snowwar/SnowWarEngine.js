var SnowWarEngine = class SnowWarEngine extends Component {
  constructor(gameManager, context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
    this._gameManager = gameManager;
    this.queueInterface(new IIDHabboWindowManager(), this.onWindowManagerReady);
    this.queueInterface(new IIDHabboCommunicationManager(), this.onHabboCommunicationReady);
    this.queueInterface(new IIDHabboConfigurationManager(), this.onConfigurationReady);
    this.queueInterface(new IIDHabboLocalizationManager(), this.onLocalizationManagerReady);
    this.queueInterface(new IIDHabboRoomSessionManager(), this.onRoomSessionManagerReady);
    this.queueInterface(new IIDSessionDataManager(), this.onSessionDataManagerReady);
    this.queueInterface(new IIDAvatarRenderManager(), this.onAvatarRenderedReady);
    this.queueInterface(new IIDRoomEngine(), this.onRoomEngineReady);
    this.queueInterface(new IIDHabboSoundManager(), this.onSoundManagerReady);
    this.queueInterface(new IIDHabboRoomUI(), this.onRoomUIReady);
    this.queueInterface(new IIDHabboCatalog(), this.onCatalogReady);
    this.queueInterface(new IIDHabboHelp(), this.onHabboHelpReady);
    this.queueInterface(new IIDHabboFriendList(), this.onFriendListReady);
    this.queueInterface(new IIDHabboGroupsManager(), this.onGroupsManagerReady);
    this._gamesMainViewController = new GamesMainViewController(this);
  }
  static {
    __name(this, "SnowWarEngine");
  }
  static GHOST_CHECKSUM_TURNS_TO_CHECK = 3;
  static GET_SNOWWAR_TOKENS = "GET_SNOWWAR_TOKENS";
  static GET_SNOWWAR_TOKENS2 = "GET_SNOWWAR_TOKENS2";
  static GET_SNOWWAR_TOKENS3 = "GET_SNOWWAR_TOKENS3";
  static STATE_INACTIVE = 0;
  static STATE_GAME_STARTING = 1;
  static STATE_STAGE_LOADING = 2;
  static STATE_STAGE_STARTING = 3;
  static STATE_STAGE_RUNNING = 4;
  static STATE_STAGE_ENDING = 5;
  static STATE_GAME_OVER = 6;
  static STATE_REJOIN_GAME = 7;
  static _sharedSoundManager = null;
  _communication = null;
  _windowManager = null;
  _configuration = null;
  _localization = null;
  _sessionDataManager = null;
  _roomSessionManager = null;
  _avatarManager = null;
  _groupsManager = null;
  _roomEngine = null;
  _roomUI = null;
  _catalog = null;
  _soundManager = null;
  _habboHelp = null;
  _friendList = null;
  _incomingMessages = null;
  _gameArena = null;
  _gameArenaView = null;
  _players = new Map();
  _serverChecksums = new HabboMap();
  _gameState = SnowWarEngine.STATE_INACTIVE;
  _forceFullStatusRequest = false;
  _hasUnlimitedGames = false;
  _freeGamesLeft = 0;
  _deathMatchEnabled = false;
  _cooperativeEnabled = false;
  _gameMode = 0;
  _snowmanOutcome = 0;
  _roomBeforeGame = -1;
  _gamesPlayed = -1;
  _ownId = 0;
  _timeSinceLastUpdate = 0;
  _currentSubTurn = 0;
  _targetSubTurn = 0;
  _lastServerTurn = 0;
  _waitingForFullStatus = false;
  _stageLength = 0;
  _gamePromoted = false;
  _isGhostEnabled = false;
  _isGhostVisualizationEnabled = false;
  _ghostImmediateEnabled = false;
  _snowWarAlert = null;
  _gamesMainViewController;
  _gameLoadingView = null;
  _gameEndingView = null;
  _leaderboardView = null;
  _rematchWaitState = false;
  dispose() {
    if (!this.disposed) {
      if (this._communication != null) {
        this._communication.release(new IIDHabboCommunicationManager());
        this._communication = null;
      }
      if (this._windowManager != null) {
        this._windowManager.release(new IIDHabboWindowManager());
        this._windowManager = null;
      }
      if (this._configuration != null) {
        this._configuration.release(new IIDHabboConfigurationManager());
        this._configuration = null;
      }
      if (this._localization != null) {
        this._localization.release(new IIDHabboLocalizationManager());
        this._localization = null;
      }
      if (this._roomSessionManager != null) {
        this._roomSessionManager.release(new IIDHabboRoomSessionManager());
        this._roomSessionManager = null;
      }
      if (this._sessionDataManager != null) {
        this._sessionDataManager.release(new IIDSessionDataManager());
        this._sessionDataManager = null;
      }
      if (this._roomEngine != null) {
        this._roomEngine.events.removeEventListener?.(
          RoomEngineEvent.ROOM_OBJECTS_INITIALIZED,
          this.onRoomObjectsInitialized,
        );
        this._roomEngine.release(new IIDRoomEngine());
        this._roomEngine = null;
      }
      if (this._soundManager != null) {
        this._soundManager.release(new IIDHabboSoundManager());
        this._soundManager = null;
      }
      SnowWarEngine._sharedSoundManager = null;
      if (this._habboHelp != null) {
        this._habboHelp.release(new IIDHabboHelp());
        this._habboHelp = null;
      }
      if (this._avatarManager != null) {
        this._avatarManager.events?.removeEventListener?.(AvatarRenderEvent.AVATAR_RENDER_READY, this.onAvatarReady);
        this._avatarManager.release(new IIDAvatarRenderManager());
        this._avatarManager = null;
      }
      if (this._groupsManager != null) {
        this._groupsManager.release(new IIDHabboGroupsManager());
        this._groupsManager = null;
      }
      if (this._roomUI != null) {
        this._roomUI.release(new IIDHabboRoomUI());
        this._roomUI = null;
      }
      if (this._catalog != null) {
        this._catalog.release(new IIDHabboCatalog());
        this._catalog = null;
      }
      if (this._friendList != null) {
        this._friendList.release(new IIDHabboFriendList());
        this._friendList = null;
      }
      this._incomingMessages?.dispose();
      this._incomingMessages = null;
      this._gameArena?.dispose();
      this._gameArena = null;
      this._gameArenaView?.dispose();
      this._gameArenaView = null;
      this.disposeLoadingView();
      this._gameEndingView?.dispose();
      this._gameEndingView = null;
      this._players.clear();
      this._serverChecksums.dispose();
      this._serverChecksums = new HabboMap();
      this._gamesMainViewController?.dispose();
      this._gamesMainViewController = null;
      this._leaderboardView?.dispose();
      this._leaderboardView = null;
      this.removeOldAlert();
      this._gameManager = null;
      super.dispose();
    }
  }
  get gameCenterEnabled() {
    return this._gameManager?.gameCenterEnabled ?? false;
  }
  get roomEngine() {
    return this._roomEngine;
  }
  get windowManager() {
    return this._windowManager;
  }
  get sessionDataManager() {
    return this._sessionDataManager;
  }
  get communication() {
    return this._communication;
  }
  get localization() {
    return this._localization;
  }
  get config() {
    return this._configuration;
  }
  get avatarManager() {
    return this._avatarManager;
  }
  get groupsManager() {
    return this._groupsManager;
  }
  get roomUI() {
    return this._roomUI;
  }
  get catalog() {
    return this._catalog;
  }
  get friendList() {
    return this._friendList;
  }
  get gameArena() {
    return this._gameArena;
  }
  get freeGamesLeft() {
    return this._freeGamesLeft;
  }
  get roomBeforeGame() {
    return this._roomBeforeGame;
  }
  get currentSubTurn() {
    return this._currentSubTurn;
  }
  get stageLength() {
    return this._stageLength;
  }
  get isGhostEnabled() {
    return this._isGhostEnabled;
  }
  get isGhostVisualizationEnabled() {
    return this._isGhostVisualizationEnabled;
  }
  set ownId(ownId) {
    this._ownId = ownId;
  }
  get ownId() {
    return this._ownId;
  }
  getCurrentStage() {
    return this._gameArena?.getCurrentStage() ?? null;
  }
  getCurrentPlayer() {
    return this.getPlayer(this._ownId);
  }
  getPlayer(gameObjectId) {
    let currentStage = this.getCurrentStage();
    if (currentStage == null) return null;
    let gameObject = currentStage.getGameObject(gameObjectId);
    return gameObject instanceof HumanGameObject ? gameObject : null;
  }
  getGhostPlayer() {
    let currentPlayer = this.getCurrentPlayer();
    return currentPlayer != null ? this.getPlayer(currentPlayer.ghostObjectId) : null;
  }
  get hasUnlimitedGames() {
    return this._hasUnlimitedGames;
  }
  get mainView() {
    return this._gamesMainViewController;
  }
  get leaderboard() {
    if (this._leaderboardView == null && !this.gameCenterEnabled) {
      this._leaderboardView = new LeaderboardViewController(this);
    }
    return this._leaderboardView;
  }
  get lobbyView() {
    return this._gamesMainViewController?.lobbyView ?? null;
  }
  get isGameStarting() {
    return this._gameState === SnowWarEngine.STATE_GAME_STARTING || this._gameState === SnowWarEngine.STATE_REJOIN_GAME;
  }
  set gamesPlayed(gamesPlayed) {
    this._gamesPlayed = gamesPlayed;
  }
  initArena(gameType, fieldType, teamCount, players, gameMode = snowStormModeFromTeamCount(teamCount)) {
    if (this._gameArena == null) {
      this._gameMode = gameMode;
      this._snowmanOutcome = 0;
      this._gameArena = new SynchronizedGameArena();
      this._gameArena.setExtension(new SnowWarGameArena(gameMode));
      this._gameArena.initialize(this, teamCount);
      this._gameArenaView = new GameArenaView(this);
      this._roomSessionManager?.disposeSession(-1, false);
      this._roomSessionManager?.startGameSession();
      this.registerUpdateReceiver(this, 1);
      this._timeSinceLastUpdate = 0;
      this._currentSubTurn = 0;
      this._targetSubTurn = 0;
    }
  }
  initView() {
    this._gameArenaView?.init();
  }
  startStage(countDown) {
    if (this._gameArenaView != null) {
      if (this._roomUI != null) {
        this._roomUI.visible = true;
      }
      this.disposeLoadingView();
      SnowWarEngine.playSound(HabboSoundTypesEnum.GAMES_IG_COUNTDOWN);
      this._gameArenaView.initGameUI(countDown);
      this._gameState = SnowWarEngine.STATE_STAGE_STARTING;
    }
  }
  stageRunning(stageLength) {
    if (stageLength > 0) {
      this._stageLength = stageLength;
      this._gameState = SnowWarEngine.STATE_STAGE_RUNNING;
    } else {
      this._gameState = SnowWarEngine.STATE_STAGE_ENDING;
    }
    this._currentSubTurn = 0;
    this._targetSubTurn = 0;
  }
  resetSession() {
    this.resetGameSession();
    this.resetRoomSession();
    this.disposeLoadingView();
    this._gameEndingView?.dispose();
    this._gameEndingView = null;
    this._players.clear();
    this._gamesMainViewController?.openMainWindow(false);
  }
  forceFullStatusRequest() {
    this._forceFullStatusRequest = true;
  }
  showGamesMainView() {
    this._gamesMainViewController?.toggleVisibility();
  }
  onGameDirectoryAvailable(event) {
    if (event) {
      this.showGamesMainView();
    }
  }
  get deathMatchEnabled() {
    return this._deathMatchEnabled;
  }
  set deathMatchEnabled(deathMatchEnabled) {
    this._deathMatchEnabled = deathMatchEnabled;
    this._gamesMainViewController?.updateGameStartingStatus();
  }
  get cooperativeEnabled() {
    return this._cooperativeEnabled;
  }
  set cooperativeEnabled(cooperativeEnabled) {
    this._cooperativeEnabled = cooperativeEnabled;
    this._gamesMainViewController?.updateGameStartingStatus();
  }
  get gameMode() {
    return this._gameMode;
  }
  set gameMode(gameMode) {
    this._gameMode = gameMode;
    let extension = this._gameArena?.getExtension();
    if (extension instanceof SnowWarGameArena) {
      extension.mode = gameMode;
    }
  }
  get snowmanOutcome() {
    return this._snowmanOutcome;
  }
  set snowmanOutcome(snowmanOutcome) {
    this._snowmanOutcome = snowmanOutcome;
  }
  startQuickServerGame(teamCount = 2, gameMode = snowStormModeFromTeamCount(teamCount)) {
    if (gameMode === 0 || (gameMode === 1 && this._deathMatchEnabled) || (gameMode === 2 && this._cooperativeEnabled)) {
      this._gameManager?.startQuickSnowWarGame(teamCount, gameMode);
    }
  }
  openGetMoreGames(action) {
    this._catalog?.buySnowWarTokensOffer(SnowWarEngine.GET_SNOWWAR_TOKENS);
    this.logGameEvent(action);
  }
  openClubCenter(action) {
    this._catalog?.openClubCenter();
    this.logGameEvent(action);
  }
  logGameEvent(action) {
    this._communication?.connection?.send(
      new EventLogMessageComposer("GameFramework", "SnowStorm", action, "", this._freeGamesLeft),
    );
  }
  showLeaderboard() {
    if (this.leaderboard != null) {
      this.leaderboard.selectedGame = GameTypeEnum.SNOWWAR;
      this.leaderboard.showFriendsAllTime();
    }
  }
  static playSound(soundId, loopCount = 0) {
    SnowWarEngine._sharedSoundManager?.playSound(soundId, loopCount);
  }
  send(messageComposer) {
    this._communication?.connection?.send(messageComposer);
  }
  onWindowManagerReady = __name((interfaceId = null, windowManager = null) => {
    this._windowManager = windowManager;
    if (this._windowManager != null) {
      SnowWarWindowUtils.init(this.assets, this._windowManager);
    }
  }, "onWindowManagerReady");
  onHabboCommunicationReady = __name((interfaceId = null, communication = null) => {
    this._communication = communication;
    this._incomingMessages = new SnowWarIncomingMessages(this);
  }, "onHabboCommunicationReady");
  onConfigurationReady = __name((interfaceId = null, configuration = null) => {
    this._configuration = configuration;
    this._isGhostEnabled = this._configuration?.getBoolean("snowwar.ghost.enabled") ?? false;
    if (this._isGhostEnabled) {
      this._isGhostVisualizationEnabled =
        this._configuration?.getBoolean("snowwar.ghost.visualization.enabled") ?? false;
      this._ghostImmediateEnabled = this._configuration?.getBoolean("snowwar.ghost.immediate.enabled") ?? false;
    }
  }, "onConfigurationReady");
  onLocalizationManagerReady = __name((interfaceId = null, localization = null) => {
    this._localization = localization;
  }, "onLocalizationManagerReady");
  onSessionDataManagerReady = __name((interfaceId = null, sessionDataManager = null) => {
    this._sessionDataManager = sessionDataManager;
  }, "onSessionDataManagerReady");
  onRoomSessionManagerReady = __name((interfaceId = null, roomSessionManager = null) => {
    this._roomSessionManager = roomSessionManager;
  }, "onRoomSessionManagerReady");
  onAvatarRenderedReady = __name((interfaceId = null, avatarManager = null) => {
    this._avatarManager = avatarManager;
    this._avatarManager?.events?.addEventListener?.(AvatarRenderEvent.AVATAR_RENDER_READY, this.onAvatarReady);
  }, "onAvatarRenderedReady");
  onGroupsManagerReady = __name((interfaceId = null, groupsManager = null) => {
    if (!this.disposed) {
      this._groupsManager = groupsManager;
    }
  }, "onGroupsManagerReady");
  onRoomEngineReady = __name((interfaceId = null, roomEngine = null) => {
    if (!this.disposed) {
      this._roomEngine = roomEngine;
      this._roomEngine?.events.addEventListener?.(
        RoomEngineEvent.ROOM_OBJECTS_INITIALIZED,
        this.onRoomObjectsInitialized,
      );
    }
  }, "onRoomEngineReady");
  onSoundManagerReady = __name((interfaceId = null, soundManager = null) => {
    this._soundManager = soundManager;
    SnowWarEngine._sharedSoundManager = this._soundManager;
  }, "onSoundManagerReady");
  onRoomUIReady = __name((interfaceId = null, roomUI = null) => {
    this._roomUI = roomUI;
  }, "onRoomUIReady");
  onCatalogReady = __name((interfaceId = null, catalog = null) => {
    this._catalog = catalog;
  }, "onCatalogReady");
  onHabboHelpReady = __name((interfaceId = null, habboHelp = null) => {
    if (!this.disposed) {
      this._habboHelp = habboHelp;
    }
  }, "onHabboHelpReady");
  onFriendListReady = __name((interfaceId = null, friendList = null) => {
    if (!this.disposed) {
      this._friendList = friendList;
    }
  }, "onFriendListReady");
  getArenaName(gameLobbyData) {
    if (gameLobbyData.mode === 2)
      return this._localization?.getLocalization("snowwar.pve.mode", "Snowman defence") ?? "Snowman defence";
    let localizationKey = `snowwar.field.name.${gameLobbyData.fieldType}`;
    return this._localization?.getLocalization(localizationKey, localizationKey) ?? localizationKey;
  }
  createLobby(gameLobbyData) {
    this.gameMode = gameLobbyData.mode;
    if (this._gameState === SnowWarEngine.STATE_GAME_OVER) {
      this._rematchWaitState = true;
    }
    if (this._gameEndingView != null && this._gameState !== SnowWarEngine.STATE_REJOIN_GAME) {
      this._gameEndingView.changeToWaitState(this._rematchWaitState);
      this._gameState = SnowWarEngine.STATE_REJOIN_GAME;
      this._rematchWaitState = false;
    }
    if (this._gameState === SnowWarEngine.STATE_REJOIN_GAME && this._gameEndingView != null) {
      this._gameEndingView.changeToLobbyState(gameLobbyData);
      for (let player of gameLobbyData.players) this._gameEndingView.playerJoined(player);
      return;
    }
    this._gameState = SnowWarEngine.STATE_INACTIVE;
    this._gamesMainViewController?.openGameLobbyWindow(
      this.getArenaName(gameLobbyData),
      gameLobbyData.teamCount,
      gameLobbyData.maximumPlayers,
    );
    for (let player of gameLobbyData.players) this.lobbyView?.playerJoined(player);
  }
  userJoined(gameLobbyPlayerData) {
    if (this._gameState === SnowWarEngine.STATE_REJOIN_GAME && this._gameEndingView != null) {
      this._gameEndingView.playerJoined(gameLobbyPlayerData);
      return;
    }
    this._gameState = SnowWarEngine.STATE_INACTIVE;
    this.lobbyView?.playerJoined(gameLobbyPlayerData);
  }
  userLeft(userId) {
    if (this._gameState === SnowWarEngine.STATE_REJOIN_GAME && this._gameEndingView != null) {
      this._gameEndingView.playerLeft(userId);
      return;
    }
    this._gameState = SnowWarEngine.STATE_INACTIVE;
    this.lobbyView?.playerLeft(userId);
  }
  startLobbyCounter(countDown) {
    if (this._gameState === SnowWarEngine.STATE_REJOIN_GAME && this._gameEndingView != null) {
      this._gameEndingView.startLobbyCountDown(countDown);
      return;
    }
    this.lobbyView?.startCountdown(countDown);
  }
  stopLobbyCounter() {
    if (this._gameState === SnowWarEngine.STATE_REJOIN_GAME && this._gameEndingView != null) {
      this._rematchWaitState = true;
      this._gameEndingView.changeToWaitState(this._rematchWaitState);
      return;
    }
    this.lobbyView?.stopCountdown();
  }
  gamesLeft(gameTypeId, hasUnlimitedGames, freeGamesLeft) {
    if (gameTypeId === GameTypeEnum.SNOWWAR) {
      this._hasUnlimitedGames = hasUnlimitedGames;
      this._freeGamesLeft = freeGamesLeft;
      this._gameEndingView?.updateGamesLeft();
      this._gamesMainViewController?.updateGameStartingStatus();
    }
  }
  stageLoading(percentage, finishedPlayers) {
    if (this._gameLoadingView != null) {
      this._gameState = SnowWarEngine.STATE_STAGE_LOADING;
      this._gameLoadingView.showReadyPlayers(finishedPlayers);
    }
  }
  gameStarted(gameLobbyData) {
    this.gameMode = gameLobbyData.mode;
    this._snowmanOutcome = 0;
    this._gameState = SnowWarEngine.STATE_GAME_STARTING;
    this._rematchWaitState = false;
    this._players.clear();
    this._serverChecksums.dispose();
    this._serverChecksums = new HabboMap();
    for (let player of gameLobbyData.players) this._players.set(player.userId, player);
    this._gameEndingView?.dispose();
    this._gameEndingView = null;
    if (this._gameLoadingView == null) {
      this._gameLoadingView = new GameLoadingViewController(this);
    }
    this._gameLoadingView.show(gameLobbyData);
  }
  gameCancelled(notifyManager) {
    this.resetSession();
    if (notifyManager) {
      this._gameManager?.onSnowWarArenaSessionEnded();
    }
  }
  disposeLoadingView() {
    this._gameLoadingView?.dispose();
    this._gameLoadingView = null;
  }
  gameOver(timeToNextState, teams, game2SnowWarGameStats, game2GameResult) {
    this._gameState = SnowWarEngine.STATE_GAME_OVER;
    this._gamesMainViewController?.close(false);
    this._gameEndingView?.dispose();
    this._gameEndingView = null;
    this.disposeLoadingView();
    this._gameArenaView?.removeGameUI();
    this._gameEndingView = new GameEndingViewController(
      this,
      teams,
      game2SnowWarGameStats,
      game2GameResult,
      timeToNextState,
    );
  }
  rejoinGame(roomBeforeGame) {
    this._gameState = this._rematchWaitState ? SnowWarEngine.STATE_REJOIN_GAME : SnowWarEngine.STATE_GAME_OVER;
    this._roomBeforeGame = roomBeforeGame;
    if (this._gameEndingView != null) {
      this._gameEndingView.changeToWaitState(this._rematchWaitState);
      this._rematchWaitState = false;
    }
  }
  playerRematches(userId) {
    this._gameEndingView?.playerRematches(userId);
  }
  sendRejoinGame() {
    this._rematchWaitState = true;
    this.send(new Game2PlayAgainMessageComposer());
  }
  addChatMessage(userId, chatMessage, notify = false) {
    let player = this._players.get(userId) ?? null;
    if (player == null) return;
    let locX = player.teamId === 1 ? -300 : 300;
    let color = player.teamId === 1 ? 255 : 16711680;
    let events = this._gameManager?.events;
    if (events?.dispatchEvent != null) {
      events.dispatchEvent(
        new GameChatEvent(
          GameChatEvent.GAME_CHAT,
          userId,
          chatMessage,
          locX,
          color,
          player.figure,
          player.gender,
          player.name,
          player.teamId,
          notify,
        ),
      );
    }
  }
  resetGameSession() {
    if (this._roomEngine != null) {
      this._roomEngine.isGameMode = false;
    }
    this._gameState = SnowWarEngine.STATE_STAGE_ENDING;
    this.removeUpdateReceiver(this);
    this._gameArena?.dispose();
    this._gameArena = null;
    SnowWarEngine.stopSound(HabboSoundTypesEnum.GAMES_SW_WALK);
    this.send(new Game2GetAccountGameStatusMessageComposer(GameTypeEnum.SNOWWAR));
  }
  resetRoomSession() {
    this._roomSessionManager?.disposeGameSession();
    this._gameArenaView?.dispose();
    this._gameArenaView = null;
  }
  stopWaitingForSnowball(gameObjectId) {
    if (this._gameArenaView != null && gameObjectId === this._ownId) {
      this._gameArenaView.stopWaitingForSnowball();
    }
  }
  registerHit(hitHuman, throwingHuman) {
    if (this._gameArenaView != null) {
      if (this._ownId === hitHuman.gameObjectId) {
        this._gameArenaView.flashOwnScore(false);
      } else {
        if (this._ownId === throwingHuman.gameObjectId) {
          this._gameArenaView.flashOwnScore(true);
        }
      }
    }
  }
  handleClickOnTile(roomObjectTileMouseEvent) {
    if (this._gameState !== SnowWarEngine.STATE_STAGE_RUNNING) return;
    let clickTypeOnTile = SnowWarClickType.getClickTypeOnTile(
      roomObjectTileMouseEvent.altKey,
      roomObjectTileMouseEvent.shiftKey,
    );
    if (clickTypeOnTile === SnowWarClickType.MOVE_TO_TILE) {
      this.moveOwnAvatarTo(roomObjectTileMouseEvent.tileXAsInt, roomObjectTileMouseEvent.tileYAsInt);
      return;
    }
    this.throwSnowballAt(
      roomObjectTileMouseEvent.tileXAsInt,
      roomObjectTileMouseEvent.tileYAsInt,
      this.getTrajectoryFromClickType(clickTypeOnTile),
    );
  }
  handleClickOnHuman(gameObjectId, altKey, shiftKey) {
    if (this._gameState !== SnowWarEngine.STATE_STAGE_RUNNING) return;
    let ghostPlayer = this.getGhostPlayer();
    if (
      gameObjectId === this._ownId ||
      (this._isGhostEnabled && ghostPlayer != null && gameObjectId === ghostPlayer.gameObjectId)
    ) {
      if (this.makeSnowball()) {
        this._gameArenaView?.startWaitingForSnowball();
      }
      return;
    }
    let currentPlayer = this.getCurrentPlayer();
    let player = this.getPlayer(gameObjectId);
    if (
      currentPlayer != null &&
      player != null &&
      (currentPlayer.team !== player.team || (this._gameMode === 1 && !player.isGhost))
    ) {
      let clickTypeOnOpponent = SnowWarClickType.getClickTypeOnOpponent(altKey, shiftKey);
      this.throwSnowballAtHuman(gameObjectId, this.getTrajectoryFromClickType(clickTypeOnOpponent));
    }
  }
  handleMouseOverOnHuman(gameObjectId, altKey, shiftKey) {
    let player = this.getPlayer(gameObjectId);
    if (player != null) {
      if (this._configuration?.getBoolean("snowstorm.settings.show_user_names") === true) {
        let nameColor = player.team === 1 ? 4281310921 : 4290988872;
        this._roomUI?.showGamePlayerName?.(player.gameObjectId, player.name, nameColor, 500);
      }
      if (this._gameState === SnowWarEngine.STATE_STAGE_RUNNING) {
        let currentPlayer = this.getCurrentPlayer();
        let cursorTeam =
          this._gameMode === 1 && currentPlayer != null && player !== currentPlayer && !player.isGhost
            ? currentPlayer.team === 1
              ? 2
              : 1
            : player.team;
        this._gameArenaView?.updateTileCursor(cursorTeam);
      }
    }
  }
  moveOwnAvatarTo(tileX, tileY) {
    if (this._gameState !== SnowWarEngine.STATE_STAGE_RUNNING) return;
    let currentPlayer = this.getCurrentPlayer();
    if (currentPlayer == null || this._gameArena == null) return;
    let worldX = tileX * Tile.TILE_WIDTH;
    let worldY = tileY * Tile.TILE_WIDTH;
    if (this.getCurrentStage() != null) {
      this.send(
        new Game2SetUserMoveTargetMessageComposer(
          worldX,
          worldY,
          this._gameArena.getTurnNumber(),
          this._gameArena.subturn,
        ),
      );
      this.walkGhost(currentPlayer, worldX, worldY);
    }
  }
  makeSnowball() {
    if (this._gameState !== SnowWarEngine.STATE_STAGE_RUNNING) return false;
    let currentPlayer = this.getCurrentPlayer();
    return currentPlayer != null && currentPlayer.canMakeSnowballs() && this._gameArena != null
      ? (this.send(new Game2MakeSnowballMessageComposer(this._gameArena.getTurnNumber(), this._gameArena.subturn)),
        this.stopGhost(),
        true)
      : false;
  }
  nextTurn(lastServerTurn, checksum, fullStatus = false) {
    this._lastServerTurn = lastServerTurn;
    this._serverChecksums.setProperty(this._lastServerTurn, checksum);
    this._targetSubTurn = (lastServerTurn + 1) * this._gameArena.getNumberOfSubTurns();
    if (fullStatus) {
      this._currentSubTurn = this._targetSubTurn - this._gameArena.getNumberOfSubTurns();
      this._timeSinceLastUpdate = this._gameArena.getExtension().getPulseInterval();
      this._waitingForFullStatus = false;
      if (this._isGhostEnabled) {
        this.getGhostPlayer()?.addGhostLocation(this._lastServerTurn);
      }
    }
  }
  requestFullStatus(reason) {
    this.send(new Game2RequestFullStatusUpdateMessageComposer(reason));
  }
  alert(message) {
    this.removeOldAlert();
    if (this._windowManager != null) {
      this._snowWarAlert = this._windowManager.alert("SnowWar Alert", message, 0, this.onAlertClose);
    }
  }
  removeOldAlert() {
    this._snowWarAlert?.dispose();
    this._snowWarAlert = null;
  }
  promoteGame() {
    if (this._gamePromoted || this._gamesPlayed !== 0) return;
    this._gamePromoted = true;
    let isNewIdentity = (this._configuration?.getInteger("new.identity", 0) ?? 0) > 0;
    let property = this._configuration?.getProperty("new.user.wing") ?? "";
    if (!(isNewIdentity && property !== NewUserPromoTypeEnum.GAME)) {
      this._habboHelp?.showWelcomeScreen(
        HabboToolbarIconEnum.GAMES,
        "snowwar.promotion",
        WelcomeScreenAlignmentEnum.LEFT,
        "GAMES",
      );
    }
  }
  update(deltaTime) {
    if (
      this._gameArena == null ||
      (this._gameArenaView?.addPendingFuseObjects(),
      this._gameState !== SnowWarEngine.STATE_STAGE_RUNNING && this._gameState !== SnowWarEngine.STATE_STAGE_STARTING)
    )
      return;
    if (this._gameArenaView != null && this._gameState === SnowWarEngine.STATE_STAGE_STARTING) {
      this._gameArenaView.update(deltaTime, this._gameArena.subturn === 0);
    }
    this._timeSinceLastUpdate += deltaTime;
    let pulseInterval = this._gameArena.getExtension().getPulseInterval();
    if (
      !this._waitingForFullStatus &&
      this._timeSinceLastUpdate > pulseInterval &&
      this._currentSubTurn < this._targetSubTurn
    ) {
      this._gameArena.pulse();
      this._timeSinceLastUpdate -= pulseInterval;
      this._currentSubTurn++;
      if (this._timeSinceLastUpdate > pulseInterval) {
        this._timeSinceLastUpdate = 0;
      }
      let remainingSubTurns = this._targetSubTurn - this._currentSubTurn;
      for (; remainingSubTurns-- > 3;) {
        this._gameArena.pulse();
        this._currentSubTurn++;
      }
      if (this._gameArenaView != null && this._gameState === SnowWarEngine.STATE_STAGE_RUNNING) {
        this._gameArenaView.update(deltaTime, this._gameArena.subturn === 0);
      }
      if (this._currentSubTurn % this._gameArena.getNumberOfSubTurns() === 0) {
        let turn = this._gameArena.getTurnNumber() - 1;
        let checkSum = this._gameArena.getCheckSum(turn);
        let value = this._serverChecksums.getValue(turn);
        this.checkGhostLocation(turn);
        let behindServer = turn < this._lastServerTurn - 3;
        let checksumMismatch = value != null && checkSum != null && value !== checkSum;
        let reason = 0;
        let errorColor = 0;
        if (behindServer || checksumMismatch || this._forceFullStatusRequest) {
          if (behindServer) {
            reason = 0;
            errorColor = 16711935;
          } else {
            if (checksumMismatch) {
              reason = 1;
              errorColor = 16711680;
            } else {
              reason = -1;
              errorColor = 255;
            }
          }
          this._gameArenaView?.showChecksumError(errorColor);
          this.requestFullStatus(reason);
          this._forceFullStatusRequest = false;
          this._waitingForFullStatus = true;
        }
      }
    }
  }
  static stopSound(soundId) {
    SnowWarEngine._sharedSoundManager?.stopSound(soundId);
  }
  onAvatarReady = __name((event) => {
    let avatarManager = this._avatarManager;
    let assets = this.context.assets;
    if (
      !(assets instanceof AssetLibraryCollection) ||
      avatarManager == null ||
      assets.hasAssetLibrary(this.assets.name)
    )
      return;
    assets.addAssetLibrary(this.assets);
    let figure = this.assets.getAssetByName("figure");
    avatarManager.injectFigureData(figure?.content ?? null);
    avatarManager.resetAssetManager();
  }, "onAvatarReady");
  onRoomObjectsInitialized = __name((event) => {
    if (this._gameArena != null && !this._gameArenaView?.hasPendingFuseObjects) {
      this.send(new Game2LoadStageReadyMessageComposer(100));
    }
  }, "onRoomObjectsInitialized");
  onAlertClose = __name((alert) => {
    alert.dispose();
    this._snowWarAlert = null;
  }, "onAlertClose");
  throwSnowballAtHuman(targetGameObjectId, trajectory) {
    let currentPlayer = this.getCurrentPlayer();
    if (currentPlayer != null && currentPlayer.canThrowSnowballs() && this._gameArena != null) {
      this.send(
        new Game2ThrowSnowballAtHumanMessageComposer(
          targetGameObjectId,
          trajectory,
          this._gameArena.getTurnNumber(),
          this._gameArena.subturn,
        ),
      );
      this.stopGhost();
    }
  }
  throwSnowballAt(tileX, tileY, trajectory) {
    let currentPlayer = this.getCurrentPlayer();
    if (currentPlayer != null && currentPlayer.canThrowSnowballs() && this._gameArena != null) {
      let worldX = tileX * Tile.TILE_WIDTH;
      let worldY = tileY * Tile.TILE_WIDTH;
      this.send(
        new Game2ThrowSnowballAtPositionMessageComposer(
          worldX,
          worldY,
          trajectory,
          this._gameArena.getTurnNumber(),
          this._gameArena.subturn,
        ),
      );
      this.stopGhost();
    }
  }
  getTrajectoryFromClickType(clickType) {
    switch (clickType) {
      case SnowWarClickType.THROW_LONG_LOB_BALL:
        return SnowBallGameObject.TRAJECTORY_LONG_LOB;
      case SnowWarClickType.THROW_SHORT_LOB_BALL:
        return SnowBallGameObject.TRAJECTORY_SHORT_LOB;
      case SnowWarClickType.THROW_FAST_BALL:
        return SnowBallGameObject.TRAJECTORY_QUICK_THROW;
      default:
        return SnowBallGameObject.TRAJECTORY_DEFAULT;
    }
  }
  walkGhost(humanGameObject, x, y) {
    if (!this._isGhostEnabled || this._gameArena == null) return;
    let isAlive =
      humanGameObject.posture !== AvatarAction.POSTURE_SNOWWAR_DIE_BACK &&
      humanGameObject.posture !== AvatarAction.POSTURE_SNOWWAR_DIE_FRONT;
    let ghostPlayer = this.getGhostPlayer();
    if (ghostPlayer == null || !isAlive) return;
    let newMoveTargetEvent = new NewMoveTargetEvent(ghostPlayer, x, y);
    if (this._ghostImmediateEnabled) {
      newMoveTargetEvent.apply(this._gameArena.getCurrentStage());
    } else {
      this._gameArena.addGameEvent(this._gameArena.getTurnNumber(), this._gameArena.subturn, newMoveTargetEvent);
    }
  }
  stopGhost() {
    if (this._isGhostEnabled) {
      this.getGhostPlayer()?.stopMovement();
    }
  }
  checkGhostLocation(turn) {
    if (!this._isGhostEnabled) return;
    let currentPlayer = this.getCurrentPlayer();
    let currentLocation = currentPlayer?.currentLocation ?? null;
    let ghostPlayer = this.getGhostPlayer();
    if (currentLocation == null || ghostPlayer == null) return;
    let inGhostDistance = false;
    for (
      let offset = -SnowWarEngine.GHOST_CHECKSUM_TURNS_TO_CHECK;
      offset < SnowWarEngine.GHOST_CHECKSUM_TURNS_TO_CHECK &&
      ((inGhostDistance = ghostPlayer.isInGhostDistance(turn + offset, currentLocation)), !inGhostDistance);
      offset++
    );
    ghostPlayer.removeGhostLocation(turn - SnowWarEngine.GHOST_CHECKSUM_TURNS_TO_CHECK);
    if (!inGhostDistance && turn > SnowWarEngine.GHOST_CHECKSUM_TURNS_TO_CHECK && currentPlayer != null) {
      ghostPlayer.reinitGhost(currentPlayer);
      ghostPlayer.addGhostLocation(turn);
      this._gameArenaView?.showChecksumError(65280);
    }
  }
};
