var SnowWarEngine = class SnowWarEngine extends Component {
  constructor(gameManager, r, a = 0, assetLibraryCollection = null) {
    super(r, a, assetLibraryCollection);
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
  getPlayer(t) {
    let currentStage = this.getCurrentStage();
    if (currentStage == null) return null;
    let gameObject = currentStage.getGameObject(t);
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
  initArena(t, r, a, s, gameMode = snowStormModeFromTeamCount(a)) {
    if (this._gameArena == null) {
      this._gameMode = gameMode;
      this._snowmanOutcome = 0;
      this._gameArena = new SynchronizedGameArena();
      this._gameArena.setExtension(new SnowWarGameArena(gameMode));
      this._gameArena.initialize(this, a);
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
  startStage(t) {
    if (this._gameArenaView != null) {
      if (this._roomUI != null) {
        this._roomUI.visible = true;
      }
      this.disposeLoadingView();
      SnowWarEngine.playSound(HabboSoundTypesEnum.GAMES_IG_COUNTDOWN);
      this._gameArenaView.initGameUI(t);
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
  startQuickServerGame(t = 2, r = snowStormModeFromTeamCount(t)) {
    if (r === 0 || (r === 1 && this._deathMatchEnabled) || (r === 2 && this._cooperativeEnabled)) {
      this._gameManager?.startQuickSnowWarGame(t, r);
    }
  }
  openGetMoreGames(t) {
    this._catalog?.buySnowWarTokensOffer(SnowWarEngine.GET_SNOWWAR_TOKENS);
    this.logGameEvent(t);
  }
  openClubCenter(t) {
    this._catalog?.openClubCenter();
    this.logGameEvent(t);
  }
  logGameEvent(t) {
    this._communication?.connection?.send(
      new EventLogMessageComposer("GameFramework", "SnowStorm", t, "", this._freeGamesLeft),
    );
  }
  showLeaderboard() {
    if (this.leaderboard != null) {
      this.leaderboard.selectedGame = GameTypeEnum.SNOWWAR;
      this.leaderboard.showFriendsAllTime();
    }
  }
  static playSound(t, r = 0) {
    SnowWarEngine._sharedSoundManager?.playSound(t, r);
  }
  send(messageComposer) {
    this._communication?.connection?.send(messageComposer);
  }
  onWindowManagerReady = __name((t = null, windowManager = null) => {
    this._windowManager = windowManager;
    if (this._windowManager != null) {
      SnowWarWindowUtils.init(this.assets, this._windowManager);
    }
  }, "onWindowManagerReady");
  onHabboCommunicationReady = __name((t = null, communication = null) => {
    this._communication = communication;
    this._incomingMessages = new SnowWarIncomingMessages(this);
  }, "onHabboCommunicationReady");
  onConfigurationReady = __name((t = null, configuration = null) => {
    this._configuration = configuration;
    this._isGhostEnabled = this._configuration?.getBoolean("snowwar.ghost.enabled") ?? false;
    if (this._isGhostEnabled) {
      this._isGhostVisualizationEnabled =
        this._configuration?.getBoolean("snowwar.ghost.visualization.enabled") ?? false;
      this._ghostImmediateEnabled = this._configuration?.getBoolean("snowwar.ghost.immediate.enabled") ?? false;
    }
  }, "onConfigurationReady");
  onLocalizationManagerReady = __name((t = null, localization = null) => {
    this._localization = localization;
  }, "onLocalizationManagerReady");
  onSessionDataManagerReady = __name((t = null, sessionDataManager = null) => {
    this._sessionDataManager = sessionDataManager;
  }, "onSessionDataManagerReady");
  onRoomSessionManagerReady = __name((t = null, roomSessionManager = null) => {
    this._roomSessionManager = roomSessionManager;
  }, "onRoomSessionManagerReady");
  onAvatarRenderedReady = __name((t = null, avatarManager = null) => {
    this._avatarManager = avatarManager;
    this._avatarManager?.events?.addEventListener?.(AvatarRenderEvent.AVATAR_RENDER_READY, this.onAvatarReady);
  }, "onAvatarRenderedReady");
  onGroupsManagerReady = __name((t = null, groupsManager = null) => {
    if (!this.disposed) {
      this._groupsManager = groupsManager;
    }
  }, "onGroupsManagerReady");
  onRoomEngineReady = __name((t = null, roomEngine = null) => {
    if (!this.disposed) {
      this._roomEngine = roomEngine;
      this._roomEngine?.events.addEventListener?.(
        RoomEngineEvent.ROOM_OBJECTS_INITIALIZED,
        this.onRoomObjectsInitialized,
      );
    }
  }, "onRoomEngineReady");
  onSoundManagerReady = __name((t = null, soundManager = null) => {
    this._soundManager = soundManager;
    SnowWarEngine._sharedSoundManager = this._soundManager;
  }, "onSoundManagerReady");
  onRoomUIReady = __name((t = null, roomUI = null) => {
    this._roomUI = roomUI;
  }, "onRoomUIReady");
  onCatalogReady = __name((t = null, catalog = null) => {
    this._catalog = catalog;
  }, "onCatalogReady");
  onHabboHelpReady = __name((t = null, habboHelp = null) => {
    if (!this.disposed) {
      this._habboHelp = habboHelp;
    }
  }, "onHabboHelpReady");
  onFriendListReady = __name((t = null, friendList = null) => {
    if (!this.disposed) {
      this._friendList = friendList;
    }
  }, "onFriendListReady");
  getArenaName(gameLobbyData) {
    if (gameLobbyData.mode === 2)
      return this._localization?.getLocalization("snowwar.pve.mode", "Snowman defence") ?? "Snowman defence";
    let r = `snowwar.field.name.${gameLobbyData.fieldType}`;
    return this._localization?.getLocalization(r, r) ?? r;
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
      for (let r of gameLobbyData.players) this._gameEndingView.playerJoined(r);
      return;
    }
    this._gameState = SnowWarEngine.STATE_INACTIVE;
    this._gamesMainViewController?.openGameLobbyWindow(
      this.getArenaName(gameLobbyData),
      gameLobbyData.teamCount,
      gameLobbyData.maximumPlayers,
    );
    for (let r of gameLobbyData.players) this.lobbyView?.playerJoined(r);
  }
  userJoined(gameLobbyPlayerData) {
    if (this._gameState === SnowWarEngine.STATE_REJOIN_GAME && this._gameEndingView != null) {
      this._gameEndingView.playerJoined(gameLobbyPlayerData);
      return;
    }
    this._gameState = SnowWarEngine.STATE_INACTIVE;
    this.lobbyView?.playerJoined(gameLobbyPlayerData);
  }
  userLeft(t) {
    if (this._gameState === SnowWarEngine.STATE_REJOIN_GAME && this._gameEndingView != null) {
      this._gameEndingView.playerLeft(t);
      return;
    }
    this._gameState = SnowWarEngine.STATE_INACTIVE;
    this.lobbyView?.playerLeft(t);
  }
  startLobbyCounter(t) {
    if (this._gameState === SnowWarEngine.STATE_REJOIN_GAME && this._gameEndingView != null) {
      this._gameEndingView.startLobbyCountDown(t);
      return;
    }
    this.lobbyView?.startCountdown(t);
  }
  stopLobbyCounter() {
    if (this._gameState === SnowWarEngine.STATE_REJOIN_GAME && this._gameEndingView != null) {
      this._rematchWaitState = true;
      this._gameEndingView.changeToWaitState(this._rematchWaitState);
      return;
    }
    this.lobbyView?.stopCountdown();
  }
  gamesLeft(t, hasUnlimitedGames, freeGamesLeft) {
    if (t === GameTypeEnum.SNOWWAR) {
      this._hasUnlimitedGames = hasUnlimitedGames;
      this._freeGamesLeft = freeGamesLeft;
      this._gameEndingView?.updateGamesLeft();
      this._gamesMainViewController?.updateGameStartingStatus();
    }
  }
  stageLoading(t, r) {
    if (this._gameLoadingView != null) {
      this._gameState = SnowWarEngine.STATE_STAGE_LOADING;
      this._gameLoadingView.showReadyPlayers(r);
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
    for (let r of gameLobbyData.players) this._players.set(r.userId, r);
    this._gameEndingView?.dispose();
    this._gameEndingView = null;
    if (this._gameLoadingView == null) {
      this._gameLoadingView = new GameLoadingViewController(this);
    }
    this._gameLoadingView.show(gameLobbyData);
  }
  gameCancelled(t) {
    this.resetSession();
    if (t) {
      this._gameManager?.onSnowWarArenaSessionEnded();
    }
  }
  disposeLoadingView() {
    this._gameLoadingView?.dispose();
    this._gameLoadingView = null;
  }
  gameOver(t, r, game2SnowWarGameStats, game2GameResult) {
    this._gameState = SnowWarEngine.STATE_GAME_OVER;
    this._gamesMainViewController?.close(false);
    this._gameEndingView?.dispose();
    this._gameEndingView = null;
    this.disposeLoadingView();
    this._gameArenaView?.removeGameUI();
    this._gameEndingView = new GameEndingViewController(this, r, game2SnowWarGameStats, game2GameResult, t);
  }
  rejoinGame(roomBeforeGame) {
    this._gameState = this._rematchWaitState ? SnowWarEngine.STATE_REJOIN_GAME : SnowWarEngine.STATE_GAME_OVER;
    this._roomBeforeGame = roomBeforeGame;
    if (this._gameEndingView != null) {
      this._gameEndingView.changeToWaitState(this._rematchWaitState);
      this._rematchWaitState = false;
    }
  }
  playerRematches(t) {
    this._gameEndingView?.playerRematches(t);
  }
  sendRejoinGame() {
    this._rematchWaitState = true;
    this.send(new Game2PlayAgainMessageComposer());
  }
  addChatMessage(t, r, a = false) {
    let s = this._players.get(t) ?? null;
    if (s == null) return;
    let o = s.teamId === 1 ? -300 : 300;
    let d = s.teamId === 1 ? 255 : 16711680;
    let events = this._gameManager?.events;
    if (events?.dispatchEvent != null) {
      events.dispatchEvent(
        new GameChatEvent(GameChatEvent.GAME_CHAT, t, r, o, d, s.figure, s.gender, s.name, s.teamId, a),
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
  stopWaitingForSnowball(t) {
    if (this._gameArenaView != null && t === this._ownId) {
      this._gameArenaView.stopWaitingForSnowball();
    }
  }
  registerHit(t, r) {
    if (this._gameArenaView != null) {
      if (this._ownId === t.gameObjectId) {
        this._gameArenaView.flashOwnScore(false);
      } else {
        if (this._ownId === r.gameObjectId) {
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
  handleClickOnHuman(t, r, a) {
    if (this._gameState !== SnowWarEngine.STATE_STAGE_RUNNING) return;
    let ghostPlayer = this.getGhostPlayer();
    if (t === this._ownId || (this._isGhostEnabled && ghostPlayer != null && t === ghostPlayer.gameObjectId)) {
      if (this.makeSnowball()) {
        this._gameArenaView?.startWaitingForSnowball();
      }
      return;
    }
    let currentPlayer = this.getCurrentPlayer();
    let player = this.getPlayer(t);
    if (
      currentPlayer != null &&
      player != null &&
      (currentPlayer.team !== player.team || (this._gameMode === 1 && !player.isGhost))
    ) {
      let clickTypeOnOpponent = SnowWarClickType.getClickTypeOnOpponent(r, a);
      this.throwSnowballAtHuman(t, this.getTrajectoryFromClickType(clickTypeOnOpponent));
    }
  }
  handleMouseOverOnHuman(t, r, a) {
    let player = this.getPlayer(t);
    if (player != null) {
      if (this._configuration?.getBoolean("snowstorm.settings.show_user_names") === true) {
        let o = player.team === 1 ? 4281310921 : 4290988872;
        this._roomUI?.showGamePlayerName?.(player.gameObjectId, player.name, o, 500);
      }
      if (this._gameState === SnowWarEngine.STATE_STAGE_RUNNING) {
        let currentPlayer = this.getCurrentPlayer();
        let d =
          this._gameMode === 1 && currentPlayer != null && player !== currentPlayer && !player.isGhost
            ? currentPlayer.team === 1
              ? 2
              : 1
            : player.team;
        this._gameArenaView?.updateTileCursor(d);
      }
    }
  }
  moveOwnAvatarTo(t, r) {
    if (this._gameState !== SnowWarEngine.STATE_STAGE_RUNNING) return;
    let currentPlayer = this.getCurrentPlayer();
    if (currentPlayer == null || this._gameArena == null) return;
    let s = t * Tile.TILE_WIDTH;
    let o = r * Tile.TILE_WIDTH;
    if (this.getCurrentStage() != null) {
      this.send(
        new Game2SetUserMoveTargetMessageComposer(s, o, this._gameArena.getTurnNumber(), this._gameArena.subturn),
      );
      this.walkGhost(currentPlayer, s, o);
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
  nextTurn(lastServerTurn, r, a = false) {
    this._lastServerTurn = lastServerTurn;
    this._serverChecksums.setProperty(this._lastServerTurn, r);
    this._targetSubTurn = (lastServerTurn + 1) * this._gameArena.getNumberOfSubTurns();
    if (a) {
      this._currentSubTurn = this._targetSubTurn - this._gameArena.getNumberOfSubTurns();
      this._timeSinceLastUpdate = this._gameArena.getExtension().getPulseInterval();
      this._waitingForFullStatus = false;
      if (this._isGhostEnabled) {
        this.getGhostPlayer()?.addGhostLocation(this._lastServerTurn);
      }
    }
  }
  requestFullStatus(t) {
    this.send(new Game2RequestFullStatusUpdateMessageComposer(t));
  }
  alert(t) {
    this.removeOldAlert();
    if (this._windowManager != null) {
      this._snowWarAlert = this._windowManager.alert("SnowWar Alert", t, 0, this.onAlertClose);
    }
  }
  removeOldAlert() {
    this._snowWarAlert?.dispose();
    this._snowWarAlert = null;
  }
  promoteGame() {
    if (this._gamePromoted || this._gamesPlayed !== 0) return;
    this._gamePromoted = true;
    let t = (this._configuration?.getInteger("new.identity", 0) ?? 0) > 0;
    let property = this._configuration?.getProperty("new.user.wing") ?? "";
    if (!(t && property !== NewUserPromoTypeEnum.GAME)) {
      this._habboHelp?.showWelcomeScreen(
        HabboToolbarIconEnum.GAMES,
        "snowwar.promotion",
        WelcomeScreenAlignmentEnum.LEFT,
        "GAMES",
      );
    }
  }
  update(t) {
    if (
      this._gameArena == null ||
      (this._gameArenaView?.addPendingFuseObjects(),
      this._gameState !== SnowWarEngine.STATE_STAGE_RUNNING && this._gameState !== SnowWarEngine.STATE_STAGE_STARTING)
    )
      return;
    if (this._gameArenaView != null && this._gameState === SnowWarEngine.STATE_STAGE_STARTING) {
      this._gameArenaView.update(t, this._gameArena.subturn === 0);
    }
    this._timeSinceLastUpdate += t;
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
      let a = this._targetSubTurn - this._currentSubTurn;
      for (; a-- > 3;) {
        this._gameArena.pulse();
        this._currentSubTurn++;
      }
      if (this._gameArenaView != null && this._gameState === SnowWarEngine.STATE_STAGE_RUNNING) {
        this._gameArenaView.update(t, this._gameArena.subturn === 0);
      }
      if (this._currentSubTurn % this._gameArena.getNumberOfSubTurns() === 0) {
        let s = this._gameArena.getTurnNumber() - 1;
        let checkSum = this._gameArena.getCheckSum(s);
        let value = this._serverChecksums.getValue(s);
        this.checkGhostLocation(s);
        let c = s < this._lastServerTurn - 3;
        let f = value != null && checkSum != null && value !== checkSum;
        let l = 0;
        let b = 0;
        if (c || f || this._forceFullStatusRequest) {
          if (c) {
            l = 0;
            b = 16711935;
          } else {
            if (f) {
              l = 1;
              b = 16711680;
            } else {
              l = -1;
              b = 255;
            }
          }
          this._gameArenaView?.showChecksumError(b);
          this.requestFullStatus(l);
          this._forceFullStatusRequest = false;
          this._waitingForFullStatus = true;
        }
      }
    }
  }
  static stopSound(t) {
    SnowWarEngine._sharedSoundManager?.stopSound(t);
  }
  onAvatarReady = __name((t) => {
    let avatarManager = this._avatarManager;
    let assets = this.context.assets;
    if (
      !(assets instanceof AssetLibraryCollection) ||
      avatarManager == null ||
      assets.hasAssetLibrary(this.assets.name)
    )
      return;
    assets.addAssetLibrary(this.assets);
    let assetByName = this.assets.getAssetByName("figure");
    avatarManager.injectFigureData(assetByName?.content ?? null);
    avatarManager.resetAssetManager();
  }, "onAvatarReady");
  onRoomObjectsInitialized = __name((t) => {
    if (this._gameArena != null && !this._gameArenaView?.hasPendingFuseObjects) {
      this.send(new Game2LoadStageReadyMessageComposer(100));
    }
  }, "onRoomObjectsInitialized");
  onAlertClose = __name((t) => {
    t.dispose();
    this._snowWarAlert = null;
  }, "onAlertClose");
  throwSnowballAtHuman(t, r) {
    let currentPlayer = this.getCurrentPlayer();
    if (currentPlayer != null && currentPlayer.canThrowSnowballs() && this._gameArena != null) {
      this.send(
        new Game2ThrowSnowballAtHumanMessageComposer(t, r, this._gameArena.getTurnNumber(), this._gameArena.subturn),
      );
      this.stopGhost();
    }
  }
  throwSnowballAt(t, r, a) {
    let currentPlayer = this.getCurrentPlayer();
    if (currentPlayer != null && currentPlayer.canThrowSnowballs() && this._gameArena != null) {
      let o = t * Tile.TILE_WIDTH;
      let d = r * Tile.TILE_WIDTH;
      this.send(
        new Game2ThrowSnowballAtPositionMessageComposer(
          o,
          d,
          a,
          this._gameArena.getTurnNumber(),
          this._gameArena.subturn,
        ),
      );
      this.stopGhost();
    }
  }
  getTrajectoryFromClickType(t) {
    switch (t) {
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
  walkGhost(humanGameObject, r, a) {
    if (!this._isGhostEnabled || this._gameArena == null) return;
    let s =
      humanGameObject.posture !== AvatarAction.POSTURE_SNOWWAR_DIE_BACK &&
      humanGameObject.posture !== AvatarAction.POSTURE_SNOWWAR_DIE_FRONT;
    let ghostPlayer = this.getGhostPlayer();
    if (ghostPlayer == null || !s) return;
    let newMoveTargetEvent = new NewMoveTargetEvent(ghostPlayer, r, a);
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
  checkGhostLocation(t) {
    if (!this._isGhostEnabled) return;
    let currentPlayer = this.getCurrentPlayer();
    let currentLocation = currentPlayer?.currentLocation ?? null;
    let ghostPlayer = this.getGhostPlayer();
    if (currentLocation == null || ghostPlayer == null) return;
    let o = false;
    for (
      let d = -SnowWarEngine.GHOST_CHECKSUM_TURNS_TO_CHECK;
      d < SnowWarEngine.GHOST_CHECKSUM_TURNS_TO_CHECK &&
      ((o = ghostPlayer.isInGhostDistance(t + d, currentLocation)), !o);
      d++
    );
    ghostPlayer.removeGhostLocation(t - SnowWarEngine.GHOST_CHECKSUM_TURNS_TO_CHECK);
    if (!o && t > SnowWarEngine.GHOST_CHECKSUM_TURNS_TO_CHECK && currentPlayer != null) {
      ghostPlayer.reinitGhost(currentPlayer);
      ghostPlayer.addGhostLocation(t);
      this._gameArenaView?.showChecksumError(65280);
    }
  }
};
