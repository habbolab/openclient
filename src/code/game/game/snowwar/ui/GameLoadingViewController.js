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
    for (let loadingAnimation of this._loadingAnimations.values()) loadingAnimation.dispose();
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
    let arenaPreview = this._window?.findChildByName("arenaPreview");
    let previewAsset = this._gameEngine.assets?.getAssetByName(`arena_${lobbyData.fieldType}_preview`);
    if (arenaPreview != null && previewAsset?.content instanceof BitmapData) {
      arenaPreview.bitmap = previewAsset.content;
      arenaPreview.disposesBitmap = false;
    }
    SnowWarWindowUtils.setCaption(
      this._window?.findChildByName("arenaName") ?? null,
      this._gameEngine.getArenaName(lobbyData),
    );
    this.renderPlayers();
  }
  showReadyPlayers(userIds) {
    for (let userId of userIds) {
      (this._loadingAnimations.get(userId) ?? null)?.dispose();
      this._loadingAnimations.delete(userId);
    }
    if (this._loadingAnimations.size === 0 && this._window != null && this._gameEngine.assets != null) {
      let mainLoadingIcon = this._window.findChildByName("mainLoadingIcon");
      if (mainLoadingIcon != null) {
        this._loadingAnimations.set(
          -1,
          new SnowWarAnimatedWindowElement(this._gameEngine.assets, mainLoadingIcon, "load_", 8),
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
    let loadingContainer = this._window.findChildByName("loadingContainer");
    if (loadingContainer != null) {
      loadingContainer.visible = true;
    }
    let leaveLinkRegion = this._window.findChildByName("leave_link_region");
    if (leaveLinkRegion != null) {
      leaveLinkRegion.procedure = this.onCancel;
    }
  }
  renderPlayers() {
    this.clearPlayers();
    for (let lobbyPlayerData of (this._lobbyData?.players ?? [])
      .slice()
      .sort(GameLobbyPlayerData.comparePlayersBySkillLevel))
      this.addPlayer(lobbyPlayerData);
  }
  clearPlayers() {
    let teamId = 1;
    let playersList;
    for (; (playersList = this._window?.findChildByName(`team${teamId++}PlayersList`)) != null;)
      playersList.destroyListItems();
  }
  addPlayer(gameLobbyPlayerData) {
    let teamId = gameLobbyPlayerData.teamId;
    let playerList = this._window?.findChildByName(`team${teamId}PlayersList`);
    let window = SnowWarWindowUtils.createWindow(`snowwar_results_player_team_${teamId}`);
    if (playerList == null || window == null) return;
    let playerImageContainer = window.getListItemByName("playerImageContainer");
    let playerDataContainer = window.getListItemByName("playerDataContainer");
    let playerScoreContainer = window.getListItemByName("playerScoreContainer");
    if (playerImageContainer == null || playerDataContainer == null || playerScoreContainer == null) return;
    if (gameLobbyPlayerData.userId === this._gameEngine.sessionDataManager?.userId) {
      SnowWarWindowUtils.setElementImage(
        playerImageContainer.findChildByName("playerImageBackground"),
        this.getBitmap("green_square"),
      );
    }
    let direction = teamId === 2 ? 4 : 2;
    SnowWarWindowUtils.setElementImage(
      this.getElement(playerImageContainer, "playerImage"),
      this.getAvatarFigure(
        gameLobbyPlayerData.teamId,
        gameLobbyPlayerData.figure,
        gameLobbyPlayerData.gender,
        direction,
      ),
    );
    SnowWarWindowUtils.setCaption(this.getElement(playerDataContainer, "playerName"), gameLobbyPlayerData.name);
    SnowWarWindowUtils.hideElement(playerDataContainer, "playerStats");
    SnowWarWindowUtils.hideElement(playerScoreContainer, "playerScore");
    SnowWarWindowUtils.hideElement(playerDataContainer, "playerTotalStats");
    let skillLevel = playerDataContainer.findChildByName("skillLevel");
    if (skillLevel != null) {
      skillLevel.bitmap?.dispose();
      skillLevel.bitmap = this.getSkillLevelImage(gameLobbyPlayerData.skillLevel, gameLobbyPlayerData.teamId);
    }
    let scoreTooltip = playerDataContainer.findChildByName("scoreTooltip");
    if (scoreTooltip != null) {
      scoreTooltip.toolTipCaption = `${gameLobbyPlayerData.totalScore}/${gameLobbyPlayerData.scoreToNextLevel}`;
      scoreTooltip.visible = true;
    }
    playerList.addListItem(window);
    let loadingIcon = playerScoreContainer.findChildByName("loadingIcon");
    (this._loadingAnimations.get(gameLobbyPlayerData.userId) ?? null)?.dispose();
    if (loadingIcon != null && this._gameEngine.assets != null) {
      this._loadingAnimations.set(
        gameLobbyPlayerData.userId,
        new SnowWarAnimatedWindowElement(this._gameEngine.assets, loadingIcon, "load_", 8),
      );
      loadingIcon.visible = true;
    }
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
  getElement(window, childName) {
    return window.findChildByName(childName);
  }
  getBitmap(assetName) {
    return this._gameEngine.assets?.getAssetByName(assetName)?.content ?? null;
  }
  getAvatarFigure(teamId, figure, gender, direction) {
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
    return avatarImage != null
      ? (avatarImage.setDirection(AvatarSetType.FULL, direction), avatarImage.getCroppedImage(AvatarSetType.FULL))
      : null;
  }
  onCancel = __name((mouseEvent) => {
    if (mouseEvent.type === WindowMouseEvent.CLICK) {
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
