var snowWarIncomingMessagesDefineProperty = Object.defineProperty;
var snowWarIncomingMessagesSetName = __name(
  (target, value) => snowWarIncomingMessagesDefineProperty(target, "name", { value, configurable: true }),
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
  onEnterArena = snowWarIncomingMessagesSetName((event) => {
    let parser = event.getParser();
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
  onEnterArenaFailed = snowWarIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, Game2EnterArenaFailedMessageParser);
    if (parser == null) return;
    let errorKey = "snowwar.error.generic";
    if (parser.reason === Game2EnterArenaFailedMessageParser.GAME_ALREADY_STARTED) {
      errorKey = "snowwar.error.game_already_started";
    }
    this._snowWarEngine?.alert(`\${${errorKey}}`);
  }, "onEnterArenaFailed");
  onArenaEntered = snowWarIncomingMessagesSetName((event) => {}, "onArenaEntered");
  onStageLoad = snowWarIncomingMessagesSetName((event) => {
    this._snowWarEngine?.initView();
  }, "onStageLoad");
  onStageStillLoading = snowWarIncomingMessagesSetName((event) => {
    let parser = event.getParser();
    this._snowWarEngine?.stageLoading(parser.percentage, parser.finishedPlayers);
  }, "onStageStillLoading");
  onStageStarting = snowWarIncomingMessagesSetName((event) => {
    let parser = event.getParser();
    this.initGameObjects(parser.gameObjects);
    this._snowWarEngine?.startStage(parser.countDown);
  }, "onStageStarting");
  onStageRunning = snowWarIncomingMessagesSetName((event) => {
    this._snowWarEngine?.stageRunning(event.getParser().timeToStageEnd);
  }, "onStageRunning");
  onStageEnding = snowWarIncomingMessagesSetName((event) => {
    if (event.getParser().timeToNextState === 0) {
      this._snowWarEngine?.resetGameSession();
    }
  }, "onStageEnding");
  onGameEnding = snowWarIncomingMessagesSetName((event) => {
    let parser = event.getParser();
    if (parser.generalStats != null && parser.gameResult != null) {
      if (this._snowWarEngine != null) {
        this._snowWarEngine.gameMode = parser.mode;
        this._snowWarEngine.snowmanOutcome = parser.snowmanOutcome;
      }
      this._snowWarEngine?.gameOver(parser.timeToNextState, parser.teams, parser.generalStats, parser.gameResult);
    }
  }, "onGameEnding");
  onPlayerExitedGameArena = snowWarIncomingMessagesSetName((event) => {}, "onPlayerExitedGameArena");
  onRejoinGame = snowWarIncomingMessagesSetName((event) => {
    this._snowWarEngine?.rejoinGame(event.getParser().roomBeforeGame);
  }, "onRejoinGame");
  onPlayerRematches = snowWarIncomingMessagesSetName((event) => {
    this._snowWarEngine?.playerRematches(event.getParser().userId);
  }, "onPlayerRematches");
  onGameDirectoryStatus = snowWarIncomingMessagesSetName((event) => {
    let parser = event.getParser();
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
  onAccountGameStatus = snowWarIncomingMessagesSetName((event) => {
    let parser = event.getParser();
    this._snowWarEngine?.gamesLeft(parser.gameTypeId, parser.hasUnlimitedGames, parser.freeGamesLeft);
  }, "onAccountGameStatus");
  onGameCreated = snowWarIncomingMessagesSetName((event) => {
    let gameLobbyData = event.getParser().gameLobbyData;
    if (gameLobbyData != null) {
      this._snowWarEngine?.createLobby(gameLobbyData);
    }
  }, "onGameCreated");
  onGameStarted = snowWarIncomingMessagesSetName((event) => {
    let lobbyData = event.getParser().lobbyData;
    if (lobbyData != null) {
      this._snowWarEngine?.gameStarted(lobbyData);
    }
  }, "onGameStarted");
  onStartCounter = snowWarIncomingMessagesSetName((event) => {
    this._snowWarEngine?.startLobbyCounter(event.getParser().countDownLength);
  }, "onStartCounter");
  onStopCounter = snowWarIncomingMessagesSetName((event) => {
    this._snowWarEngine?.stopLobbyCounter();
  }, "onStopCounter");
  onGameCancelled = snowWarIncomingMessagesSetName((event) => {
    this._snowWarEngine?.gameCancelled(false);
  }, "onGameCancelled");
  onInArenaQueue = snowWarIncomingMessagesSetName((event) => {
    let lobbyView = this._snowWarEngine?.lobbyView;
    if (lobbyView != null) {
      lobbyView.numberOfPlayers = event.getParser().position;
    }
  }, "onInArenaQueue");
  onUserJoined = snowWarIncomingMessagesSetName((event) => {
    let user = event.getParser().user;
    if (user != null) {
      this._snowWarEngine?.userJoined(user);
    }
  }, "onUserJoined");
  onUserLeft = snowWarIncomingMessagesSetName((event) => {
    this._snowWarEngine?.userLeft(event.getParser().userId);
  }, "onUserLeft");
  onGameLongData = snowWarIncomingMessagesSetName((event) => {
    let gameLobbyData = event.getParser().gameLobbyData;
    if (gameLobbyData != null) {
      this._snowWarEngine?.createLobby(gameLobbyData);
    }
  }, "onGameLongData");
  onJoiningGameFailed = snowWarIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, Game2JoiningGameFailedMessageParser);
    if (parser == null) return;
    let errorKey = "snowwar.error.generic";
    switch (parser.reason) {
      case Game2JoiningGameFailedMessageParser.USER_HAS_ACTIVE_INSTANCE:
      case Game2JoiningGameFailedMessageParser.USER_HAS_PENDING_INSTANCE_REQUEST:
        errorKey = "snowwar.error.has_active_instance";
        break;
      case Game2JoiningGameFailedMessageParser.USER_HAS_NO_FREE_GAMES_LEFT:
        errorKey = "snowwar.error.no_free_games_left";
        break;
      case Game2JoiningGameFailedMessageParser.DUPLICATE_MACHINEID:
        errorKey = "snowwar.error.duplicate_machineid";
        break;
    }
    this._snowWarEngine?.alert(`\${${errorKey}}`);
  }, "onJoiningGameFailed");
  onStartingGameFailed = snowWarIncomingMessagesSetName((event) => {
    this._snowWarEngine?.alert("${snowwar.error.generic}");
  }, "onStartingGameFailed");
  onPlayerBlockStatusChange = snowWarIncomingMessagesSetName((event) => {
    this._snowWarEngine?.mainView?.changeBlockStatus(event.getParser().playerBlockLength);
  }, "onPlayerBlockStatusChange");
  onFullGameStatus = snowWarIncomingMessagesSetName((event) => {
    let gameArena = this._snowWarEngine?.gameArena;
    let fullStatus = event.getParser().fullStatus;
    let gameStatus = fullStatus?.gameStatus;
    if (!(gameArena == null || fullStatus == null || gameStatus == null)) {
      this._snowWarEngine.gameMode = fullStatus.mode;
      gameArena.getCurrentStage().resetTiles();
      this.initGameObjects(fullStatus.gameObjects);
      gameArena.seekToTurn(gameStatus.turn, gameStatus.checksum);
      this.handleGameStatus(gameStatus, true);
    }
  }, "onFullGameStatus");
  onGameStatus = snowWarIncomingMessagesSetName((event) => {
    this.handleGameStatus(event.getParser().status);
  }, "onGameStatus");
  initGameObjects(gameObjectsData) {
    let gameArena = this._snowWarEngine?.gameArena;
    if (gameArena == null || gameObjectsData == null) return;
    let currentStage = gameArena.getCurrentStage();
    currentStage.removeAllGameObjects();
    for (let gameObjectData of gameObjectsData.gameObjects)
      switch (gameObjectData.type) {
        case SnowWarGameObjectData.OBJECT_TYPE_HUMAN: {
          let humanData = gameObjectData;
          let sessionDataManager = this._snowWarEngine?.sessionDataManager;
          let isOwnPlayer =
            humanData.isBot === 0 &&
            (sessionDataManager?.userId != null
              ? humanData.userId === sessionDataManager.userId
              : humanData.name === sessionDataManager?.userName);
          if (isOwnPlayer) {
            this._snowWarEngine.ownId = humanData.id;
          }
          let humanGameObject = new HumanGameObject(currentStage, humanData, false, this._snowWarEngine);
          currentStage.addGameObject(humanGameObject.gameObjectId, humanGameObject);
          humanGameObject.visualizationMode = SnowWarViewMode.DEFAULT;
          if (
            isOwnPlayer &&
            this._snowWarEngine?.isGhostEnabled &&
            ((humanGameObject.visualizationMode = this._snowWarEngine.isGhostVisualizationEnabled
              ? SnowWarViewMode.GHOST
              : SnowWarViewMode.INVISIBLE),
            this._snowWarEngine.gameArena?.getCurrentStage().getGameObject(humanGameObject.ghostObjectId) == null)
          ) {
            let ghostHumanGameObject = new HumanGameObject(currentStage, humanData, true, this._snowWarEngine);
            ghostHumanGameObject.gameObjectId = humanGameObject.ghostObjectId;
            currentStage.addGameObject(ghostHumanGameObject.gameObjectId, ghostHumanGameObject);
          }
          break;
        }
        case SnowWarGameObjectData.OBJECT_TYPE_SNOWBALL: {
          let snowBallData = gameObjectData;
          let snowBallGameObject = new SnowBallGameObject(snowBallData.id);
          let gameObject = currentStage.getGameObject(snowBallData.throwingHuman);
          snowBallGameObject.initializeFromData(snowBallData, gameObject);
          currentStage.addGameObject(snowBallGameObject.gameObjectId, snowBallGameObject);
          break;
        }
        case SnowWarGameObjectData.OBJECT_TYPE_SNOWBALL_MACHINE: {
          let machineData = gameObjectData;
          let snowballMachineGameObject = new SnowballMachineGameObject(machineData, currentStage);
          currentStage.addGameObject(machineData.id, snowballMachineGameObject);
          break;
        }
        case SnowWarGameObjectData.OBJECT_TYPE_SNOWBALL_PILE: {
          let pileData = gameObjectData;
          let snowballPileGameObject = new SnowballPileGameObject(pileData, currentStage);
          currentStage.addGameObject(pileData.id, snowballPileGameObject);
          break;
        }
        case SnowWarGameObjectData.OBJECT_TYPE_TREE: {
          let treeData = gameObjectData;
          let treeGameObject = new TreeGameObject(treeData, currentStage);
          currentStage.addGameObject(treeGameObject.gameObjectId, treeGameObject);
          break;
        }
        case SnowWarGameObjectData.OBJECT_TYPE_SNOWMAN_OBJECTIVE: {
          if (gameObjectData instanceof SnowmanGameObjectData) {
            let snowmanObjectiveGameObject = new SnowmanObjectiveGameObject(gameObjectData, currentStage);
            currentStage.addGameObject(snowmanObjectiveGameObject.gameObjectId, snowmanObjectiveGameObject);
          }
          break;
        }
      }
  }
  handleGameStatus(gameStatus, fullStatus = false) {
    let gameArena = this._snowWarEngine?.gameArena;
    if (gameArena == null || gameStatus == null) return;
    let turn = gameStatus.turn;
    for (let subturn of gameStatus.events.getKeys()) {
      let value = gameStatus.events.getValue(subturn) ?? [];
      for (let eventData of value) {
        if (this._snowWarEngine?.gameMode === 2) {
          gameArena.addGameEvent(
            turn + 1,
            subturn,
            new DeferredGameEventsEvent(() => this.handleGameEventData(eventData)),
          );
          continue;
        }
        let [gameEvent, ghostEvent] = this.handleGameEventData(eventData);
        if (gameEvent != null) {
          gameArena.addGameEvent(turn + 1, subturn, gameEvent);
        }
        if (ghostEvent != null) {
          gameArena.addGameEvent(turn + 1, subturn, ghostEvent);
        }
      }
    }
    this._snowWarEngine?.nextTurn(turn, gameStatus.checksum, fullStatus);
  }
  handleGameEventData(event) {
    let gameEvent = null;
    let ghostEvent = null;
    switch (event.id) {
      case SnowWarGameEventData.CREATE_SNOWBALL:
        gameEvent = this.handleCreateSnowballEvent(event);
        break;
      case SnowWarGameEventData.HUMAN_GETS_SNOWBALLS_FROM_MACHINE:
        gameEvent = this.handleHumanGetsSnowballFromMachineEvent(event);
        break;
      case SnowWarGameEventData.HUMAN_STARTS_TO_MAKE_A_SNOWBALL:
        gameEvent = this.handleHumanStartsToMakeASnowball(event);
        ghostEvent = this.handleGhostStartsToMakeASnowball(event);
        break;
      case SnowWarGameEventData.MACHINE_CREATES_SNOWBALL:
        gameEvent = this.handleMachineCreatesSnowballEvent(event);
        break;
      case SnowWarGameEventData.NEW_MOVE_TARGET:
        gameEvent = this.handleNewMoveTargetEvent(event);
        break;
      case SnowWarGameEventData.THROW_SNOWBALL_AT_HUMAN:
        gameEvent = this.handleThrowSnowballAtHuman(event);
        ghostEvent = this.handleGhostThrowSnowballAtHuman(event);
        break;
      case SnowWarGameEventData.THROW_SNOWBALL_AT_POSITION:
        gameEvent = this.handleThrowSnowballAtPosition(event);
        ghostEvent = this.handleGhostThrowSnowballAtPosition(event);
        break;
      case SnowWarGameEventData.HUMAN_LEFT_GAME:
        gameEvent = this.handleHumanLeftGameEvent(event);
        break;
      case SnowWarGameEventData.SNOWMAN_WAVE:
        if (event instanceof SnowmanWaveEventData) {
          let gameObject = this._snowWarEngine?.gameArena?.getCurrentStage().getGameObject(event.snowmanGameObjectId);
          gameEvent = new SnowmanObjectiveWaveEvent(
            gameObject instanceof SnowmanObjectiveGameObject ? gameObject : null,
            event.currentWave,
            event.waveEnemyCount,
          );
        }
        break;
      case SnowWarGameEventData.CREATE_BOT:
        if (event instanceof CreateBotEventData && this._snowWarEngine != null) {
          gameEvent = new HumanJoinedGameEvent(event.human, this._snowWarEngine);
        }
        break;
      case SnowWarGameEventData.SNOWMAN_FINISH:
        if (event instanceof SnowmanFinishEventData) {
          let gameObject = this._snowWarEngine?.gameArena?.getCurrentStage().getGameObject(event.snowmanGameObjectId);
          gameEvent = new SnowmanObjectiveFinishedEvent(
            gameObject instanceof SnowmanObjectiveGameObject ? gameObject : null,
            event.outcome,
          );
        }
        break;
    }
    return [gameEvent, ghostEvent];
  }
  handleHumanGetsSnowballFromMachineEvent(event) {
    let currentStage = this._snowWarEngine?.gameArena?.getCurrentStage();
    let gameObject = currentStage?.getGameObject(event.humanGameObjectId);
    let machineGameObject = currentStage?.getGameObject(event.snowBallMachineReference);
    return new HumanGetsSnowballsFromMachineEvent(gameObject, machineGameObject);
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
    let targetGameObject = currentStage?.getGameObject(event.targetHumanGameObjectId);
    return new HumanThrowsSnowballAtHumanEvent(gameObject, targetGameObject, event.trajectory);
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
  onGameChat = snowWarIncomingMessagesSetName((event) => {
    let parser = event.getParser();
    this._snowWarEngine?.addChatMessage(parser.userId, parser.chatMessage);
  }, "onGameChat");
  onSubscriptionStatus = snowWarIncomingMessagesSetName((event) => {
    let snowWarEngine = this._snowWarEngine;
    if (snowWarEngine != null) {
      snowWarEngine.send(new Game2GetAccountGameStatusMessageComposer(GameTypeEnum.SNOWWAR));
      !snowWarEngine.mainView?.gameLobbyWindowActive &&
        (snowWarEngine.gameCenterEnabled || snowWarEngine.mainView?.openMainWindow(false));
    }
  }, "onSubscriptionStatus");
  onRoomEnter = snowWarIncomingMessagesSetName((event) => {
    this._snowWarEngine?.promoteGame();
  }, "onRoomEnter");
  onFriendsLeaderboard = snowWarIncomingMessagesSetName((event) => {
    let parser = event.getParser();
    if (parser.leaderboard != null) {
      this._snowWarEngine?.leaderboard?.addFriendAllTimeData(parser.leaderboard, parser.totalListSize);
    }
  }, "onFriendsLeaderboard");
  onTotalLeaderboard = snowWarIncomingMessagesSetName((event) => {
    let parser = event.getParser();
    if (parser.leaderboard != null) {
      this._snowWarEngine?.leaderboard?.addAllTimeData(parser.leaderboard, parser.totalListSize);
    }
  }, "onTotalLeaderboard");
  onTotalGroupLeaderboard = snowWarIncomingMessagesSetName((event) => {
    let parser = event.getParser();
    if (parser.leaderboard != null) {
      this._snowWarEngine?.leaderboard?.addAllTimeGroupData(
        parser.leaderboard,
        parser.totalListSize,
        parser.favouriteGroupId,
      );
    }
  }, "onTotalGroupLeaderboard");
  onWeeklyGroupLeaderboard = snowWarIncomingMessagesSetName((event) => {
    let parser = event.getParser();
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
  onWeeklyLeaderboard = snowWarIncomingMessagesSetName((event) => {
    let parser = event.getParser();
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
  onWeeklyFriendsLeaderboard = snowWarIncomingMessagesSetName((event) => {
    let parser = event.getParser();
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
