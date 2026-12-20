var SnowWarUI = class SnowWarUI {
  constructor(gameEngine) {
    this._gameEngine = gameEngine;
    let desktop = this._gameEngine.windowManager?.getDesktop(1) ?? null;
    if (desktop != null) {
      desktop.visible = false;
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
    let desktop = this._gameEngine.windowManager?.getDesktop(1) ?? null;
    if (desktop != null) {
      desktop.visible = true;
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
    let makeSnowball = this._snowballs?.findChildByName("make_snowball") ?? null;
    makeSnowball?.addEventListener(WindowMouseEvent.DOWN, this.onMakeSnowballDown);
    makeSnowball?.addEventListener(WindowMouseEvent.UP, this.onMakeSnowballUp);
    makeSnowball?.addEventListener(WindowMouseEvent.OUT, this.onMakeSnowballUp);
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
      let checksumIndicator = this._timer.getChildByName("checksumIndicator");
      if (checksumIndicator != null) {
        checksumIndicator.visible = true;
      }
      this._checksumIndicatorColor?.fromInt(this._timer.color);
    }
    this._displayedHitPoints = SnowWarUI.MAX_ENERGY;
  }
  avatarImageReady(event) {
    this.updateUserImage();
  }
  updateSnowmanObjective(snowmanObjective) {
    if (!(this._previewerDisposed || this._gameEngine.gameMode !== 2)) {
      if (snowmanObjective == null) {
        if (this._snowmanHealthDisplay != null) {
          this._snowmanHealthDisplay.visible = false;
        }
        return;
      }
      if (this._snowmanHealthVisualizer == null) {
        this.createSnowmanHealthDisplay(snowmanObjective);
      }
      if (this._snowmanHealthDisplay != null) {
        this._snowmanHealthDisplay.visible = true;
      }
      if (
        this._snowmanHealthVisualizer != null &&
        (snowmanObjective.hitPoints !== this._displayedSnowmanHitPoints ||
          snowmanObjective.maxHitPoints !== this._displayedSnowmanMaxHitPoints)
      ) {
        this._snowmanHealthVisualizer.updateData(
          new VariableFxStatusData(snowmanObjective.hitPoints, 0, snowmanObjective.maxHitPoints),
          getTimer(),
        );
        this._displayedSnowmanHitPoints = snowmanObjective.hitPoints;
        this._displayedSnowmanMaxHitPoints = snowmanObjective.maxHitPoints;
      }
      if (this._pveStatusWindow != null) {
        if (snowmanObjective.currentWave !== this._displayedWave) {
          this._gameEngine.localization?.registerParameter(
            "snowwar.pve.wave",
            "current",
            String(snowmanObjective.currentWave),
          );
          this._gameEngine.localization?.registerParameter(
            "snowwar.pve.wave",
            "total",
            String(snowmanObjective.totalWaves),
          );
          SnowWarWindowUtils.setCaption(this._pveStatusWindow.findChildByName("pve_wave"), "${snowwar.pve.wave}");
          this._displayedWave = snowmanObjective.currentWave;
        }
        if (snowmanObjective.enemiesRemaining !== this._displayedEnemiesRemaining) {
          this._gameEngine.localization?.registerParameter(
            "snowwar.pve.enemies",
            "count",
            String(snowmanObjective.enemiesRemaining),
          );
          SnowWarWindowUtils.setCaption(this._pveStatusWindow.findChildByName("pve_enemies"), "${snowwar.pve.enemies}");
          this._displayedEnemiesRemaining = snowmanObjective.enemiesRemaining;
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
  set snowballs(displayedSnowballCount) {
    for (let i = 0; i < SnowWarUI.MAX_SNOWBALLS; i++) {
      let snowballIcon = this._snowballs?.findChildByName(`ball_${String(i)}`) ?? null;
      if (snowballIcon != null) {
        snowballIcon.visible = i < displayedSnowballCount;
      }
    }
    this._displayedSnowballCount = displayedSnowballCount;
    let currentSnowball = this._snowballs?.findChildByName(`ball_${String(displayedSnowballCount)}`) ?? null;
    if (currentSnowball != null && this._ballProgress != null) {
      this._ballProgress.x = currentSnowball.x;
      this._ballProgress.y = currentSnowball.y;
    }
  }
  set ownScore(score) {
    SnowWarWindowUtils.setCaption(this._ownStatsWindow?.findChildByName("personal_score") ?? null, String(score));
  }
  set timer(displayedTimeLeft) {
    if (this._isEmployee) {
      this._checksumIndicatorColor?.tweenTo(this._checksumIndicatorTargetColor);
      let checksumIndicator = this._timer?.getChildByName("checksumIndicator") ?? null;
      if (checksumIndicator != null && this._checksumIndicatorColor != null) {
        checksumIndicator.color = this._checksumIndicatorColor.rgb;
      }
    }
    if (this._displayedTimeLeft === displayedTimeLeft) return;
    this._displayedTimeLeft = displayedTimeLeft;
    let minutes = String(Math.trunc(displayedTimeLeft / 60));
    let seconds = String(Math.trunc(displayedTimeLeft % 60));
    if (Number(minutes) < 10) {
      minutes = `0${minutes}`;
    }
    if (Number(seconds) < 10) {
      seconds = `0${seconds}`;
    }
    if (this._timer != null) {
      SnowWarWindowUtils.showElement(this._timer, "time_left");
      SnowWarWindowUtils.setCaption(this._timer.findChildByName("time_left"), `${minutes}:${seconds}`);
    }
    if (displayedTimeLeft <= 5 && displayedTimeLeft > 0) {
      SnowWarEngine.playSound(HabboSoundTypesEnum.SOUND_CALL_FOR_HELP);
      if (this._timeLeftHideTimer == null) {
        this._timeLeftHideTimer = new Timer(500, 1);
        this._timeLeftHideTimer.addEventListener(TimerEvent.TIMER_COMPLETE, this.onTimerHider);
      }
      this._timeLeftHideTimer.reset();
      this._timeLeftHideTimer.start();
    }
  }
  set hitPoints(displayedHitPoints) {
    if (this._displayedHitPoints !== displayedHitPoints) {
      SnowWarWindowUtils.setElementImage(
        this.getElement(this._ownStatsWindow, "energy_bar"),
        this.getBitmap(`ui_me_health_${String(Math.min(5, displayedHitPoints))}`),
      );
      this._displayedHitPoints = displayedHitPoints;
    }
  }
  showChecksumError(color) {
    if (this._isEmployee) {
      if (this._timer != null) {
        this._timer.color = color;
      }
      this._checksumIndicatorColor?.fromInt(color);
    }
  }
  initCounter() {
    this._timeSinceLastUpdate = 0;
    this._countDown = 1;
  }
  update(deltaTime) {
    if (!this._previewerDisposed) {
      this.positionSnowmanHealthDisplay();
      this.updateAmmoDisplay();
      this.updateCounterImage(deltaTime);
      this.updateScoreFlash(deltaTime);
      this.updateTeamScores();
    }
  }
  flashOwnScore(positive) {
    this._scoreFlashTime = 1;
    this._scoreFlashAssetPrefix = positive ? "ui_me_plus_" : "ui_me_minus_";
  }
  createSnowmanHealthDisplay(snowmanObjective) {
    let windowManager = this._gameEngine.windowManager;
    if (windowManager == null) return;
    let visualizationFactory = this._gameEngine.queueInterface(new IIDRoomObjectVisualizationFactory());
    if (visualizationFactory == null) return;
    if (!(visualizationFactory instanceof Component))
      throw (
        visualizationFactory.release(new IIDRoomObjectVisualizationFactory()),
        new TypeError("Room object visualization factory must be a Component")
      );
    this._visualizationFactoryComponent = visualizationFactory;
    let assetLibraryVariableFxAssetProvider = new AssetLibraryVariableFxAssetProvider(visualizationFactory.assets);
    let rendererRegistry = VariableFxRendererRegistry.createDefault(assetLibraryVariableFxAssetProvider);
    let variableFxConfigData = new VariableFxConfigData(
      VariableFxIdResolver.CATEGORY_BOSS_BAR,
      VariableFxRendererType.BOSS_HEALTH_BAR,
      VariableFxRendererType.BOSS_HEALTH_BAR,
      VariableFxWidth.BIG_MAHOOSIVE_CHONKY,
      VariableFxColorType.GREEN,
      0,
      snowmanObjective.maxHitPoints,
    );
    this._snowmanHealthFxConfig = variableFxConfigData;
    this._snowmanHealthVisualizer = new VariableFxVisualizer(
      variableFxConfigData,
      new VariableFxStatusData(snowmanObjective.hitPoints, 0, snowmanObjective.maxHitPoints, null, true),
      getTimer(),
      assetLibraryVariableFxAssetProvider,
      rendererRegistry,
    );
    let window = windowManager.createWindow(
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
    if (window == null) {
      this.disposeSnowmanHealthDisplay();
      return;
    }
    window.fitSizeToContents = false;
    window.disposesBitmap = false;
    window.setParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT, false);
    window.setParamFlag(WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR, false);
    this._snowmanHealthDisplay = window;
    this._displayedSnowmanHitPoints = snowmanObjective.hitPoints;
    this._displayedSnowmanMaxHitPoints = snowmanObjective.maxHitPoints;
  }
  positionSnowmanHealthDisplay() {
    let snowmanHealthDisplay = this._snowmanHealthDisplay;
    let snowmanHealthVisualizer = this._snowmanHealthVisualizer;
    if (snowmanHealthDisplay == null || snowmanHealthVisualizer == null) return;
    let changed = snowmanHealthVisualizer.update(getTimer());
    let frame = snowmanHealthVisualizer.frame;
    if (changed || snowmanHealthDisplay.bitmap !== frame.bitmapData) {
      snowmanHealthDisplay.width = frame.width;
      snowmanHealthDisplay.height = frame.height;
      snowmanHealthDisplay.bitmap = frame.bitmapData;
    }
    snowmanHealthDisplay.x = Math.floor((snowmanHealthDisplay.desktop.width - snowmanHealthDisplay.width) / 2);
    snowmanHealthDisplay.y = 10;
    if (this._pveStatusWindow != null) {
      this._pveStatusWindow.x = this._pveStatusWindow.desktop.width - this._pveStatusWindow.width - 10;
      this._pveStatusWindow.y =
        snowmanHealthDisplay.x + snowmanHealthDisplay.width > this._pveStatusWindow.x
          ? snowmanHealthDisplay.y + snowmanHealthDisplay.height + 10
          : 10;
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
    let figure = this._gameEngine.sessionDataManager?.figure ?? "";
    let gender = this._gameEngine.sessionDataManager?.gender ?? "";
    let avatarImage = this._gameEngine.avatarManager?.createAvatarImage(figure, AvatarScaleType.LARGE, gender, this);
    if (avatarImage != null) {
      avatarImage.setDirection(AvatarSetType.FULL, 2);
      let croppedImage = avatarImage.getCroppedImage(AvatarSetType.HEAD);
      avatarImage.dispose();
      SnowWarWindowUtils.setElementImage(this._ownStatsWindow?.findChildByName("user_image") ?? null, croppedImage);
      croppedImage?.dispose();
    }
  }
  getBitmap(assetName) {
    return this._gameEngine.assets?.getAssetByName(assetName)?.content;
  }
  getElement(window, childName) {
    return window?.findChildByName(childName) ?? null;
  }
  onMakeSnowballDown = __name((mouseEvent = null) => {
    this.makeSnowballButtonPressed(true);
    if (this._gameEngine.makeSnowball()) {
      this.startWaitingForSnowball();
    }
  }, "onMakeSnowballDown");
  onMakeSnowballUp = __name((mouseEvent = null) => {
    this.makeSnowballButtonPressed(false);
  }, "onMakeSnowballUp");
  disposeLoadIcon() {
    this._loadIcon?.dispose();
    this._loadIcon = null;
  }
  onExit = __name((mouseEvent) => {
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
  confirmationHandler = __name((mouseEvent) => {
    if (mouseEvent.window?.name === "yes") {
      this._gameEngine.send(new Game2ExitGameMessageComposer());
      this._gameEngine.resetGameSession();
      this._gameEngine.resetRoomSession();
      return;
    }
    if (this._exitConfirmationWindow != null) {
      this._exitConfirmationWindow.visible = false;
    }
  }, "confirmationHandler");
  onTimerHider = __name((timerEvent) => {
    if (this._timer != null) {
      SnowWarWindowUtils.hideElement(this._timer, "time_left");
    }
  }, "onTimerHider");
  updateScoreFlash(deltaTime) {
    if (this._scoreFlashTime <= 0) return;
    let frame = Math.trunc(this._scoreFlashTime / SnowWarUI.SCORE_FRAME_LENGTH) + 1;
    if (frame > SnowWarUI.SCORE_FLASH_FRAMES) {
      this._scoreFlashTime = 0;
      if (this._backgroundFlashImage != null) {
        this._backgroundFlashImage.visible = false;
      }
      return;
    }
    this._scoreFlashTime += deltaTime;
    if (this._backgroundFlashImage != null) {
      this._backgroundFlashImage.visible = true;
      SnowWarWindowUtils.setElementImage(
        this._backgroundFlashImage,
        this.getBitmap(`${this._scoreFlashAssetPrefix}${String(frame)}`),
      );
    }
  }
  updateAmmoDisplay() {
    if (this._emptyAmmoFlash != null) {
      this._emptyAmmoFlash.visible = this._displayedSnowballCount === 0 && this._loadIcon == null;
    }
  }
  updateCounterImage(deltaTime) {
    let shouldAdvance = false;
    this._timeSinceLastUpdate += deltaTime;
    if (this._countDown < 6) {
      if (this._timeSinceLastUpdate >= 1e3) {
        shouldAdvance = true;
        this._timeSinceLastUpdate = 0;
      }
    } else {
      if (this._countDown < 11) {
        if (this._timeSinceLastUpdate > 100) {
          shouldAdvance = true;
          this._timeSinceLastUpdate = 0;
        }
      } else {
        this._countDownWindow?.dispose();
        this._countDownWindow = null;
      }
    }
    if (!shouldAdvance || this._previewerDisposed || this._countDownWindow == null) return;
    let countDownAsset = this._gameEngine.assets?.getAssetByName(this.padName("explosion", this._countDown));
    let content = countDownAsset?.content;
    if (content != null) {
      if (this._countDownWindow.bitmap == null) {
        this._countDownWindow.bitmap = new BitmapData(
          this._countDownWindow.width,
          this._countDownWindow.height,
          true,
          16777215,
        );
      }
      this._countDownWindow.bitmap.fillRect(this._countDownWindow.bitmap.rect, 16777215);
      let offset =
        countDownAsset?.offset != null
          ? new FlashPoint(-countDownAsset.offset.x, -countDownAsset.offset.y)
          : new FlashPoint();
      this._countDownWindow.bitmap.copyPixels(content, content.rect, offset, null, null, true);
      this._countDownWindow.invalidate();
    }
    this._countDown++;
  }
  padName(prefix, number, length = 4) {
    let padded = String(number);
    for (; padded.length < length;) padded = `0${padded}`;
    return `${prefix}${padded}`;
  }
  updateTeamScores() {
    let teamScores = this._gameEngine.gameArena?.getTeamScores() ?? [];
    if (teamScores.length >= 2 && this._teamScores != null) {
      SnowWarWindowUtils.setCaption(this._teamScores.findChildByName("score_blue"), String(teamScores[0]));
      SnowWarWindowUtils.setCaption(this._teamScores.findChildByName("score_red"), String(teamScores[1]));
    }
  }
  makeSnowballButtonPressed(makingSnowballs) {
    if (this._makingSnowballs !== makingSnowballs) {
      SnowWarWindowUtils.setElementImage(
        this._makeSnowballImage,
        this.getBitmap(`ui_make_balls_${makingSnowballs ? "down" : "up"}`),
      );
    }
    this._makingSnowballs = makingSnowballs;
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
  constructor(color = 0) {
    this.fromInt(color);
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
  fromInt(color) {
    this._a = (color >> 24) & 255;
    this._r_ = (color >> 16) & 255;
    this._g_ = (color >> 8) & 255;
    this._b = color & 255;
  }
  get rgb() {
    return (this._a << 24) | (this._r_ << 16) | (this._g_ << 8) | this._b;
  }
  tweenTo(target) {
    if (target != null) {
      this._a += Math.trunc((target.a - this.a) / 24);
      this._r_ += Math.trunc((target.r - this.r) / 24);
      this._g_ += Math.trunc((target.g - this.g) / 24);
      this._b += Math.trunc((target.b - this.b) / 24);
    }
  }
};
