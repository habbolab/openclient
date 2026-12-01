var GameEndingViewController = class GameEndingViewController {
  constructor(e, t, r, a, s) {
    this._gameEngine = e;
    this._teams = t;
    this._gameResult = a;
    if (this._gameEngine.roomUI) {
      this._gameEngine.roomUI.visible = false;
    }
    let o = this._gameEngine.windowManager?.getDesktop(1);
    if (o != null) {
      o.visible = false;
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
    let d = this.getElement(this._window, "endingInformation");
    if (d?.parent != null)
      if (this._gameEngine.gameMode === 2) {
        d.fontSize = 20;
        let c = this.getElement(this._window, "endingInformation_stroke");
        if (c != null) {
          c.fontSize = 20;
        }
        let f = this._gameEngine.snowmanOutcome === 1;
        SnowWarWindowUtils.colorStrokes(d.parent, f ? this.getTeamColor(1) : this.getNeutralTeamColor());
        SnowWarWindowUtils.setCaption(d, f ? "${snowwar.pve.win}" : "${snowwar.pve.loss}");
      } else if (this._gameResult.resultType === Game2GameResult.RESULT_TYPE_TIE) {
        SnowWarWindowUtils.colorStrokes(d.parent, this.getNeutralTeamColor());
        SnowWarWindowUtils.setCaption(d, "${snowwar.result.tie}");
      } else if (this._gameResult.isDeathMatch) {
        let c = this._players.get(this._gameResult.winnerId);
        SnowWarWindowUtils.colorStrokes(d.parent, this.getNeutralTeamColor());
        SnowWarWindowUtils.setCaption(
          d,
          this._gameEngine.localization?.getLocalizationWithParams(
            "snowwar.player_wins",
            "",
            "name",
            c?.userName ?? "",
          ) ?? "",
        );
      } else {
        SnowWarWindowUtils.colorStrokes(d.parent, this.getTeamColor(this._gameResult.winnerId));
        SnowWarWindowUtils.setCaption(d, "${snowwar.team_" + this._gameResult.winnerId + "_wins}");
      }
    this.showMostHits(r.playerWithMostHits);
    this.showMostKills(r.playerWithMostKills);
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
    let e = this._gameEngine.windowManager?.getDesktop(1);
    if (e != null) {
      e.visible = true;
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
    let t = this._window?.findChildByName(`player${e}`);
    let r = this._players.get(e) ?? null;
    if (t == null || r == null) return;
    r.willRejoin = true;
    let a = t.getListItemByName("playerScoreContainer");
    let s = this.getElement(a, "playerScoreGlow");
    if (s != null && !this._rematchAnimations.hasKey(s) && this._gameEngine.assets != null) {
      this._rematchAnimations.add(
        s,
        new SnowWarAnimatedWindowElement(this._gameEngine.assets, s, "rematch_", 6, 100, true),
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
      let a = this.getPlayerList(r.userId);
      let s = this._window?.findChildByName(`player${r.userId}`);
      if (a == null || s == null) return;
      if (!r.willRejoin) {
        a.removeListItem(s);
        t.push(r.userId);
      } else {
        let o = s.getListItemByName("playerDataContainer");
        let d = s.getListItemByName("playerScoreContainer");
        if (o?.findChildByName("playerStats")) {
          o.findChildByName("playerStats").visible = false;
        }
        SnowWarWindowUtils.setCaption(this.getElement(o, "playerName"), r.userName);
        if (d != null) {
          SnowWarWindowUtils.hideElement(d, "playerScore");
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
  changeToLobbyState(e) {
    this._state = GameEndingViewController.STATE_LOBBY;
    this._lobbyPlayers.reset();
    let t = [];
    for (let s of this._players.values()) {
      let o = this.getPlayerList(s.userId);
      let d = this._window?.findChildByName(`player${s.userId}`);
      if (o == null || d == null) return;
      o.removeListItem(d);
      t.push(s.userId);
    }
    for (let s of t) this._players.delete(s);
    let r = this._window?.findChildByName("loadingContainer");
    if (r != null) {
      r.visible = true;
      SnowWarWindowUtils.hideElement(r, "loadingText");
    }
    SnowWarWindowUtils.setCaption(this._window?.findChildByName("arenaName") ?? null, this._gameEngine.getArenaName(e));
    let a = this.getElement(this._window, "headerContainer");
    if (a != null) {
      SnowWarWindowUtils.colorStrokes(a, this.getTeamColor(1));
    }
    SnowWarWindowUtils.setElementImage(
      this._window?.findChildByName("arenaPreview") ?? null,
      this.getBitmap(`arena_${e.fieldType}_preview`),
    );
  }
  playerJoined(e) {
    this._lobbyPlayers.add(e.userId, e);
    this.renderLobbyPlayers();
  }
  playerLeft(e) {
    if (this._lobbyPlayers.getValue(e) != null) {
      this._lobbyPlayers.remove(e);
    }
    this.renderLobbyPlayers();
  }
  updateGamesLeft() {
    let e = this._window?.findChildByName("buttonsContainer");
    let t = this._window?.findChildByName("statusContainer");
    if (e == null || t == null) return;
    e.visible = true;
    SnowWarWindowUtils.setCaption(t.findChildByName("games_left"), String(this._gameEngine.freeGamesLeft));
    let r = t.findChildByName("games_left_stroke");
    let a = this._window?.findChildByName("button_rematch");
    this.updateGettingMoreGamesOption();
    if (this._gameEngine.hasUnlimitedGames) {
      a?.enable();
      if (a != null) {
        a.color = 5622784;
      }
      t.visible = false;
      return;
    }
    switch (this._gameEngine.freeGamesLeft) {
      case -1:
        a?.enable();
        if (a != null) {
          a.color = 5622784;
        }
        t.visible = false;
        break;
      case 0:
        if (r != null) {
          r.textColor = 16711680;
        }
        a?.enable();
        if (a != null) {
          a.color = 5622784;
        }
        break;
      default:
        if (r != null) {
          r.textColor = 1079212;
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
    let e = this._window.findChildByName("leave_link_region");
    if (e != null) {
      e.procedure = this.onCancel;
    }
    this._window.findChildByName("button_rematch")?.addEventListener(WindowMouseEvent.CLICK, this.onJoinRematch);
    this._window.findChildByName("button_play_again")?.addEventListener(WindowMouseEvent.CLICK, this.onPlayAgain);
    this._window.findChildByName("button_buy_games")?.addEventListener(WindowMouseEvent.CLICK, this.onBuyMoreGames);
    let t = this._window.findChildByName("loadingContainer");
    if (t != null) {
      t.visible = false;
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
    let t = this._window?.findChildByName("button_rematch");
    if (t != null) {
      t.color = 13421772;
      t.disable();
    }
    let r = this._window?.findChildByName("statusContainer");
    if (r != null) {
      r.visible = false;
    }
  }, "onJoinRematch");
  onPlayAgain = __name((e) => {
    this._gameEngine.startQuickServerGame(this._gameEngine.gameMode === 1 ? 1 : 2, this._gameEngine.gameMode);
    let t = this._window?.findChildByName("button_play_again");
    if (t != null) {
      t.visible = false;
    }
    let r = this._window?.findChildByName("statusContainer");
    if (r != null) {
      r.visible = false;
    }
  }, "onPlayAgain");
  onBuyMoreGames = __name((e) => {
    this.onGetMore();
  }, "onBuyMoreGames");
  updateGettingMoreGamesOption() {
    let e = this._window?.findChildByName("button_rematch");
    let t = this._window?.findChildByName("button_buy_games");
    let r = this._window?.findChildByName("status.text_get_vip");
    let a = this._window?.findChildByName("status.text_get_more_games");
    switch (
      (e != null && (e.visible = false),
      t != null && (t.visible = false),
      r != null && (r.visible = false),
      a != null && (a.visible = false),
      this._buyButtonMode)
    ) {
      case GameEndingViewController.BUY_BUTTON_MODE_GET_GAMES:
        if (this._gameEngine.freeGamesLeft === 0) {
          if (t != null) {
            t.visible = true;
          }
        } else {
          if (e != null) {
            e.visible = true;
          }
        }
        if (a != null) {
          a.visible = true;
        }
        break;
      default:
        if (e != null) {
          e.visible = true;
        }
        if (r != null) {
          r.visible = true;
        }
        break;
    }
  }
  onCancel = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this.onClose(true);
    }
  }, "onCancel");
  onClose(e) {
    if (e) {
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
  addTeamScores(e) {
    let t = e.teamReference;
    for (let [r, a] of e.players.entries()) {
      let s = this._gameResult.isDeathMatch ? (r < Math.ceil(e.players.length / 2) ? 1 : 2) : t;
      this.addPlayerScore(a, s);
    }
    SnowWarWindowUtils.setCaption(this.getElement(this._window, `team${t}Score`), String(e.score));
  }
  getPlayerList(e) {
    for (let t = 1; t <= GameEndingViewController.NUMBER_OF_TEAMS; t++) {
      let r = this._window?.findChildByName(`team${t}PlayersList`);
      if (r?.getListItemByName(`player${e}`) != null) return r;
    }
    return null;
  }
  addPlayerScore(e, t) {
    this._players.set(e.userId, e);
    let r = this._window?.findChildByName(`team${t}PlayersList`);
    let a = SnowWarWindowUtils.createWindow(`snowwar_results_player_team_${e.teamId}`);
    if (r == null || a == null) return;
    let s = a.getListItemByName("playerImageContainer");
    let o = a.getListItemByName("playerDataContainer");
    let d = a.getListItemByName("playerScoreContainer");
    if (s == null || o == null || d == null) return;
    SnowWarWindowUtils.setElementImage(
      this.getElement(s, "playerImage"),
      this.getAvatarFigure(e.teamId, e.figure, e.gender),
      0,
      0,
      0,
    );
    SnowWarWindowUtils.setCaption(this.getElement(o, "playerName"), e.userName);
    SnowWarWindowUtils.hideElement(o, "playerTotalStats");
    SnowWarWindowUtils.setCaption(this.getElement(o, "playerHits"), String(e.playerStats?.snowballHits ?? 0));
    SnowWarWindowUtils.setCaption(this.getElement(o, "playerKills"), String(e.playerStats?.kills ?? 0));
    SnowWarWindowUtils.setCaption(this.getElement(d, "playerScore"), String(e.score));
    let c = s.findChildByName("addFriend");
    if (
      c != null &&
      this._gameEngine.friendList?.canBeAskedForAFriend(e.userId) === true &&
      e.userId !== this._gameEngine.sessionDataManager?.userId
    ) {
      c.id = e.userId;
      let f = c.getChildAt(0);
      if (f != null) {
        f.id = e.teamId;
      }
      c.addEventListener(WindowMouseEvent.CLICK, this.onAddFriendClick);
      c.addEventListener(WindowMouseEvent.OVER, this.onAddFriendOver);
      c.addEventListener(WindowMouseEvent.OUT, this.onAddFriendOut);
      c.visible = true;
    }
    r.addListItem(a);
    a.name = `player${e.userId}`;
  }
  onAddFriendClick = __name((e) => {
    let t = e.window;
    if (t == null) return;
    let r = t.id;
    let a = this._players.get(r) ?? null;
    if (a != null) {
      this._gameEngine.friendList?.askForAFriend(r, a.userName);
      this._gameEngine.communication?.connection?.send(
        new EventLogMessageComposer("GameFramework", "SnowStorm", "gameFramework.sendFriendRequest.rematchView"),
      );
      this._gameEngine.addChatMessage(r, "${snowwar.friend_request.sent}", true);
    }
    t.visible = false;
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
    let r = this._window?.findChildByName("mostHitsContainer");
    if (!(t == null || r == null)) {
      if ((t.playerStats?.snowballHits ?? 0) === 0) {
        r.visible = false;
        return;
      }
      SnowWarWindowUtils.setElementImage(
        this.getElement(r, "backgroundImage"),
        this.getBitmap(this.getPlayerImageBackground(t.teamId)),
      );
      SnowWarWindowUtils.setElementImage(
        this.getElement(r, "playerImage"),
        this.getAvatarFigure(t.teamId, t.figure, t.gender),
        0,
        0,
        0,
      );
      SnowWarWindowUtils.setCaption(this.getElement(r, "playerName"), t.userName);
      SnowWarWindowUtils.colorStrokes(r, this.getTeamColor(t.teamId));
    }
  }
  showMostKills(e) {
    let t = this._players.get(e) ?? null;
    let r = this._window?.findChildByName("mostKillsContainer");
    if (!(t == null || r == null)) {
      if ((t.playerStats?.kills ?? 0) === 0) {
        r.visible = false;
        return;
      }
      SnowWarWindowUtils.setElementImage(
        this.getElement(r, "backgroundImage"),
        this.getBitmap(this.getPlayerImageBackground(t.teamId)),
      );
      SnowWarWindowUtils.setElementImage(
        this.getElement(r, "playerImage"),
        this.getAvatarFigure(t.teamId, t.figure, t.gender),
        0,
        0,
        0,
      );
      SnowWarWindowUtils.setCaption(this.getElement(r, "playerName"), t.userName);
      SnowWarWindowUtils.colorStrokes(r, this.getTeamColor(t.teamId));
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
    let a = this._gameEngine.avatarManager?.createFigureContainer(t);
    if (a == null) return null;
    switch (e) {
      case 1:
        a.updatePart("ch", 2e4, [1]);
        break;
      case 2:
        a.updatePart("ch", 20001, [1]);
        break;
      default:
        a.updatePart("ch", 2e4, [1]);
        break;
    }
    a.removePart(AvatarFigurePartType.COAT_CHEST);
    let s = this._gameEngine.avatarManager?.createAvatarImage(
      a.getFigureString(),
      AvatarScaleType.LARGE_TO_SMALL,
      r,
      this,
    );
    return s == null
      ? null
      : (s.setDirection(AvatarSetType.FULL, this.getTeamPlayerDirection(e)), s.getCroppedImage(AvatarSetType.FULL));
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
    let e = this._window?.findChildByName("button_rematch");
    let t = this._window?.findChildByName("button_play_again");
    if (e != null) {
      e.visible = false;
    }
    if (t != null) {
      t.visible = true;
      t.enable();
      t.color = 5622784;
    }
  }
  updateDialog() {
    if (this._disposed) return;
    let e = this._window?.findChildByName("endingInformation");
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
            SnowWarWindowUtils.setCaption(e, "${snowwar.lobby_game_start_countdown}");
          } else {
            if (this._state === GameEndingViewController.STATE_WAITING) {
              SnowWarWindowUtils.setCaption(e, "${snowwar.lobby_waiting_for_more_players}");
            }
          }
        }
      }
    }
  }
  startCountDownTimer(e) {
    this.disposeCountDownTimer();
    this._countDownTimer = new Timer(1e3, e);
    this._countDownTimer.addEventListener(TimerEvent.TIMER, this.onTick);
    this._countDownTimer.start();
    this._counter = e;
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
    let e = this._lobbyPlayers.getValues();
    if (
      this._state !== GameEndingViewController.STATE_RESULTS &&
      this._state !== GameEndingViewController.STATE_RESULTS_PENDING_REMATCH
    ) {
      e.sort(GameLobbyPlayerData.comparePlayersBySkillLevel);
    }
    for (let t of e) this.addLobbyPlayer(t);
  }
  clearPlayers() {
    let e = 1;
    let t;
    for (; (t = this._window?.findChildByName(`team${e++}PlayersList`)) != null;) t.destroyListItems();
  }
  addLobbyPlayer(e) {
    let t =
      this._gameEngine.gameMode === 2
        ? e.teamId
        : (this._lobbyPlayers.getKeys().indexOf(e.userId) % GameEndingViewController.NUMBER_OF_TEAMS) + 1;
    let r = this._window?.findChildByName(`team${t}PlayersList`);
    let a = SnowWarWindowUtils.createWindow(`snowwar_lobby_player_team_${t}`);
    if (r == null || a == null) return;
    let s = a.getListItemByName("playerImageContainer");
    let o = a.getListItemByName("playerDataContainer");
    let d = a.getListItemByName("playerScoreContainer");
    if (s == null || o == null || d == null) return;
    SnowWarWindowUtils.setElementImage(this.getElement(s, "playerImage"), this.getAvatarFigure(t, e.figure, e.gender));
    SnowWarWindowUtils.setCaption(this.getElement(o, "playerName"), e.name);
    SnowWarWindowUtils.hideElement(o, "playerStats");
    SnowWarWindowUtils.hideElement(d, "playerScore");
    SnowWarWindowUtils.hideElement(o, "playerTotalStats");
    let c = o.findChildByName("skillLevel");
    if (c != null) {
      c.bitmap?.dispose();
      c.bitmap = this.getSkillLevelImage(e.skillLevel, t);
    }
    let f = o.findChildByName("scoreTooltip");
    if (f != null) {
      f.toolTipCaption = `${e.totalScore}/${e.scoreToNextLevel}`;
      f.visible = true;
    }
    r.addListItem(a);
  }
  getSkillLevelImage(e, t) {
    e = Math.min(e, 30);
    let r = this.getBitmap("star_empty") ?? new BitmapData(1, 1, true, 0);
    let a = this.getBitmap("star_filled_bronze") ?? r;
    let s = this.getBitmap("star_filled_silver") ?? r;
    let o = this.getBitmap("star_filled_gold") ?? r;
    let d = e > 0 ? ((e - 1) % 10) + 1 : 0;
    let c = new BitmapData(150, 13, true, 0);
    for (let f = 0; f < 10; f++) {
      let l = t === 1 ? new FlashPoint(f * 15, 0) : new FlashPoint((9 - f) * 15, 0);
      let b = e > 20 ? (d-- > 0 ? o : r) : e > 10 ? (d-- > 0 ? s : r) : d-- > 0 ? a : r;
      c.copyPixels(b, b.rect, l);
    }
    return c;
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
