var SnowWarEngine = class SnowWarEngine extends Component {
  constructor(t, r, a = 0, s = null) {
    super(r, a, s);
    this._gameManager = t;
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
  set ownId(t) {
    this._ownId = t;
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
    let r = this.getCurrentStage();
    if (r == null) return null;
    let a = r.getGameObject(t);
    return a instanceof HumanGameObject ? a : null;
  }
  getGhostPlayer() {
    let t = this.getCurrentPlayer();
    return t != null ? this.getPlayer(t.ghostObjectId) : null;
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
  set gamesPlayed(t) {
    this._gamesPlayed = t;
  }
  initArena(t, r, a, s, o = snowStormModeFromTeamCount(a)) {
    if (this._gameArena == null) {
      this._gameMode = o;
      this._snowmanOutcome = 0;
      this._gameArena = new SynchronizedGameArena();
      this._gameArena.setExtension(new SnowWarGameArena(o));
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
  stageRunning(t) {
    if (t > 0) {
      this._stageLength = t;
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
  onGameDirectoryAvailable(t) {
    if (t) {
      this.showGamesMainView();
    }
  }
  get deathMatchEnabled() {
    return this._deathMatchEnabled;
  }
  set deathMatchEnabled(t) {
    this._deathMatchEnabled = t;
    this._gamesMainViewController?.updateGameStartingStatus();
  }
  get cooperativeEnabled() {
    return this._cooperativeEnabled;
  }
  set cooperativeEnabled(t) {
    this._cooperativeEnabled = t;
    this._gamesMainViewController?.updateGameStartingStatus();
  }
  get gameMode() {
    return this._gameMode;
  }
  set gameMode(t) {
    this._gameMode = t;
    let r = this._gameArena?.getExtension();
    if (r instanceof SnowWarGameArena) {
      r.mode = t;
    }
  }
  get snowmanOutcome() {
    return this._snowmanOutcome;
  }
  set snowmanOutcome(t) {
    this._snowmanOutcome = t;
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
  send(t) {
    this._communication?.connection?.send(t);
  }
  onWindowManagerReady = __name((t = null, r = null) => {
    this._windowManager = r;
    if (this._windowManager != null) {
      SnowWarWindowUtils.init(this.assets, this._windowManager);
    }
  }, "onWindowManagerReady");
  onHabboCommunicationReady = __name((t = null, r = null) => {
    this._communication = r;
    this._incomingMessages = new SnowWarIncomingMessages(this);
  }, "onHabboCommunicationReady");
  onConfigurationReady = __name((t = null, r = null) => {
    this._configuration = r;
    this._isGhostEnabled = this._configuration?.getBoolean("snowwar.ghost.enabled") ?? false;
    if (this._isGhostEnabled) {
      this._isGhostVisualizationEnabled =
        this._configuration?.getBoolean("snowwar.ghost.visualization.enabled") ?? false;
      this._ghostImmediateEnabled = this._configuration?.getBoolean("snowwar.ghost.immediate.enabled") ?? false;
    }
  }, "onConfigurationReady");
  onLocalizationManagerReady = __name((t = null, r = null) => {
    this._localization = r;
  }, "onLocalizationManagerReady");
  onSessionDataManagerReady = __name((t = null, r = null) => {
    this._sessionDataManager = r;
  }, "onSessionDataManagerReady");
  onRoomSessionManagerReady = __name((t = null, r = null) => {
    this._roomSessionManager = r;
  }, "onRoomSessionManagerReady");
  onAvatarRenderedReady = __name((t = null, r = null) => {
    this._avatarManager = r;
    this._avatarManager?.events?.addEventListener?.(AvatarRenderEvent.AVATAR_RENDER_READY, this.onAvatarReady);
  }, "onAvatarRenderedReady");
  onGroupsManagerReady = __name((t = null, r = null) => {
    if (!this.disposed) {
      this._groupsManager = r;
    }
  }, "onGroupsManagerReady");
  onRoomEngineReady = __name((t = null, r = null) => {
    if (!this.disposed) {
      this._roomEngine = r;
      this._roomEngine?.events.addEventListener?.(
        RoomEngineEvent.ROOM_OBJECTS_INITIALIZED,
        this.onRoomObjectsInitialized,
      );
    }
  }, "onRoomEngineReady");
  onSoundManagerReady = __name((t = null, r = null) => {
    this._soundManager = r;
    SnowWarEngine._sharedSoundManager = this._soundManager;
  }, "onSoundManagerReady");
  onRoomUIReady = __name((t = null, r = null) => {
    this._roomUI = r;
  }, "onRoomUIReady");
  onCatalogReady = __name((t = null, r = null) => {
    this._catalog = r;
  }, "onCatalogReady");
  onHabboHelpReady = __name((t = null, r = null) => {
    if (!this.disposed) {
      this._habboHelp = r;
    }
  }, "onHabboHelpReady");
  onFriendListReady = __name((t = null, r = null) => {
    if (!this.disposed) {
      this._friendList = r;
    }
  }, "onFriendListReady");
  getArenaName(t) {
    if (t.mode === 2)
      return this._localization?.getLocalization("snowwar.pve.mode", "Snowman defence") ?? "Snowman defence";
    let r = `snowwar.field.name.${t.fieldType}`;
    return this._localization?.getLocalization(r, r) ?? r;
  }
  createLobby(t) {
    this.gameMode = t.mode;
    if (this._gameState === SnowWarEngine.STATE_GAME_OVER) {
      this._rematchWaitState = true;
    }
    if (this._gameEndingView != null && this._gameState !== SnowWarEngine.STATE_REJOIN_GAME) {
      this._gameEndingView.changeToWaitState(this._rematchWaitState);
      this._gameState = SnowWarEngine.STATE_REJOIN_GAME;
      this._rematchWaitState = false;
    }
    if (this._gameState === SnowWarEngine.STATE_REJOIN_GAME && this._gameEndingView != null) {
      this._gameEndingView.changeToLobbyState(t);
      for (let r of t.players) this._gameEndingView.playerJoined(r);
      return;
    }
    this._gameState = SnowWarEngine.STATE_INACTIVE;
    this._gamesMainViewController?.openGameLobbyWindow(this.getArenaName(t), t.teamCount, t.maximumPlayers);
    for (let r of t.players) this.lobbyView?.playerJoined(r);
  }
  userJoined(t) {
    if (this._gameState === SnowWarEngine.STATE_REJOIN_GAME && this._gameEndingView != null) {
      this._gameEndingView.playerJoined(t);
      return;
    }
    this._gameState = SnowWarEngine.STATE_INACTIVE;
    this.lobbyView?.playerJoined(t);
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
  gamesLeft(t, r, a) {
    if (t === GameTypeEnum.SNOWWAR) {
      this._hasUnlimitedGames = r;
      this._freeGamesLeft = a;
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
  gameStarted(t) {
    this.gameMode = t.mode;
    this._snowmanOutcome = 0;
    this._gameState = SnowWarEngine.STATE_GAME_STARTING;
    this._rematchWaitState = false;
    this._players.clear();
    this._serverChecksums.dispose();
    this._serverChecksums = new HabboMap();
    for (let r of t.players) this._players.set(r.userId, r);
    this._gameEndingView?.dispose();
    this._gameEndingView = null;
    if (this._gameLoadingView == null) {
      this._gameLoadingView = new GameLoadingViewController(this);
    }
    this._gameLoadingView.show(t);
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
  gameOver(t, r, a, s) {
    this._gameState = SnowWarEngine.STATE_GAME_OVER;
    this._gamesMainViewController?.close(false);
    this._gameEndingView?.dispose();
    this._gameEndingView = null;
    this.disposeLoadingView();
    this._gameArenaView?.removeGameUI();
    this._gameEndingView = new GameEndingViewController(this, r, a, s, t);
  }
  rejoinGame(t) {
    this._gameState = this._rematchWaitState ? SnowWarEngine.STATE_REJOIN_GAME : SnowWarEngine.STATE_GAME_OVER;
    this._roomBeforeGame = t;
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
    let c = this._gameManager?.events;
    if (c?.dispatchEvent != null) {
      c.dispatchEvent(new GameChatEvent(GameChatEvent.GAME_CHAT, t, r, o, d, s.figure, s.gender, s.name, s.teamId, a));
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
  handleClickOnTile(t) {
    if (this._gameState !== SnowWarEngine.STATE_STAGE_RUNNING) return;
    let r = SnowWarClickType.getClickTypeOnTile(t.altKey, t.shiftKey);
    if (r === SnowWarClickType.MOVE_TO_TILE) {
      this.moveOwnAvatarTo(t.tileXAsInt, t.tileYAsInt);
      return;
    }
    this.throwSnowballAt(t.tileXAsInt, t.tileYAsInt, this.getTrajectoryFromClickType(r));
  }
  handleClickOnHuman(t, r, a) {
    if (this._gameState !== SnowWarEngine.STATE_STAGE_RUNNING) return;
    let s = this.getGhostPlayer();
    if (t === this._ownId || (this._isGhostEnabled && s != null && t === s.gameObjectId)) {
      if (this.makeSnowball()) {
        this._gameArenaView?.startWaitingForSnowball();
      }
      return;
    }
    let o = this.getCurrentPlayer();
    let d = this.getPlayer(t);
    if (o != null && d != null && (o.team !== d.team || (this._gameMode === 1 && !d.isGhost))) {
      let c = SnowWarClickType.getClickTypeOnOpponent(r, a);
      this.throwSnowballAtHuman(t, this.getTrajectoryFromClickType(c));
    }
  }
  handleMouseOverOnHuman(t, r, a) {
    let s = this.getPlayer(t);
    if (s != null) {
      if (this._configuration?.getBoolean("snowstorm.settings.show_user_names") === true) {
        let o = s.team === 1 ? 4281310921 : 4290988872;
        this._roomUI?.showGamePlayerName?.(s.gameObjectId, s.name, o, 500);
      }
      if (this._gameState === SnowWarEngine.STATE_STAGE_RUNNING) {
        let o = this.getCurrentPlayer();
        let d = this._gameMode === 1 && o != null && s !== o && !s.isGhost ? (o.team === 1 ? 2 : 1) : s.team;
        this._gameArenaView?.updateTileCursor(d);
      }
    }
  }
  moveOwnAvatarTo(t, r) {
    if (this._gameState !== SnowWarEngine.STATE_STAGE_RUNNING) return;
    let a = this.getCurrentPlayer();
    if (a == null || this._gameArena == null) return;
    let s = t * Tile.TILE_WIDTH;
    let o = r * Tile.TILE_WIDTH;
    if (this.getCurrentStage() != null) {
      this.send(
        new Game2SetUserMoveTargetMessageComposer(s, o, this._gameArena.getTurnNumber(), this._gameArena.subturn),
      );
      this.walkGhost(a, s, o);
    }
  }
  makeSnowball() {
    if (this._gameState !== SnowWarEngine.STATE_STAGE_RUNNING) return false;
    let t = this.getCurrentPlayer();
    return t != null && t.canMakeSnowballs() && this._gameArena != null
      ? (this.send(new Game2MakeSnowballMessageComposer(this._gameArena.getTurnNumber(), this._gameArena.subturn)),
        this.stopGhost(),
        true)
      : false;
  }
  nextTurn(t, r, a = false) {
    this._lastServerTurn = t;
    this._serverChecksums.setProperty(this._lastServerTurn, r);
    this._targetSubTurn = (t + 1) * this._gameArena.getNumberOfSubTurns();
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
    let r = this._configuration?.getProperty("new.user.wing") ?? "";
    if (!(t && r !== NewUserPromoTypeEnum.GAME)) {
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
    let r = this._gameArena.getExtension().getPulseInterval();
    if (!this._waitingForFullStatus && this._timeSinceLastUpdate > r && this._currentSubTurn < this._targetSubTurn) {
      this._gameArena.pulse();
      this._timeSinceLastUpdate -= r;
      this._currentSubTurn++;
      if (this._timeSinceLastUpdate > r) {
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
        let o = this._gameArena.getCheckSum(s);
        let d = this._serverChecksums.getValue(s);
        this.checkGhostLocation(s);
        let c = s < this._lastServerTurn - 3;
        let f = d != null && o != null && d !== o;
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
    let r = this._avatarManager;
    let a = this.context.assets;
    if (!(a instanceof AssetLibraryCollection) || r == null || a.hasAssetLibrary(this.assets.name)) return;
    a.addAssetLibrary(this.assets);
    let s = this.assets.getAssetByName("figure");
    r.injectFigureData(s?.content ?? null);
    r.resetAssetManager();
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
    let a = this.getCurrentPlayer();
    if (a != null && a.canThrowSnowballs() && this._gameArena != null) {
      this.send(
        new Game2ThrowSnowballAtHumanMessageComposer(t, r, this._gameArena.getTurnNumber(), this._gameArena.subturn),
      );
      this.stopGhost();
    }
  }
  throwSnowballAt(t, r, a) {
    let s = this.getCurrentPlayer();
    if (s != null && s.canThrowSnowballs() && this._gameArena != null) {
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
  walkGhost(t, r, a) {
    if (!this._isGhostEnabled || this._gameArena == null) return;
    let s = t.posture !== AvatarAction.POSTURE_SNOWWAR_DIE_BACK && t.posture !== AvatarAction.POSTURE_SNOWWAR_DIE_FRONT;
    let o = this.getGhostPlayer();
    if (o == null || !s) return;
    let d = new NewMoveTargetEvent(o, r, a);
    if (this._ghostImmediateEnabled) {
      d.apply(this._gameArena.getCurrentStage());
    } else {
      this._gameArena.addGameEvent(this._gameArena.getTurnNumber(), this._gameArena.subturn, d);
    }
  }
  stopGhost() {
    if (this._isGhostEnabled) {
      this.getGhostPlayer()?.stopMovement();
    }
  }
  checkGhostLocation(t) {
    if (!this._isGhostEnabled) return;
    let r = this.getCurrentPlayer();
    let a = r?.currentLocation ?? null;
    let s = this.getGhostPlayer();
    if (a == null || s == null) return;
    let o = false;
    for (
      let d = -SnowWarEngine.GHOST_CHECKSUM_TURNS_TO_CHECK;
      d < SnowWarEngine.GHOST_CHECKSUM_TURNS_TO_CHECK && ((o = s.isInGhostDistance(t + d, a)), !o);
      d++
    );
    s.removeGhostLocation(t - SnowWarEngine.GHOST_CHECKSUM_TURNS_TO_CHECK);
    if (!o && t > SnowWarEngine.GHOST_CHECKSUM_TURNS_TO_CHECK && r != null) {
      s.reinitGhost(r);
      s.addGhostLocation(t);
      this._gameArenaView?.showChecksumError(65280);
    }
  }
};
