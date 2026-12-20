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
  close(leaveGame) {
    if (this._lobbyView?.visible) {
      this._lobbyView.onClose(leaveGame);
    }
    this.disposeViews();
  }
  openMainWindow(createIfMissing) {
    if (this._rootWindow == null && createIfMissing) this.createWindow();
    else if (this._rootWindow == null) return;
    if (this._lobbyView != null) {
      this._lobbyView.visible = false;
    }
    if (this._mainWindow != null) {
      this._mainWindow.visible = true;
      this.updateGameStartingStatus();
    }
  }
  openGameLobbyWindow(levelName, teamCount, numberOfTeams) {
    if (this._rootWindow == null) {
      this.createWindow();
    }
    if (this._lobbyView == null) {
      this._lobbyView = new GameLobbyWindowCtrl(this, levelName, teamCount, numberOfTeams);
    } else {
      this._lobbyView.levelName = levelName;
      this._lobbyView.teamCount = teamCount;
      this._lobbyView.numberOfTeams = numberOfTeams;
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
    let gamesLeftRegion = this._mainWindow.findChildByName("games_left_region");
    let gamesLeftStroke = this._mainWindow.findChildByName("games_left_stroke");
    let playButton = this._mainWindow.findChildByName("play.button");
    playButton?.enable();
    if (playButton != null) {
      playButton.visible = true;
    }
    this.updateGettingMoreGamesOption();
    if (
      gamesLeftRegion != null &&
      gamesLeftStroke != null &&
      playButton != null &&
      this.checkGameAmountStatus(gamesLeftRegion, gamesLeftStroke, playButton)
    ) {
      this.checkBlockStatus(playButton);
    }
    this.updateModeSelection();
    let playText = this._mainWindow.findChildByName("play_text");
    if (playText != null && playButton != null) {
      playText.y = Math.round((playButton.height - playText.height) / 2);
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
    let leaderboardLink = this._mainWindow.findChildByName("leaderboard_link");
    if (leaderboardLink != null) {
      leaderboardLink.visible = this._gameEngine.config?.getBoolean("games.highscores.enabled") ?? false;
    }
    let pageList = this._mainWindow.findChildByName("page_list");
    if (pageList != null)
      for (let i = 0; i < pageList.numListItems; i++)
        pageList.getListItemAt(i)?.addEventListener(WindowMouseEvent.CLICK, this.onSelectPage);
    this._previewerDisposed = false;
    this.updateGameStartingStatus();
  }
  updateGettingMoreGamesOption() {
    let playButton = this._mainWindow?.findChildByName("play.button");
    if (playButton != null) {
      playButton.visible = this._gameEngine.freeGamesLeft !== 0;
    }
  }
  showInstructions(show) {
    let teaserContainer = this._mainWindow?.findChildByName("teaser_container");
    let instructionsContainer = this._mainWindow?.findChildByName("instructions_container");
    if (
      teaserContainer == null ||
      instructionsContainer == null ||
      ((teaserContainer.visible = !show),
      (instructionsContainer.visible = show),
      this._instructionsAnimation?.dispose(),
      (this._instructionsAnimation = null),
      !show || this._mainWindow == null)
    )
      return;
    let instructionsImage = this._mainWindow.findChildByName("instructions_image");
    let assetPrefix = GamesMainViewController.INSTRUCTION_ASSETS[this._instructionsPage] ?? null;
    let frameCount = GamesMainViewController.INSTRUCTION_FRAME_COUNTS[this._instructionsPage] ?? 0;
    if (instructionsImage != null && assetPrefix != null && this._gameEngine.assets != null) {
      this._instructionsAnimation = new SnowWarAnimatedWindowElement(
        this._gameEngine.assets,
        instructionsImage,
        assetPrefix,
        frameCount,
        GamesMainViewController.INSTRUCTION_FRAME_LENGTH,
      );
    }
    let instructionText = this._mainWindow.findChildByName("instruction_text");
    if (instructionText != null) {
      instructionText.caption = `\${snowwar.instructions.${this._instructionsPage + 1}}`;
    }
    let pageList = this._mainWindow.findChildByName("page_list");
    if (pageList != null)
      for (let i = 0; i < pageList.numListItems; i++) {
        let pageItem = pageList.getListItemAt(i);
        let ballAsset = i <= this._instructionsPage ? "pagination_ball_hilite" : "pagination_ball";
        if (pageItem != null) {
          SnowWarWindowUtils.setElementImage(pageItem.getChildAt(0), this.getBitmap(ballAsset));
        }
      }
  }
  getBitmap(assetName) {
    return this._gameEngine.assets?.getAssetByName(assetName)?.content ?? null;
  }
  checkGameAmountStatus(gamesLeftRegion, textWindow, windowModel) {
    if (this._gameEngine.hasUnlimitedGames) {
      gamesLeftRegion.visible = false;
      return true;
    }
    gamesLeftRegion.visible = true;
    let playText = this._mainWindow?.findChildByName("play_text") ?? null;
    switch (((windowModel.color = 5622784), this._gameEngine.freeGamesLeft)) {
      case -1:
        gamesLeftRegion.visible = false;
        SnowWarWindowUtils.setCaption(playText, "${snowwar.play}");
        return true;
      case 0:
        gamesLeftRegion.visible = true;
        textWindow.textColor = 16711680;
        SnowWarWindowUtils.setCaption(playText, "${catalog.vip.buy.title}");
        return false;
      default:
        gamesLeftRegion.visible = true;
        textWindow.textColor = 1079212;
        SnowWarWindowUtils.setCaption(playText, "${snowwar.play}");
        return true;
    }
  }
  checkBlockStatus(windowModel) {
    let playText = this._mainWindow?.findChildByName("play_text") ?? null;
    if (this._blockSecondsLeft > 0) {
      windowModel.disable();
      windowModel.color = 13421772;
      let minutes = Math.floor(this._blockSecondsLeft / 60);
      let seconds = this._blockSecondsLeft % 60;
      if (playText != null) {
        playText.caption = `${minutes}:${seconds < 10 ? `0${seconds}` : seconds}`;
      }
    } else {
      windowModel.enable();
      windowModel.color = 5622784;
      SnowWarWindowUtils.setCaption(playText, "${snowwar.play}");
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
  windowEventProc = __name((event, target) => {
    if (event.type === WindowMouseEvent.OVER || event.type === WindowMouseEvent.OUT)
      switch (target.name) {
        case "btn_more_games_10":
          SnowWarWindowUtils.setElementImage(
            target,
            this.getBitmap(`btn_more_games_10${event.type === WindowMouseEvent.OVER ? "_hi" : ""}`),
          );
          break;
        case "btn_more_games_100":
          SnowWarWindowUtils.setElementImage(
            target,
            this.getBitmap(`btn_more_games_100${event.type === WindowMouseEvent.OVER ? "_hi" : ""}`),
          );
          break;
        case "btn_more_games_300":
          SnowWarWindowUtils.setElementImage(
            target,
            this.getBitmap(`btn_more_games_300${event.type === WindowMouseEvent.OVER ? "_hi" : ""}`),
          );
          break;
      }
    if (event.type === WindowMouseEvent.CLICK)
      switch (target.name) {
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
  onClose = __name((mouseEvent) => {
    this.close(true);
  }, "onClose");
  onPlay = __name((mouseEvent) => {
    if (!(this._blockSecondsLeft > 0))
      if (this._gameEngine.freeGamesLeft !== 0) {
        let gameModeId = this._gameMode === "cooperative" ? 2 : this._gameMode === "deathmatch" ? 1 : 0;
        this._gameEngine.startQuickServerGame(gameModeId === 1 ? 1 : 2, gameModeId);
      } else this._gameEngine.openGetMoreGames("gameFramework.onPlay.clicked.frontView");
  }, "onPlay");
  updateModeSelection() {
    let isDeathMatch = this._gameMode === "deathmatch";
    let isCooperative = this._gameMode === "cooperative";
    let teamMode = this._mainWindow?.findChildByName("team_mode");
    let deathmatchMode = this._mainWindow?.findChildByName("deathmatch_mode");
    let cooperativeMode = this._mainWindow?.findChildByName("cooperative_mode");
    if (teamMode != null) {
      teamMode.color = this._gameMode === "team" ? 5622784 : 1079212;
    }
    if (deathmatchMode != null) {
      deathmatchMode.color = isDeathMatch ? 5622784 : 1079212;
    }
    if (cooperativeMode != null) {
      cooperativeMode.color = isCooperative ? 5622784 : 1079212;
    }
    let modeAvailable = isCooperative
      ? this._gameEngine.cooperativeEnabled
      : !isDeathMatch || this._gameEngine.deathMatchEnabled;
    let description = isCooperative
      ? modeAvailable
        ? "${snowwar.pve.description}"
        : "${snowwar.pve.unavailable.description}"
      : isDeathMatch
        ? modeAvailable
          ? "${snowwar.deathmatch.description}"
          : "${snowwar.deathmatch.unavailable.description}"
        : "${snowwar.team.description}";
    SnowWarWindowUtils.setCaption(this._mainWindow?.findChildByName("mode_description") ?? null, description);
    let playText = this._mainWindow?.findChildByName("play_text");
    if (playText != null) {
      playText.fontSize = this._gameMode !== "team" && this._gameEngine.freeGamesLeft !== 0 ? 14 : 20;
    }
    let playButton = this._mainWindow?.findChildByName("play.button");
    if (this._blockSecondsLeft > 0) {
      playButton?.disable();
      return;
    }
    if (this._gameEngine.freeGamesLeft === 0) {
      playButton?.enable();
      return;
    }
    let playable = modeAvailable;
    if (playable) {
      playButton?.enable();
    } else {
      playButton?.disable();
    }
    if (playButton != null) {
      playButton.color = playable ? 5622784 : 13421772;
    }
    SnowWarWindowUtils.setCaption(
      this._mainWindow?.findChildByName("play_text") ?? null,
      isCooperative
        ? playable
          ? "${snowwar.pve.play}"
          : "${snowwar.pve.unavailable}"
        : isDeathMatch
          ? playable
            ? "${snowwar.deathmatch.play}"
            : "${snowwar.deathmatch.unavailable}"
          : "${snowwar.play}",
    );
  }
  onTeamMode = __name((mouseEvent) => {
    this._gameMode = "team";
    this.updateGameStartingStatus();
  }, "onTeamMode");
  onDeathMatchMode = __name((mouseEvent) => {
    this._gameMode = "deathmatch";
    this.updateGameStartingStatus();
  }, "onDeathMatchMode");
  onCooperativeMode = __name((mouseEvent) => {
    this._gameMode = "cooperative";
    this.updateGameStartingStatus();
  }, "onCooperativeMode");
  onInstructions = __name((mouseEvent) => {
    this.showInstructions(true);
  }, "onInstructions");
  onLeaderboard = __name((mouseEvent) => {
    this._gameEngine.showLeaderboard();
  }, "onLeaderboard");
  onBack = __name((mouseEvent) => {
    this.showInstructions(false);
  }, "onBack");
  onNext = __name((mouseEvent) => {
    this._instructionsPage = (this._instructionsPage + 1) % GamesMainViewController.INSTRUCTION_ASSETS.length;
    this.showInstructions(true);
  }, "onNext");
  onPrevious = __name((mouseEvent) => {
    this._instructionsPage =
      (this._instructionsPage - 1 + GamesMainViewController.INSTRUCTION_ASSETS.length) %
      GamesMainViewController.INSTRUCTION_ASSETS.length;
    this.showInstructions(true);
  }, "onPrevious");
  onSelectPage = __name((mouseEvent) => {
    let name = mouseEvent.window?.name ?? "";
    this._instructionsPage = Number.parseInt(name.replace("page_", ""), 10) || 0;
    this.showInstructions(true);
  }, "onSelectPage");
  onOpenClubCenter = __name((mouseEvent) => {
    this._gameEngine.openClubCenter("gameFramework.getVip.clicked.frontView");
  }, "onOpenClubCenter");
  onTick = __name((timerEvent) => {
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
