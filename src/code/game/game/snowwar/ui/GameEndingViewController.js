var GameEndingViewController = class GameEndingViewController {
  constructor(gameEngine, teams, game2SnowWarGameStats, gameResult, s) {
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
    for (let c of this._teams) this.addTeamScores(c);
    if ((this._gameResult.isDeathMatch || this._gameEngine.gameMode === 2) && this._window != null) {
      SnowWarWindowUtils.hideElement(this._window, "team1Score");
      SnowWarWindowUtils.hideElement(this._window, "team2Score");
    }
    let element = this.getElement(this._window, "endingInformation");
    if (element?.parent != null)
      if (this._gameEngine.gameMode === 2) {
        element.fontSize = 20;
        let element2 = this.getElement(this._window, "endingInformation_stroke");
        if (element2 != null) {
          element2.fontSize = 20;
        }
        let f = this._gameEngine.snowmanOutcome === 1;
        SnowWarWindowUtils.colorStrokes(element.parent, f ? this.getTeamColor(1) : this.getNeutralTeamColor());
        SnowWarWindowUtils.setCaption(element, f ? "${snowwar.pve.win}" : "${snowwar.pve.loss}");
      } else if (this._gameResult.resultType === Game2GameResult.RESULT_TYPE_TIE) {
        SnowWarWindowUtils.colorStrokes(element.parent, this.getNeutralTeamColor());
        SnowWarWindowUtils.setCaption(element, "${snowwar.result.tie}");
      } else if (this._gameResult.isDeathMatch) {
        let c = this._players.get(this._gameResult.winnerId);
        SnowWarWindowUtils.colorStrokes(element.parent, this.getNeutralTeamColor());
        SnowWarWindowUtils.setCaption(
          element,
          this._gameEngine.localization?.getLocalizationWithParams(
            "snowwar.player_wins",
            "",
            "name",
            c?.userName ?? "",
          ) ?? "",
        );
      } else {
        SnowWarWindowUtils.colorStrokes(element.parent, this.getTeamColor(this._gameResult.winnerId));
        SnowWarWindowUtils.setCaption(element, "${snowwar.team_" + this._gameResult.winnerId + "_wins}");
      }
    this.showMostHits(game2SnowWarGameStats.playerWithMostHits);
    this.showMostKills(game2SnowWarGameStats.playerWithMostKills);
    this.startResultsCountDown(s);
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
      for (let t of this._rematchAnimations.getValues()) t.dispose();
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
  avatarImageReady(e) {}
  playerRematches(e) {
    let childByName = this._window?.findChildByName(`player${e}`);
    let r = this._players.get(e) ?? null;
    if (childByName == null || r == null) return;
    r.willRejoin = true;
    let listItemByName = childByName.getListItemByName("playerScoreContainer");
    let element = this.getElement(listItemByName, "playerScoreGlow");
    if (element != null && !this._rematchAnimations.hasKey(element) && this._gameEngine.assets != null) {
      this._rematchAnimations.add(
        element,
        new SnowWarAnimatedWindowElement(this._gameEngine.assets, element, "rematch_", 6, 100, true),
      );
    }
  }
  changeToWaitState(e) {
    if (!e) {
      this.changeToAfterSkiState();
      return;
    }
    this._state = GameEndingViewController.STATE_WAITING;
    this.stopLobbyCountDown();
    let t = [];
    for (let r of this._players.values()) {
      let playerList = this.getPlayerList(r.userId);
      let childByName = this._window?.findChildByName(`player${r.userId}`);
      if (playerList == null || childByName == null) return;
      if (!r.willRejoin) {
        playerList.removeListItem(childByName);
        t.push(r.userId);
      } else {
        let listItemByName = childByName.getListItemByName("playerDataContainer");
        let listItemByName2 = childByName.getListItemByName("playerScoreContainer");
        if (listItemByName?.findChildByName("playerStats")) {
          listItemByName.findChildByName("playerStats").visible = false;
        }
        SnowWarWindowUtils.setCaption(this.getElement(listItemByName, "playerName"), r.userName);
        if (listItemByName2 != null) {
          SnowWarWindowUtils.hideElement(listItemByName2, "playerScore");
        }
      }
    }
    for (let r of t) this._players.delete(r);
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
  startLobbyCountDown(e) {
    this._state = GameEndingViewController.STATE_LOBBY;
    this.startCountDownTimer(e);
    this.updateDialog();
  }
  stopResultsCountDown() {
    this.disposeCountDownTimer();
    this.updateDialog();
  }
  changeToLobbyState(gameLobbyData) {
    this._state = GameEndingViewController.STATE_LOBBY;
    this._lobbyPlayers.reset();
    let t = [];
    for (let s of this._players.values()) {
      let playerList = this.getPlayerList(s.userId);
      let childByName = this._window?.findChildByName(`player${s.userId}`);
      if (playerList == null || childByName == null) return;
      playerList.removeListItem(childByName);
      t.push(s.userId);
    }
    for (let s of t) this._players.delete(s);
    let childByName = this._window?.findChildByName("loadingContainer");
    if (childByName != null) {
      childByName.visible = true;
      SnowWarWindowUtils.hideElement(childByName, "loadingText");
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
  playerLeft(e) {
    if (this._lobbyPlayers.getValue(e) != null) {
      this._lobbyPlayers.remove(e);
    }
    this.renderLobbyPlayers();
  }
  updateGamesLeft() {
    let childByName = this._window?.findChildByName("buttonsContainer");
    let childByName2 = this._window?.findChildByName("statusContainer");
    if (childByName == null || childByName2 == null) return;
    childByName.visible = true;
    SnowWarWindowUtils.setCaption(childByName2.findChildByName("games_left"), String(this._gameEngine.freeGamesLeft));
    let childByName3 = childByName2.findChildByName("games_left_stroke");
    let a = this._window?.findChildByName("button_rematch");
    this.updateGettingMoreGamesOption();
    if (this._gameEngine.hasUnlimitedGames) {
      a?.enable();
      if (a != null) {
        a.color = 5622784;
      }
      childByName2.visible = false;
      return;
    }
    switch (this._gameEngine.freeGamesLeft) {
      case -1:
        a?.enable();
        if (a != null) {
          a.color = 5622784;
        }
        childByName2.visible = false;
        break;
      case 0:
        if (childByName3 != null) {
          childByName3.textColor = 16711680;
        }
        a?.enable();
        if (a != null) {
          a.color = 5622784;
        }
        break;
      default:
        if (childByName3 != null) {
          childByName3.textColor = 1079212;
        }
        a?.enable();
        if (a != null) {
          a.color = 5622784;
        }
        break;
    }
  }
  createMainView() {
    this._window = SnowWarWindowUtils.createWindow("snowwar_ending");
    if (this._window == null) return;
    this._window.x = (this._window.desktop.width - this._window.width) / 2;
    this._window.y = this._window.desktop.height > 685 ? 115 : 10;
    let childByName = this._window.findChildByName("leave_link_region");
    if (childByName != null) {
      childByName.procedure = this.onCancel;
    }
    this._window.findChildByName("button_rematch")?.addEventListener(WindowMouseEvent.CLICK, this.onJoinRematch);
    this._window.findChildByName("button_play_again")?.addEventListener(WindowMouseEvent.CLICK, this.onPlayAgain);
    this._window.findChildByName("button_buy_games")?.addEventListener(WindowMouseEvent.CLICK, this.onBuyMoreGames);
    let childByName2 = this._window.findChildByName("loadingContainer");
    if (childByName2 != null) {
      childByName2.visible = false;
    }
    this._window.findChildByName("statusContainer")?.addEventListener(WindowMouseEvent.CLICK, this.onGetMore);
  }
  onJoinRematch = __name((e) => {
    if (this._gameEngine.freeGamesLeft === 0) {
      this.onGetMore();
      return;
    }
    this._state = GameEndingViewController.STATE_RESULTS_PENDING_REMATCH;
    this._gameEngine.sendRejoinGame();
    let childByName = this._window?.findChildByName("button_rematch");
    if (childByName != null) {
      childByName.color = 13421772;
      childByName.disable();
    }
    let childByName2 = this._window?.findChildByName("statusContainer");
    if (childByName2 != null) {
      childByName2.visible = false;
    }
  }, "onJoinRematch");
  onPlayAgain = __name((e) => {
    this._gameEngine.startQuickServerGame(this._gameEngine.gameMode === 1 ? 1 : 2, this._gameEngine.gameMode);
    let childByName = this._window?.findChildByName("button_play_again");
    if (childByName != null) {
      childByName.visible = false;
    }
    let childByName2 = this._window?.findChildByName("statusContainer");
    if (childByName2 != null) {
      childByName2.visible = false;
    }
  }, "onPlayAgain");
  onBuyMoreGames = __name((e) => {
    this.onGetMore();
  }, "onBuyMoreGames");
  updateGettingMoreGamesOption() {
    let childByName = this._window?.findChildByName("button_rematch");
    let childByName2 = this._window?.findChildByName("button_buy_games");
    let childByName3 = this._window?.findChildByName("status.text_get_vip");
    let a = this._window?.findChildByName("status.text_get_more_games");
    switch (
      (childByName != null && (childByName.visible = false),
      childByName2 != null && (childByName2.visible = false),
      childByName3 != null && (childByName3.visible = false),
      a != null && (a.visible = false),
      this._buyButtonMode)
    ) {
      case GameEndingViewController.BUY_BUTTON_MODE_GET_GAMES:
        if (this._gameEngine.freeGamesLeft === 0) {
          if (childByName2 != null) {
            childByName2.visible = true;
          }
        } else {
          if (childByName != null) {
            childByName.visible = true;
          }
        }
        if (a != null) {
          a.visible = true;
        }
        break;
      default:
        if (childByName != null) {
          childByName.visible = true;
        }
        if (childByName3 != null) {
          childByName3.visible = true;
        }
        break;
    }
  }
  onCancel = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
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
    for (let [r, a] of game2TeamScoreData.players.entries()) {
      let s = this._gameResult.isDeathMatch
        ? r < Math.ceil(game2TeamScoreData.players.length / 2)
          ? 1
          : 2
        : teamReference;
      this.addPlayerScore(a, s);
    }
    SnowWarWindowUtils.setCaption(
      this.getElement(this._window, `team${teamReference}Score`),
      String(game2TeamScoreData.score),
    );
  }
  getPlayerList(e) {
    for (let i = 1; i <= GameEndingViewController.NUMBER_OF_TEAMS; i++) {
      let childByName = this._window?.findChildByName(`team${i}PlayersList`);
      if (childByName?.getListItemByName(`player${e}`) != null) return childByName;
    }
    return null;
  }
  addPlayerScore(game2TeamPlayerData, t) {
    this._players.set(game2TeamPlayerData.userId, game2TeamPlayerData);
    let childByName = this._window?.findChildByName(`team${t}PlayersList`);
    let window = SnowWarWindowUtils.createWindow(`snowwar_results_player_team_${game2TeamPlayerData.teamId}`);
    if (childByName == null || window == null) return;
    let listItemByName = window.getListItemByName("playerImageContainer");
    let listItemByName2 = window.getListItemByName("playerDataContainer");
    let listItemByName3 = window.getListItemByName("playerScoreContainer");
    if (listItemByName == null || listItemByName2 == null || listItemByName3 == null) return;
    SnowWarWindowUtils.setElementImage(
      this.getElement(listItemByName, "playerImage"),
      this.getAvatarFigure(game2TeamPlayerData.teamId, game2TeamPlayerData.figure, game2TeamPlayerData.gender),
      0,
      0,
      0,
    );
    SnowWarWindowUtils.setCaption(this.getElement(listItemByName2, "playerName"), game2TeamPlayerData.userName);
    SnowWarWindowUtils.hideElement(listItemByName2, "playerTotalStats");
    SnowWarWindowUtils.setCaption(
      this.getElement(listItemByName2, "playerHits"),
      String(game2TeamPlayerData.playerStats?.snowballHits ?? 0),
    );
    SnowWarWindowUtils.setCaption(
      this.getElement(listItemByName2, "playerKills"),
      String(game2TeamPlayerData.playerStats?.kills ?? 0),
    );
    SnowWarWindowUtils.setCaption(this.getElement(listItemByName3, "playerScore"), String(game2TeamPlayerData.score));
    let childByName2 = listItemByName.findChildByName("addFriend");
    if (
      childByName2 != null &&
      this._gameEngine.friendList?.canBeAskedForAFriend(game2TeamPlayerData.userId) === true &&
      game2TeamPlayerData.userId !== this._gameEngine.sessionDataManager?.userId
    ) {
      childByName2.id = game2TeamPlayerData.userId;
      let f = childByName2.getChildAt(0);
      if (f != null) {
        f.id = game2TeamPlayerData.teamId;
      }
      childByName2.addEventListener(WindowMouseEvent.CLICK, this.onAddFriendClick);
      childByName2.addEventListener(WindowMouseEvent.OVER, this.onAddFriendOver);
      childByName2.addEventListener(WindowMouseEvent.OUT, this.onAddFriendOut);
      childByName2.visible = true;
    }
    childByName.addListItem(window);
    window.name = `player${game2TeamPlayerData.userId}`;
  }
  onAddFriendClick = __name((e) => {
    let window = e.window;
    if (window == null) return;
    let r = window.id;
    let a = this._players.get(r) ?? null;
    if (a != null) {
      this._gameEngine.friendList?.askForAFriend(r, a.userName);
      this._gameEngine.communication?.connection?.send(
        new EventLogMessageComposer("GameFramework", "SnowStorm", "gameFramework.sendFriendRequest.rematchView"),
      );
      this._gameEngine.addChatMessage(r, "${snowwar.friend_request.sent}", true);
    }
    window.visible = false;
  }, "onAddFriendClick");
  onAddFriendOver = __name((e) => {
    if (e.window == null) return;
    let t = e.window.getChildAt(0);
    if (t != null) {
      SnowWarWindowUtils.setElementImage(t, this.getBitmap("add_friend_icon_green"));
    }
  }, "onAddFriendOver");
  onAddFriendOut = __name((e) => {
    if (e.window == null) return;
    let t = e.window.getChildAt(0);
    if (t != null) {
      SnowWarWindowUtils.setElementImage(t, this.getBitmap(`add_friend_icon_${t.id === 1 ? "blue" : "red"}`));
    }
  }, "onAddFriendOut");
  showMostHits(e) {
    let t = this._players.get(e) ?? null;
    let childByName = this._window?.findChildByName("mostHitsContainer");
    if (!(t == null || childByName == null)) {
      if ((t.playerStats?.snowballHits ?? 0) === 0) {
        childByName.visible = false;
        return;
      }
      SnowWarWindowUtils.setElementImage(
        this.getElement(childByName, "backgroundImage"),
        this.getBitmap(this.getPlayerImageBackground(t.teamId)),
      );
      SnowWarWindowUtils.setElementImage(
        this.getElement(childByName, "playerImage"),
        this.getAvatarFigure(t.teamId, t.figure, t.gender),
        0,
        0,
        0,
      );
      SnowWarWindowUtils.setCaption(this.getElement(childByName, "playerName"), t.userName);
      SnowWarWindowUtils.colorStrokes(childByName, this.getTeamColor(t.teamId));
    }
  }
  showMostKills(e) {
    let t = this._players.get(e) ?? null;
    let childByName = this._window?.findChildByName("mostKillsContainer");
    if (!(t == null || childByName == null)) {
      if ((t.playerStats?.kills ?? 0) === 0) {
        childByName.visible = false;
        return;
      }
      SnowWarWindowUtils.setElementImage(
        this.getElement(childByName, "backgroundImage"),
        this.getBitmap(this.getPlayerImageBackground(t.teamId)),
      );
      SnowWarWindowUtils.setElementImage(
        this.getElement(childByName, "playerImage"),
        this.getAvatarFigure(t.teamId, t.figure, t.gender),
        0,
        0,
        0,
      );
      SnowWarWindowUtils.setCaption(this.getElement(childByName, "playerName"), t.userName);
      SnowWarWindowUtils.colorStrokes(childByName, this.getTeamColor(t.teamId));
    }
  }
  getPlayerImageBackground(e) {
    return e === 2 ? "red_square" : "blue_square";
  }
  getNeutralTeamColor() {
    return 8227482;
  }
  getTeamColor(e) {
    return e === 2 ? 4294797401 : 4279269292;
  }
  getTeamPlayerDirection(e) {
    return e === 2 ? 4 : 2;
  }
  getAvatarFigure(e, t, r) {
    let figureContainer = this._gameEngine.avatarManager?.createFigureContainer(t);
    if (figureContainer == null) return null;
    switch (e) {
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
      r,
      this,
    );
    return avatarImage == null
      ? null
      : (avatarImage.setDirection(AvatarSetType.FULL, this.getTeamPlayerDirection(e)),
        avatarImage.getCroppedImage(AvatarSetType.FULL));
  }
  getElement(e, t) {
    return e?.findChildByName(t) ?? null;
  }
  getBitmap(e) {
    return this._gameEngine.assets?.getAssetByName(e)?.content ?? null;
  }
  changeToAfterSkiState() {
    this._state = GameEndingViewController.STATE_AFTER_SKI;
    if (this._rematchAnimations != null) {
      for (let r of this._rematchAnimations.getValues()) r.dispose();
      this._rematchAnimations.reset();
    }
    this.hideChatInput();
    if (this._gameEngine.freeGamesLeft === 0) return;
    let childByName = this._window?.findChildByName("button_rematch");
    let childByName2 = this._window?.findChildByName("button_play_again");
    if (childByName != null) {
      childByName.visible = false;
    }
    if (childByName2 != null) {
      childByName2.visible = true;
      childByName2.enable();
      childByName2.color = 5622784;
    }
  }
  updateDialog() {
    if (this._disposed) return;
    let childByName = this._window?.findChildByName("endingInformation");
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
            SnowWarWindowUtils.setCaption(childByName, "${snowwar.lobby_game_start_countdown}");
          } else {
            if (this._state === GameEndingViewController.STATE_WAITING) {
              SnowWarWindowUtils.setCaption(childByName, "${snowwar.lobby_waiting_for_more_players}");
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
  onTick = __name((e) => {
    if (this._counter > 0) {
      this._counter--;
      this.updateDialog();
    }
  }, "onTick");
  startResultsCountDown(e) {
    this.startCountDownTimer(e);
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
    for (let t of values) this.addLobbyPlayer(t);
  }
  clearPlayers() {
    let e = 1;
    let t;
    for (; (t = this._window?.findChildByName(`team${e++}PlayersList`)) != null;) t.destroyListItems();
  }
  addLobbyPlayer(gameLobbyPlayerData) {
    let t =
      this._gameEngine.gameMode === 2
        ? gameLobbyPlayerData.teamId
        : (this._lobbyPlayers.getKeys().indexOf(gameLobbyPlayerData.userId) %
            GameEndingViewController.NUMBER_OF_TEAMS) +
          1;
    let childByName = this._window?.findChildByName(`team${t}PlayersList`);
    let window = SnowWarWindowUtils.createWindow(`snowwar_lobby_player_team_${t}`);
    if (childByName == null || window == null) return;
    let listItemByName = window.getListItemByName("playerImageContainer");
    let listItemByName2 = window.getListItemByName("playerDataContainer");
    let listItemByName3 = window.getListItemByName("playerScoreContainer");
    if (listItemByName == null || listItemByName2 == null || listItemByName3 == null) return;
    SnowWarWindowUtils.setElementImage(
      this.getElement(listItemByName, "playerImage"),
      this.getAvatarFigure(t, gameLobbyPlayerData.figure, gameLobbyPlayerData.gender),
    );
    SnowWarWindowUtils.setCaption(this.getElement(listItemByName2, "playerName"), gameLobbyPlayerData.name);
    SnowWarWindowUtils.hideElement(listItemByName2, "playerStats");
    SnowWarWindowUtils.hideElement(listItemByName3, "playerScore");
    SnowWarWindowUtils.hideElement(listItemByName2, "playerTotalStats");
    let childByName2 = listItemByName2.findChildByName("skillLevel");
    if (childByName2 != null) {
      childByName2.bitmap?.dispose();
      childByName2.bitmap = this.getSkillLevelImage(gameLobbyPlayerData.skillLevel, t);
    }
    let childByName3 = listItemByName2.findChildByName("scoreTooltip");
    if (childByName3 != null) {
      childByName3.toolTipCaption = `${gameLobbyPlayerData.totalScore}/${gameLobbyPlayerData.scoreToNextLevel}`;
      childByName3.visible = true;
    }
    childByName.addListItem(window);
  }
  getSkillLevelImage(e, t) {
    e = Math.min(e, 30);
    let bitmap = this.getBitmap("star_empty") ?? new BitmapData(1, 1, true, 0);
    let bitmap2 = this.getBitmap("star_filled_bronze") ?? bitmap;
    let bitmap3 = this.getBitmap("star_filled_silver") ?? bitmap;
    let o = this.getBitmap("star_filled_gold") ?? bitmap;
    let d = e > 0 ? ((e - 1) % 10) + 1 : 0;
    let bitmapData = new BitmapData(150, 13, true, 0);
    for (let i = 0; i < 10; i++) {
      let l = t === 1 ? new FlashPoint(i * 15, 0) : new FlashPoint((9 - i) * 15, 0);
      let b = e > 20 ? (d-- > 0 ? o : bitmap) : e > 10 ? (d-- > 0 ? bitmap3 : bitmap) : d-- > 0 ? bitmap2 : bitmap;
      bitmapData.copyPixels(b, b.rect, l);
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
