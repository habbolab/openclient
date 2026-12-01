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
    let i = new FlashSprite();
    i.name = HabboLoadingScreen.BACKGROUND;
    i.graphics.clear();
    i.graphics.beginFill(922908);
    i.graphics.drawRect(0, 0, e, r);
    this.addChild(i);
    // patch 069-loading-screen
    let s = new FlashSprite();
    s.addChild(new Bitmap(getAirAssetBitmap("openclient_logo_png")));
    // end patch 069-loading-screen
    s.name = HabboLoadingScreen.PHOTO_SPLASH_SCREEN;
    this.addChild(s);
    let o = new FlashSprite();
    o.name = HabboLoadingScreen.FILE_LOADING_BAR;
    o.graphics.lineStyle(1, 16777215, 1);
    o.graphics.beginFill(2500143);
    o.graphics.drawRect(1, 0, HabboLoadingScreen.LOADING_BAR_WIDTH - 1, 0);
    o.graphics.drawRect(HabboLoadingScreen.LOADING_BAR_WIDTH, 1, 0, HabboLoadingScreen.LOADING_BAR_HEIGHT - 1);
    o.graphics.drawRect(1, HabboLoadingScreen.LOADING_BAR_HEIGHT, HabboLoadingScreen.LOADING_BAR_WIDTH - 1, 0);
    o.graphics.drawRect(0, 1, 0, HabboLoadingScreen.LOADING_BAR_HEIGHT - 1);
    o.graphics.endFill();
    this.addChild(o);
    // patch 069-loading-screen
    let f = ocLoading.text;
    // end patch 069-loading-screen
    let l = LoaderUI.createTextField(
      f,
      HabboLoadingScreen.LOADING_TEXT_SIZE,
      LoaderUI.HITCH_TEXT_HIGHLIGHT_COLOUR,
      true,
      false,
      false,
      false,
      TextFormatAlign.CENTER,
    );
    l.name = HabboLoadingScreen.TEXT_FIELD;
    this.addChild(l);
    // patch 069-loading-screen
    this._unwatchLoading = ocLoading.watch((text) => {
      if (this._disposed) return;
      l.text = text;
      this.positionLoadingScreenDisplayElements();
    });
    // end patch 069-loading-screen
    let b = LoaderUI.createTextField("0%", 14, 10066329, true, false, false, false, TextFormatAlign.CENTER);
    b.name = HabboLoadingScreen.LOADING_NUMBER_TEXT_FIELD;
    this.addChild(b);
    let _ = new FlashSprite();
    _.name = HabboLoadingScreen.FILE_BAR_SPRITE;
    o.addChild(_);
    o.visible = true;
    if (true) {
      let u = getAirApplicationVersion();
      if (u != null && u !== "") {
        let p = LoaderUI.createTextField(u, 12, 10066329, true, false, false, false, TextFormatAlign.RIGHT);
        p.name = HabboLoadingScreen.VERSION_TEXT_FIELD;
        this.addChild(p);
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
    let i = this.getChildByName(HabboLoadingScreen.BACKGROUND);
    if (i != null) {
      i.x = 0;
      i.y = 0;
      i.graphics.clear();
      i.graphics.beginFill(922908);
      i.graphics.drawRect(0, 0, e, r);
    }
    let s = 0;
    let o = 0;
    let d = 0;
    let c = this.getChildByName(HabboLoadingScreen.PHOTO_SPLASH_SCREEN);
    if (c != null) {
      c.x = (e - c.width) / 2;
      s = c.y + c.height;
    }
    let f = this.getChildByName(HabboLoadingScreen.TEXT_FIELD);
    if (f != null) {
      f.x = (e - f.width) / 2;
      if (f.width > o) {
        o = f.width;
        d = f.x;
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
      (r - ((c?.height ?? 0) + 50 + (f?.height ?? 0) + t + (b?.height ?? 0) + t / 2 + (_?.height ?? 0))) / 2,
    );
    // end patch 069-loading-screen
    if (c != null) {
      c.y = s;
      s = c.y + c.height;
    }
    if (f != null) {
      f.y = s + 50;
      s = f.y + f.height + t;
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
    let r = HabboLoadingScreen.LOADING_BAR_WIDTH;
    let t = HabboLoadingScreen.LOADING_BAR_HEIGHT;
    let i = HabboLoadingScreen.LOADING_BAR_BORDER_WIDTH;
    let s = HabboLoadingScreen.LOADING_BAR_BORDER_SPACING;
    let o = this.getChildByName(HabboLoadingScreen.FILE_LOADING_BAR);
    if (o == null) return;
    let d = o.getChildByName(HabboLoadingScreen.FILE_BAR_SPRITE);
    if (d == null) return;
    d.x = i + s;
    d.y = i + s;
    d.graphics.clear();
    let c = t - i * 2 - s * 2;
    let f = (r - i * 2 - s * 2) * e;
    d.graphics.beginFill(0);
    d.graphics.drawRect(-1, -1, r - i * 2, t - s * 2);
    d.graphics.endFill();
    d.graphics.beginFill(12241619);
    d.graphics.drawRect(0, 0, f, c / 2);
    d.graphics.endFill();
    d.graphics.beginFill(9216429);
    d.graphics.drawRect(0, c / 2, f, c / 2 + 1);
    d.graphics.endFill();
  }
  updateLoadingBar(e) {
    // patch 040-loader-progress
    this._progress = e;
    this.updateLoadingBarProgression(e);
    // end patch 040-loader-progress
    let r = this.getChildByName(HabboLoadingScreen.LOADING_NUMBER_TEXT_FIELD);
    if (r != null) {
      r.text = `${Math.round(e * 100)}%`;
    }
  }
  showError(e) {
    if (this._barProgressTimer != null) {
      this._barProgressTimer.stop();
      this._barProgressTimer.removeEventListener(TimerEvent.TIMER, this.onBarProgressEvent);
      this._barProgressTimer = null;
    }
    let r = this.getChildByName(HabboLoadingScreen.TEXT_FIELD);
    if (r != null) {
      r.htmlText = "${client.loading.failed}";
      if (r.text === "" || r.text === "client.loading.failed" || r.text === "${client.loading.failed}") {
        r.text = "Loading failed";
      }
      r.width = r.textWidth + 6;
      r.height = r.textHeight + 6;
    }
    let t = this.getChildByName(HabboLoadingScreen.LOADING_NUMBER_TEXT_FIELD);
    if (t != null) {
      t.text = "";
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
    let r = getConfigurationComLibrary();
    let t = getLocalizationComLibrary();
    if (r == null || t == null)
      throw new Error("HabboAir loading screen dependencies are not loaded. Call loadHabboAirBootstrapAssets() first.");
    this._configuration = this.createConfiguration(this._fakeContext, r);
    this._localization = this.createLocalization(this._fakeContext, t);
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
        let t = this.getChildByName(HabboLoadingScreen.TEXT_FIELD);
        if (t != null) {
          this.removeElement_(HabboLoadingScreen.TEXT_FIELD);
          let i = LoaderUI.createTextField(
            r[this._revolvingTextIndex] ?? "",
            HabboLoadingScreen.LOADING_TEXT_SIZE,
            LoaderUI.HITCH_TEXT_HIGHLIGHT_COLOUR,
            true,
            false,
            false,
            false,
            TextFormatAlign.CENTER,
          );
          i.x = (this.width - i.width) / 2;
          i.y = t.y;
          i.name = HabboLoadingScreen.TEXT_FIELD;
          this.addChild(i);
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
    let r = this.getChildByName(e);
    if (r != null) {
      this.removeChild(r);
    }
  }
};
