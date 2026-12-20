var HabboLoadingScreen = class HabboLoadingScreen extends FlashSprite {
  static {
    __name(this, "HabboLoadingScreen");
  }
  static LOADING_TEXT_SIZE = 28;
  static LOADING_BAR_WIDTH = 400;
  static LOADING_BAR_HEIGHT = 25;
  static LOADING_BAR_BORDER_WIDTH = 2;
  static LOADING_BAR_BORDER_SPACING = 2;
  static CONTAINER = "container";
  static FILE_LOADING_BAR = "fileLoadingBar";
  static FILE_BAR_SPRITE = "fileBarSprite";
  static PHOTO_SPLASH_SCREEN = "photoSplashScreen";
  static BACKGROUND = "background";
  static HABBO_LOGO = "habboLogo";
  static TEXT_FIELD = "textField";
  static VERSION_TEXT_FIELD = "versionTextField";
  static LOADING_NUMBER_TEXT_FIELD = "loadingNumberTextField";
  static ERROR_TEXT_FIELD = "errorTextField";
  _barProgressTimer = null;
  _barProgressValue = 0;
  _disposed = false;
  _revolvingTextIndex = 0;
  _revolvingLoadingText = null;
  _revolvingTextPending = false;
  _fakeContext = null;
  _configuration = null;
  _localization = null;
  constructor(e, r, t) {
    super();
    this.createFakeContext(t);
    let flashSprite = new FlashSprite();
    flashSprite.name = HabboLoadingScreen.BACKGROUND;
    flashSprite.graphics.clear();
    flashSprite.graphics.beginFill(922908);
    flashSprite.graphics.drawRect(0, 0, e, r);
    this.addChild(flashSprite);
    // patch 069-loading-screen
    let flashSprite2 = new FlashSprite();
    flashSprite2.addChild(new Bitmap(getAirAssetBitmap("openclient_logo_png")));
    // end patch 069-loading-screen
    flashSprite2.name = HabboLoadingScreen.PHOTO_SPLASH_SCREEN;
    this.addChild(flashSprite2);
    let flashSprite3 = new FlashSprite();
    flashSprite3.name = HabboLoadingScreen.FILE_LOADING_BAR;
    flashSprite3.graphics.lineStyle(1, 16777215, 1);
    flashSprite3.graphics.beginFill(2500143);
    flashSprite3.graphics.drawRect(1, 0, HabboLoadingScreen.LOADING_BAR_WIDTH - 1, 0);
    flashSprite3.graphics.drawRect(
      HabboLoadingScreen.LOADING_BAR_WIDTH,
      1,
      0,
      HabboLoadingScreen.LOADING_BAR_HEIGHT - 1,
    );
    flashSprite3.graphics.drawRect(
      1,
      HabboLoadingScreen.LOADING_BAR_HEIGHT,
      HabboLoadingScreen.LOADING_BAR_WIDTH - 1,
      0,
    );
    flashSprite3.graphics.drawRect(0, 1, 0, HabboLoadingScreen.LOADING_BAR_HEIGHT - 1);
    flashSprite3.graphics.endFill();
    this.addChild(flashSprite3);
    // patch 069-loading-screen
    let text = ocLoading.text;
    // end patch 069-loading-screen
    let textField = LoaderUI.createTextField(
      text,
      HabboLoadingScreen.LOADING_TEXT_SIZE,
      LoaderUI.HITCH_TEXT_HIGHLIGHT_COLOUR,
      true,
      false,
      false,
      false,
      TextFormatAlign.CENTER,
    );
    textField.name = HabboLoadingScreen.TEXT_FIELD;
    this.addChild(textField);
    // patch 069-loading-screen
    this._unwatchLoading = ocLoading.watch((text) => {
      if (this._disposed) return;
      textField.text = text;
      this.positionLoadingScreenDisplayElements();
    });
    // end patch 069-loading-screen
    let textField2 = LoaderUI.createTextField("0%", 14, 10066329, true, false, false, false, TextFormatAlign.CENTER);
    textField2.name = HabboLoadingScreen.LOADING_NUMBER_TEXT_FIELD;
    this.addChild(textField2);
    let _ = new FlashSprite();
    _.name = HabboLoadingScreen.FILE_BAR_SPRITE;
    flashSprite3.addChild(_);
    flashSprite3.visible = true;
    if (true) {
      let airApplicationVersion = getAirApplicationVersion();
      if (airApplicationVersion != null && airApplicationVersion !== "") {
        let textField = LoaderUI.createTextField(
          airApplicationVersion,
          12,
          10066329,
          true,
          false,
          false,
          false,
          TextFormatAlign.RIGHT,
        );
        textField.name = HabboLoadingScreen.VERSION_TEXT_FIELD;
        this.addChild(textField);
      }
    }
    this.addEventListener(FlashEvent.ADDED_TO_STAGE, this.onAddedToStage);
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this.disposed) {
      this._disposed = true;
      // patch 069-loading-screen
      this._unwatchLoading?.();
      // end patch 069-loading-screen
      this.stage?.removeEventListener(FlashEvent.RESIZE, this.onResize);
      this.removeEventListener(FlashEvent.ADDED_TO_STAGE, this.onAddedToStage);
      this.removeEventListener(FlashEvent.REMOVED_FROM_STAGE, this.handleRemovedFromStage);
      this.removeElement_(HabboLoadingScreen.PHOTO_SPLASH_SCREEN);
      this.removeElement_(HabboLoadingScreen.BACKGROUND);
      this.removeElement_(HabboLoadingScreen.TEXT_FIELD);
      this.removeElement_(HabboLoadingScreen.HABBO_LOGO);
      this.removeElement_(HabboLoadingScreen.FILE_LOADING_BAR);
      this.removeElement_(HabboLoadingScreen.ERROR_TEXT_FIELD);
      this.removeElement_(HabboLoadingScreen.CONTAINER);
      if (this._barProgressTimer != null) {
        this._barProgressTimer.stop();
        this._barProgressTimer.removeEventListener(TimerEvent.TIMER, this.onBarProgressEvent);
        this._barProgressTimer = null;
      }
      if (this._fakeContext != null) {
        this._fakeContext.dispose();
        this._fakeContext = null;
      }
      if (this._localization != null) {
        if (LocalizedTextField.localizationManager === this._localization) {
          LocalizedTextField.localizationManager = null;
        }
        this._localization.dispose();
        this._localization = null;
      }
      if (this._configuration != null) {
        this._configuration.dispose();
        this._configuration = null;
      }
      if (this.parent != null) {
        this.parent.removeChild(this);
      }
    }
  }
  positionLoadingScreenDisplayElements() {
    let e = this.stage != null ? this.stage.stageWidth : this.width;
    let r = this.stage != null ? this.stage.stageHeight : this.height;
    let t = 10;
    let childByName = this.getChildByName(HabboLoadingScreen.BACKGROUND);
    if (childByName != null) {
      childByName.x = 0;
      childByName.y = 0;
      childByName.graphics.clear();
      childByName.graphics.beginFill(922908);
      childByName.graphics.drawRect(0, 0, e, r);
    }
    let s = 0;
    let o = 0;
    let d = 0;
    let childByName2 = this.getChildByName(HabboLoadingScreen.PHOTO_SPLASH_SCREEN);
    if (childByName2 != null) {
      childByName2.x = (e - childByName2.width) / 2;
      s = childByName2.y + childByName2.height;
    }
    let childByName3 = this.getChildByName(HabboLoadingScreen.TEXT_FIELD);
    if (childByName3 != null) {
      childByName3.x = (e - childByName3.width) / 2;
      if (childByName3.width > o) {
        o = childByName3.width;
        d = childByName3.x;
      }
    }
    let l = this.getChildByName(HabboLoadingScreen.VERSION_TEXT_FIELD);
    if (l != null) {
      l.x = e - l.width;
      l.y = 0;
    }
    let b = this.getChildByName(HabboLoadingScreen.FILE_LOADING_BAR);
    if (b != null) {
      b.x = (e - b.width) / 2;
      b.y = s;
      s = b.y + b.height;
      if (b.width > o) {
        o = b.width;
        d = b.x;
      }
    }
    let _ = this.getChildByName(HabboLoadingScreen.LOADING_NUMBER_TEXT_FIELD);
    if (_ != null) {
      _.x = (e - _.width) / 2;
      if (_.width > o) {
        o = _.width;
        d = _.x;
      }
    }
    let u = this.getChildByName(HabboLoadingScreen.ERROR_TEXT_FIELD);
    if (u != null) {
      u.x = (e - u.width) / 2;
      if (u.width > o) {
        o = u.width;
        d = u.x;
      }
    }
    // patch 069-loading-screen
    s = Math.round(
      (r -
        ((childByName2?.height ?? 0) +
          50 +
          (childByName3?.height ?? 0) +
          t +
          (b?.height ?? 0) +
          t / 2 +
          (_?.height ?? 0))) /
        2,
    );
    // end patch 069-loading-screen
    if (childByName2 != null) {
      childByName2.y = s;
      s = childByName2.y + childByName2.height;
    }
    if (childByName3 != null) {
      childByName3.y = s + 50;
      s = childByName3.y + childByName3.height + t;
    }
    if (b != null) {
      b.y = s;
      s = b.y + b.height + t / 2;
    }
    if (_ != null) {
      _.y = s;
      s = _.y + _.height + t;
    }
    if (u != null) {
      u.y = s;
    }
  }
  updateLoadingBarProgression(e) {
    let LOADING_BAR_WIDTH = HabboLoadingScreen.LOADING_BAR_WIDTH;
    let LOADING_BAR_HEIGHT = HabboLoadingScreen.LOADING_BAR_HEIGHT;
    let LOADING_BAR_BORDER_WIDTH = HabboLoadingScreen.LOADING_BAR_BORDER_WIDTH;
    let LOADING_BAR_BORDER_SPACING = HabboLoadingScreen.LOADING_BAR_BORDER_SPACING;
    let childByName = this.getChildByName(HabboLoadingScreen.FILE_LOADING_BAR);
    if (childByName == null) return;
    let childByName2 = childByName.getChildByName(HabboLoadingScreen.FILE_BAR_SPRITE);
    if (childByName2 == null) return;
    childByName2.x = LOADING_BAR_BORDER_WIDTH + LOADING_BAR_BORDER_SPACING;
    childByName2.y = LOADING_BAR_BORDER_WIDTH + LOADING_BAR_BORDER_SPACING;
    childByName2.graphics.clear();
    let c = LOADING_BAR_HEIGHT - LOADING_BAR_BORDER_WIDTH * 2 - LOADING_BAR_BORDER_SPACING * 2;
    let f = (LOADING_BAR_WIDTH - LOADING_BAR_BORDER_WIDTH * 2 - LOADING_BAR_BORDER_SPACING * 2) * e;
    childByName2.graphics.beginFill(0);
    childByName2.graphics.drawRect(
      -1,
      -1,
      LOADING_BAR_WIDTH - LOADING_BAR_BORDER_WIDTH * 2,
      LOADING_BAR_HEIGHT - LOADING_BAR_BORDER_SPACING * 2,
    );
    childByName2.graphics.endFill();
    childByName2.graphics.beginFill(12241619);
    childByName2.graphics.drawRect(0, 0, f, c / 2);
    childByName2.graphics.endFill();
    childByName2.graphics.beginFill(9216429);
    childByName2.graphics.drawRect(0, c / 2, f, c / 2 + 1);
    childByName2.graphics.endFill();
  }
  updateLoadingBar(progress) {
    // patch 040-loader-progress
    this._progress = progress;
    this.updateLoadingBarProgression(progress);
    // end patch 040-loader-progress
    let childByName = this.getChildByName(HabboLoadingScreen.LOADING_NUMBER_TEXT_FIELD);
    if (childByName != null) {
      childByName.text = `${Math.round(progress * 100)}%`;
    }
  }
  showError(e) {
    if (this._barProgressTimer != null) {
      this._barProgressTimer.stop();
      this._barProgressTimer.removeEventListener(TimerEvent.TIMER, this.onBarProgressEvent);
      this._barProgressTimer = null;
    }
    let childByName = this.getChildByName(HabboLoadingScreen.TEXT_FIELD);
    if (childByName != null) {
      childByName.htmlText = "${client.loading.failed}";
      if (
        childByName.text === "" ||
        childByName.text === "client.loading.failed" ||
        childByName.text === "${client.loading.failed}"
      ) {
        childByName.text = "Loading failed";
      }
      childByName.width = childByName.textWidth + 6;
      childByName.height = childByName.textHeight + 6;
    }
    let childByName2 = this.getChildByName(HabboLoadingScreen.LOADING_NUMBER_TEXT_FIELD);
    if (childByName2 != null) {
      childByName2.text = "";
    }
    let i = this.getChildByName(HabboLoadingScreen.ERROR_TEXT_FIELD);
    if (i == null) {
      i = LoaderUI.createTextField(
        "",
        16,
        LoaderUI.HITCH_TEXT_BODY_COLOUR,
        false,
        true,
        false,
        false,
        TextFormatAlign.CENTER,
      );
      i.name = HabboLoadingScreen.ERROR_TEXT_FIELD;
      this.addChild(i);
    }
    let s = this.stage != null ? this.stage.stageWidth : this.width;
    i.autoSize = TextFieldAutoSize.NONE;
    i.multiline = true;
    i.wordWrap = true;
    i.width = Math.max(320, Math.min(s - 80, 760));
    i.text = e;
    i.height = i.textHeight + 10;
    this.positionLoadingScreenDisplayElements();
  }
  createFakeContext(e) {
    this._fakeContext = new FakeContext(e);
    let configurationComLibrary = getConfigurationComLibrary();
    let localizationComLibrary = getLocalizationComLibrary();
    if (configurationComLibrary == null || localizationComLibrary == null)
      throw new Error("HabboAir loading screen dependencies are not loaded. Call loadHabboAirBootstrapAssets() first.");
    this._configuration = this.createConfiguration(this._fakeContext, configurationComLibrary);
    this._localization = this.createLocalization(this._fakeContext, localizationComLibrary);
    LocalizedTextField.localizationManager = this._localization;
    this._localization.loadDefaultEmbedLocalizations(this._configuration.getProperty(HabboProperty.ENVIRONMENT_ID));
  }
  createConfiguration(e, r) {
    return new HabboConfigurationManager(e, 0, cloneAssetLibraryForLoadingScreen(r, "_assetsConfiguration@"));
  }
  createLocalization(e, r) {
    return new HabboLocalizationManager(e, 0, cloneAssetLibraryForLoadingScreen(r, "_assetsLocalization@"));
  }
  handleRemovedFromStage = __name((e) => {}, "handleRemovedFromStage");
  onAddedToStage = __name((e) => {
    this.removeEventListener(FlashEvent.ADDED_TO_STAGE, this.onAddedToStage);
    this.stage?.addEventListener(FlashEvent.RESIZE, this.onResize);
    this.positionLoadingScreenDisplayElements();
    this._barProgressTimer = new Timer(750);
    this._barProgressTimer.addEventListener(TimerEvent.TIMER, this.onBarProgressEvent);
    this._barProgressTimer.start();
  }, "onAddedToStage");
  onResize = __name((e) => {
    this.positionLoadingScreenDisplayElements();
  }, "onResize");
  onBarProgressEvent = __name((e) => {
    if (this._barProgressValue === 100) {
      if (this._revolvingTextPending) {
        let r = this._revolvingLoadingText?.split("/") ?? [];
        let childByName = this.getChildByName(HabboLoadingScreen.TEXT_FIELD);
        if (childByName != null) {
          this.removeElement_(HabboLoadingScreen.TEXT_FIELD);
          let textField = LoaderUI.createTextField(
            r[this._revolvingTextIndex] ?? "",
            HabboLoadingScreen.LOADING_TEXT_SIZE,
            LoaderUI.HITCH_TEXT_HIGHLIGHT_COLOUR,
            true,
            false,
            false,
            false,
            TextFormatAlign.CENTER,
          );
          textField.x = (this.width - textField.width) / 2;
          textField.y = childByName.y;
          textField.name = HabboLoadingScreen.TEXT_FIELD;
          this.addChild(textField);
        }
        this._revolvingTextPending = false;
      }
      this._barProgressValue = 0;
    } else
      this._barProgressValue += Math.min(
        this.randomNumber(35, Math.min(this.randomNumber(45, 55), 100 - this._barProgressValue)),
        100 - this._barProgressValue,
      );
    if (this._barProgressValue === 100 && this._revolvingLoadingText != null) {
      this._revolvingTextPending = true;
      this._revolvingTextIndex = (this._revolvingTextIndex + 1) % (this._revolvingLoadingText.split("/").length - 1);
    }
    // patch 040-loader-progress
    this.updateLoadingBarProgression(this._progress ?? 0);
    // end patch 040-loader-progress
  }, "onBarProgressEvent");
  randomNumber(e, r) {
    return Math.floor(Math.random() * (r - e + 1)) + e;
  }
  removeElement_(e) {
    let childByName = this.getChildByName(e);
    if (childByName != null) {
      this.removeChild(childByName);
    }
  }
};
