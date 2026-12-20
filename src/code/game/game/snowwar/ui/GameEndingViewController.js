var GameEndingViewController = class GameEndingViewController {
  constructor(gameEngine, teams, game2SnowWarGameStats, gameResult, countDown) {
    this._gameEngine = gameEngine;
    this._teams = teams;
    this._gameResult = gameResult;
    if (this._gameEngine.roomUI) {
      this._gameEngine.roomUI.visible = false;
    }
    let desktop = this._gameEngine.windowManager?.getDesktop(1);
    if (desktop != null) {
      desktop.visible = false;
    }
    this._backgroundViewController = new BackgroundViewController(this._gameEngine);
    if (this._backgroundViewController.background != null) {
      this._backgroundViewController.background.visible = true;
    }
    this.createMainView();
    for (let team of this._teams) this.addTeamScores(team);
    if ((this._gameResult.isDeathMatch || this._gameEngine.gameMode === 2) && this._window != null) {
      SnowWarWindowUtils.hideElement(this._window, "team1Score");
      SnowWarWindowUtils.hideElement(this._window, "team2Score");
    }
    let element = this.getElement(this._window, "endingInformation");
    if (element?.parent != null)
      if (this._gameEngine.gameMode === 2) {
        element.fontSize = 20;
        let strokeElement = this.getElement(this._window, "endingInformation_stroke");
        if (strokeElement != null) {
          strokeElement.fontSize = 20;
        }
        let snowmanWon = this._gameEngine.snowmanOutcome === 1;
        SnowWarWindowUtils.colorStrokes(element.parent, snowmanWon ? this.getTeamColor(1) : this.getNeutralTeamColor());
        SnowWarWindowUtils.setCaption(element, snowmanWon ? "${snowwar.pve.win}" : "${snowwar.pve.loss}");
      } else if (this._gameResult.resultType === Game2GameResult.RESULT_TYPE_TIE) {
        SnowWarWindowUtils.colorStrokes(element.parent, this.getNeutralTeamColor());
        SnowWarWindowUtils.setCaption(element, "${snowwar.result.tie}");
      } else if (this._gameResult.isDeathMatch) {
        let winner = this._players.get(this._gameResult.winnerId);
        SnowWarWindowUtils.colorStrokes(element.parent, this.getNeutralTeamColor());
        SnowWarWindowUtils.setCaption(
          element,
          this._gameEngine.localization?.getLocalizationWithParams(
            "snowwar.player_wins",
            "",
            "name",
            winner?.userName ?? "",
          ) ?? "",
        );
      } else {
        SnowWarWindowUtils.colorStrokes(element.parent, this.getTeamColor(this._gameResult.winnerId));
        SnowWarWindowUtils.setCaption(element, "${snowwar.team_" + this._gameResult.winnerId + "_wins}");
      }
    this.showMostHits(game2SnowWarGameStats.playerWithMostHits);
    this.showMostKills(game2SnowWarGameStats.playerWithMostKills);
    this.startResultsCountDown(countDown);
    if (this._gameEngine.hasUnlimitedGames) {
      SnowWarWindowUtils.hideElement(this._window, "statusContainer");
    } else {
      SnowWarWindowUtils.showElement(this._window, "statusContainer");
      this._gameEngine.communication?.connection?.send(
        new Game2GetAccountGameStatusMessageComposer(GameTypeEnum.SNOWWAR),
      );
    }
    this.updateGamesLeft();
  }
  static {
    __name(this, "GameEndingViewController");
  }
  static NUMBER_OF_TEAMS = 2;
  static STATE_RESULTS = 0;
  static STATE_RESULTS_PENDING_REMATCH = 1;
  static STATE_WAITING = 2;
  static STATE_LOBBY = 3;
  static STATE_LOADING = 4;
  static STATE_AFTER_SKI = 5;
  static BUY_BUTTON_MODE_GET_GAMES = 1;
  _window = null;
  _disposed = false;
  _players = new Map();
  _backgroundViewController = null;
  _countDownTimer = null;
  _counter = 0;
  _state = GameEndingViewController.STATE_RESULTS;
  _lobbyPlayers = new HabboMap();
  _rematchAnimations = new HabboMap();
  _buyButtonMode = GameEndingViewController.BUY_BUTTON_MODE_GET_GAMES;
  dispose() {
    if (this._disposed) return;
    let desktop = this._gameEngine.windowManager?.getDesktop(1);
    if (desktop != null) {
      desktop.visible = true;
    }
    this.disposeCountDownTimer();
    if (this._rematchAnimations != null) {
      for (let rematchAnimation of this._rematchAnimations.getValues()) rematchAnimation.dispose();
      this._rematchAnimations.dispose();
    }
    this._backgroundViewController?.dispose();
    this._backgroundViewController = null;
    this._window?.dispose();
    this._window = null;
    this._teams = [];
    this._players.clear();
    this._lobbyPlayers.dispose();
    this._gameResult = null;
    this._disposed = true;
  }
  get disposed() {
    return this._disposed;
  }
  avatarImageReady(figure) {}
  playerRematches(userId) {
    let playerItem = this._window?.findChildByName(`player${userId}`);
    let player = this._players.get(userId) ?? null;
    if (playerItem == null || player == null) return;
    player.willRejoin = true;
    let playerScoreContainer = playerItem.getListItemByName("playerScoreContainer");
    let element = this.getElement(playerScoreContainer, "playerScoreGlow");
    if (element != null && !this._rematchAnimations.hasKey(element) && this._gameEngine.assets != null) {
      this._rematchAnimations.add(
        element,
        new SnowWarAnimatedWindowElement(this._gameEngine.assets, element, "rematch_", 6, 100, true),
      );
    }
  }
  changeToWaitState(isWaiting) {
    if (!isWaiting) {
      this.changeToAfterSkiState();
      return;
    }
    this._state = GameEndingViewController.STATE_WAITING;
    this.stopLobbyCountDown();
    let removedUserIds = [];
    for (let player of this._players.values()) {
      let playerList = this.getPlayerList(player.userId);
      let playerItem = this._window?.findChildByName(`player${player.userId}`);
      if (playerList == null || playerItem == null) return;
      if (!player.willRejoin) {
        playerList.removeListItem(playerItem);
        removedUserIds.push(player.userId);
      } else {
        let playerDataContainer = playerItem.getListItemByName("playerDataContainer");
        let playerScoreContainer = playerItem.getListItemByName("playerScoreContainer");
        if (playerDataContainer?.findChildByName("playerStats")) {
          playerDataContainer.findChildByName("playerStats").visible = false;
        }
        SnowWarWindowUtils.setCaption(this.getElement(playerDataContainer, "playerName"), player.userName);
        if (playerScoreContainer != null) {
          SnowWarWindowUtils.hideElement(playerScoreContainer, "playerScore");
        }
      }
    }
    for (let userId of removedUserIds) this._players.delete(userId);
    if (this._window != null) {
      SnowWarWindowUtils.hideElement(this._window, "buttonsContainer");
    }
    if (this._window != null) {
      SnowWarWindowUtils.hideElement(this._window, "mostKillsContainer");
    }
    if (this._window != null) {
      SnowWarWindowUtils.hideElement(this._window, "mostHitsContainer");
    }
    if (this._window != null) {
      SnowWarWindowUtils.hideElement(this._window, "team1Score");
    }
    if (this._window != null) {
      SnowWarWindowUtils.hideElement(this._window, "team2Score");
    }
    SnowWarWindowUtils.setCaption(
      this.getElement(this._window, "endingInformation"),
      "${snowwar.lobby_waiting_for_more_players}",
    );
  }
  startLobbyCountDown(counter) {
    this._state = GameEndingViewController.STATE_LOBBY;
    this.startCountDownTimer(counter);
    this.updateDialog();
  }
  stopResultsCountDown() {
    this.disposeCountDownTimer();
    this.updateDialog();
  }
  changeToLobbyState(gameLobbyData) {
    this._state = GameEndingViewController.STATE_LOBBY;
    this._lobbyPlayers.reset();
    let removedUserIds = [];
    for (let player of this._players.values()) {
      let playerList = this.getPlayerList(player.userId);
      let playerItem = this._window?.findChildByName(`player${player.userId}`);
      if (playerList == null || playerItem == null) return;
      playerList.removeListItem(playerItem);
      removedUserIds.push(player.userId);
    }
    for (let userId of removedUserIds) this._players.delete(userId);
    let loadingContainer = this._window?.findChildByName("loadingContainer");
    if (loadingContainer != null) {
      loadingContainer.visible = true;
      SnowWarWindowUtils.hideElement(loadingContainer, "loadingText");
    }
    SnowWarWindowUtils.setCaption(
      this._window?.findChildByName("arenaName") ?? null,
      this._gameEngine.getArenaName(gameLobbyData),
    );
    let element = this.getElement(this._window, "headerContainer");
    if (element != null) {
      SnowWarWindowUtils.colorStrokes(element, this.getTeamColor(1));
    }
    SnowWarWindowUtils.setElementImage(
      this._window?.findChildByName("arenaPreview") ?? null,
      this.getBitmap(`arena_${gameLobbyData.fieldType}_preview`),
    );
  }
  playerJoined(gameLobbyPlayerData) {
    this._lobbyPlayers.add(gameLobbyPlayerData.userId, gameLobbyPlayerData);
    this.renderLobbyPlayers();
  }
  playerLeft(userId) {
    if (this._lobbyPlayers.getValue(userId) != null) {
      this._lobbyPlayers.remove(userId);
    }
    this.renderLobbyPlayers();
  }
  updateGamesLeft() {
    let buttonsContainer = this._window?.findChildByName("buttonsContainer");
    let statusContainer = this._window?.findChildByName("statusContainer");
    if (buttonsContainer == null || statusContainer == null) return;
    buttonsContainer.visible = true;
    SnowWarWindowUtils.setCaption(
      statusContainer.findChildByName("games_left"),
      String(this._gameEngine.freeGamesLeft),
    );
    let gamesLeftStroke = statusContainer.findChildByName("games_left_stroke");
    let rematchButton = this._window?.findChildByName("button_rematch");
    this.updateGettingMoreGamesOption();
    if (this._gameEngine.hasUnlimitedGames) {
      rematchButton?.enable();
      if (rematchButton != null) {
        rematchButton.color = 5622784;
      }
      statusContainer.visible = false;
      return;
    }
    switch (this._gameEngine.freeGamesLeft) {
      case -1:
        rematchButton?.enable();
        if (rematchButton != null) {
          rematchButton.color = 5622784;
        }
        statusContainer.visible = false;
        break;
      case 0:
        if (gamesLeftStroke != null) {
          gamesLeftStroke.textColor = 16711680;
        }
        rematchButton?.enable();
        if (rematchButton != null) {
          rematchButton.color = 5622784;
        }
        break;
      default:
        if (gamesLeftStroke != null) {
          gamesLeftStroke.textColor = 1079212;
        }
        rematchButton?.enable();
        if (rematchButton != null) {
          rematchButton.color = 5622784;
        }
        break;
    }
  }
  createMainView() {
    this._window = SnowWarWindowUtils.createWindow("snowwar_ending");
    if (this._window == null) return;
    this._window.x = (this._window.desktop.width - this._window.width) / 2;
    this._window.y = this._window.desktop.height > 685 ? 115 : 10;
    let leaveLinkRegion = this._window.findChildByName("leave_link_region");
    if (leaveLinkRegion != null) {
      leaveLinkRegion.procedure = this.onCancel;
    }
    this._window.findChildByName("button_rematch")?.addEventListener(WindowMouseEvent.CLICK, this.onJoinRematch);
    this._window.findChildByName("button_play_again")?.addEventListener(WindowMouseEvent.CLICK, this.onPlayAgain);
    this._window.findChildByName("button_buy_games")?.addEventListener(WindowMouseEvent.CLICK, this.onBuyMoreGames);
    let loadingContainer = this._window.findChildByName("loadingContainer");
    if (loadingContainer != null) {
      loadingContainer.visible = false;
    }
    this._window.findChildByName("statusContainer")?.addEventListener(WindowMouseEvent.CLICK, this.onGetMore);
  }
  onJoinRematch = __name((mouseEvent) => {
    if (this._gameEngine.freeGamesLeft === 0) {
      this.onGetMore();
      return;
    }
    this._state = GameEndingViewController.STATE_RESULTS_PENDING_REMATCH;
    this._gameEngine.sendRejoinGame();
    let buttonRematch = this._window?.findChildByName("button_rematch");
    if (buttonRematch != null) {
      buttonRematch.color = 13421772;
      buttonRematch.disable();
    }
    let statusContainer = this._window?.findChildByName("statusContainer");
    if (statusContainer != null) {
      statusContainer.visible = false;
    }
  }, "onJoinRematch");
  onPlayAgain = __name((mouseEvent) => {
    this._gameEngine.startQuickServerGame(this._gameEngine.gameMode === 1 ? 1 : 2, this._gameEngine.gameMode);
    let buttonPlayAgain = this._window?.findChildByName("button_play_again");
    if (buttonPlayAgain != null) {
      buttonPlayAgain.visible = false;
    }
    let statusContainer = this._window?.findChildByName("statusContainer");
    if (statusContainer != null) {
      statusContainer.visible = false;
    }
  }, "onPlayAgain");
  onBuyMoreGames = __name((mouseEvent) => {
    this.onGetMore();
  }, "onBuyMoreGames");
  updateGettingMoreGamesOption() {
    let buttonRematch = this._window?.findChildByName("button_rematch");
    let buttonBuyGames = this._window?.findChildByName("button_buy_games");
    let statusTextGetVip = this._window?.findChildByName("status.text_get_vip");
    let getMoreGamesText = this._window?.findChildByName("status.text_get_more_games");
    switch (
      (buttonRematch != null && (buttonRematch.visible = false),
      buttonBuyGames != null && (buttonBuyGames.visible = false),
      statusTextGetVip != null && (statusTextGetVip.visible = false),
      getMoreGamesText != null && (getMoreGamesText.visible = false),
      this._buyButtonMode)
    ) {
      case GameEndingViewController.BUY_BUTTON_MODE_GET_GAMES:
        if (this._gameEngine.freeGamesLeft === 0) {
          if (buttonBuyGames != null) {
            buttonBuyGames.visible = true;
          }
        } else {
          if (buttonRematch != null) {
            buttonRematch.visible = true;
          }
        }
        if (getMoreGamesText != null) {
          getMoreGamesText.visible = true;
        }
        break;
      default:
        if (buttonRematch != null) {
          buttonRematch.visible = true;
        }
        if (statusTextGetVip != null) {
          statusTextGetVip.visible = true;
        }
        break;
    }
  }
  onCancel = __name((mouseEvent) => {
    if (mouseEvent.type === WindowMouseEvent.CLICK) {
      this.onClose(true);
    }
  }, "onCancel");
  onClose(event) {
    if (event) {
      this._gameEngine.gameCancelled(true);
      if (
        this._state === GameEndingViewController.STATE_LOBBY ||
        this._state === GameEndingViewController.STATE_WAITING
      ) {
        this._gameEngine.communication?.connection?.send(new Game2LeaveGameMessageComposer());
        if (this._gameEngine.roomBeforeGame > -1) {
          this._gameEngine.communication?.connection?.send(
            new GetGuestRoomMessageComposer(this._gameEngine.roomBeforeGame, false, true),
          );
        }
      } else {
        if (this._state === GameEndingViewController.STATE_AFTER_SKI) {
          if (this._gameEngine.roomBeforeGame > -1) {
            this._gameEngine.communication?.connection?.send(
              new GetGuestRoomMessageComposer(this._gameEngine.roomBeforeGame, false, true),
            );
          } else {
            this._gameEngine.communication?.connection?.send(new Game2ExitGameMessageComposer());
          }
        } else {
          this._gameEngine.communication?.connection?.send(new Game2ExitGameMessageComposer());
        }
      }
      this.disposeCountDownTimer();
    }
  }
  disposeCountDownTimer() {
    if (this._countDownTimer != null) {
      this._countDownTimer.removeEventListener(TimerEvent.TIMER, this.onTick);
      this._countDownTimer.stop();
      this._countDownTimer = null;
      this._counter = 0;
    }
  }
  addTeamScores(game2TeamScoreData) {
    let teamReference = game2TeamScoreData.teamReference;
    for (let [index, player] of game2TeamScoreData.players.entries()) {
      let teamId = this._gameResult.isDeathMatch
        ? index < Math.ceil(game2TeamScoreData.players.length / 2)
          ? 1
          : 2
        : teamReference;
      this.addPlayerScore(player, teamId);
    }
    SnowWarWindowUtils.setCaption(
      this.getElement(this._window, `team${teamReference}Score`),
      String(game2TeamScoreData.score),
    );
  }
  getPlayerList(userId) {
    for (let i = 1; i <= GameEndingViewController.NUMBER_OF_TEAMS; i++) {
      let playerList = this._window?.findChildByName(`team${i}PlayersList`);
      if (playerList?.getListItemByName(`player${userId}`) != null) return playerList;
    }
    return null;
  }
  addPlayerScore(game2TeamPlayerData, teamId) {
    this._players.set(game2TeamPlayerData.userId, game2TeamPlayerData);
    let playerList = this._window?.findChildByName(`team${teamId}PlayersList`);
    let window = SnowWarWindowUtils.createWindow(`snowwar_results_player_team_${game2TeamPlayerData.teamId}`);
    if (playerList == null || window == null) return;
    let playerImageContainer = window.getListItemByName("playerImageContainer");
    let playerDataContainer = window.getListItemByName("playerDataContainer");
    let playerScoreContainer = window.getListItemByName("playerScoreContainer");
    if (playerImageContainer == null || playerDataContainer == null || playerScoreContainer == null) return;
    SnowWarWindowUtils.setElementImage(
      this.getElement(playerImageContainer, "playerImage"),
      this.getAvatarFigure(game2TeamPlayerData.teamId, game2TeamPlayerData.figure, game2TeamPlayerData.gender),
      0,
      0,
      0,
    );
    SnowWarWindowUtils.setCaption(this.getElement(playerDataContainer, "playerName"), game2TeamPlayerData.userName);
    SnowWarWindowUtils.hideElement(playerDataContainer, "playerTotalStats");
    SnowWarWindowUtils.setCaption(
      this.getElement(playerDataContainer, "playerHits"),
      String(game2TeamPlayerData.playerStats?.snowballHits ?? 0),
    );
    SnowWarWindowUtils.setCaption(
      this.getElement(playerDataContainer, "playerKills"),
      String(game2TeamPlayerData.playerStats?.kills ?? 0),
    );
    SnowWarWindowUtils.setCaption(
      this.getElement(playerScoreContainer, "playerScore"),
      String(game2TeamPlayerData.score),
    );
    let addFriend = playerImageContainer.findChildByName("addFriend");
    if (
      addFriend != null &&
      this._gameEngine.friendList?.canBeAskedForAFriend(game2TeamPlayerData.userId) === true &&
      game2TeamPlayerData.userId !== this._gameEngine.sessionDataManager?.userId
    ) {
      addFriend.id = game2TeamPlayerData.userId;
      let friendIcon = addFriend.getChildAt(0);
      if (friendIcon != null) {
        friendIcon.id = game2TeamPlayerData.teamId;
      }
      addFriend.addEventListener(WindowMouseEvent.CLICK, this.onAddFriendClick);
      addFriend.addEventListener(WindowMouseEvent.OVER, this.onAddFriendOver);
      addFriend.addEventListener(WindowMouseEvent.OUT, this.onAddFriendOut);
      addFriend.visible = true;
    }
    playerList.addListItem(window);
    window.name = `player${game2TeamPlayerData.userId}`;
  }
  onAddFriendClick = __name((mouseEvent) => {
    let window = mouseEvent.window;
    if (window == null) return;
    let userId = window.id;
    let player = this._players.get(userId) ?? null;
    if (player != null) {
      this._gameEngine.friendList?.askForAFriend(userId, player.userName);
      this._gameEngine.communication?.connection?.send(
        new EventLogMessageComposer("GameFramework", "SnowStorm", "gameFramework.sendFriendRequest.rematchView"),
      );
      this._gameEngine.addChatMessage(userId, "${snowwar.friend_request.sent}", true);
    }
    window.visible = false;
  }, "onAddFriendClick");
  onAddFriendOver = __name((mouseEvent) => {
    if (mouseEvent.window == null) return;
    let icon = mouseEvent.window.getChildAt(0);
    if (icon != null) {
      SnowWarWindowUtils.setElementImage(icon, this.getBitmap("add_friend_icon_green"));
    }
  }, "onAddFriendOver");
  onAddFriendOut = __name((mouseEvent) => {
    if (mouseEvent.window == null) return;
    let icon = mouseEvent.window.getChildAt(0);
    if (icon != null) {
      SnowWarWindowUtils.setElementImage(icon, this.getBitmap(`add_friend_icon_${icon.id === 1 ? "blue" : "red"}`));
    }
  }, "onAddFriendOut");
  showMostHits(userId) {
    let player = this._players.get(userId) ?? null;
    let mostHitsContainer = this._window?.findChildByName("mostHitsContainer");
    if (!(player == null || mostHitsContainer == null)) {
      if ((player.playerStats?.snowballHits ?? 0) === 0) {
        mostHitsContainer.visible = false;
        return;
      }
      SnowWarWindowUtils.setElementImage(
        this.getElement(mostHitsContainer, "backgroundImage"),
        this.getBitmap(this.getPlayerImageBackground(player.teamId)),
      );
      SnowWarWindowUtils.setElementImage(
        this.getElement(mostHitsContainer, "playerImage"),
        this.getAvatarFigure(player.teamId, player.figure, player.gender),
        0,
        0,
        0,
      );
      SnowWarWindowUtils.setCaption(this.getElement(mostHitsContainer, "playerName"), player.userName);
      SnowWarWindowUtils.colorStrokes(mostHitsContainer, this.getTeamColor(player.teamId));
    }
  }
  showMostKills(userId) {
    let player = this._players.get(userId) ?? null;
    let mostKillsContainer = this._window?.findChildByName("mostKillsContainer");
    if (!(player == null || mostKillsContainer == null)) {
      if ((player.playerStats?.kills ?? 0) === 0) {
        mostKillsContainer.visible = false;
        return;
      }
      SnowWarWindowUtils.setElementImage(
        this.getElement(mostKillsContainer, "backgroundImage"),
        this.getBitmap(this.getPlayerImageBackground(player.teamId)),
      );
      SnowWarWindowUtils.setElementImage(
        this.getElement(mostKillsContainer, "playerImage"),
        this.getAvatarFigure(player.teamId, player.figure, player.gender),
        0,
        0,
        0,
      );
      SnowWarWindowUtils.setCaption(this.getElement(mostKillsContainer, "playerName"), player.userName);
      SnowWarWindowUtils.colorStrokes(mostKillsContainer, this.getTeamColor(player.teamId));
    }
  }
  getPlayerImageBackground(teamId) {
    return teamId === 2 ? "red_square" : "blue_square";
  }
  getNeutralTeamColor() {
    return 8227482;
  }
  getTeamColor(teamId) {
    return teamId === 2 ? 4294797401 : 4279269292;
  }
  getTeamPlayerDirection(teamId) {
    return teamId === 2 ? 4 : 2;
  }
  getAvatarFigure(teamId, figure, gender) {
    let figureContainer = this._gameEngine.avatarManager?.createFigureContainer(figure);
    if (figureContainer == null) return null;
    switch (teamId) {
      case 1:
        figureContainer.updatePart("ch", 2e4, [1]);
        break;
      case 2:
        figureContainer.updatePart("ch", 20001, [1]);
        break;
      default:
        figureContainer.updatePart("ch", 2e4, [1]);
        break;
    }
    figureContainer.removePart(AvatarFigurePartType.COAT_CHEST);
    let avatarImage = this._gameEngine.avatarManager?.createAvatarImage(
      figureContainer.getFigureString(),
      AvatarScaleType.LARGE_TO_SMALL,
      gender,
      this,
    );
    return avatarImage == null
      ? null
      : (avatarImage.setDirection(AvatarSetType.FULL, this.getTeamPlayerDirection(teamId)),
        avatarImage.getCroppedImage(AvatarSetType.FULL));
  }
  getElement(window, childName) {
    return window?.findChildByName(childName) ?? null;
  }
  getBitmap(assetName) {
    return this._gameEngine.assets?.getAssetByName(assetName)?.content ?? null;
  }
  changeToAfterSkiState() {
    this._state = GameEndingViewController.STATE_AFTER_SKI;
    if (this._rematchAnimations != null) {
      for (let rematchAnimation of this._rematchAnimations.getValues()) rematchAnimation.dispose();
      this._rematchAnimations.reset();
    }
    this.hideChatInput();
    if (this._gameEngine.freeGamesLeft === 0) return;
    let buttonRematch = this._window?.findChildByName("button_rematch");
    let buttonPlayAgain = this._window?.findChildByName("button_play_again");
    if (buttonRematch != null) {
      buttonRematch.visible = false;
    }
    if (buttonPlayAgain != null) {
      buttonPlayAgain.visible = true;
      buttonPlayAgain.enable();
      buttonPlayAgain.color = 5622784;
    }
  }
  updateDialog() {
    if (this._disposed) return;
    let endingInformation = this._window?.findChildByName("endingInformation");
    if (this._gameEngine.freeGamesLeft === 0) {
      SnowWarWindowUtils.setCaption(this.getElement(this._window, "button_rematch"), "${catalog.vip.buy.title}");
    } else {
      if (this._state === GameEndingViewController.STATE_RESULTS) {
        this._gameEngine.localization?.registerParameter("snowwar.rematch", "seconds", String(this._counter));
        SnowWarWindowUtils.setCaption(this.getElement(this._window, "button_rematch"), "${snowwar.rematch}");
      } else {
        if (this._state === GameEndingViewController.STATE_RESULTS_PENDING_REMATCH) {
          this._gameEngine.localization?.registerParameter("snowwar.please_wait", "seconds", String(this._counter));
          SnowWarWindowUtils.setCaption(this.getElement(this._window, "button_rematch"), "${snowwar.please_wait}");
        } else {
          if (this._state === GameEndingViewController.STATE_LOBBY) {
            this._gameEngine.localization?.registerParameter(
              "snowwar.lobby_game_start_countdown",
              "seconds",
              String(this._counter),
            );
            SnowWarWindowUtils.setCaption(endingInformation, "${snowwar.lobby_game_start_countdown}");
          } else {
            if (this._state === GameEndingViewController.STATE_WAITING) {
              SnowWarWindowUtils.setCaption(endingInformation, "${snowwar.lobby_waiting_for_more_players}");
            }
          }
        }
      }
    }
  }
  startCountDownTimer(counter) {
    this.disposeCountDownTimer();
    this._countDownTimer = new Timer(1e3, counter);
    this._countDownTimer.addEventListener(TimerEvent.TIMER, this.onTick);
    this._countDownTimer.start();
    this._counter = counter;
  }
  onTick = __name((timerEvent) => {
    if (this._counter > 0) {
      this._counter--;
      this.updateDialog();
    }
  }, "onTick");
  startResultsCountDown(counter) {
    this.startCountDownTimer(counter);
    this.updateDialog();
  }
  stopLobbyCountDown() {
    this.disposeCountDownTimer();
    this.updateDialog();
  }
  renderLobbyPlayers() {
    this.clearPlayers();
    let values = this._lobbyPlayers.getValues();
    if (
      this._state !== GameEndingViewController.STATE_RESULTS &&
      this._state !== GameEndingViewController.STATE_RESULTS_PENDING_REMATCH
    ) {
      values.sort(GameLobbyPlayerData.comparePlayersBySkillLevel);
    }
    for (let lobbyPlayer of values) this.addLobbyPlayer(lobbyPlayer);
  }
  clearPlayers() {
    let teamId = 1;
    let playersList;
    for (; (playersList = this._window?.findChildByName(`team${teamId++}PlayersList`)) != null;)
      playersList.destroyListItems();
  }
  addLobbyPlayer(gameLobbyPlayerData) {
    let teamId =
      this._gameEngine.gameMode === 2
        ? gameLobbyPlayerData.teamId
        : (this._lobbyPlayers.getKeys().indexOf(gameLobbyPlayerData.userId) %
            GameEndingViewController.NUMBER_OF_TEAMS) +
          1;
    let playerList = this._window?.findChildByName(`team${teamId}PlayersList`);
    let window = SnowWarWindowUtils.createWindow(`snowwar_lobby_player_team_${teamId}`);
    if (playerList == null || window == null) return;
    let playerImageContainer = window.getListItemByName("playerImageContainer");
    let playerDataContainer = window.getListItemByName("playerDataContainer");
    let playerScoreContainer = window.getListItemByName("playerScoreContainer");
    if (playerImageContainer == null || playerDataContainer == null || playerScoreContainer == null) return;
    SnowWarWindowUtils.setElementImage(
      this.getElement(playerImageContainer, "playerImage"),
      this.getAvatarFigure(teamId, gameLobbyPlayerData.figure, gameLobbyPlayerData.gender),
    );
    SnowWarWindowUtils.setCaption(this.getElement(playerDataContainer, "playerName"), gameLobbyPlayerData.name);
    SnowWarWindowUtils.hideElement(playerDataContainer, "playerStats");
    SnowWarWindowUtils.hideElement(playerScoreContainer, "playerScore");
    SnowWarWindowUtils.hideElement(playerDataContainer, "playerTotalStats");
    let skillLevel = playerDataContainer.findChildByName("skillLevel");
    if (skillLevel != null) {
      skillLevel.bitmap?.dispose();
      skillLevel.bitmap = this.getSkillLevelImage(gameLobbyPlayerData.skillLevel, teamId);
    }
    let scoreTooltip = playerDataContainer.findChildByName("scoreTooltip");
    if (scoreTooltip != null) {
      scoreTooltip.toolTipCaption = `${gameLobbyPlayerData.totalScore}/${gameLobbyPlayerData.scoreToNextLevel}`;
      scoreTooltip.visible = true;
    }
    playerList.addListItem(window);
  }
  getSkillLevelImage(skillLevel, teamId) {
    skillLevel = Math.min(skillLevel, 30);
    let bitmap = this.getBitmap("star_empty") ?? new BitmapData(1, 1, true, 0);
    let bronzeBitmap = this.getBitmap("star_filled_bronze") ?? bitmap;
    let silverBitmap = this.getBitmap("star_filled_silver") ?? bitmap;
    let goldBitmap = this.getBitmap("star_filled_gold") ?? bitmap;
    let filledStars = skillLevel > 0 ? ((skillLevel - 1) % 10) + 1 : 0;
    let bitmapData = new BitmapData(150, 13, true, 0);
    for (let i = 0; i < 10; i++) {
      let position = teamId === 1 ? new FlashPoint(i * 15, 0) : new FlashPoint((9 - i) * 15, 0);
      let starBitmap =
        skillLevel > 20
          ? filledStars-- > 0
            ? goldBitmap
            : bitmap
          : skillLevel > 10
            ? filledStars-- > 0
              ? silverBitmap
              : bitmap
            : filledStars-- > 0
              ? bronzeBitmap
              : bitmap;
      bitmapData.copyPixels(starBitmap, starBitmap.rect, position);
    }
    return bitmapData;
  }
  onGetMore = __name(() => {
    switch (this._buyButtonMode) {
      case GameEndingViewController.BUY_BUTTON_MODE_GET_GAMES:
        this._gameEngine.openGetMoreGames("gameFramework.buyTokens.clicked.rematchView");
        break;
      default:
        this.onClose(true);
        this._gameEngine.openClubCenter("gameFramework.getVip.clicked.rematchView");
        break;
    }
  }, "onGetMore");
  hideChatInput() {
    this._gameEngine.roomUI?.hideWidget(RoomWidgetEnum.CHAT_INPUT_WIDGET);
  }
};
