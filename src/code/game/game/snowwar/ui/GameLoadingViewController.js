var GameLoadingViewController = class {
  constructor(e) {
    this._gameEngine = e;
    this.createMainWindow();
    this._backgroundViewController = new BackgroundViewController(this._gameEngine);
    let t = this._backgroundViewController.background;
    if (t != null) {
      t.visible = true;
      this._gameEngine.windowManager?.getDesktop(0)?.addChild(t);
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
    let e = this._gameEngine.windowManager?.getDesktop(1);
    if (e != null) {
      e.visible = true;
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
  avatarImageReady(e) {
    if (this._avatarFigures.indexOf(e) === -1) {
      this.renderPlayers();
      this._avatarFigures.push(e);
    }
  }
  show(e) {
    this._lobbyData = e;
    let t = this._window?.findChildByName("arenaPreview");
    let r = this._gameEngine.assets?.getAssetByName(`arena_${e.fieldType}_preview`);
    if (t != null && r?.content instanceof BitmapData) {
      t.bitmap = r.content;
      t.disposesBitmap = false;
    }
    SnowWarWindowUtils.setCaption(this._window?.findChildByName("arenaName") ?? null, this._gameEngine.getArenaName(e));
    this.renderPlayers();
  }
  showReadyPlayers(e) {
    for (let t of e) {
      (this._loadingAnimations.get(t) ?? null)?.dispose();
      this._loadingAnimations.delete(t);
    }
    if (this._loadingAnimations.size === 0 && this._window != null && this._gameEngine.assets != null) {
      let t = this._window.findChildByName("mainLoadingIcon");
      if (t != null) {
        this._loadingAnimations.set(-1, new SnowWarAnimatedWindowElement(this._gameEngine.assets, t, "load_", 8));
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
    let e = this._window.findChildByName("loadingContainer");
    if (e != null) {
      e.visible = true;
    }
    let t = this._window.findChildByName("leave_link_region");
    if (t != null) {
      t.procedure = this.onCancel;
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
  addPlayer(e) {
    let t = e.teamId;
    let r = this._window?.findChildByName(`team${t}PlayersList`);
    let a = SnowWarWindowUtils.createWindow(`snowwar_results_player_team_${t}`);
    if (r == null || a == null) return;
    let s = a.getListItemByName("playerImageContainer");
    let o = a.getListItemByName("playerDataContainer");
    let d = a.getListItemByName("playerScoreContainer");
    if (s == null || o == null || d == null) return;
    if (e.userId === this._gameEngine.sessionDataManager?.userId) {
      SnowWarWindowUtils.setElementImage(s.findChildByName("playerImageBackground"), this.getBitmap("green_square"));
    }
    let c = t === 2 ? 4 : 2;
    SnowWarWindowUtils.setElementImage(
      this.getElement(s, "playerImage"),
      this.getAvatarFigure(e.teamId, e.figure, e.gender, c),
    );
    SnowWarWindowUtils.setCaption(this.getElement(o, "playerName"), e.name);
    SnowWarWindowUtils.hideElement(o, "playerStats");
    SnowWarWindowUtils.hideElement(d, "playerScore");
    SnowWarWindowUtils.hideElement(o, "playerTotalStats");
    let f = o.findChildByName("skillLevel");
    if (f != null) {
      f.bitmap?.dispose();
      f.bitmap = this.getSkillLevelImage(e.skillLevel, e.teamId);
    }
    let l = o.findChildByName("scoreTooltip");
    if (l != null) {
      l.toolTipCaption = `${e.totalScore}/${e.scoreToNextLevel}`;
      l.visible = true;
    }
    r.addListItem(a);
    let b = d.findChildByName("loadingIcon");
    (this._loadingAnimations.get(e.userId) ?? null)?.dispose();
    if (b != null && this._gameEngine.assets != null) {
      this._loadingAnimations.set(e.userId, new SnowWarAnimatedWindowElement(this._gameEngine.assets, b, "load_", 8));
      b.visible = true;
    }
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
  getElement(e, t) {
    return e.findChildByName(t);
  }
  getBitmap(e) {
    return this._gameEngine.assets?.getAssetByName(e)?.content ?? null;
  }
  getAvatarFigure(e, t, r, a) {
    let s = this._gameEngine.avatarManager?.createFigureContainer(t);
    if (s == null) return null;
    switch (e) {
      case 1:
        s.updatePart("ch", 2e4, [1]);
        break;
      case 2:
        s.updatePart("ch", 20001, [1]);
        break;
      default:
        s.updatePart("ch", 2e4, [1]);
        break;
    }
    s.removePart(AvatarFigurePartType.COAT_CHEST);
    let o = this._gameEngine.avatarManager?.createAvatarImage(
      s.getFigureString(),
      AvatarScaleType.LARGE_TO_SMALL,
      r,
      this,
    );
    return o != null ? (o.setDirection(AvatarSetType.FULL, a), o.getCroppedImage(AvatarSetType.FULL)) : null;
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
