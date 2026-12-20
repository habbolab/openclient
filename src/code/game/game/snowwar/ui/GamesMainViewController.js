var GamesMainViewController = class GamesMainViewController {
  constructor(gameEngine) {
    this._gameEngine = gameEngine;
  }
  static {
    __name(this, "GamesMainViewController");
  }
  static INSTRUCTION_ASSETS = ["move_", "throw_1_", "throw_2_", "throw_3_", "balls_"];
  static INSTRUCTION_FRAME_COUNTS = [4, 4, 5, 5, 5];
  static INSTRUCTION_FRAME_LENGTH = 1e3;
  _rootWindow = null;
  _mainWindow = null;
  _lobbyView = null;
  _instructionsAnimation = null;
  _blockTimer = null;
  _blockSecondsLeft = 0;
  _instructionsPage = 0;
  _previewerDisposed = false;
  _gameMode = "team";
  get gameEngine() {
    return this._gameEngine;
  }
  get rootWindow() {
    return this._rootWindow;
  }
  get lobbyView() {
    return this._lobbyView;
  }
  toggleVisibility() {
    if (this._rootWindow != null) {
      this._rootWindow.visible = !this._rootWindow.visible;
      if (this._rootWindow.visible) {
        this.updateGameStartingStatus();
      }
    } else {
      this.openMainWindow(true);
    }
  }
  close(e) {
    if (this._lobbyView?.visible) {
      this._lobbyView.onClose(e);
    }
    this.disposeViews();
  }
  openMainWindow(e) {
    if (this._rootWindow == null && e) this.createWindow();
    else if (this._rootWindow == null) return;
    if (this._lobbyView != null) {
      this._lobbyView.visible = false;
    }
    if (this._mainWindow != null) {
      this._mainWindow.visible = true;
      this.updateGameStartingStatus();
    }
  }
  openGameLobbyWindow(e, t, r) {
    if (this._rootWindow == null) {
      this.createWindow();
    }
    if (this._lobbyView == null) {
      this._lobbyView = new GameLobbyWindowCtrl(this, e, t, r);
    } else {
      this._lobbyView.levelName = e;
      this._lobbyView.teamCount = t;
      this._lobbyView.numberOfTeams = r;
      this._lobbyView.clearPlayerList();
    }
    if (this._mainWindow != null) {
      this._mainWindow.visible = false;
    }
    this._lobbyView.visible = true;
  }
  updateGameStartingStatus() {
    if (this._mainWindow == null || !this._mainWindow.visible) return;
    SnowWarWindowUtils.setCaption(
      this._mainWindow.findChildByName("games_left"),
      this._gameEngine.freeGamesLeft.toString(),
    );
    let childByName = this._mainWindow.findChildByName("games_left_region");
    let childByName2 = this._mainWindow.findChildByName("games_left_stroke");
    let childByName3 = this._mainWindow.findChildByName("play.button");
    childByName3?.enable();
    if (childByName3 != null) {
      childByName3.visible = true;
    }
    this.updateGettingMoreGamesOption();
    if (
      childByName != null &&
      childByName2 != null &&
      childByName3 != null &&
      this.checkGameAmountStatus(childByName, childByName2, childByName3)
    ) {
      this.checkBlockStatus(childByName3);
    }
    this.updateModeSelection();
    let a = this._mainWindow.findChildByName("play_text");
    if (a != null && childByName3 != null) {
      a.y = Math.round((childByName3.height - a.height) / 2);
    }
  }
  changeBlockStatus(blockSecondsLeft) {
    if (blockSecondsLeft > 0) {
      this._blockSecondsLeft = blockSecondsLeft;
      if (this._blockTimer == null) {
        this._blockTimer = new Timer(1e3, this._blockSecondsLeft);
        this._blockTimer.addEventListener(TimerEvent.TIMER, this.onTick);
        this._blockTimer.start();
      }
    }
    this.updateGameStartingStatus();
  }
  dispose() {
    if (!this._previewerDisposed) {
      this.disposeViews();
      this.disposeCounter();
      this._previewerDisposed = true;
    }
  }
  get gameLobbyWindowActive() {
    return this._lobbyView?.visible === true;
  }
  get disposed() {
    return this._previewerDisposed;
  }
  createWindow() {
    this._rootWindow = SnowWarWindowUtils.createWindow("games_main", 1);
    if (
      this._rootWindow == null ||
      (this._rootWindow.findChildByTag("close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose),
      (this._rootWindow.visible = true),
      this._rootWindow.center(),
      (this._mainWindow = this._rootWindow.findChildByName("quick_play_container")),
      this._mainWindow == null)
    )
      return;
    this._mainWindow.findChildByName("play.button")?.addEventListener(WindowMouseEvent.CLICK, this.onPlay);
    this._mainWindow.findChildByName("team_mode")?.addEventListener(WindowMouseEvent.CLICK, this.onTeamMode);
    this._mainWindow
      .findChildByName("deathmatch_mode")
      ?.addEventListener(WindowMouseEvent.CLICK, this.onDeathMatchMode);
    this._mainWindow
      .findChildByName("cooperative_mode")
      ?.addEventListener(WindowMouseEvent.CLICK, this.onCooperativeMode);
    this._mainWindow.visible = false;
    this._mainWindow
      .findChildByName("instructions_link")
      ?.addEventListener(WindowMouseEvent.CLICK, this.onInstructions);
    this._mainWindow.findChildByName("leaderboard_link")?.addEventListener(WindowMouseEvent.CLICK, this.onLeaderboard);
    this._mainWindow.findChildByName("instructions_back")?.addEventListener(WindowMouseEvent.CLICK, this.onBack);
    this._mainWindow.findChildByName("instructions_next")?.addEventListener(WindowMouseEvent.CLICK, this.onNext);
    this._mainWindow.findChildByName("instructions_prev")?.addEventListener(WindowMouseEvent.CLICK, this.onPrevious);
    this._mainWindow
      .findChildByName("games_vip_region")
      ?.addEventListener(WindowMouseEvent.CLICK, this.onOpenClubCenter);
    this._mainWindow.procedure = this.windowEventProc;
    let childByName = this._mainWindow.findChildByName("leaderboard_link");
    if (childByName != null) {
      childByName.visible = this._gameEngine.config?.getBoolean("games.highscores.enabled") ?? false;
    }
    let childByName2 = this._mainWindow.findChildByName("page_list");
    if (childByName2 != null)
      for (let i = 0; i < childByName2.numListItems; i++)
        childByName2.getListItemAt(i)?.addEventListener(WindowMouseEvent.CLICK, this.onSelectPage);
    this._previewerDisposed = false;
    this.updateGameStartingStatus();
  }
  updateGettingMoreGamesOption() {
    let childByName = this._mainWindow?.findChildByName("play.button");
    if (childByName != null) {
      childByName.visible = this._gameEngine.freeGamesLeft !== 0;
    }
  }
  showInstructions(e) {
    let childByName = this._mainWindow?.findChildByName("teaser_container");
    let childByName2 = this._mainWindow?.findChildByName("instructions_container");
    if (
      childByName == null ||
      childByName2 == null ||
      ((childByName.visible = !e),
      (childByName2.visible = e),
      this._instructionsAnimation?.dispose(),
      (this._instructionsAnimation = null),
      !e || this._mainWindow == null)
    )
      return;
    let childByName3 = this._mainWindow.findChildByName("instructions_image");
    let s = GamesMainViewController.INSTRUCTION_ASSETS[this._instructionsPage] ?? null;
    let o = GamesMainViewController.INSTRUCTION_FRAME_COUNTS[this._instructionsPage] ?? 0;
    if (childByName3 != null && s != null && this._gameEngine.assets != null) {
      this._instructionsAnimation = new SnowWarAnimatedWindowElement(
        this._gameEngine.assets,
        childByName3,
        s,
        o,
        GamesMainViewController.INSTRUCTION_FRAME_LENGTH,
      );
    }
    let d = this._mainWindow.findChildByName("instruction_text");
    if (d != null) {
      d.caption = `\${snowwar.instructions.${this._instructionsPage + 1}}`;
    }
    let c = this._mainWindow.findChildByName("page_list");
    if (c != null)
      for (let i = 0; i < c.numListItems; i++) {
        let l = c.getListItemAt(i);
        let b = i <= this._instructionsPage ? "pagination_ball_hilite" : "pagination_ball";
        if (l != null) {
          SnowWarWindowUtils.setElementImage(l.getChildAt(0), this.getBitmap(b));
        }
      }
  }
  getBitmap(e) {
    return this._gameEngine.assets?.getAssetByName(e)?.content ?? null;
  }
  checkGameAmountStatus(e, textWindow, windowModel) {
    if (this._gameEngine.hasUnlimitedGames) {
      e.visible = false;
      return true;
    }
    e.visible = true;
    let childByName = this._mainWindow?.findChildByName("play_text") ?? null;
    switch (((windowModel.color = 5622784), this._gameEngine.freeGamesLeft)) {
      case -1:
        e.visible = false;
        SnowWarWindowUtils.setCaption(childByName, "${snowwar.play}");
        return true;
      case 0:
        e.visible = true;
        textWindow.textColor = 16711680;
        SnowWarWindowUtils.setCaption(childByName, "${catalog.vip.buy.title}");
        return false;
      default:
        e.visible = true;
        textWindow.textColor = 1079212;
        SnowWarWindowUtils.setCaption(childByName, "${snowwar.play}");
        return true;
    }
  }
  checkBlockStatus(windowModel) {
    let childByName = this._mainWindow?.findChildByName("play_text") ?? null;
    if (this._blockSecondsLeft > 0) {
      windowModel.disable();
      windowModel.color = 13421772;
      let r = Math.floor(this._blockSecondsLeft / 60);
      let a = this._blockSecondsLeft % 60;
      if (childByName != null) {
        childByName.caption = `${r}:${a < 10 ? `0${a}` : a}`;
      }
    } else {
      windowModel.enable();
      windowModel.color = 5622784;
      SnowWarWindowUtils.setCaption(childByName, "${snowwar.play}");
    }
  }
  disposeViews() {
    this._instructionsAnimation?.dispose();
    this._instructionsAnimation = null;
    this._lobbyView?.dispose();
    this._lobbyView = null;
    this._mainWindow?.dispose();
    this._mainWindow = null;
    this._rootWindow?.dispose();
    this._rootWindow = null;
  }
  disposeCounter() {
    if (this._blockTimer != null) {
      this._blockTimer.removeEventListener(TimerEvent.TIMER, this.onTick);
      this._blockTimer.stop();
      this._blockTimer = null;
    }
    this._blockSecondsLeft = Number.NaN;
  }
  windowEventProc = __name((e, t) => {
    if (e.type === WindowMouseEvent.OVER || e.type === WindowMouseEvent.OUT)
      switch (t.name) {
        case "btn_more_games_10":
          SnowWarWindowUtils.setElementImage(
            t,
            this.getBitmap(`btn_more_games_10${e.type === WindowMouseEvent.OVER ? "_hi" : ""}`),
          );
          break;
        case "btn_more_games_100":
          SnowWarWindowUtils.setElementImage(
            t,
            this.getBitmap(`btn_more_games_100${e.type === WindowMouseEvent.OVER ? "_hi" : ""}`),
          );
          break;
        case "btn_more_games_300":
          SnowWarWindowUtils.setElementImage(
            t,
            this.getBitmap(`btn_more_games_300${e.type === WindowMouseEvent.OVER ? "_hi" : ""}`),
          );
          break;
      }
    if (e.type === WindowMouseEvent.CLICK)
      switch (t.name) {
        case "btn_more_games_10":
          this._gameEngine.catalog?.buySnowWarTokensOffer(SnowWarEngine.GET_SNOWWAR_TOKENS);
          this._gameEngine.logGameEvent("gameFramework.buyTokens.clicked.frontView");
          break;
        case "btn_more_games_100":
          this._gameEngine.catalog?.buySnowWarTokensOffer(SnowWarEngine.GET_SNOWWAR_TOKENS2);
          this._gameEngine.logGameEvent("gameFramework.buyTokens.clicked.frontView");
          break;
        case "btn_more_games_300":
          this._gameEngine.catalog?.buySnowWarTokensOffer(SnowWarEngine.GET_SNOWWAR_TOKENS3);
          this._gameEngine.logGameEvent("gameFramework.buyTokens.clicked.frontView");
          break;
      }
  }, "windowEventProc");
  onClose = __name((e) => {
    this.close(true);
  }, "onClose");
  onPlay = __name((e) => {
    if (!(this._blockSecondsLeft > 0))
      if (this._gameEngine.freeGamesLeft !== 0) {
        let t = this._gameMode === "cooperative" ? 2 : this._gameMode === "deathmatch" ? 1 : 0;
        this._gameEngine.startQuickServerGame(t === 1 ? 1 : 2, t);
      } else this._gameEngine.openGetMoreGames("gameFramework.onPlay.clicked.frontView");
  }, "onPlay");
  updateModeSelection() {
    let e = this._gameMode === "deathmatch";
    let t = this._gameMode === "cooperative";
    let childByName = this._mainWindow?.findChildByName("team_mode");
    let childByName2 = this._mainWindow?.findChildByName("deathmatch_mode");
    let childByName3 = this._mainWindow?.findChildByName("cooperative_mode");
    if (childByName != null) {
      childByName.color = this._gameMode === "team" ? 5622784 : 1079212;
    }
    if (childByName2 != null) {
      childByName2.color = e ? 5622784 : 1079212;
    }
    if (childByName3 != null) {
      childByName3.color = t ? 5622784 : 1079212;
    }
    let o = t ? this._gameEngine.cooperativeEnabled : !e || this._gameEngine.deathMatchEnabled;
    let d = t
      ? o
        ? "${snowwar.pve.description}"
        : "${snowwar.pve.unavailable.description}"
      : e
        ? o
          ? "${snowwar.deathmatch.description}"
          : "${snowwar.deathmatch.unavailable.description}"
        : "${snowwar.team.description}";
    SnowWarWindowUtils.setCaption(this._mainWindow?.findChildByName("mode_description") ?? null, d);
    let c = this._mainWindow?.findChildByName("play_text");
    if (c != null) {
      c.fontSize = this._gameMode !== "team" && this._gameEngine.freeGamesLeft !== 0 ? 14 : 20;
    }
    let f = this._mainWindow?.findChildByName("play.button");
    if (this._blockSecondsLeft > 0) {
      f?.disable();
      return;
    }
    if (this._gameEngine.freeGamesLeft === 0) {
      f?.enable();
      return;
    }
    let l = o;
    if (l) {
      f?.enable();
    } else {
      f?.disable();
    }
    if (f != null) {
      f.color = l ? 5622784 : 13421772;
    }
    SnowWarWindowUtils.setCaption(
      this._mainWindow?.findChildByName("play_text") ?? null,
      t
        ? l
          ? "${snowwar.pve.play}"
          : "${snowwar.pve.unavailable}"
        : e
          ? l
            ? "${snowwar.deathmatch.play}"
            : "${snowwar.deathmatch.unavailable}"
          : "${snowwar.play}",
    );
  }
  onTeamMode = __name((e) => {
    this._gameMode = "team";
    this.updateGameStartingStatus();
  }, "onTeamMode");
  onDeathMatchMode = __name((e) => {
    this._gameMode = "deathmatch";
    this.updateGameStartingStatus();
  }, "onDeathMatchMode");
  onCooperativeMode = __name((e) => {
    this._gameMode = "cooperative";
    this.updateGameStartingStatus();
  }, "onCooperativeMode");
  onInstructions = __name((e) => {
    this.showInstructions(true);
  }, "onInstructions");
  onLeaderboard = __name((e) => {
    this._gameEngine.showLeaderboard();
  }, "onLeaderboard");
  onBack = __name((e) => {
    this.showInstructions(false);
  }, "onBack");
  onNext = __name((e) => {
    this._instructionsPage = (this._instructionsPage + 1) % GamesMainViewController.INSTRUCTION_ASSETS.length;
    this.showInstructions(true);
  }, "onNext");
  onPrevious = __name((e) => {
    this._instructionsPage =
      (this._instructionsPage - 1 + GamesMainViewController.INSTRUCTION_ASSETS.length) %
      GamesMainViewController.INSTRUCTION_ASSETS.length;
    this.showInstructions(true);
  }, "onPrevious");
  onSelectPage = __name((e) => {
    let name = e.window?.name ?? "";
    this._instructionsPage = Number.parseInt(name.replace("page_", ""), 10) || 0;
    this.showInstructions(true);
  }, "onSelectPage");
  onOpenClubCenter = __name((e) => {
    this._gameEngine.openClubCenter("gameFramework.getVip.clicked.frontView");
  }, "onOpenClubCenter");
  onTick = __name((e) => {
    if (this._blockSecondsLeft > 0) {
      this._blockSecondsLeft--;
      this.updateGameStartingStatus();
    }
    if (this._blockSecondsLeft <= 0) {
      this.updateGameStartingStatus();
      this.disposeCounter();
    }
  }, "onTick");
};
