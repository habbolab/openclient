var snowWarIncomingMessagesDefineProperty = Object.defineProperty;
var snowWarIncomingMessagesSetName = __name(
  (i, e) => snowWarIncomingMessagesDefineProperty(i, "name", { value: e, configurable: true }),
  "__name",
);
var SnowWarIncomingMessages = class {
  static {
    __name(this, "IncomingMessages");
  }
  constructor(e) {
    this._snowWarEngine = e;
    let t = this._snowWarEngine?.communication ?? null;
    t?.addHabboConnectionMessageEvent(new ScrSendUserInfoEvent(this.onSubscriptionStatus));
    t?.addHabboConnectionMessageEvent(new RoomEntryInfoMessageEvent(this.onRoomEnter));
    t?.addHabboConnectionMessageEvent(new Game2GameDirectoryStatusMessageEvent(this.onGameDirectoryStatus));
    t?.addHabboConnectionMessageEvent(new Game2GameCreatedMessageEvent(this.onGameCreated));
    t?.addHabboConnectionMessageEvent(new Game2GameStartedMessageEvent(this.onGameStarted));
    t?.addHabboConnectionMessageEvent(new Game2GameCancelledMessageEvent(this.onGameCancelled));
    t?.addHabboConnectionMessageEvent(new Game2InArenaQueueMessageEvent(this.onInArenaQueue));
    t?.addHabboConnectionMessageEvent(new Game2UserJoinedGameMessageEvent(this.onUserJoined));
    t?.addHabboConnectionMessageEvent(new Game2UserLeftGameMessageEvent(this.onUserLeft));
    t?.addHabboConnectionMessageEvent(new Game2StartCounterMessageEvent(this.onStartCounter));
    t?.addHabboConnectionMessageEvent(new Game2StopCounterMessageEvent(this.onStopCounter));
    t?.addHabboConnectionMessageEvent(new Game2GameLongDataMessageEvent(this.onGameLongData));
    t?.addHabboConnectionMessageEvent(new Game2AccountGameStatusMessageEvent(this.onAccountGameStatus));
    t?.addHabboConnectionMessageEvent(new Game2JoiningGameFailedMessageEvent(this.onJoiningGameFailed));
    t?.addHabboConnectionMessageEvent(new Game2StartingGameFailedMessageEvent(this.onStartingGameFailed));
    t?.addHabboConnectionMessageEvent(new Game2UserBlockedMessageEvent(this.onPlayerBlockStatusChange));
    t?.addHabboConnectionMessageEvent(new Game2EnterArenaMessageEvent(this.onEnterArena));
    t?.addHabboConnectionMessageEvent(new Game2ArenaEnteredMessageEvent(this.onArenaEntered));
    t?.addHabboConnectionMessageEvent(new Game2StageLoadMessageEvent(this.onStageLoad));
    t?.addHabboConnectionMessageEvent(new Game2StageStillLoadingMessageEvent(this.onStageStillLoading));
    t?.addHabboConnectionMessageEvent(new Game2StageStartingMessageEvent(this.onStageStarting));
    t?.addHabboConnectionMessageEvent(new Game2StageRunningMessageEvent(this.onStageRunning));
    t?.addHabboConnectionMessageEvent(new Game2StageEndingMessageEvent(this.onStageEnding));
    t?.addHabboConnectionMessageEvent(new Game2GameEndingMessageEvent(this.onGameEnding));
    t?.addHabboConnectionMessageEvent(new Game2PlayerExitedGameArenaMessageEvent(this.onPlayerExitedGameArena));
    t?.addHabboConnectionMessageEvent(new Game2GameRejoinMessageEvent(this.onRejoinGame));
    t?.addHabboConnectionMessageEvent(new Game2PlayerRematchesMessageEvent(this.onPlayerRematches));
    t?.addHabboConnectionMessageEvent(new Game2GameChatFromPlayerMessageEvent(this.onGameChat));
    t?.addHabboConnectionMessageEvent(new Game2EnterArenaFailedMessageEvent(this.onEnterArenaFailed));
    t?.addHabboConnectionMessageEvent(new Game2FullGameStatusMessageEvent(this.onFullGameStatus));
    t?.addHabboConnectionMessageEvent(new Game2GameStatusMessageEvent(this.onGameStatus));
    t?.addHabboConnectionMessageEvent(new Game2TotalLeaderboardEvent(this.onTotalLeaderboard));
    t?.addHabboConnectionMessageEvent(new Game2TotalGroupLeaderboardEvent(this.onTotalGroupLeaderboard));
    t?.addHabboConnectionMessageEvent(new Game2FriendsLeaderboardEvent(this.onFriendsLeaderboard));
    t?.addHabboConnectionMessageEvent(new Game2WeeklyLeaderboardEvent(this.onWeeklyLeaderboard));
    t?.addHabboConnectionMessageEvent(new Game2WeeklyGroupLeaderboardEvent(this.onWeeklyGroupLeaderboard));
    t?.addHabboConnectionMessageEvent(new Game2WeeklyFriendsLeaderboardEvent(this.onWeeklyFriendsLeaderboard));
  }
  static {
    snowWarIncomingMessagesSetName(this, "IncomingMessages");
  }
  _previewerDisposed = false;
  dispose() {
    this._snowWarEngine = null;
    this._previewerDisposed = true;
  }
  get disposed() {
    return this._previewerDisposed;
  }
  onEnterArena = snowWarIncomingMessagesSetName((e) => {
    let t = e.getParser();
    let r = this._snowWarEngine;
    if (r == null) return;
    r.initArena(t.gameType, t.fieldType, t.teamCount, t.players, t.mode);
    let a = r.gameArena;
    let s = a?.getCurrentStage();
    if (s != null && t.gameLevel != null) {
      s.initialize(a, t.gameLevel);
    }
    r.mainView?.close(false);
  }, "onEnterArena");
  onEnterArenaFailed = snowWarIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, Game2EnterArenaFailedMessageParser);
    if (t == null) return;
    let r = "snowwar.error.generic";
    if (t.reason === Game2EnterArenaFailedMessageParser.GAME_ALREADY_STARTED) {
      r = "snowwar.error.game_already_started";
    }
    this._snowWarEngine?.alert(`\${${r}}`);
  }, "onEnterArenaFailed");
  onArenaEntered = snowWarIncomingMessagesSetName((e) => {}, "onArenaEntered");
  onStageLoad = snowWarIncomingMessagesSetName((e) => {
    this._snowWarEngine?.initView();
  }, "onStageLoad");
  onStageStillLoading = snowWarIncomingMessagesSetName((e) => {
    let t = e.getParser();
    this._snowWarEngine?.stageLoading(t.percentage, t.finishedPlayers);
  }, "onStageStillLoading");
  onStageStarting = snowWarIncomingMessagesSetName((e) => {
    let t = e.getParser();
    this.initGameObjects(t.gameObjects);
    this._snowWarEngine?.startStage(t.countDown);
  }, "onStageStarting");
  onStageRunning = snowWarIncomingMessagesSetName((e) => {
    this._snowWarEngine?.stageRunning(e.getParser().timeToStageEnd);
  }, "onStageRunning");
  onStageEnding = snowWarIncomingMessagesSetName((e) => {
    if (e.getParser().timeToNextState === 0) {
      this._snowWarEngine?.resetGameSession();
    }
  }, "onStageEnding");
  onGameEnding = snowWarIncomingMessagesSetName((e) => {
    let t = e.getParser();
    if (t.generalStats != null && t.gameResult != null) {
      if (this._snowWarEngine != null) {
        this._snowWarEngine.gameMode = t.mode;
        this._snowWarEngine.snowmanOutcome = t.snowmanOutcome;
      }
      this._snowWarEngine?.gameOver(t.timeToNextState, t.teams, t.generalStats, t.gameResult);
    }
  }, "onGameEnding");
  onPlayerExitedGameArena = snowWarIncomingMessagesSetName((e) => {}, "onPlayerExitedGameArena");
  onRejoinGame = snowWarIncomingMessagesSetName((e) => {
    this._snowWarEngine?.rejoinGame(e.getParser().roomBeforeGame);
  }, "onRejoinGame");
  onPlayerRematches = snowWarIncomingMessagesSetName((e) => {
    this._snowWarEngine?.playerRematches(e.getParser().userId);
  }, "onPlayerRematches");
  onGameDirectoryStatus = snowWarIncomingMessagesSetName((e) => {
    let t = e.getParser();
    let r = this._snowWarEngine;
    if (r != null) {
      r.deathMatchEnabled = t.status === Game2GameDirectoryStatusMessageParser.STATUS_OK && t.deathMatchEnabled;
      r.cooperativeEnabled = t.status === Game2GameDirectoryStatusMessageParser.STATUS_OK && t.cooperativeEnabled;
      if (t.status === Game2GameDirectoryStatusMessageParser.STATUS_OK) {
        r.mainView?.changeBlockStatus(t.workletBlockLength);
        r.gamesPlayed = t.gamesPlayed;
        r.onGameDirectoryAvailable(true);
        r.gamesLeft(GameTypeEnum.SNOWWAR, t.freeGamesLeft === -1, t.freeGamesLeft);
        return;
      }
      r.onGameDirectoryAvailable(false);
    }
  }, "onGameDirectoryStatus");
  onAccountGameStatus = snowWarIncomingMessagesSetName((e) => {
    let t = e.getParser();
    this._snowWarEngine?.gamesLeft(t.gameTypeId, t.hasUnlimitedGames, t.freeGamesLeft);
  }, "onAccountGameStatus");
  onGameCreated = snowWarIncomingMessagesSetName((e) => {
    let t = e.getParser().gameLobbyData;
    if (t != null) {
      this._snowWarEngine?.createLobby(t);
    }
  }, "onGameCreated");
  onGameStarted = snowWarIncomingMessagesSetName((e) => {
    let t = e.getParser().lobbyData;
    if (t != null) {
      this._snowWarEngine?.gameStarted(t);
    }
  }, "onGameStarted");
  onStartCounter = snowWarIncomingMessagesSetName((e) => {
    this._snowWarEngine?.startLobbyCounter(e.getParser().countDownLength);
  }, "onStartCounter");
  onStopCounter = snowWarIncomingMessagesSetName((e) => {
    this._snowWarEngine?.stopLobbyCounter();
  }, "onStopCounter");
  onGameCancelled = snowWarIncomingMessagesSetName((e) => {
    this._snowWarEngine?.gameCancelled(false);
  }, "onGameCancelled");
  onInArenaQueue = snowWarIncomingMessagesSetName((e) => {
    let t = this._snowWarEngine?.lobbyView;
    if (t != null) {
      t.numberOfPlayers = e.getParser().position;
    }
  }, "onInArenaQueue");
  onUserJoined = snowWarIncomingMessagesSetName((e) => {
    let t = e.getParser().user;
    if (t != null) {
      this._snowWarEngine?.userJoined(t);
    }
  }, "onUserJoined");
  onUserLeft = snowWarIncomingMessagesSetName((e) => {
    this._snowWarEngine?.userLeft(e.getParser().userId);
  }, "onUserLeft");
  onGameLongData = snowWarIncomingMessagesSetName((e) => {
    let t = e.getParser().gameLobbyData;
    if (t != null) {
      this._snowWarEngine?.createLobby(t);
    }
  }, "onGameLongData");
  onJoiningGameFailed = snowWarIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, Game2JoiningGameFailedMessageParser);
    if (t == null) return;
    let r = "snowwar.error.generic";
    switch (t.reason) {
      case Game2JoiningGameFailedMessageParser.USER_HAS_ACTIVE_INSTANCE:
      case Game2JoiningGameFailedMessageParser.USER_HAS_PENDING_INSTANCE_REQUEST:
        r = "snowwar.error.has_active_instance";
        break;
      case Game2JoiningGameFailedMessageParser.USER_HAS_NO_FREE_GAMES_LEFT:
        r = "snowwar.error.no_free_games_left";
        break;
      case Game2JoiningGameFailedMessageParser.DUPLICATE_MACHINEID:
        r = "snowwar.error.duplicate_machineid";
        break;
    }
    this._snowWarEngine?.alert(`\${${r}}`);
  }, "onJoiningGameFailed");
  onStartingGameFailed = snowWarIncomingMessagesSetName((e) => {
    this._snowWarEngine?.alert("${snowwar.error.generic}");
  }, "onStartingGameFailed");
  onPlayerBlockStatusChange = snowWarIncomingMessagesSetName((e) => {
    this._snowWarEngine?.mainView?.changeBlockStatus(e.getParser().playerBlockLength);
  }, "onPlayerBlockStatusChange");
  onFullGameStatus = snowWarIncomingMessagesSetName((e) => {
    let t = this._snowWarEngine?.gameArena;
    let r = e.getParser().fullStatus;
    let a = r?.gameStatus;
    if (!(t == null || r == null || a == null)) {
      this._snowWarEngine.gameMode = r.mode;
      t.getCurrentStage().resetTiles();
      this.initGameObjects(r.gameObjects);
      t.seekToTurn(a.turn, a.checksum);
      this.handleGameStatus(a, true);
    }
  }, "onFullGameStatus");
  onGameStatus = snowWarIncomingMessagesSetName((e) => {
    this.handleGameStatus(e.getParser().status);
  }, "onGameStatus");
  initGameObjects(e) {
    let t = this._snowWarEngine?.gameArena;
    if (t == null || e == null) return;
    let r = t.getCurrentStage();
    r.removeAllGameObjects();
    for (let a of e.gameObjects)
      switch (a.type) {
        case SnowWarGameObjectData.OBJECT_TYPE_HUMAN: {
          let s = a;
          let o = this._snowWarEngine?.sessionDataManager;
          let d = s.isBot === 0 && (o?.userId != null ? s.userId === o.userId : s.name === o?.userName);
          if (d) {
            this._snowWarEngine.ownId = s.id;
          }
          let c = new HumanGameObject(r, s, false, this._snowWarEngine);
          r.addGameObject(c.gameObjectId, c);
          c.visualizationMode = SnowWarViewMode.DEFAULT;
          if (
            d &&
            this._snowWarEngine?.isGhostEnabled &&
            ((c.visualizationMode = this._snowWarEngine.isGhostVisualizationEnabled
              ? SnowWarViewMode.GHOST
              : SnowWarViewMode.INVISIBLE),
            this._snowWarEngine.gameArena?.getCurrentStage().getGameObject(c.ghostObjectId) == null)
          ) {
            let f = new HumanGameObject(r, s, true, this._snowWarEngine);
            f.gameObjectId = c.ghostObjectId;
            r.addGameObject(f.gameObjectId, f);
          }
          break;
        }
        case SnowWarGameObjectData.OBJECT_TYPE_SNOWBALL: {
          let s = a;
          let o = new SnowBallGameObject(s.id);
          let d = r.getGameObject(s.throwingHuman);
          o.initializeFromData(s, d);
          r.addGameObject(o.gameObjectId, o);
          break;
        }
        case SnowWarGameObjectData.OBJECT_TYPE_SNOWBALL_MACHINE: {
          let s = a;
          let o = new SnowballMachineGameObject(s, r);
          r.addGameObject(s.id, o);
          break;
        }
        case SnowWarGameObjectData.OBJECT_TYPE_SNOWBALL_PILE: {
          let s = a;
          let o = new SnowballPileGameObject(s, r);
          r.addGameObject(s.id, o);
          break;
        }
        case SnowWarGameObjectData.OBJECT_TYPE_TREE: {
          let s = a;
          let o = new TreeGameObject(s, r);
          r.addGameObject(o.gameObjectId, o);
          break;
        }
        case SnowWarGameObjectData.OBJECT_TYPE_SNOWMAN_OBJECTIVE: {
          if (a instanceof SnowmanGameObjectData) {
            let s = new SnowmanObjectiveGameObject(a, r);
            r.addGameObject(s.gameObjectId, s);
          }
          break;
        }
      }
  }
  handleGameStatus(e, t = false) {
    let r = this._snowWarEngine?.gameArena;
    if (r == null || e == null) return;
    let a = e.turn;
    for (let s of e.events.getKeys()) {
      let o = e.events.getValue(s) ?? [];
      for (let d of o) {
        if (this._snowWarEngine?.gameMode === 2) {
          r.addGameEvent(a + 1, s, new DeferredGameEventsEvent(() => this.handleGameEventData(d)));
          continue;
        }
        let [c, f] = this.handleGameEventData(d);
        if (c != null) {
          r.addGameEvent(a + 1, s, c);
        }
        if (f != null) {
          r.addGameEvent(a + 1, s, f);
        }
      }
    }
    this._snowWarEngine?.nextTurn(a, e.checksum, t);
  }
  handleGameEventData(e) {
    let t = null;
    let r = null;
    switch (e.id) {
      case SnowWarGameEventData.CREATE_SNOWBALL:
        t = this.handleCreateSnowballEvent(e);
        break;
      case SnowWarGameEventData.HUMAN_GETS_SNOWBALLS_FROM_MACHINE:
        t = this.handleHumanGetsSnowballFromMachineEvent(e);
        break;
      case SnowWarGameEventData.HUMAN_STARTS_TO_MAKE_A_SNOWBALL:
        t = this.handleHumanStartsToMakeASnowball(e);
        r = this.handleGhostStartsToMakeASnowball(e);
        break;
      case SnowWarGameEventData.MACHINE_CREATES_SNOWBALL:
        t = this.handleMachineCreatesSnowballEvent(e);
        break;
      case SnowWarGameEventData.NEW_MOVE_TARGET:
        t = this.handleNewMoveTargetEvent(e);
        break;
      case SnowWarGameEventData.THROW_SNOWBALL_AT_HUMAN:
        t = this.handleThrowSnowballAtHuman(e);
        r = this.handleGhostThrowSnowballAtHuman(e);
        break;
      case SnowWarGameEventData.THROW_SNOWBALL_AT_POSITION:
        t = this.handleThrowSnowballAtPosition(e);
        r = this.handleGhostThrowSnowballAtPosition(e);
        break;
      case SnowWarGameEventData.HUMAN_LEFT_GAME:
        t = this.handleHumanLeftGameEvent(e);
        break;
      case SnowWarGameEventData.SNOWMAN_WAVE:
        if (e instanceof SnowmanWaveEventData) {
          let a = this._snowWarEngine?.gameArena?.getCurrentStage().getGameObject(e.snowmanGameObjectId);
          t = new SnowmanObjectiveWaveEvent(
            a instanceof SnowmanObjectiveGameObject ? a : null,
            e.currentWave,
            e.waveEnemyCount,
          );
        }
        break;
      case SnowWarGameEventData.CREATE_BOT:
        if (e instanceof CreateBotEventData && this._snowWarEngine != null) {
          t = new HumanJoinedGameEvent(e.human, this._snowWarEngine);
        }
        break;
      case SnowWarGameEventData.SNOWMAN_FINISH:
        if (e instanceof SnowmanFinishEventData) {
          let a = this._snowWarEngine?.gameArena?.getCurrentStage().getGameObject(e.snowmanGameObjectId);
          t = new SnowmanObjectiveFinishedEvent(a instanceof SnowmanObjectiveGameObject ? a : null, e.outcome);
        }
        break;
    }
    return [t, r];
  }
  handleHumanGetsSnowballFromMachineEvent(e) {
    let t = this._snowWarEngine?.gameArena?.getCurrentStage();
    let r = t?.getGameObject(e.humanGameObjectId);
    let a = t?.getGameObject(e.snowBallMachineReference);
    return new HumanGetsSnowballsFromMachineEvent(r, a);
  }
  handleMachineCreatesSnowballEvent(e) {
    let r = this._snowWarEngine?.gameArena?.getCurrentStage()?.getGameObject(e.snowBallMachineReference);
    return new MachineCreatesSnowballEvent(r);
  }
  handleThrowSnowballAtPosition(e) {
    let r = this._snowWarEngine?.gameArena?.getCurrentStage()?.getGameObject(e.humanGameObjectId);
    return new HumanThrowsSnowballAtPositionEvent(r, e.targetX, e.targetY, e.trajectory);
  }
  handleThrowSnowballAtHuman(e) {
    let t = this._snowWarEngine?.gameArena?.getCurrentStage();
    let r = t?.getGameObject(e.humanGameObjectId);
    let a = t?.getGameObject(e.targetHumanGameObjectId);
    return new HumanThrowsSnowballAtHumanEvent(r, a, e.trajectory);
  }
  handleHumanStartsToMakeASnowball(e) {
    let r = this._snowWarEngine?.gameArena?.getCurrentStage()?.getGameObject(e.humanGameObjectId);
    return new HumanStartsToMakeASnowballEvent(r);
  }
  handleCreateSnowballEvent(e) {
    let r = this._snowWarEngine?.gameArena?.getCurrentStage()?.getGameObject(e.humanGameObjectId);
    return new CreateSnowballEvent(e.snowBallGameObjectId, r, e.targetX, e.targetY, e.trajectory);
  }
  handleNewMoveTargetEvent(e) {
    let r = this._snowWarEngine?.gameArena?.getCurrentStage()?.getGameObject(e.humanGameObjectId);
    return new NewMoveTargetEvent(r, e.x, e.y);
  }
  handleHumanLeftGameEvent(e) {
    let r = this._snowWarEngine?.gameArena?.getCurrentStage()?.getGameObject(e.humanGameObjectId);
    return new HumanLeftGameEvent(r);
  }
  handleGhostThrowSnowballAtPosition(e) {
    return this._snowWarEngine?.isGhostEnabled === true && e.humanGameObjectId === this._snowWarEngine.ownId
      ? new HumanThrowsSnowballAtPositionEvent(this._snowWarEngine.getGhostPlayer(), e.targetX, e.targetY, e.trajectory)
      : null;
  }
  handleGhostThrowSnowballAtHuman(e) {
    if (this._snowWarEngine?.isGhostEnabled === true && e.humanGameObjectId === this._snowWarEngine.ownId) {
      let t = this._snowWarEngine.gameArena?.getCurrentStage().getGameObject(e.targetHumanGameObjectId);
      return new HumanThrowsSnowballAtHumanEvent(this._snowWarEngine.getGhostPlayer(), t, e.trajectory);
    }
    return null;
  }
  handleGhostStartsToMakeASnowball(e) {
    return this._snowWarEngine?.isGhostEnabled === true && e.humanGameObjectId === this._snowWarEngine.ownId
      ? new HumanStartsToMakeASnowballEvent(this._snowWarEngine.getGhostPlayer())
      : null;
  }
  onGameChat = snowWarIncomingMessagesSetName((e) => {
    let t = e.getParser();
    this._snowWarEngine?.addChatMessage(t.userId, t.chatMessage);
  }, "onGameChat");
  onSubscriptionStatus = snowWarIncomingMessagesSetName((e) => {
    let t = this._snowWarEngine;
    if (t != null) {
      t.send(new Game2GetAccountGameStatusMessageComposer(GameTypeEnum.SNOWWAR));
      !t.mainView?.gameLobbyWindowActive && (t.gameCenterEnabled || t.mainView?.openMainWindow(false));
    }
  }, "onSubscriptionStatus");
  onRoomEnter = snowWarIncomingMessagesSetName((e) => {
    this._snowWarEngine?.promoteGame();
  }, "onRoomEnter");
  onFriendsLeaderboard = snowWarIncomingMessagesSetName((e) => {
    let t = e.getParser();
    if (t.leaderboard != null) {
      this._snowWarEngine?.leaderboard?.addFriendAllTimeData(t.leaderboard, t.totalListSize);
    }
  }, "onFriendsLeaderboard");
  onTotalLeaderboard = snowWarIncomingMessagesSetName((e) => {
    let t = e.getParser();
    if (t.leaderboard != null) {
      this._snowWarEngine?.leaderboard?.addAllTimeData(t.leaderboard, t.totalListSize);
    }
  }, "onTotalLeaderboard");
  onTotalGroupLeaderboard = snowWarIncomingMessagesSetName((e) => {
    let t = e.getParser();
    if (t.leaderboard != null) {
      this._snowWarEngine?.leaderboard?.addAllTimeGroupData(t.leaderboard, t.totalListSize, t.favouriteGroupId);
    }
  }, "onTotalGroupLeaderboard");
  onWeeklyGroupLeaderboard = snowWarIncomingMessagesSetName((e) => {
    let t = e.getParser();
    if (t.leaderboard != null) {
      this._snowWarEngine?.leaderboard?.addWeeklyGroupData(
        t.year,
        t.week,
        t.leaderboard,
        t.totalListSize,
        t.maxOffset,
        t.minutesUntilReset,
        t.favouriteGroupId,
      );
    }
  }, "onWeeklyGroupLeaderboard");
  onWeeklyLeaderboard = snowWarIncomingMessagesSetName((e) => {
    let t = e.getParser();
    if (t.leaderboard != null) {
      this._snowWarEngine?.leaderboard?.addWeeklyData(
        t.year,
        t.week,
        t.leaderboard,
        t.totalListSize,
        t.maxOffset,
        t.minutesUntilReset,
      );
    }
  }, "onWeeklyLeaderboard");
  onWeeklyFriendsLeaderboard = snowWarIncomingMessagesSetName((e) => {
    let t = e.getParser();
    if (t.leaderboard != null) {
      this._snowWarEngine?.leaderboard?.addFriendWeeklyData(
        t.year,
        t.week,
        t.leaderboard,
        t.totalListSize,
        t.maxOffset,
        t.minutesUntilReset,
      );
    }
  }, "onWeeklyFriendsLeaderboard");
};
