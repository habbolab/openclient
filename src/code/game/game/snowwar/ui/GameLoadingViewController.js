var GameLoadingViewController = class {
  constructor(gameEngine) {
    this._gameEngine = gameEngine;
    this.createMainWindow();
    this._backgroundViewController = new BackgroundViewController(this._gameEngine);
    let background = this._backgroundViewController.background;
    if (background != null) {
      background.visible = true;
      this._gameEngine.windowManager?.getDesktop(0)?.addChild(background);
    }
    if (this._gameEngine.windowManager?.getDesktop(1)) {
      this._gameEngine.windowManager.getDesktop(1).visible = false;
    }
    if (this._gameEngine.roomUI != null) {
      this._gameEngine.roomUI.visible = false;
    }
  }
  static {
    __name(this, "GameLoadingViewController");
  }
  _disposed = false;
  _window = null;
  _loadingAnimations = new Map();
  _lobbyData = null;
  _backgroundViewController = null;
  _avatarFigures = [];
  dispose() {
    if (this._disposed) return;
    let desktop = this._gameEngine.windowManager?.getDesktop(1);
    if (desktop != null) {
      desktop.visible = true;
    }
    for (let t of this._loadingAnimations.values()) t.dispose();
    this._loadingAnimations.clear();
    this._window?.dispose();
    this._window = null;
    this._backgroundViewController?.dispose();
    this._backgroundViewController = null;
    this._avatarFigures = [];
    this._disposed = true;
  }
  get disposed() {
    return this._disposed;
  }
  avatarImageReady(avatarFigure) {
    if (this._avatarFigures.indexOf(avatarFigure) === -1) {
      this.renderPlayers();
      this._avatarFigures.push(avatarFigure);
    }
  }
  show(lobbyData) {
    this._lobbyData = lobbyData;
    let childByName = this._window?.findChildByName("arenaPreview");
    let assetByName = this._gameEngine.assets?.getAssetByName(`arena_${lobbyData.fieldType}_preview`);
    if (childByName != null && assetByName?.content instanceof BitmapData) {
      childByName.bitmap = assetByName.content;
      childByName.disposesBitmap = false;
    }
    SnowWarWindowUtils.setCaption(
      this._window?.findChildByName("arenaName") ?? null,
      this._gameEngine.getArenaName(lobbyData),
    );
    this.renderPlayers();
  }
  showReadyPlayers(e) {
    for (let t of e) {
      (this._loadingAnimations.get(t) ?? null)?.dispose();
      this._loadingAnimations.delete(t);
    }
    if (this._loadingAnimations.size === 0 && this._window != null && this._gameEngine.assets != null) {
      let childByName = this._window.findChildByName("mainLoadingIcon");
      if (childByName != null) {
        this._loadingAnimations.set(
          -1,
          new SnowWarAnimatedWindowElement(this._gameEngine.assets, childByName, "load_", 8),
        );
      }
      SnowWarWindowUtils.setCaption(this._window.findChildByName("loadingText"), "${snowwar.loading_arena}");
    }
  }
  createMainWindow() {
    this._window = SnowWarWindowUtils.createWindow("snowwar_ending");
    if (this._window == null) return;
    this._window.x = (this._window.desktop.width - this._window.width) / 2;
    this._window.y = this._window.desktop.height > 685 ? 115 : 10;
    SnowWarWindowUtils.setCaption(this._window.findChildByName("endingInformation"), "${snowwar.loading.title}");
    SnowWarWindowUtils.hideElement(this._window, "buttonsContainer");
    SnowWarWindowUtils.hideElement(this._window, "mostKillsContainer");
    SnowWarWindowUtils.hideElement(this._window, "mostHitsContainer");
    SnowWarWindowUtils.hideElement(this._window, "team1Score");
    SnowWarWindowUtils.hideElement(this._window, "team2Score");
    SnowWarWindowUtils.hideElement(this._window, "statusContainer");
    let childByName = this._window.findChildByName("loadingContainer");
    if (childByName != null) {
      childByName.visible = true;
    }
    let childByName2 = this._window.findChildByName("leave_link_region");
    if (childByName2 != null) {
      childByName2.procedure = this.onCancel;
    }
  }
  renderPlayers() {
    this.clearPlayers();
    for (let e of (this._lobbyData?.players ?? []).slice().sort(GameLobbyPlayerData.comparePlayersBySkillLevel))
      this.addPlayer(e);
  }
  clearPlayers() {
    let e = 1;
    let t;
    for (; (t = this._window?.findChildByName(`team${e++}PlayersList`)) != null;) t.destroyListItems();
  }
  addPlayer(gameLobbyPlayerData) {
    let teamId = gameLobbyPlayerData.teamId;
    let childByName = this._window?.findChildByName(`team${teamId}PlayersList`);
    let window = SnowWarWindowUtils.createWindow(`snowwar_results_player_team_${teamId}`);
    if (childByName == null || window == null) return;
    let listItemByName = window.getListItemByName("playerImageContainer");
    let listItemByName2 = window.getListItemByName("playerDataContainer");
    let listItemByName3 = window.getListItemByName("playerScoreContainer");
    if (listItemByName == null || listItemByName2 == null || listItemByName3 == null) return;
    if (gameLobbyPlayerData.userId === this._gameEngine.sessionDataManager?.userId) {
      SnowWarWindowUtils.setElementImage(
        listItemByName.findChildByName("playerImageBackground"),
        this.getBitmap("green_square"),
      );
    }
    let c = teamId === 2 ? 4 : 2;
    SnowWarWindowUtils.setElementImage(
      this.getElement(listItemByName, "playerImage"),
      this.getAvatarFigure(gameLobbyPlayerData.teamId, gameLobbyPlayerData.figure, gameLobbyPlayerData.gender, c),
    );
    SnowWarWindowUtils.setCaption(this.getElement(listItemByName2, "playerName"), gameLobbyPlayerData.name);
    SnowWarWindowUtils.hideElement(listItemByName2, "playerStats");
    SnowWarWindowUtils.hideElement(listItemByName3, "playerScore");
    SnowWarWindowUtils.hideElement(listItemByName2, "playerTotalStats");
    let childByName2 = listItemByName2.findChildByName("skillLevel");
    if (childByName2 != null) {
      childByName2.bitmap?.dispose();
      childByName2.bitmap = this.getSkillLevelImage(gameLobbyPlayerData.skillLevel, gameLobbyPlayerData.teamId);
    }
    let childByName3 = listItemByName2.findChildByName("scoreTooltip");
    if (childByName3 != null) {
      childByName3.toolTipCaption = `${gameLobbyPlayerData.totalScore}/${gameLobbyPlayerData.scoreToNextLevel}`;
      childByName3.visible = true;
    }
    childByName.addListItem(window);
    let b = listItemByName3.findChildByName("loadingIcon");
    (this._loadingAnimations.get(gameLobbyPlayerData.userId) ?? null)?.dispose();
    if (b != null && this._gameEngine.assets != null) {
      this._loadingAnimations.set(
        gameLobbyPlayerData.userId,
        new SnowWarAnimatedWindowElement(this._gameEngine.assets, b, "load_", 8),
      );
      b.visible = true;
    }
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
  getElement(e, t) {
    return e.findChildByName(t);
  }
  getBitmap(e) {
    return this._gameEngine.assets?.getAssetByName(e)?.content ?? null;
  }
  getAvatarFigure(e, t, r, a) {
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
    return avatarImage != null
      ? (avatarImage.setDirection(AvatarSetType.FULL, a), avatarImage.getCroppedImage(AvatarSetType.FULL))
      : null;
  }
  onCancel = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this.onClose();
    }
  }, "onCancel");
  onClose() {
    this._gameEngine.gameCancelled(true);
    this._gameEngine.send(new Game2ExitGameMessageComposer());
    if (this._gameEngine.roomBeforeGame > -1) {
      this._gameEngine.send(new GetGuestRoomMessageComposer(this._gameEngine.roomBeforeGame, false, true));
    }
    this._gameEngine.disposeLoadingView();
  }
};
