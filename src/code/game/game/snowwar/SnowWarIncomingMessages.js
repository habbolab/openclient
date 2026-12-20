var snowWarIncomingMessagesDefineProperty = Object.defineProperty;
var snowWarIncomingMessagesSetName = __name(
  (i, value) => snowWarIncomingMessagesDefineProperty(i, "name", { value, configurable: true }),
  "__name",
);
var SnowWarIncomingMessages = class {
  static {
    __name(this, "IncomingMessages");
  }
  constructor(snowWarEngine) {
    this._snowWarEngine = snowWarEngine;
    let communication = this._snowWarEngine?.communication ?? null;
    communication?.addHabboConnectionMessageEvent(new ScrSendUserInfoEvent(this.onSubscriptionStatus));
    communication?.addHabboConnectionMessageEvent(new RoomEntryInfoMessageEvent(this.onRoomEnter));
    communication?.addHabboConnectionMessageEvent(new Game2GameDirectoryStatusMessageEvent(this.onGameDirectoryStatus));
    communication?.addHabboConnectionMessageEvent(new Game2GameCreatedMessageEvent(this.onGameCreated));
    communication?.addHabboConnectionMessageEvent(new Game2GameStartedMessageEvent(this.onGameStarted));
    communication?.addHabboConnectionMessageEvent(new Game2GameCancelledMessageEvent(this.onGameCancelled));
    communication?.addHabboConnectionMessageEvent(new Game2InArenaQueueMessageEvent(this.onInArenaQueue));
    communication?.addHabboConnectionMessageEvent(new Game2UserJoinedGameMessageEvent(this.onUserJoined));
    communication?.addHabboConnectionMessageEvent(new Game2UserLeftGameMessageEvent(this.onUserLeft));
    communication?.addHabboConnectionMessageEvent(new Game2StartCounterMessageEvent(this.onStartCounter));
    communication?.addHabboConnectionMessageEvent(new Game2StopCounterMessageEvent(this.onStopCounter));
    communication?.addHabboConnectionMessageEvent(new Game2GameLongDataMessageEvent(this.onGameLongData));
    communication?.addHabboConnectionMessageEvent(new Game2AccountGameStatusMessageEvent(this.onAccountGameStatus));
    communication?.addHabboConnectionMessageEvent(new Game2JoiningGameFailedMessageEvent(this.onJoiningGameFailed));
    communication?.addHabboConnectionMessageEvent(new Game2StartingGameFailedMessageEvent(this.onStartingGameFailed));
    communication?.addHabboConnectionMessageEvent(new Game2UserBlockedMessageEvent(this.onPlayerBlockStatusChange));
    communication?.addHabboConnectionMessageEvent(new Game2EnterArenaMessageEvent(this.onEnterArena));
    communication?.addHabboConnectionMessageEvent(new Game2ArenaEnteredMessageEvent(this.onArenaEntered));
    communication?.addHabboConnectionMessageEvent(new Game2StageLoadMessageEvent(this.onStageLoad));
    communication?.addHabboConnectionMessageEvent(new Game2StageStillLoadingMessageEvent(this.onStageStillLoading));
    communication?.addHabboConnectionMessageEvent(new Game2StageStartingMessageEvent(this.onStageStarting));
    communication?.addHabboConnectionMessageEvent(new Game2StageRunningMessageEvent(this.onStageRunning));
    communication?.addHabboConnectionMessageEvent(new Game2StageEndingMessageEvent(this.onStageEnding));
    communication?.addHabboConnectionMessageEvent(new Game2GameEndingMessageEvent(this.onGameEnding));
    communication?.addHabboConnectionMessageEvent(
      new Game2PlayerExitedGameArenaMessageEvent(this.onPlayerExitedGameArena),
    );
    communication?.addHabboConnectionMessageEvent(new Game2GameRejoinMessageEvent(this.onRejoinGame));
    communication?.addHabboConnectionMessageEvent(new Game2PlayerRematchesMessageEvent(this.onPlayerRematches));
    communication?.addHabboConnectionMessageEvent(new Game2GameChatFromPlayerMessageEvent(this.onGameChat));
    communication?.addHabboConnectionMessageEvent(new Game2EnterArenaFailedMessageEvent(this.onEnterArenaFailed));
    communication?.addHabboConnectionMessageEvent(new Game2FullGameStatusMessageEvent(this.onFullGameStatus));
    communication?.addHabboConnectionMessageEvent(new Game2GameStatusMessageEvent(this.onGameStatus));
    communication?.addHabboConnectionMessageEvent(new Game2TotalLeaderboardEvent(this.onTotalLeaderboard));
    communication?.addHabboConnectionMessageEvent(new Game2TotalGroupLeaderboardEvent(this.onTotalGroupLeaderboard));
    communication?.addHabboConnectionMessageEvent(new Game2FriendsLeaderboardEvent(this.onFriendsLeaderboard));
    communication?.addHabboConnectionMessageEvent(new Game2WeeklyLeaderboardEvent(this.onWeeklyLeaderboard));
    communication?.addHabboConnectionMessageEvent(new Game2WeeklyGroupLeaderboardEvent(this.onWeeklyGroupLeaderboard));
    communication?.addHabboConnectionMessageEvent(
      new Game2WeeklyFriendsLeaderboardEvent(this.onWeeklyFriendsLeaderboard),
    );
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
    let parser = e.getParser();
    let snowWarEngine = this._snowWarEngine;
    if (snowWarEngine == null) return;
    snowWarEngine.initArena(parser.gameType, parser.fieldType, parser.teamCount, parser.players, parser.mode);
    let gameArena = snowWarEngine.gameArena;
    let currentStage = gameArena?.getCurrentStage();
    if (currentStage != null && parser.gameLevel != null) {
      currentStage.initialize(gameArena, parser.gameLevel);
    }
    snowWarEngine.mainView?.close(false);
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
    let parser = e.getParser();
    this._snowWarEngine?.stageLoading(parser.percentage, parser.finishedPlayers);
  }, "onStageStillLoading");
  onStageStarting = snowWarIncomingMessagesSetName((e) => {
    let parser = e.getParser();
    this.initGameObjects(parser.gameObjects);
    this._snowWarEngine?.startStage(parser.countDown);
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
    let parser = e.getParser();
    if (parser.generalStats != null && parser.gameResult != null) {
      if (this._snowWarEngine != null) {
        this._snowWarEngine.gameMode = parser.mode;
        this._snowWarEngine.snowmanOutcome = parser.snowmanOutcome;
      }
      this._snowWarEngine?.gameOver(parser.timeToNextState, parser.teams, parser.generalStats, parser.gameResult);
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
    let parser = e.getParser();
    let snowWarEngine = this._snowWarEngine;
    if (snowWarEngine != null) {
      snowWarEngine.deathMatchEnabled =
        parser.status === Game2GameDirectoryStatusMessageParser.STATUS_OK && parser.deathMatchEnabled;
      snowWarEngine.cooperativeEnabled =
        parser.status === Game2GameDirectoryStatusMessageParser.STATUS_OK && parser.cooperativeEnabled;
      if (parser.status === Game2GameDirectoryStatusMessageParser.STATUS_OK) {
        snowWarEngine.mainView?.changeBlockStatus(parser.workletBlockLength);
        snowWarEngine.gamesPlayed = parser.gamesPlayed;
        snowWarEngine.onGameDirectoryAvailable(true);
        snowWarEngine.gamesLeft(GameTypeEnum.SNOWWAR, parser.freeGamesLeft === -1, parser.freeGamesLeft);
        return;
      }
      snowWarEngine.onGameDirectoryAvailable(false);
    }
  }, "onGameDirectoryStatus");
  onAccountGameStatus = snowWarIncomingMessagesSetName((e) => {
    let parser = e.getParser();
    this._snowWarEngine?.gamesLeft(parser.gameTypeId, parser.hasUnlimitedGames, parser.freeGamesLeft);
  }, "onAccountGameStatus");
  onGameCreated = snowWarIncomingMessagesSetName((e) => {
    let gameLobbyData = e.getParser().gameLobbyData;
    if (gameLobbyData != null) {
      this._snowWarEngine?.createLobby(gameLobbyData);
    }
  }, "onGameCreated");
  onGameStarted = snowWarIncomingMessagesSetName((e) => {
    let lobbyData = e.getParser().lobbyData;
    if (lobbyData != null) {
      this._snowWarEngine?.gameStarted(lobbyData);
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
    let lobbyView = this._snowWarEngine?.lobbyView;
    if (lobbyView != null) {
      lobbyView.numberOfPlayers = e.getParser().position;
    }
  }, "onInArenaQueue");
  onUserJoined = snowWarIncomingMessagesSetName((e) => {
    let user = e.getParser().user;
    if (user != null) {
      this._snowWarEngine?.userJoined(user);
    }
  }, "onUserJoined");
  onUserLeft = snowWarIncomingMessagesSetName((e) => {
    this._snowWarEngine?.userLeft(e.getParser().userId);
  }, "onUserLeft");
  onGameLongData = snowWarIncomingMessagesSetName((e) => {
    let gameLobbyData = e.getParser().gameLobbyData;
    if (gameLobbyData != null) {
      this._snowWarEngine?.createLobby(gameLobbyData);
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
    let gameArena = this._snowWarEngine?.gameArena;
    let fullStatus = e.getParser().fullStatus;
    let gameStatus = fullStatus?.gameStatus;
    if (!(gameArena == null || fullStatus == null || gameStatus == null)) {
      this._snowWarEngine.gameMode = fullStatus.mode;
      gameArena.getCurrentStage().resetTiles();
      this.initGameObjects(fullStatus.gameObjects);
      gameArena.seekToTurn(gameStatus.turn, gameStatus.checksum);
      this.handleGameStatus(gameStatus, true);
    }
  }, "onFullGameStatus");
  onGameStatus = snowWarIncomingMessagesSetName((e) => {
    this.handleGameStatus(e.getParser().status);
  }, "onGameStatus");
  initGameObjects(e) {
    let gameArena = this._snowWarEngine?.gameArena;
    if (gameArena == null || e == null) return;
    let currentStage = gameArena.getCurrentStage();
    currentStage.removeAllGameObjects();
    for (let a of e.gameObjects)
      switch (a.type) {
        case SnowWarGameObjectData.OBJECT_TYPE_HUMAN: {
          let s = a;
          let sessionDataManager = this._snowWarEngine?.sessionDataManager;
          let d =
            s.isBot === 0 &&
            (sessionDataManager?.userId != null
              ? s.userId === sessionDataManager.userId
              : s.name === sessionDataManager?.userName);
          if (d) {
            this._snowWarEngine.ownId = s.id;
          }
          let humanGameObject = new HumanGameObject(currentStage, s, false, this._snowWarEngine);
          currentStage.addGameObject(humanGameObject.gameObjectId, humanGameObject);
          humanGameObject.visualizationMode = SnowWarViewMode.DEFAULT;
          if (
            d &&
            this._snowWarEngine?.isGhostEnabled &&
            ((humanGameObject.visualizationMode = this._snowWarEngine.isGhostVisualizationEnabled
              ? SnowWarViewMode.GHOST
              : SnowWarViewMode.INVISIBLE),
            this._snowWarEngine.gameArena?.getCurrentStage().getGameObject(humanGameObject.ghostObjectId) == null)
          ) {
            let humanGameObject2 = new HumanGameObject(currentStage, s, true, this._snowWarEngine);
            humanGameObject2.gameObjectId = humanGameObject.ghostObjectId;
            currentStage.addGameObject(humanGameObject2.gameObjectId, humanGameObject2);
          }
          break;
        }
        case SnowWarGameObjectData.OBJECT_TYPE_SNOWBALL: {
          let s = a;
          let snowBallGameObject = new SnowBallGameObject(s.id);
          let gameObject = currentStage.getGameObject(s.throwingHuman);
          snowBallGameObject.initializeFromData(s, gameObject);
          currentStage.addGameObject(snowBallGameObject.gameObjectId, snowBallGameObject);
          break;
        }
        case SnowWarGameObjectData.OBJECT_TYPE_SNOWBALL_MACHINE: {
          let s = a;
          let snowballMachineGameObject = new SnowballMachineGameObject(s, currentStage);
          currentStage.addGameObject(s.id, snowballMachineGameObject);
          break;
        }
        case SnowWarGameObjectData.OBJECT_TYPE_SNOWBALL_PILE: {
          let s = a;
          let snowballPileGameObject = new SnowballPileGameObject(s, currentStage);
          currentStage.addGameObject(s.id, snowballPileGameObject);
          break;
        }
        case SnowWarGameObjectData.OBJECT_TYPE_TREE: {
          let s = a;
          let treeGameObject = new TreeGameObject(s, currentStage);
          currentStage.addGameObject(treeGameObject.gameObjectId, treeGameObject);
          break;
        }
        case SnowWarGameObjectData.OBJECT_TYPE_SNOWMAN_OBJECTIVE: {
          if (a instanceof SnowmanGameObjectData) {
            let snowmanObjectiveGameObject = new SnowmanObjectiveGameObject(a, currentStage);
            currentStage.addGameObject(snowmanObjectiveGameObject.gameObjectId, snowmanObjectiveGameObject);
          }
          break;
        }
      }
  }
  handleGameStatus(e, t = false) {
    let gameArena = this._snowWarEngine?.gameArena;
    if (gameArena == null || e == null) return;
    let turn = e.turn;
    for (let s of e.events.getKeys()) {
      let value = e.events.getValue(s) ?? [];
      for (let d of value) {
        if (this._snowWarEngine?.gameMode === 2) {
          gameArena.addGameEvent(turn + 1, s, new DeferredGameEventsEvent(() => this.handleGameEventData(d)));
          continue;
        }
        let [c, f] = this.handleGameEventData(d);
        if (c != null) {
          gameArena.addGameEvent(turn + 1, s, c);
        }
        if (f != null) {
          gameArena.addGameEvent(turn + 1, s, f);
        }
      }
    }
    this._snowWarEngine?.nextTurn(turn, e.checksum, t);
  }
  handleGameEventData(event) {
    let t = null;
    let r = null;
    switch (event.id) {
      case SnowWarGameEventData.CREATE_SNOWBALL:
        t = this.handleCreateSnowballEvent(event);
        break;
      case SnowWarGameEventData.HUMAN_GETS_SNOWBALLS_FROM_MACHINE:
        t = this.handleHumanGetsSnowballFromMachineEvent(event);
        break;
      case SnowWarGameEventData.HUMAN_STARTS_TO_MAKE_A_SNOWBALL:
        t = this.handleHumanStartsToMakeASnowball(event);
        r = this.handleGhostStartsToMakeASnowball(event);
        break;
      case SnowWarGameEventData.MACHINE_CREATES_SNOWBALL:
        t = this.handleMachineCreatesSnowballEvent(event);
        break;
      case SnowWarGameEventData.NEW_MOVE_TARGET:
        t = this.handleNewMoveTargetEvent(event);
        break;
      case SnowWarGameEventData.THROW_SNOWBALL_AT_HUMAN:
        t = this.handleThrowSnowballAtHuman(event);
        r = this.handleGhostThrowSnowballAtHuman(event);
        break;
      case SnowWarGameEventData.THROW_SNOWBALL_AT_POSITION:
        t = this.handleThrowSnowballAtPosition(event);
        r = this.handleGhostThrowSnowballAtPosition(event);
        break;
      case SnowWarGameEventData.HUMAN_LEFT_GAME:
        t = this.handleHumanLeftGameEvent(event);
        break;
      case SnowWarGameEventData.SNOWMAN_WAVE:
        if (event instanceof SnowmanWaveEventData) {
          let gameObject = this._snowWarEngine?.gameArena?.getCurrentStage().getGameObject(event.snowmanGameObjectId);
          t = new SnowmanObjectiveWaveEvent(
            gameObject instanceof SnowmanObjectiveGameObject ? gameObject : null,
            event.currentWave,
            event.waveEnemyCount,
          );
        }
        break;
      case SnowWarGameEventData.CREATE_BOT:
        if (event instanceof CreateBotEventData && this._snowWarEngine != null) {
          t = new HumanJoinedGameEvent(event.human, this._snowWarEngine);
        }
        break;
      case SnowWarGameEventData.SNOWMAN_FINISH:
        if (event instanceof SnowmanFinishEventData) {
          let gameObject = this._snowWarEngine?.gameArena?.getCurrentStage().getGameObject(event.snowmanGameObjectId);
          t = new SnowmanObjectiveFinishedEvent(
            gameObject instanceof SnowmanObjectiveGameObject ? gameObject : null,
            event.outcome,
          );
        }
        break;
    }
    return [t, r];
  }
  handleHumanGetsSnowballFromMachineEvent(event) {
    let currentStage = this._snowWarEngine?.gameArena?.getCurrentStage();
    let gameObject = currentStage?.getGameObject(event.humanGameObjectId);
    let gameObject2 = currentStage?.getGameObject(event.snowBallMachineReference);
    return new HumanGetsSnowballsFromMachineEvent(gameObject, gameObject2);
  }
  handleMachineCreatesSnowballEvent(event) {
    let gameObject = this._snowWarEngine?.gameArena?.getCurrentStage()?.getGameObject(event.snowBallMachineReference);
    return new MachineCreatesSnowballEvent(gameObject);
  }
  handleThrowSnowballAtPosition(event) {
    let gameObject = this._snowWarEngine?.gameArena?.getCurrentStage()?.getGameObject(event.humanGameObjectId);
    return new HumanThrowsSnowballAtPositionEvent(gameObject, event.targetX, event.targetY, event.trajectory);
  }
  handleThrowSnowballAtHuman(event) {
    let currentStage = this._snowWarEngine?.gameArena?.getCurrentStage();
    let gameObject = currentStage?.getGameObject(event.humanGameObjectId);
    let gameObject2 = currentStage?.getGameObject(event.targetHumanGameObjectId);
    return new HumanThrowsSnowballAtHumanEvent(gameObject, gameObject2, event.trajectory);
  }
  handleHumanStartsToMakeASnowball(event) {
    let gameObject = this._snowWarEngine?.gameArena?.getCurrentStage()?.getGameObject(event.humanGameObjectId);
    return new HumanStartsToMakeASnowballEvent(gameObject);
  }
  handleCreateSnowballEvent(event) {
    let gameObject = this._snowWarEngine?.gameArena?.getCurrentStage()?.getGameObject(event.humanGameObjectId);
    return new CreateSnowballEvent(
      event.snowBallGameObjectId,
      gameObject,
      event.targetX,
      event.targetY,
      event.trajectory,
    );
  }
  handleNewMoveTargetEvent(event) {
    let gameObject = this._snowWarEngine?.gameArena?.getCurrentStage()?.getGameObject(event.humanGameObjectId);
    return new NewMoveTargetEvent(gameObject, event.x, event.y);
  }
  handleHumanLeftGameEvent(event) {
    let gameObject = this._snowWarEngine?.gameArena?.getCurrentStage()?.getGameObject(event.humanGameObjectId);
    return new HumanLeftGameEvent(gameObject);
  }
  handleGhostThrowSnowballAtPosition(event) {
    return this._snowWarEngine?.isGhostEnabled === true && event.humanGameObjectId === this._snowWarEngine.ownId
      ? new HumanThrowsSnowballAtPositionEvent(
          this._snowWarEngine.getGhostPlayer(),
          event.targetX,
          event.targetY,
          event.trajectory,
        )
      : null;
  }
  handleGhostThrowSnowballAtHuman(event) {
    if (this._snowWarEngine?.isGhostEnabled === true && event.humanGameObjectId === this._snowWarEngine.ownId) {
      let gameObject = this._snowWarEngine.gameArena?.getCurrentStage().getGameObject(event.targetHumanGameObjectId);
      return new HumanThrowsSnowballAtHumanEvent(this._snowWarEngine.getGhostPlayer(), gameObject, event.trajectory);
    }
    return null;
  }
  handleGhostStartsToMakeASnowball(event) {
    return this._snowWarEngine?.isGhostEnabled === true && event.humanGameObjectId === this._snowWarEngine.ownId
      ? new HumanStartsToMakeASnowballEvent(this._snowWarEngine.getGhostPlayer())
      : null;
  }
  onGameChat = snowWarIncomingMessagesSetName((e) => {
    let parser = e.getParser();
    this._snowWarEngine?.addChatMessage(parser.userId, parser.chatMessage);
  }, "onGameChat");
  onSubscriptionStatus = snowWarIncomingMessagesSetName((e) => {
    let snowWarEngine = this._snowWarEngine;
    if (snowWarEngine != null) {
      snowWarEngine.send(new Game2GetAccountGameStatusMessageComposer(GameTypeEnum.SNOWWAR));
      !snowWarEngine.mainView?.gameLobbyWindowActive &&
        (snowWarEngine.gameCenterEnabled || snowWarEngine.mainView?.openMainWindow(false));
    }
  }, "onSubscriptionStatus");
  onRoomEnter = snowWarIncomingMessagesSetName((e) => {
    this._snowWarEngine?.promoteGame();
  }, "onRoomEnter");
  onFriendsLeaderboard = snowWarIncomingMessagesSetName((e) => {
    let parser = e.getParser();
    if (parser.leaderboard != null) {
      this._snowWarEngine?.leaderboard?.addFriendAllTimeData(parser.leaderboard, parser.totalListSize);
    }
  }, "onFriendsLeaderboard");
  onTotalLeaderboard = snowWarIncomingMessagesSetName((e) => {
    let parser = e.getParser();
    if (parser.leaderboard != null) {
      this._snowWarEngine?.leaderboard?.addAllTimeData(parser.leaderboard, parser.totalListSize);
    }
  }, "onTotalLeaderboard");
  onTotalGroupLeaderboard = snowWarIncomingMessagesSetName((e) => {
    let parser = e.getParser();
    if (parser.leaderboard != null) {
      this._snowWarEngine?.leaderboard?.addAllTimeGroupData(
        parser.leaderboard,
        parser.totalListSize,
        parser.favouriteGroupId,
      );
    }
  }, "onTotalGroupLeaderboard");
  onWeeklyGroupLeaderboard = snowWarIncomingMessagesSetName((e) => {
    let parser = e.getParser();
    if (parser.leaderboard != null) {
      this._snowWarEngine?.leaderboard?.addWeeklyGroupData(
        parser.year,
        parser.week,
        parser.leaderboard,
        parser.totalListSize,
        parser.maxOffset,
        parser.minutesUntilReset,
        parser.favouriteGroupId,
      );
    }
  }, "onWeeklyGroupLeaderboard");
  onWeeklyLeaderboard = snowWarIncomingMessagesSetName((e) => {
    let parser = e.getParser();
    if (parser.leaderboard != null) {
      this._snowWarEngine?.leaderboard?.addWeeklyData(
        parser.year,
        parser.week,
        parser.leaderboard,
        parser.totalListSize,
        parser.maxOffset,
        parser.minutesUntilReset,
      );
    }
  }, "onWeeklyLeaderboard");
  onWeeklyFriendsLeaderboard = snowWarIncomingMessagesSetName((e) => {
    let parser = e.getParser();
    if (parser.leaderboard != null) {
      this._snowWarEngine?.leaderboard?.addFriendWeeklyData(
        parser.year,
        parser.week,
        parser.leaderboard,
        parser.totalListSize,
        parser.maxOffset,
        parser.minutesUntilReset,
      );
    }
  }, "onWeeklyFriendsLeaderboard");
};
