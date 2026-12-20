var GameLobbyWindowCtrl = class {
  constructor(mainView, levelName, numberOfTeams, maxPlayerCount) {
    this._mainView = mainView;
    this._levelName = levelName;
    this._numberOfTeams = numberOfTeams;
    this._maxPlayerCount = maxPlayerCount;
  }
  static {
    __name(this, "GameLobbyWindowCtrl");
  }
  _maxNumberOfPlayers = 0;
  _modalDialog = null;
  _countDownTimer = null;
  _counter = -1;
  _numberOfPlayers = -1;
  _previewerDisposed = false;
  _lobbyPlayerMap = new HabboMap();
  _loadingAnimations = new HabboMap();
  onClose(event) {
    if (event) {
      this._gameEngine.communication?.connection?.send(new Game2LeaveGameMessageComposer());
    }
    this.disposeCountdownTimer();
    this._numberOfPlayers = -1;
  }
  dispose() {
    this._previewerDisposed = true;
    for (let e of this._loadingAnimations.getValues()) e.dispose();
    this._loadingAnimations.dispose();
    this._modalDialog?.dispose();
    this._modalDialog = null;
    this.disposeCountdownTimer();
    this._lobbyPlayerMap.dispose();
    this._numberOfPlayers = -1;
  }
  get disposed() {
    return this._previewerDisposed;
  }
  playerLeft(e) {
    this._lobbyPlayerMap.remove(e);
    this.updateDialog(true);
  }
  playerJoined(gameLobbyPlayerData) {
    if (gameLobbyPlayerData != null) {
      this._lobbyPlayerMap.add(gameLobbyPlayerData.userId, gameLobbyPlayerData);
      this.updateDialog(true, gameLobbyPlayerData.figure);
    }
  }
  clearPlayerList() {
    this._lobbyPlayerMap.reset();
  }
  startCountdown(counter) {
    this.disposeCountdownTimer();
    this._counter = counter;
    this._countDownTimer = new Timer(1e3, counter);
    this._countDownTimer.addEventListener(TimerEvent.TIMER, this.onTick);
    this._countDownTimer.start();
    this.updateDialog(false);
  }
  stopCountdown() {
    this.disposeCountdownTimer();
    this.updateDialog(false);
  }
  avatarImageReady(e) {
    this.updateDialog(true, e);
  }
  get visible() {
    return this._modalDialog?.visible ?? false;
  }
  set visible(e) {
    if (this._modalDialog == null) {
      this.createLobbyView();
    }
    if (this._modalDialog != null) {
      this._modalDialog.visible = e;
    }
  }
  get levelName() {
    return this._levelName;
  }
  set levelName(levelName) {
    this._levelName = levelName;
  }
  get teamCount() {
    return this._numberOfTeams;
  }
  set teamCount(numberOfTeams) {
    this._numberOfTeams = numberOfTeams;
  }
  get maxNumberOfPlayers() {
    return this._maxNumberOfPlayers;
  }
  set maxNumberOfPlayers(maxNumberOfPlayers) {
    this._maxNumberOfPlayers = maxNumberOfPlayers;
  }
  get numberOfTeams() {
    return this._maxPlayerCount;
  }
  set numberOfTeams(maxPlayerCount) {
    this._maxPlayerCount = maxPlayerCount;
  }
  set numberOfPlayers(numberOfPlayers) {
    this._numberOfPlayers = numberOfPlayers;
  }
  set counter(counter) {
    this._counter = counter;
  }
  get _gameEngine() {
    return this._mainView.gameEngine;
  }
  createLobbyView() {
    this._modalDialog = this._mainView.rootWindow?.findChildByName("snowwar_lobby_cont");
    if (this._modalDialog == null) return;
    this._modalDialog.center();
    let childByName = this._modalDialog.findChildByName("cancel_link_region");
    if (childByName != null) {
      childByName.procedure = this.onCancel;
    }
    let childByName2 = this._modalDialog.findChildByName("players_grid");
    let window = SnowWarWindowUtils.createWindow("snowwar_lobby_player");
    if (childByName2 != null && window != null) {
      for (let i = 0; i < this._maxPlayerCount; i++) childByName2.addGridItem(window.clone());
      window.dispose();
    }
    this._modalDialog.visible = false;
  }
  disposeCountdownTimer() {
    if (this._countDownTimer != null) {
      this._countDownTimer.removeEventListener(TimerEvent.TIMER, this.onTick);
      this._countDownTimer.stop();
      this._countDownTimer = null;
    }
    this._counter = -1;
  }
  updateDialog(e, t = null) {
    if (this._modalDialog == null) return;
    let childByName = this._modalDialog.findChildByName("wait_text");
    let childByName2 = this._modalDialog.findChildByName("wait_text_stroke");
    let localization = this._gameEngine.localization;
    if (childByName == null || childByName2 == null || localization == null) return;
    let o;
    let d;
    if (this._counter >= 0) {
      o = "snowwar.lobby_game_start_countdown";
      localization.registerParameter(o, "seconds", String(this._counter));
      d = `${o} %seconds% ${this._counter}`;
    } else {
      if (this._numberOfPlayers >= 0) {
        o = "snowwar.lobby_arena_queue_position";
        localization.registerParameter(o, "position", String(this._numberOfPlayers));
        d = `${o} %position% ${this._numberOfPlayers}`;
      } else {
        o = "snowwar.lobby_waiting_for_more_players";
        d = o;
      }
    }
    let localization2 = localization.getLocalization(o);
    childByName.caption = localization2 || d;
    childByName2.caption = localization2 || d;
    if (!e) return;
    let childByName3 = this._modalDialog.findChildByName("players_grid");
    if (childByName3 == null) return;
    let l = 0;
    for (let b of this._lobbyPlayerMap.getValues()) {
      let _ = null;
      if (b.figure === t || t == null) {
        _ = this._gameEngine.avatarManager?.createAvatarImage(b.figure, AvatarScaleType.LARGE, b.gender, this) ?? null;
      }
      if (_ != null) {
        _.setDirection(AvatarSetType.HEAD, 2);
        let croppedImage = _.getCroppedImage(AvatarSetType.HEAD);
        let p = childByName3.getGridItemAt(l);
        if (p != null) {
          p.toolTipCaption = b.name;
          p.mouseThreshold = 0;
          let childByName = p.findChildByName("image");
          if (
            childByName != null &&
            (this._loadingAnimations.remove(childByName)?.dispose(),
            childByName.bitmap?.dispose(),
            (childByName.bitmap = new BitmapData(childByName.width, childByName.height, true, 0)),
            croppedImage != null)
          ) {
            let flashPoint = new FlashPoint(
              (childByName.width - croppedImage.width) / 2,
              (childByName.height - croppedImage.height) / 2,
            );
            childByName.bitmap.copyPixels(croppedImage, croppedImage.rect, flashPoint);
          }
        }
        croppedImage?.dispose();
        _.dispose();
      }
      l++;
    }
    for (; l < this._maxPlayerCount; l++) {
      let childByName = childByName3.getGridItemAt(l)?.findChildByName("image");
      if (childByName != null && !this._loadingAnimations.hasKey(childByName) && this._gameEngine.assets != null) {
        this._loadingAnimations.add(
          childByName,
          new SnowWarAnimatedWindowElement(this._gameEngine.assets, childByName, "load_", 8),
        );
      }
    }
  }
  onCancel = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this.onClose(true);
      if (this._gameEngine.gameCenterEnabled) {
        this._mainView.close(true);
      } else {
        this._mainView.openMainWindow(true);
      }
    }
  }, "onCancel");
  onTick = __name((e) => {
    if (!this._previewerDisposed) {
      if (this._counter > 0) {
        this._counter--;
        this.updateDialog(false);
      }
    }
  }, "onTick");
};
