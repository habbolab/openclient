var LoginFlow = class LoginFlow extends FlashSprite {
  static {
    __name(this, "LoginFlow");
  }
  static LOGIN_FLOW_FINISHED_EVENT = "LOGIN_FLOW_FINISHED_EVENT";
  static ERROR_TYPE_IO_ERROR = "ioError";
  static LOGO_AREA_HEIGHT = 50;
  static MAIN_AREA_MARGIN = 5;
  static SCREEN_ENVIRONMENT = 1;
  static SCREEN_LOGIN = 2;
  static SCREEN_AVATARS = 3;
  static SCREEN_SSO_TOKEN = 4;
  _background = null;
  _viewContainer = null;
  _environmentView = null;
  _loginView = null;
  _ssoTokenView = null;
  _avatarView = null;
  _previewerDisposed = false;
  _fakeContext = null;
  _errorBalloon = null;
  _mainSprite = null;
  habbo_logo_png = null;
  _configuration = null;
  _communication = null;
  _localization = null;
  _loginProvider = null;
  _ssoToken = "";
  _promoCloseIcon = null;
  _backgroundLeftImage = null;
  _backgroundRightImage = null;
  _lastFrameTime = 0;
  constructor(e) {
    super();
    this.createFakeContext(e);
  }
  get ssoToken() {
    return this._ssoToken;
  }
  get stage() {
    return super.stage;
  }
  set stage(e) {
    super.stage = e;
  }
  get disposed() {
    return this._previewerDisposed;
  }
  get debugText() {
    return null;
  }
  dispose() {
    this.removeEventListener(FlashEvent.ENTER_FRAME, this.onEnterFrame);
    !this._previewerDisposed &&
      (this.stage?.removeEventListener(FlashEvent.RESIZE, this.onStageResize),
      this._fakeContext?.dispose(),
      (this._fakeContext = null),
      this._background != null &&
        this.contains(this._background) &&
        (this.removeChild(this._background), this._background.dispose(), (this._background = null)),
      this._mainSprite != null &&
        this.contains(this._mainSprite) &&
        (this.removeChild(this._mainSprite), (this._mainSprite = null)),
      this.hideViews(),
      this._environmentView?.dispose(),
      this._loginView?.dispose(),
      this._avatarView?.dispose(),
      this._ssoTokenView?.dispose(),
      (this._loginProvider = null),
      this.parent != null && this.parent.removeChild(this),
      (this._previewerDisposed = true),
      LocalizedSprite.localizationManager === this._localization && (LocalizedSprite.localizationManager = null),
      LocalizedTextField.localizationManager === this._localization && (LocalizedTextField.localizationManager = null));
  }
  init() {
    this.stage?.addEventListener(FlashEvent.RESIZE, this.onStageResize);
    this._background = new Background();
    this.addChild(this._background);
    this._backgroundLeftImage = new Bitmap();
    this._backgroundLeftImage.visible = false;
    this._backgroundLeftImage.alpha = 0;
    this.addChild(this._backgroundLeftImage);
    this._backgroundRightImage = new Bitmap();
    this._backgroundRightImage.visible = false;
    this._backgroundRightImage.alpha = 0;
    this.addChild(this._backgroundRightImage);
    this.habbo_logo_png = new FlashSprite();
    this.addChild(this.habbo_logo_png);
    let bitmap = new Bitmap(getAirAssetBitmap("logo_new_png"));
    bitmap.x = 40;
    bitmap.y = 40;
    this.habbo_logo_png.addChild(bitmap);
    this._mainSprite = new FlashSprite();
    this.addChild(this._mainSprite);
    this._mainSprite.y = LoginFlow.LOGO_AREA_HEIGHT;
    this._mainSprite.x = LoginFlow.MAIN_AREA_MARGIN;
    this._viewContainer = new FlashSprite();
    this._viewContainer.x = 0;
    this._viewContainer.y = LoginFlow.LOGO_AREA_HEIGHT;
    this._viewContainer.visible = true;
    this._mainSprite.addChild(this._viewContainer);
    this._environmentView = new EnvironmentView(this);
    this._loginView = new LoginView(this);
    this._avatarView = new AvatarView(this);
    this._ssoTokenView = new SsoTokenView(this);
    this._promoCloseIcon = new ColouredButton(
      ColouredButton.BUTTON_RED,
      "X",
      new FlashRectangle(0, 0, 0, 40),
      true,
      this.onClose,
      14211288,
    );
    this._environmentView.init();
    this.loadImages();
    this.showScreen(LoginFlow.SCREEN_SSO_TOKEN);
    this.layoutMainElements();
    this.addEventListener(FlashEvent.ADDED_TO_STAGE, this.onAddedToStage);
    this.addEventListener(FlashEvent.ENTER_FRAME, this.onEnterFrame);
  }
  initLogin(e, t) {
    this._loginProvider?.loginWithCredentials(e, t);
  }
  initLoginWithSsoToken(e, ssoToken) {
    this.updateEnvironment(e, false);
    this._ssoToken = ssoToken;
    this.dispatchEvent(new FlashEvent(LoginFlow.LOGIN_FLOW_FINISHED_EVENT));
  }
  loginWithAvatar(avatarData) {
    this._loginProvider?.loginWithCredentialsWeb(avatarData.uniqueId);
  }
  showScreen(e) {
    switch ((this.hideViews(), e)) {
      case LoginFlow.SCREEN_ENVIRONMENT:
        this._environmentView?.init();
        if (this._viewContainer != null && this._environmentView != null) {
          this._viewContainer.addChild(this._environmentView);
        }
        break;
      case LoginFlow.SCREEN_LOGIN:
        this._loginView?.init();
        if (this._viewContainer != null && this._loginView != null) {
          this._viewContainer.addChild(this._loginView);
        }
        if (this._communication != null) {
          this._loginProvider?.init(this._communication);
        }
        break;
      case LoginFlow.SCREEN_SSO_TOKEN:
        this._ssoTokenView?.init();
        if (this._viewContainer != null && this._ssoTokenView != null) {
          this._viewContainer.addChild(this._ssoTokenView);
        }
        break;
      case LoginFlow.SCREEN_AVATARS:
        this._avatarView?.init();
        if (this._viewContainer != null && this._avatarView != null) {
          this._viewContainer.addChild(this._avatarView);
          this._avatarView.baseUrl = this.getProperty(HabboProperty.WEB_API);
        }
        this.layoutMainElements();
        break;
    }
    this.layoutMainElements();
  }
  showErrorMessage(e) {
    if (this._mainSprite == null) return;
    if (this._errorBalloon == null) {
      let textField = LoaderUI.createTextField(e, 12, 16777215, true);
      LoaderUI.addEtching(textField, true);
      let balloon = LoaderUI.createBalloon(textField.width + 30, textField.height + 17, -1, true, 11411485, "down");
      this._errorBalloon = new FlashSprite();
      this._errorBalloon.addChild(balloon);
      this._errorBalloon.addChild(textField);
      textField.x = 15;
      textField.y = 14;
      this._mainSprite.addChild(this._errorBalloon);
      this._errorBalloon.x = 300;
      this._errorBalloon.y = 300;
      this._errorBalloon.filters = [new GlowFilter(0, 0.24, 6, 6)];
    }
    let timer = new Timer(3e3, 1);
    timer.addEventListener(TimerEvent.TIMER_COMPLETE, this.onHideError);
    timer.start();
    this._errorBalloon.visible = true;
  }
  editorFinished() {
    this.dispatchEvent(new FlashEvent(LoginFlow.LOGIN_FLOW_FINISHED_EVENT));
  }
  showLoginScreen() {}
  showRegistrationError(e) {
    this.showError(e);
  }
  showInvalidLoginError(e) {
    this.showError(e);
  }
  nameCheckResponse(e, t) {}
  showAccountError(e) {
    this.showError(e);
  }
  showLoadingScreen() {}
  saveLooksError(e) {
    this.showError(e);
  }
  showTOS() {
    this.showErrorMessage("Need to show TOS");
  }
  environmentReady() {
    this._loginView?.ready();
  }
  populateCharacterList(e) {
    this.showScreen(LoginFlow.SCREEN_AVATARS);
    this._avatarView?.populateAvatars(e);
  }
  showSelectAvatar(e) {}
  showPromoAvatars(e) {}
  showSelectRoom() {}
  showCaptchaError() {
    this.showScreen(LoginFlow.SCREEN_LOGIN);
    this.showErrorMessage("Error with captcha");
  }
  getProperty(e, t = null) {
    let property = this._configuration?.getProperty(e, t) ?? "";
    property.length;
    return property;
  }
  createCaptchaView() {
    if (this._promoCloseIcon != null) {
      this.addChild(this._promoCloseIcon);
    }
    let webCaptchaView = new WebCaptchaView(this._loginProvider);
    this.addChild(webCaptchaView);
    this.layoutMainElements();
    return webCaptchaView;
  }
  captchaReady() {
    if (this._promoCloseIcon != null && this.contains(this._promoCloseIcon)) {
      this.removeChild(this._promoCloseIcon);
    }
    this.showScreen(LoginFlow.SCREEN_LOGIN);
  }
  updateEnvironment(e, t) {
    if (t) {
      this._localization?.loadDefaultEmbedLocalizations(e);
      return;
    }
    CommunicationUtils.writeSOLProperty(CommunicationUtils.SOL_PROPERTY_ENVIRONMENT, e);
    this._configuration?.updateEnvironmentId(e);
    this._environmentView?.updateEnvironment();
    this._localization?.loadDefaultEmbedLocalizations(
      this._configuration?.getProperty(HabboProperty.ENVIRONMENT_ID) ?? e,
    );
    this._communication?.updateHostParameters();
    this._localization?.requestLocalizationInit();
  }
  createFakeContext(e) {
    this._fakeContext = new FakeContext(e);
    let configurationComLibrary = getConfigurationComLibrary();
    let localizationComLibrary = getLocalizationComLibrary();
    if (configurationComLibrary == null || localizationComLibrary == null)
      throw new Error("HabboAir login dependencies are not loaded. Call loadHabboAirBootstrapAssets() first.");
    this._configuration = this.createConfiguration(this._fakeContext, configurationComLibrary);
    this._localization = this.createLocalization(this._fakeContext, localizationComLibrary);
    this._communication = this.createCommunication(this._fakeContext);
    LocalizedSprite.localizationManager = this._localization;
    LocalizedTextField.localizationManager = this._localization;
    this._localization.loadDefaultEmbedLocalizations(this._configuration.getProperty(HabboProperty.ENVIRONMENT_ID));
    this._loginProvider = new WebApiLoginProvider(this);
    this._loginProvider.addEventListener?.(SsoTokenAvailableEvent.SSO_TOKEN_AVAILABLE, this.onSsoTokenAvailable);
  }
  createConfiguration(e, t) {
    return new HabboConfigurationManager(e, 0, cloneAssetLibraryForLogin(t, "_assetsConfiguration@"));
  }
  createLocalization(e, t) {
    return new HabboLocalizationManager(e, 0, cloneAssetLibraryForLogin(t, "_assetsLocalization@"));
  }
  createCommunication(e) {
    return new HabboCommunicationManager(
      e,
      0,
      new AssetLibrary("_assetsCommunication@", xmlFactory("<manifest><library /></manifest>")),
    );
  }
  loadImages() {
    if (this._backgroundRightImage != null) {
      ImageLoader.createLoader(
        this._backgroundRightImage,
        this.getProperty("landing.view.background_right.uri"),
        this.onImageComplete,
      );
    }
    if (this._backgroundLeftImage != null) {
      ImageLoader.createLoader(
        this._backgroundLeftImage,
        this.getProperty("landing.view.background_left.uri"),
        this.onImageComplete,
      );
    }
  }
  hideViews() {
    for (; this._viewContainer != null && this._viewContainer.numChildren > 0;) this._viewContainer.removeChildAt(0);
  }
  showError(e) {
    let t = e != null && typeof e == "object" ? e : null;
    let errors = t?.errors;
    let a = Array.isArray(errors) && errors.length > 0 ? String(errors[0] ?? "") : "";
    if (a === "" && t != null) {
      if (t.error != null) {
        a = String(t.error);
      } else {
        if (t.message != null) {
          a = String(t.message);
        }
      }
    }
    let s = "";
    switch (a) {
      case HabboWebApiError.INVALID_CAPTCHA:
        this.showCaptchaError();
        break;
      case HabboWebApiError.LOGIN_USER_BANNED:
        s = "connection.login.error.banned.desc";
        break;
      case HabboWebApiError.LOGIN_BLOCKED:
        s = "connection.login.error.blocked.desc";
        break;
      case HabboWebApiError.UNAUTHORIZED_STAFF_LOGIN:
        s = "connection.login.error.unauthorized.staff";
        break;
      case HabboWebApiError.LOGIN_FAILED:
        s = "connection.login.error.-3.desc";
        break;
      case HabboWebApiError.LOGIN_NO_AVATARS:
        s = "connection.login.missing_avatars";
        break;
      case HabboWebApiError.LOGIN_VALID_EMAIL_REQUIRED:
      case HabboWebApiError.LOGIN_PASSWORD_REQUIRED:
        s = "connection.login.missing_credentials";
        break;
      case HabboWebApiError.LOGIN_FACEBOOK_DISABLED:
        s = "connection.login.error.facebook_disabled.desc";
        break;
      case HabboWebApiError.LOGIN_ACCESS_TOKEN_REQUIRED:
        s = "connection.login.error.facebook_accesstoken.desc";
        break;
      case LoginFlow.ERROR_TYPE_IO_ERROR:
        s = "connection.login.error.-400.desc";
        break;
      case HabboWebApiError.ACCOUNT_ISSUE:
        s = "generic.error";
        break;
      default:
        s = "generic.error";
        break;
    }
    if (s.length > 0) {
      this.showErrorMessage(this._localization?.getLocalization(s) ?? s);
    }
  }
  layoutMainElements() {
    if (this.disposed || this._mainSprite == null) return;
    this._background?.resize();
    let e = this._mainSprite.width + 20;
    if (this.stage != null) {
      if (this.stage.stageWidth > e) {
        let t = (this.stage.stageWidth - e) / 2;
        if (t < LoginFlow.MAIN_AREA_MARGIN) {
          t = LoginFlow.MAIN_AREA_MARGIN;
        }
        this._mainSprite.x = t;
      } else this._mainSprite.x = LoginFlow.MAIN_AREA_MARGIN;
      this._mainSprite.y = LoginFlow.LOGO_AREA_HEIGHT;
      if (this._promoCloseIcon != null) {
        this._promoCloseIcon.y = 30;
        this._promoCloseIcon.x = this.stage.stageWidth - this._promoCloseIcon.width - 30;
      }
      if (this._backgroundRightImage != null) {
        this._backgroundRightImage.x = Math.max(400, this.stage.stageWidth - this._backgroundRightImage.width + 50);
        this._backgroundRightImage.y = this.stage.stageHeight - this._backgroundRightImage.height + 50;
      }
      if (this._backgroundLeftImage != null) {
        this._backgroundLeftImage.x = -50;
        this._backgroundLeftImage.y = this.stage.stageHeight - this._backgroundLeftImage.height + 50;
      }
    }
  }
  onSsoTokenAvailable = __name((e) => {
    this._ssoToken = e.ssoToken;
    this.dispatchEvent(new FlashEvent(LoginFlow.LOGIN_FLOW_FINISHED_EVENT));
  }, "onSsoTokenAvailable");
  onImageComplete = __name((e) => {
    e.loader.visible = true;
    TweenUtils.alphaTweenVisible(e.loader, 0, TweenUtils.REALLY_SLOW_ALPHA_TWEEN_TIME);
    this.layoutMainElements();
  }, "onImageComplete");
  onAddedToStage = __name((e) => {
    this.removeEventListener(FlashEvent.ADDED_TO_STAGE, this.onAddedToStage);
    this._lastFrameTime = Date.now();
    this.layoutMainElements();
  }, "onAddedToStage");
  onEnterFrame = __name((e) => {
    let t = Date.now();
    TweenUtils._juggler.advanceTime((t - this._lastFrameTime) / 1e3);
    this._lastFrameTime = t;
  }, "onEnterFrame");
  onStageResize = __name((e) => {
    if (!this.disposed) {
      this.layoutMainElements();
    }
  }, "onStageResize");
  onHideError = __name((e) => {
    if (this._errorBalloon != null) {
      this._errorBalloon.visible = false;
    }
  }, "onHideError");
  onClose = __name((e) => {
    if (this._promoCloseIcon != null && this.contains(this._promoCloseIcon)) {
      this.removeChild(this._promoCloseIcon);
    }
    this._loginProvider?.closeCaptcha();
    this.showScreen(LoginFlow.SCREEN_LOGIN);
  }, "onClose");
};
