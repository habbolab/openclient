var SnowWarUI = class SnowWarUI {
  constructor(e) {
    this._gameEngine = e;
    let t = this._gameEngine.windowManager?.getDesktop(1) ?? null;
    if (t != null) {
      t.visible = false;
    }
    this._isEmployee = this._gameEngine.sessionDataManager?.hasSecurity(SecurityLevelEnum.EMPLOYEE) === true;
    if (this._isEmployee) {
      this._checksumIndicatorColor = new RGBColor();
      this._checksumIndicatorTargetColor = new RGBColor(16777215);
    }
  }
  static {
    __name(this, "SnowWarUI");
  }
  static EMPTY_AMMO_FLASH_FRAMES = 4;
  static EMPTY_AMMO_FRAME_LENGTH = 75;
  static SCORE_FLASH_FRAMES = 4;
  static SCORE_FRAME_LENGTH = 50;
  static MAX_SNOWBALLS = 5;
  static MAX_ENERGY = 5;
  _exit = null;
  _snowballs = null;
  _ownStatsWindow = null;
  _timer = null;
  _teamScores = null;
  _pveStatusWindow = null;
  _snowmanHealthDisplay = null;
  _snowmanHealthVisualizer = null;
  _snowmanHealthFxConfig = null;
  _visualizationFactoryComponent = null;
  _exitConfirmationWindow = null;
  _checksumIndicatorColor = null;
  _checksumIndicatorTargetColor = null;
  _countDownWindow = null;
  _previewerDisposed = false;
  _countDown = 1;
  _timeSinceLastUpdate = 0;
  _displayedTimeLeft = -1;
  _displayedHitPoints = SnowWarUI.MAX_ENERGY;
  _makeSnowballImage = null;
  _makingSnowballs = false;
  _displayedSnowballCount = SnowWarUI.MAX_SNOWBALLS;
  _ballProgress = null;
  _loadIcon = null;
  _emptyAmmoFlash = null;
  _emptyAmmoAnimation = null;
  _backgroundFlashImage = null;
  _scoreFlashTime = 0;
  _scoreFlashAssetPrefix = "";
  _timeLeftHideTimer = null;
  _isEmployee = false;
  _displayedWave = -1;
  _displayedEnemiesRemaining = -1;
  _displayedSnowmanHitPoints = -1;
  _displayedSnowmanMaxHitPoints = -1;
  dispose() {
    if (this._previewerDisposed) return;
    let e = this._gameEngine.windowManager?.getDesktop(1) ?? null;
    if (e != null) {
      e.visible = true;
    }
    this._exit?.dispose();
    this._exit = null;
    this._makeSnowballImage = null;
    this._ballProgress = null;
    this._emptyAmmoFlash = null;
    this._snowballs?.dispose();
    this._snowballs = null;
    this._backgroundFlashImage = null;
    this._ownStatsWindow?.dispose();
    this._ownStatsWindow = null;
    this._timer?.dispose();
    this._timer = null;
    this._teamScores?.dispose();
    this._teamScores = null;
    this._pveStatusWindow?.dispose();
    this._pveStatusWindow = null;
    this.disposeSnowmanHealthDisplay();
    this._countDownWindow?.dispose();
    this._countDownWindow = null;
    this._emptyAmmoAnimation?.dispose();
    this._emptyAmmoAnimation = null;
    this._exitConfirmationWindow?.dispose();
    this._exitConfirmationWindow = null;
    if (this._timeLeftHideTimer != null) {
      this._timeLeftHideTimer.removeEventListener(TimerEvent.TIMER_COMPLETE, this.onTimerHider);
      this._timeLeftHideTimer.stop();
      this._timeLeftHideTimer = null;
    }
    this.disposeLoadIcon();
    this._checksumIndicatorColor = null;
    this._checksumIndicatorTargetColor = null;
    this._previewerDisposed = true;
  }
  get disposed() {
    return this._previewerDisposed;
  }
  init() {
    this._exit = SnowWarWindowUtils.createWindow("snowwar_exit");
    this._exit?.addEventListener(WindowMouseEvent.CLICK, this.onExit);
    if (this._exit != null) {
      this._exit.x = 0;
      this._exit.y = 10;
    }
    this._snowballs = SnowWarWindowUtils.createWindow("snowwar_snowballs");
    let e = this._snowballs?.findChildByName("make_snowball") ?? null;
    e?.addEventListener(WindowMouseEvent.DOWN, this.onMakeSnowballDown);
    e?.addEventListener(WindowMouseEvent.UP, this.onMakeSnowballUp);
    e?.addEventListener(WindowMouseEvent.OUT, this.onMakeSnowballUp);
    this._snowballs?.center();
    if (this._snowballs != null) {
      this._snowballs.x = 10;
    }
    this._makeSnowballImage = this._snowballs?.findChildByName("makeSnowballImage");
    this._emptyAmmoFlash = this._snowballs?.findChildByName("emptyFlashImage");
    if (this._emptyAmmoFlash != null) {
      this._emptyAmmoFlash.visible = false;
      this._emptyAmmoAnimation = new SnowWarAnimatedWindowElement(
        this._gameEngine.assets,
        this._emptyAmmoFlash,
        "ui_no_balls_",
        SnowWarUI.EMPTY_AMMO_FLASH_FRAMES,
        SnowWarUI.EMPTY_AMMO_FRAME_LENGTH,
        true,
      );
    }
    this._ballProgress = this._snowballs?.findChildByName("ballProgress");
    this._ownStatsWindow = SnowWarWindowUtils.createWindow("snowwar_own_stats");
    if (this._ownStatsWindow != null) {
      this._ownStatsWindow.x = 10;
      this._ownStatsWindow.y = this._ownStatsWindow.desktop.height - this._ownStatsWindow.height - 10;
    }
    this._backgroundFlashImage = this._ownStatsWindow?.findChildByName("backgroundFlashImage");
    this.updateUserImage();
    this._teamScores = SnowWarWindowUtils.createWindow("snowwar_team_scores");
    if (this._teamScores != null) {
      this._teamScores.x = this._teamScores.desktop.width - this._teamScores.width - 10;
      this._teamScores.y = 10;
      this._teamScores.visible = this._gameEngine.gameMode === 0;
    }
    if (this._gameEngine.gameMode === 2) {
      this._pveStatusWindow = SnowWarWindowUtils.createWindow("snowwar_pve_status");
      if (this._pveStatusWindow != null) {
        this._pveStatusWindow.x = this._pveStatusWindow.desktop.width - this._pveStatusWindow.width - 10;
        this._pveStatusWindow.y = 10;
      }
    }
    this._timer = SnowWarWindowUtils.createWindow("snowwar_timer");
    if (this._timer != null) {
      this._timer.x = this._timer.desktop.width - this._timer.width - 50;
      this._timer.y = 105;
    }
    this.timer = 0;
    this._countDownWindow = SnowWarWindowUtils.createWindow("counter");
    this._countDownWindow?.center();
    if (this._isEmployee && this._timer != null) {
      let t = this._timer.getChildByName("checksumIndicator");
      if (t != null) {
        t.visible = true;
      }
      this._checksumIndicatorColor?.fromInt(this._timer.color);
    }
    this._displayedHitPoints = SnowWarUI.MAX_ENERGY;
  }
  avatarImageReady(e) {
    this.updateUserImage();
  }
  updateSnowmanObjective(e) {
    if (!(this._previewerDisposed || this._gameEngine.gameMode !== 2)) {
      if (e == null) {
        if (this._snowmanHealthDisplay != null) {
          this._snowmanHealthDisplay.visible = false;
        }
        return;
      }
      if (this._snowmanHealthVisualizer == null) {
        this.createSnowmanHealthDisplay(e);
      }
      if (this._snowmanHealthDisplay != null) {
        this._snowmanHealthDisplay.visible = true;
      }
      if (
        this._snowmanHealthVisualizer != null &&
        (e.hitPoints !== this._displayedSnowmanHitPoints || e.maxHitPoints !== this._displayedSnowmanMaxHitPoints)
      ) {
        this._snowmanHealthVisualizer.updateData(new VariableFxStatusData(e.hitPoints, 0, e.maxHitPoints), getTimer());
        this._displayedSnowmanHitPoints = e.hitPoints;
        this._displayedSnowmanMaxHitPoints = e.maxHitPoints;
      }
      if (this._pveStatusWindow != null) {
        if (e.currentWave !== this._displayedWave) {
          this._gameEngine.localization?.registerParameter("snowwar.pve.wave", "current", String(e.currentWave));
          this._gameEngine.localization?.registerParameter("snowwar.pve.wave", "total", String(e.totalWaves));
          SnowWarWindowUtils.setCaption(this._pveStatusWindow.findChildByName("pve_wave"), "${snowwar.pve.wave}");
          this._displayedWave = e.currentWave;
        }
        if (e.enemiesRemaining !== this._displayedEnemiesRemaining) {
          this._gameEngine.localization?.registerParameter("snowwar.pve.enemies", "count", String(e.enemiesRemaining));
          SnowWarWindowUtils.setCaption(this._pveStatusWindow.findChildByName("pve_enemies"), "${snowwar.pve.enemies}");
          this._displayedEnemiesRemaining = e.enemiesRemaining;
        }
      }
    }
  }
  startWaitingForSnowball() {
    this.disposeLoadIcon();
    if (this._ballProgress != null) {
      this._loadIcon = new SnowWarAnimatedWindowElement(this._gameEngine.assets, this._ballProgress, "load_", 8);
    }
    SnowWarEngine.playSound(HabboSoundTypesEnum.GAMES_SW_MAKE_SNOWBALL);
  }
  stopWaitingForSnowball() {
    this.disposeLoadIcon();
    SnowWarEngine.stopSound(HabboSoundTypesEnum.GAMES_SW_MAKE_SNOWBALL);
    if (this._makingSnowballs) {
      this.onMakeSnowballDown();
    }
  }
  set snowballs(e) {
    for (let r = 0; r < SnowWarUI.MAX_SNOWBALLS; r++) {
      let a = this._snowballs?.findChildByName(`ball_${String(r)}`) ?? null;
      if (a != null) {
        a.visible = r < e;
      }
    }
    this._displayedSnowballCount = e;
    let t = this._snowballs?.findChildByName(`ball_${String(e)}`) ?? null;
    if (t != null && this._ballProgress != null) {
      this._ballProgress.x = t.x;
      this._ballProgress.y = t.y;
    }
  }
  set ownScore(e) {
    SnowWarWindowUtils.setCaption(this._ownStatsWindow?.findChildByName("personal_score") ?? null, String(e));
  }
  set timer(e) {
    if (this._isEmployee) {
      this._checksumIndicatorColor?.tweenTo(this._checksumIndicatorTargetColor);
      let a = this._timer?.getChildByName("checksumIndicator") ?? null;
      if (a != null && this._checksumIndicatorColor != null) {
        a.color = this._checksumIndicatorColor.rgb;
      }
    }
    if (this._displayedTimeLeft === e) return;
    this._displayedTimeLeft = e;
    let t = String(Math.trunc(e / 60));
    let r = String(Math.trunc(e % 60));
    if (Number(t) < 10) {
      t = `0${t}`;
    }
    if (Number(r) < 10) {
      r = `0${r}`;
    }
    if (this._timer != null) {
      SnowWarWindowUtils.showElement(this._timer, "time_left");
      SnowWarWindowUtils.setCaption(this._timer.findChildByName("time_left"), `${t}:${r}`);
    }
    if (e <= 5 && e > 0) {
      SnowWarEngine.playSound(HabboSoundTypesEnum.SOUND_CALL_FOR_HELP);
      if (this._timeLeftHideTimer == null) {
        this._timeLeftHideTimer = new Timer(500, 1);
        this._timeLeftHideTimer.addEventListener(TimerEvent.TIMER_COMPLETE, this.onTimerHider);
      }
      this._timeLeftHideTimer.reset();
      this._timeLeftHideTimer.start();
    }
  }
  set hitPoints(e) {
    if (this._displayedHitPoints !== e) {
      SnowWarWindowUtils.setElementImage(
        this.getElement(this._ownStatsWindow, "energy_bar"),
        this.getBitmap(`ui_me_health_${String(Math.min(5, e))}`),
      );
      this._displayedHitPoints = e;
    }
  }
  showChecksumError(e) {
    if (this._isEmployee) {
      if (this._timer != null) {
        this._timer.color = e;
      }
      this._checksumIndicatorColor?.fromInt(e);
    }
  }
  initCounter() {
    this._timeSinceLastUpdate = 0;
    this._countDown = 1;
  }
  update(e) {
    if (!this._previewerDisposed) {
      this.positionSnowmanHealthDisplay();
      this.updateAmmoDisplay();
      this.updateCounterImage(e);
      this.updateScoreFlash(e);
      this.updateTeamScores();
    }
  }
  flashOwnScore(e) {
    this._scoreFlashTime = 1;
    this._scoreFlashAssetPrefix = e ? "ui_me_plus_" : "ui_me_minus_";
  }
  createSnowmanHealthDisplay(e) {
    let t = this._gameEngine.windowManager;
    if (t == null) return;
    let r = this._gameEngine.queueInterface(new IIDRoomObjectVisualizationFactory());
    if (r == null) return;
    if (!(r instanceof Component))
      throw (
        r.release(new IIDRoomObjectVisualizationFactory()),
        new TypeError("Room object visualization factory must be a Component")
      );
    this._visualizationFactoryComponent = r;
    let a = new AssetLibraryVariableFxAssetProvider(r.assets);
    let s = VariableFxRendererRegistry.createDefault(a);
    let o = new VariableFxConfigData(
      VariableFxIdResolver.CATEGORY_BOSS_BAR,
      VariableFxRendererType.BOSS_HEALTH_BAR,
      VariableFxRendererType.BOSS_HEALTH_BAR,
      VariableFxWidth.BIG_MAHOOSIVE_CHONKY,
      VariableFxColorType.GREEN,
      0,
      e.maxHitPoints,
    );
    this._snowmanHealthFxConfig = o;
    this._snowmanHealthVisualizer = new VariableFxVisualizer(
      o,
      new VariableFxStatusData(e.hitPoints, 0, e.maxHitPoints, null, true),
      getTimer(),
      a,
      s,
    );
    let d = t.createWindow(
      "snowwar_snowman_health",
      "",
      WindowType.WINDOW_TYPE_BITMAP_WRAPPER,
      0,
      0,
      new FlashRectangle(0, 10, 200, 1),
      null,
      0,
      2,
    );
    if (d == null) {
      this.disposeSnowmanHealthDisplay();
      return;
    }
    d.fitSizeToContents = false;
    d.disposesBitmap = false;
    d.setParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT, false);
    d.setParamFlag(WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR, false);
    this._snowmanHealthDisplay = d;
    this._displayedSnowmanHitPoints = e.hitPoints;
    this._displayedSnowmanMaxHitPoints = e.maxHitPoints;
  }
  positionSnowmanHealthDisplay() {
    let e = this._snowmanHealthDisplay;
    let t = this._snowmanHealthVisualizer;
    if (e == null || t == null) return;
    let r = t.update(getTimer());
    let a = t.frame;
    if (r || e.bitmap !== a.bitmapData) {
      e.width = a.width;
      e.height = a.height;
      e.bitmap = a.bitmapData;
    }
    e.x = Math.floor((e.desktop.width - e.width) / 2);
    e.y = 10;
    if (this._pveStatusWindow != null) {
      this._pveStatusWindow.x = this._pveStatusWindow.desktop.width - this._pveStatusWindow.width - 10;
      this._pveStatusWindow.y = e.x + e.width > this._pveStatusWindow.x ? e.y + e.height + 10 : 10;
    }
  }
  disposeSnowmanHealthDisplay() {
    if (this._snowmanHealthDisplay != null) {
      this._snowmanHealthDisplay.bitmap = null;
    }
    this._snowmanHealthDisplay?.dispose();
    this._snowmanHealthDisplay = null;
    this._snowmanHealthVisualizer?.dispose();
    this._snowmanHealthVisualizer = null;
    if (this._snowmanHealthFxConfig != null) {
      VariableFxConfigRendererPrebake.disposeConfigPrebake(this._snowmanHealthFxConfig);
    }
    this._snowmanHealthFxConfig = null;
    this._visualizationFactoryComponent?.release(new IIDRoomObjectVisualizationFactory());
    this._visualizationFactoryComponent = null;
    this._displayedSnowmanHitPoints = -1;
    this._displayedSnowmanMaxHitPoints = -1;
  }
  updateUserImage() {
    let e = this._gameEngine.sessionDataManager?.figure ?? "";
    let t = this._gameEngine.sessionDataManager?.gender ?? "";
    let r = this._gameEngine.avatarManager?.createAvatarImage(e, AvatarScaleType.LARGE, t, this);
    if (r != null) {
      r.setDirection(AvatarSetType.FULL, 2);
      let a = r.getCroppedImage(AvatarSetType.HEAD);
      r.dispose();
      SnowWarWindowUtils.setElementImage(this._ownStatsWindow?.findChildByName("user_image") ?? null, a);
      a?.dispose();
    }
  }
  getBitmap(e) {
    return this._gameEngine.assets?.getAssetByName(e)?.content;
  }
  getElement(e, t) {
    return e?.findChildByName(t) ?? null;
  }
  onMakeSnowballDown = __name((e = null) => {
    this.makeSnowballButtonPressed(true);
    if (this._gameEngine.makeSnowball()) {
      this.startWaitingForSnowball();
    }
  }, "onMakeSnowballDown");
  onMakeSnowballUp = __name((e = null) => {
    this.makeSnowballButtonPressed(false);
  }, "onMakeSnowballUp");
  disposeLoadIcon() {
    this._loadIcon?.dispose();
    this._loadIcon = null;
  }
  onExit = __name((e) => {
    if (this._exitConfirmationWindow == null) {
      this._exitConfirmationWindow = SnowWarWindowUtils.createWindow("snowwar_exit_confirmation");
      this._exitConfirmationWindow
        ?.findChildByName("yes")
        ?.addEventListener(WindowMouseEvent.CLICK, this.confirmationHandler);
      this._exitConfirmationWindow
        ?.findChildByName("no")
        ?.addEventListener(WindowMouseEvent.CLICK, this.confirmationHandler);
      this._exitConfirmationWindow
        ?.findChildByTag("close")
        ?.addEventListener(WindowMouseEvent.CLICK, this.confirmationHandler);
      return;
    }
    this._exitConfirmationWindow.visible = true;
    this._exitConfirmationWindow.activate();
  }, "onExit");
  confirmationHandler = __name((e) => {
    if (e.window?.name === "yes") {
      this._gameEngine.send(new Game2ExitGameMessageComposer());
      this._gameEngine.resetGameSession();
      this._gameEngine.resetRoomSession();
      return;
    }
    if (this._exitConfirmationWindow != null) {
      this._exitConfirmationWindow.visible = false;
    }
  }, "confirmationHandler");
  onTimerHider = __name((e) => {
    if (this._timer != null) {
      SnowWarWindowUtils.hideElement(this._timer, "time_left");
    }
  }, "onTimerHider");
  updateScoreFlash(e) {
    if (this._scoreFlashTime <= 0) return;
    let t = Math.trunc(this._scoreFlashTime / SnowWarUI.SCORE_FRAME_LENGTH) + 1;
    if (t > SnowWarUI.SCORE_FLASH_FRAMES) {
      this._scoreFlashTime = 0;
      if (this._backgroundFlashImage != null) {
        this._backgroundFlashImage.visible = false;
      }
      return;
    }
    this._scoreFlashTime += e;
    if (this._backgroundFlashImage != null) {
      this._backgroundFlashImage.visible = true;
      SnowWarWindowUtils.setElementImage(
        this._backgroundFlashImage,
        this.getBitmap(`${this._scoreFlashAssetPrefix}${String(t)}`),
      );
    }
  }
  updateAmmoDisplay() {
    if (this._emptyAmmoFlash != null) {
      this._emptyAmmoFlash.visible = this._displayedSnowballCount === 0 && this._loadIcon == null;
    }
  }
  updateCounterImage(e) {
    let t = false;
    this._timeSinceLastUpdate += e;
    if (this._countDown < 6) {
      if (this._timeSinceLastUpdate >= 1e3) {
        t = true;
        this._timeSinceLastUpdate = 0;
      }
    } else {
      if (this._countDown < 11) {
        if (this._timeSinceLastUpdate > 100) {
          t = true;
          this._timeSinceLastUpdate = 0;
        }
      } else {
        this._countDownWindow?.dispose();
        this._countDownWindow = null;
      }
    }
    if (!t || this._previewerDisposed || this._countDownWindow == null) return;
    let r = this._gameEngine.assets?.getAssetByName(this.padName("explosion", this._countDown));
    let a = r?.content;
    if (a != null) {
      if (this._countDownWindow.bitmap == null) {
        this._countDownWindow.bitmap = new BitmapData(
          this._countDownWindow.width,
          this._countDownWindow.height,
          true,
          16777215,
        );
      }
      this._countDownWindow.bitmap.fillRect(this._countDownWindow.bitmap.rect, 16777215);
      let s = r?.offset != null ? new FlashPoint(-r.offset.x, -r.offset.y) : new FlashPoint();
      this._countDownWindow.bitmap.copyPixels(a, a.rect, s, null, null, true);
      this._countDownWindow.invalidate();
    }
    this._countDown++;
  }
  padName(e, t, r = 4) {
    let a = String(t);
    for (; a.length < r;) a = `0${a}`;
    return `${e}${a}`;
  }
  updateTeamScores() {
    let e = this._gameEngine.gameArena?.getTeamScores() ?? [];
    if (e.length >= 2 && this._teamScores != null) {
      SnowWarWindowUtils.setCaption(this._teamScores.findChildByName("score_blue"), String(e[0]));
      SnowWarWindowUtils.setCaption(this._teamScores.findChildByName("score_red"), String(e[1]));
    }
  }
  makeSnowballButtonPressed(e) {
    if (this._makingSnowballs !== e) {
      SnowWarWindowUtils.setElementImage(this._makeSnowballImage, this.getBitmap(`ui_make_balls_${e ? "down" : "up"}`));
    }
    this._makingSnowballs = e;
  }
};
var RGBColor = class {
  static {
    __name(this, "RGBColor");
  }
  _r_ = 0;
  _g_ = 0;
  _b = 0;
  _a = 0;
  constructor(e = 0) {
    this.fromInt(e);
  }
  get r() {
    return this._r_;
  }
  get g() {
    return this._g_;
  }
  get b() {
    return this._b;
  }
  get a() {
    return this._a;
  }
  fromInt(e) {
    this._a = (e >> 24) & 255;
    this._r_ = (e >> 16) & 255;
    this._g_ = (e >> 8) & 255;
    this._b = e & 255;
  }
  get rgb() {
    return (this._a << 24) | (this._r_ << 16) | (this._g_ << 8) | this._b;
  }
  tweenTo(e) {
    if (e != null) {
      this._a += Math.trunc((e.a - this.a) / 24);
      this._r_ += Math.trunc((e.r - this.r) / 24);
      this._g_ += Math.trunc((e.g - this.g) / 24);
      this._b += Math.trunc((e.b - this.b) / 24);
    }
  }
};
