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
  constructor(width, height, contextArguments) {
    super();
    this.createFakeContext(contextArguments);
    let flashSprite = new FlashSprite();
    flashSprite.name = HabboLoadingScreen.BACKGROUND;
    flashSprite.graphics.clear();
    flashSprite.graphics.beginFill(922908);
    flashSprite.graphics.drawRect(0, 0, width, height);
    this.addChild(flashSprite);
    // patch 069-loading-screen
    let logoSprite = new FlashSprite();
    logoSprite.addChild(new Bitmap(getAirAssetBitmap("openclient_logo_png")));
    // end patch 069-loading-screen
    logoSprite.name = HabboLoadingScreen.PHOTO_SPLASH_SCREEN;
    this.addChild(logoSprite);
    let fileLoadingBar = new FlashSprite();
    fileLoadingBar.name = HabboLoadingScreen.FILE_LOADING_BAR;
    fileLoadingBar.graphics.lineStyle(1, 16777215, 1);
    fileLoadingBar.graphics.beginFill(2500143);
    fileLoadingBar.graphics.drawRect(1, 0, HabboLoadingScreen.LOADING_BAR_WIDTH - 1, 0);
    fileLoadingBar.graphics.drawRect(
      HabboLoadingScreen.LOADING_BAR_WIDTH,
      1,
      0,
      HabboLoadingScreen.LOADING_BAR_HEIGHT - 1,
    );
    fileLoadingBar.graphics.drawRect(
      1,
      HabboLoadingScreen.LOADING_BAR_HEIGHT,
      HabboLoadingScreen.LOADING_BAR_WIDTH - 1,
      0,
    );
    fileLoadingBar.graphics.drawRect(0, 1, 0, HabboLoadingScreen.LOADING_BAR_HEIGHT - 1);
    fileLoadingBar.graphics.endFill();
    this.addChild(fileLoadingBar);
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
    let loadingNumberTextField = LoaderUI.createTextField(
      "0%",
      14,
      10066329,
      true,
      false,
      false,
      false,
      TextFormatAlign.CENTER,
    );
    loadingNumberTextField.name = HabboLoadingScreen.LOADING_NUMBER_TEXT_FIELD;
    this.addChild(loadingNumberTextField);
    let fileBarSprite = new FlashSprite();
    fileBarSprite.name = HabboLoadingScreen.FILE_BAR_SPRITE;
    fileLoadingBar.addChild(fileBarSprite);
    fileLoadingBar.visible = true;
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
    let stageWidth = this.stage != null ? this.stage.stageWidth : this.width;
    let stageHeight = this.stage != null ? this.stage.stageHeight : this.height;
    let gap = 10;
    let background = this.getChildByName(HabboLoadingScreen.BACKGROUND);
    if (background != null) {
      background.x = 0;
      background.y = 0;
      background.graphics.clear();
      background.graphics.beginFill(922908);
      background.graphics.drawRect(0, 0, stageWidth, stageHeight);
    }
    let nextY = 0;
    let widestWidth = 0;
    let widestX = 0;
    let logoSprite = this.getChildByName(HabboLoadingScreen.PHOTO_SPLASH_SCREEN);
    if (logoSprite != null) {
      logoSprite.x = (stageWidth - logoSprite.width) / 2;
      nextY = logoSprite.y + logoSprite.height;
    }
    let loadingTextField = this.getChildByName(HabboLoadingScreen.TEXT_FIELD);
    if (loadingTextField != null) {
      loadingTextField.x = (stageWidth - loadingTextField.width) / 2;
      if (loadingTextField.width > widestWidth) {
        widestWidth = loadingTextField.width;
        widestX = loadingTextField.x;
      }
    }
    let versionTextField = this.getChildByName(HabboLoadingScreen.VERSION_TEXT_FIELD);
    if (versionTextField != null) {
      versionTextField.x = stageWidth - versionTextField.width;
      versionTextField.y = 0;
    }
    let fileLoadingBar = this.getChildByName(HabboLoadingScreen.FILE_LOADING_BAR);
    if (fileLoadingBar != null) {
      fileLoadingBar.x = (stageWidth - fileLoadingBar.width) / 2;
      fileLoadingBar.y = nextY;
      nextY = fileLoadingBar.y + fileLoadingBar.height;
      if (fileLoadingBar.width > widestWidth) {
        widestWidth = fileLoadingBar.width;
        widestX = fileLoadingBar.x;
      }
    }
    let loadingNumberTextField = this.getChildByName(HabboLoadingScreen.LOADING_NUMBER_TEXT_FIELD);
    if (loadingNumberTextField != null) {
      loadingNumberTextField.x = (stageWidth - loadingNumberTextField.width) / 2;
      if (loadingNumberTextField.width > widestWidth) {
        widestWidth = loadingNumberTextField.width;
        widestX = loadingNumberTextField.x;
      }
    }
    let errorTextField = this.getChildByName(HabboLoadingScreen.ERROR_TEXT_FIELD);
    if (errorTextField != null) {
      errorTextField.x = (stageWidth - errorTextField.width) / 2;
      if (errorTextField.width > widestWidth) {
        widestWidth = errorTextField.width;
        widestX = errorTextField.x;
      }
    }
    // patch 069-loading-screen
    nextY = Math.round(
      (stageHeight -
        ((logoSprite?.height ?? 0) +
          50 +
          (loadingTextField?.height ?? 0) +
          gap +
          (fileLoadingBar?.height ?? 0) +
          gap / 2 +
          (loadingNumberTextField?.height ?? 0))) /
        2,
    );
    // end patch 069-loading-screen
    if (logoSprite != null) {
      logoSprite.y = nextY;
      nextY = logoSprite.y + logoSprite.height;
    }
    if (loadingTextField != null) {
      loadingTextField.y = nextY + 50;
      nextY = loadingTextField.y + loadingTextField.height + gap;
    }
    if (fileLoadingBar != null) {
      fileLoadingBar.y = nextY;
      nextY = fileLoadingBar.y + fileLoadingBar.height + gap / 2;
    }
    if (loadingNumberTextField != null) {
      loadingNumberTextField.y = nextY;
      nextY = loadingNumberTextField.y + loadingNumberTextField.height + gap;
    }
    if (errorTextField != null) {
      errorTextField.y = nextY;
    }
  }
  updateLoadingBarProgression(progress) {
    let LOADING_BAR_WIDTH = HabboLoadingScreen.LOADING_BAR_WIDTH;
    let LOADING_BAR_HEIGHT = HabboLoadingScreen.LOADING_BAR_HEIGHT;
    let LOADING_BAR_BORDER_WIDTH = HabboLoadingScreen.LOADING_BAR_BORDER_WIDTH;
    let LOADING_BAR_BORDER_SPACING = HabboLoadingScreen.LOADING_BAR_BORDER_SPACING;
    let fileLoadingBar = this.getChildByName(HabboLoadingScreen.FILE_LOADING_BAR);
    if (fileLoadingBar == null) return;
    let fileBarSprite = fileLoadingBar.getChildByName(HabboLoadingScreen.FILE_BAR_SPRITE);
    if (fileBarSprite == null) return;
    fileBarSprite.x = LOADING_BAR_BORDER_WIDTH + LOADING_BAR_BORDER_SPACING;
    fileBarSprite.y = LOADING_BAR_BORDER_WIDTH + LOADING_BAR_BORDER_SPACING;
    fileBarSprite.graphics.clear();
    let barHeight = LOADING_BAR_HEIGHT - LOADING_BAR_BORDER_WIDTH * 2 - LOADING_BAR_BORDER_SPACING * 2;
    let barWidth = (LOADING_BAR_WIDTH - LOADING_BAR_BORDER_WIDTH * 2 - LOADING_BAR_BORDER_SPACING * 2) * progress;
    fileBarSprite.graphics.beginFill(0);
    fileBarSprite.graphics.drawRect(
      -1,
      -1,
      LOADING_BAR_WIDTH - LOADING_BAR_BORDER_WIDTH * 2,
      LOADING_BAR_HEIGHT - LOADING_BAR_BORDER_SPACING * 2,
    );
    fileBarSprite.graphics.endFill();
    fileBarSprite.graphics.beginFill(12241619);
    fileBarSprite.graphics.drawRect(0, 0, barWidth, barHeight / 2);
    fileBarSprite.graphics.endFill();
    fileBarSprite.graphics.beginFill(9216429);
    fileBarSprite.graphics.drawRect(0, barHeight / 2, barWidth, barHeight / 2 + 1);
    fileBarSprite.graphics.endFill();
  }
  updateLoadingBar(progress) {
    // patch 040-loader-progress
    this._progress = progress;
    this.updateLoadingBarProgression(progress);
    // end patch 040-loader-progress
    let loadingNumberTextField = this.getChildByName(HabboLoadingScreen.LOADING_NUMBER_TEXT_FIELD);
    if (loadingNumberTextField != null) {
      loadingNumberTextField.text = `${Math.round(progress * 100)}%`;
    }
  }
  showError(message) {
    if (this._barProgressTimer != null) {
      this._barProgressTimer.stop();
      this._barProgressTimer.removeEventListener(TimerEvent.TIMER, this.onBarProgressEvent);
      this._barProgressTimer = null;
    }
    let loadingTextField = this.getChildByName(HabboLoadingScreen.TEXT_FIELD);
    if (loadingTextField != null) {
      loadingTextField.htmlText = "${client.loading.failed}";
      if (
        loadingTextField.text === "" ||
        loadingTextField.text === "client.loading.failed" ||
        loadingTextField.text === "${client.loading.failed}"
      ) {
        loadingTextField.text = "Loading failed";
      }
      loadingTextField.width = loadingTextField.textWidth + 6;
      loadingTextField.height = loadingTextField.textHeight + 6;
    }
    let loadingNumberTextField = this.getChildByName(HabboLoadingScreen.LOADING_NUMBER_TEXT_FIELD);
    if (loadingNumberTextField != null) {
      loadingNumberTextField.text = "";
    }
    let errorTextField = this.getChildByName(HabboLoadingScreen.ERROR_TEXT_FIELD);
    if (errorTextField == null) {
      errorTextField = LoaderUI.createTextField(
        "",
        16,
        LoaderUI.HITCH_TEXT_BODY_COLOUR,
        false,
        true,
        false,
        false,
        TextFormatAlign.CENTER,
      );
      errorTextField.name = HabboLoadingScreen.ERROR_TEXT_FIELD;
      this.addChild(errorTextField);
    }
    let stageWidth = this.stage != null ? this.stage.stageWidth : this.width;
    errorTextField.autoSize = TextFieldAutoSize.NONE;
    errorTextField.multiline = true;
    errorTextField.wordWrap = true;
    errorTextField.width = Math.max(320, Math.min(stageWidth - 80, 760));
    errorTextField.text = message;
    errorTextField.height = errorTextField.textHeight + 10;
    this.positionLoadingScreenDisplayElements();
  }
  createFakeContext(contextArguments) {
    this._fakeContext = new FakeContext(contextArguments);
    let configurationComLibrary = getConfigurationComLibrary();
    let localizationComLibrary = getLocalizationComLibrary();
    if (configurationComLibrary == null || localizationComLibrary == null)
      throw new Error("HabboAir loading screen dependencies are not loaded. Call loadHabboAirBootstrapAssets() first.");
    this._configuration = this.createConfiguration(this._fakeContext, configurationComLibrary);
    this._localization = this.createLocalization(this._fakeContext, localizationComLibrary);
    LocalizedTextField.localizationManager = this._localization;
    this._localization.loadDefaultEmbedLocalizations(this._configuration.getProperty(HabboProperty.ENVIRONMENT_ID));
  }
  createConfiguration(context, comLibrary) {
    return new HabboConfigurationManager(
      context,
      0,
      cloneAssetLibraryForLoadingScreen(comLibrary, "_assetsConfiguration@"),
    );
  }
  createLocalization(context, comLibrary) {
    return new HabboLocalizationManager(
      context,
      0,
      cloneAssetLibraryForLoadingScreen(comLibrary, "_assetsLocalization@"),
    );
  }
  handleRemovedFromStage = __name((event) => {}, "handleRemovedFromStage");
  onAddedToStage = __name((event) => {
    this.removeEventListener(FlashEvent.ADDED_TO_STAGE, this.onAddedToStage);
    this.stage?.addEventListener(FlashEvent.RESIZE, this.onResize);
    this.positionLoadingScreenDisplayElements();
    this._barProgressTimer = new Timer(750);
    this._barProgressTimer.addEventListener(TimerEvent.TIMER, this.onBarProgressEvent);
    this._barProgressTimer.start();
  }, "onAddedToStage");
  onResize = __name((event) => {
    this.positionLoadingScreenDisplayElements();
  }, "onResize");
  onBarProgressEvent = __name((event) => {
    if (this._barProgressValue === 100) {
      if (this._revolvingTextPending) {
        let loadingTexts = this._revolvingLoadingText?.split("/") ?? [];
        let oldTextField = this.getChildByName(HabboLoadingScreen.TEXT_FIELD);
        if (oldTextField != null) {
          this.removeElement_(HabboLoadingScreen.TEXT_FIELD);
          let textField = LoaderUI.createTextField(
            loadingTexts[this._revolvingTextIndex] ?? "",
            HabboLoadingScreen.LOADING_TEXT_SIZE,
            LoaderUI.HITCH_TEXT_HIGHLIGHT_COLOUR,
            true,
            false,
            false,
            false,
            TextFormatAlign.CENTER,
          );
          textField.x = (this.width - textField.width) / 2;
          textField.y = oldTextField.y;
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
  randomNumber(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
  removeElement_(name) {
    let child = this.getChildByName(name);
    if (child != null) {
      this.removeChild(child);
    }
  }
};
