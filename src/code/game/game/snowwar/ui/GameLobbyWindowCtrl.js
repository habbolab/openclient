var GameLobbyWindowCtrl = class {
  constructor(e, t, r, a) {
    this._mainView = e;
    this._levelName = t;
    this._numberOfTeams = r;
    this._maxPlayerCount = a;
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
  onClose(e) {
    if (e) {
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
  playerJoined(e) {
    if (e != null) {
      this._lobbyPlayerMap.add(e.userId, e);
      this.updateDialog(true, e.figure);
    }
  }
  clearPlayerList() {
    this._lobbyPlayerMap.reset();
  }
  startCountdown(e) {
    this.disposeCountdownTimer();
    this._counter = e;
    this._countDownTimer = new Timer(1e3, e);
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
  set levelName(e) {
    this._levelName = e;
  }
  get teamCount() {
    return this._numberOfTeams;
  }
  set teamCount(e) {
    this._numberOfTeams = e;
  }
  get maxNumberOfPlayers() {
    return this._maxNumberOfPlayers;
  }
  set maxNumberOfPlayers(e) {
    this._maxNumberOfPlayers = e;
  }
  get numberOfTeams() {
    return this._maxPlayerCount;
  }
  set numberOfTeams(e) {
    this._maxPlayerCount = e;
  }
  set numberOfPlayers(e) {
    this._numberOfPlayers = e;
  }
  set counter(e) {
    this._counter = e;
  }
  get _gameEngine() {
    return this._mainView.gameEngine;
  }
  createLobbyView() {
    this._modalDialog = this._mainView.rootWindow?.findChildByName("snowwar_lobby_cont");
    if (this._modalDialog == null) return;
    this._modalDialog.center();
    let e = this._modalDialog.findChildByName("cancel_link_region");
    if (e != null) {
      e.procedure = this.onCancel;
    }
    let t = this._modalDialog.findChildByName("players_grid");
    let r = SnowWarWindowUtils.createWindow("snowwar_lobby_player");
    if (t != null && r != null) {
      for (let a = 0; a < this._maxPlayerCount; a++) t.addGridItem(r.clone());
      r.dispose();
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
    let r = this._modalDialog.findChildByName("wait_text");
    let a = this._modalDialog.findChildByName("wait_text_stroke");
    let s = this._gameEngine.localization;
    if (r == null || a == null || s == null) return;
    let o;
    let d;
    if (this._counter >= 0) {
      o = "snowwar.lobby_game_start_countdown";
      s.registerParameter(o, "seconds", String(this._counter));
      d = `${o} %seconds% ${this._counter}`;
    } else {
      if (this._numberOfPlayers >= 0) {
        o = "snowwar.lobby_arena_queue_position";
        s.registerParameter(o, "position", String(this._numberOfPlayers));
        d = `${o} %position% ${this._numberOfPlayers}`;
      } else {
        o = "snowwar.lobby_waiting_for_more_players";
        d = o;
      }
    }
    let c = s.getLocalization(o);
    r.caption = c || d;
    a.caption = c || d;
    if (!e) return;
    let f = this._modalDialog.findChildByName("players_grid");
    if (f == null) return;
    let l = 0;
    for (let b of this._lobbyPlayerMap.getValues()) {
      let _ = null;
      if (b.figure === t || t == null) {
        _ = this._gameEngine.avatarManager?.createAvatarImage(b.figure, AvatarScaleType.LARGE, b.gender, this) ?? null;
      }
      if (_ != null) {
        _.setDirection(AvatarSetType.HEAD, 2);
        let u = _.getCroppedImage(AvatarSetType.HEAD);
        let p = f.getGridItemAt(l);
        if (p != null) {
          p.toolTipCaption = b.name;
          p.mouseThreshold = 0;
          let m = p.findChildByName("image");
          if (
            m != null &&
            (this._loadingAnimations.remove(m)?.dispose(),
            m.bitmap?.dispose(),
            (m.bitmap = new BitmapData(m.width, m.height, true, 0)),
            u != null)
          ) {
            let w = new FlashPoint((m.width - u.width) / 2, (m.height - u.height) / 2);
            m.bitmap.copyPixels(u, u.rect, w);
          }
        }
        u?.dispose();
        _.dispose();
      }
      l++;
    }
    for (; l < this._maxPlayerCount; l++) {
      let _ = f.getGridItemAt(l)?.findChildByName("image");
      if (_ != null && !this._loadingAnimations.hasKey(_) && this._gameEngine.assets != null) {
        this._loadingAnimations.add(_, new SnowWarAnimatedWindowElement(this._gameEngine.assets, _, "load_", 8));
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
