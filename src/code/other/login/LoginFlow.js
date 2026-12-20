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
  constructor(context) {
    super();
    this.createFakeContext(context);
  }
  get ssoToken() {
    return this._ssoToken;
  }
  get stage() {
    return super.stage;
  }
  set stage(value) {
    super.stage = value;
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
  initLogin(loginName, password) {
    this._loginProvider?.loginWithCredentials(loginName, password);
  }
  initLoginWithSsoToken(environmentId, ssoToken) {
    this.updateEnvironment(environmentId, false);
    this._ssoToken = ssoToken;
    this.dispatchEvent(new FlashEvent(LoginFlow.LOGIN_FLOW_FINISHED_EVENT));
  }
  loginWithAvatar(avatarData) {
    this._loginProvider?.loginWithCredentialsWeb(avatarData.uniqueId);
  }
  showScreen(screen) {
    switch ((this.hideViews(), screen)) {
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
  showErrorMessage(message) {
    if (this._mainSprite == null) return;
    if (this._errorBalloon == null) {
      let textField = LoaderUI.createTextField(message, 12, 16777215, true);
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
  showRegistrationError(error) {
    this.showError(error);
  }
  showInvalidLoginError(error) {
    this.showError(error);
  }
  nameCheckResponse(response, isNameCheck) {}
  showAccountError(error) {
    this.showError(error);
  }
  showLoadingScreen() {}
  saveLooksError(error) {
    this.showError(error);
  }
  showTOS() {
    this.showErrorMessage("Need to show TOS");
  }
  environmentReady() {
    this._loginView?.ready();
  }
  populateCharacterList(accounts) {
    this.showScreen(LoginFlow.SCREEN_AVATARS);
    this._avatarView?.populateAvatars(accounts);
  }
  showSelectAvatar(response) {}
  showPromoAvatars(looks) {}
  showSelectRoom() {}
  showCaptchaError() {
    this.showScreen(LoginFlow.SCREEN_LOGIN);
    this.showErrorMessage("Error with captcha");
  }
  getProperty(key, parameters = null) {
    let property = this._configuration?.getProperty(key, parameters) ?? "";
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
  updateEnvironment(environmentId, localizationOnly) {
    if (localizationOnly) {
      this._localization?.loadDefaultEmbedLocalizations(environmentId);
      return;
    }
    CommunicationUtils.writeSOLProperty(CommunicationUtils.SOL_PROPERTY_ENVIRONMENT, environmentId);
    this._configuration?.updateEnvironmentId(environmentId);
    this._environmentView?.updateEnvironment();
    this._localization?.loadDefaultEmbedLocalizations(
      this._configuration?.getProperty(HabboProperty.ENVIRONMENT_ID) ?? environmentId,
    );
    this._communication?.updateHostParameters();
    this._localization?.requestLocalizationInit();
  }
  createFakeContext(context) {
    this._fakeContext = new FakeContext(context);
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
  createConfiguration(context, library) {
    return new HabboConfigurationManager(context, 0, cloneAssetLibraryForLogin(library, "_assetsConfiguration@"));
  }
  createLocalization(context, library) {
    return new HabboLocalizationManager(context, 0, cloneAssetLibraryForLogin(library, "_assetsLocalization@"));
  }
  createCommunication(context) {
    return new HabboCommunicationManager(
      context,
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
  showError(error) {
    let errorData = error != null && typeof error == "object" ? error : null;
    let errors = errorData?.errors;
    let errorCode = Array.isArray(errors) && errors.length > 0 ? String(errors[0] ?? "") : "";
    if (errorCode === "" && errorData != null) {
      if (errorData.error != null) {
        errorCode = String(errorData.error);
      } else {
        if (errorData.message != null) {
          errorCode = String(errorData.message);
        }
      }
    }
    let localizationKey = "";
    switch (errorCode) {
      case HabboWebApiError.INVALID_CAPTCHA:
        this.showCaptchaError();
        break;
      case HabboWebApiError.LOGIN_USER_BANNED:
        localizationKey = "connection.login.error.banned.desc";
        break;
      case HabboWebApiError.LOGIN_BLOCKED:
        localizationKey = "connection.login.error.blocked.desc";
        break;
      case HabboWebApiError.UNAUTHORIZED_STAFF_LOGIN:
        localizationKey = "connection.login.error.unauthorized.staff";
        break;
      case HabboWebApiError.LOGIN_FAILED:
        localizationKey = "connection.login.error.-3.desc";
        break;
      case HabboWebApiError.LOGIN_NO_AVATARS:
        localizationKey = "connection.login.missing_avatars";
        break;
      case HabboWebApiError.LOGIN_VALID_EMAIL_REQUIRED:
      case HabboWebApiError.LOGIN_PASSWORD_REQUIRED:
        localizationKey = "connection.login.missing_credentials";
        break;
      case HabboWebApiError.LOGIN_FACEBOOK_DISABLED:
        localizationKey = "connection.login.error.facebook_disabled.desc";
        break;
      case HabboWebApiError.LOGIN_ACCESS_TOKEN_REQUIRED:
        localizationKey = "connection.login.error.facebook_accesstoken.desc";
        break;
      case LoginFlow.ERROR_TYPE_IO_ERROR:
        localizationKey = "connection.login.error.-400.desc";
        break;
      case HabboWebApiError.ACCOUNT_ISSUE:
        localizationKey = "generic.error";
        break;
      default:
        localizationKey = "generic.error";
        break;
    }
    if (localizationKey.length > 0) {
      this.showErrorMessage(this._localization?.getLocalization(localizationKey) ?? localizationKey);
    }
  }
  layoutMainElements() {
    if (this.disposed || this._mainSprite == null) return;
    this._background?.resize();
    let contentWidth = this._mainSprite.width + 20;
    if (this.stage != null) {
      if (this.stage.stageWidth > contentWidth) {
        let left = (this.stage.stageWidth - contentWidth) / 2;
        if (left < LoginFlow.MAIN_AREA_MARGIN) {
          left = LoginFlow.MAIN_AREA_MARGIN;
        }
        this._mainSprite.x = left;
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
  onSsoTokenAvailable = __name((event) => {
    this._ssoToken = event.ssoToken;
    this.dispatchEvent(new FlashEvent(LoginFlow.LOGIN_FLOW_FINISHED_EVENT));
  }, "onSsoTokenAvailable");
  onImageComplete = __name((event) => {
    event.loader.visible = true;
    TweenUtils.alphaTweenVisible(event.loader, 0, TweenUtils.REALLY_SLOW_ALPHA_TWEEN_TIME);
    this.layoutMainElements();
  }, "onImageComplete");
  onAddedToStage = __name((event) => {
    this.removeEventListener(FlashEvent.ADDED_TO_STAGE, this.onAddedToStage);
    this._lastFrameTime = Date.now();
    this.layoutMainElements();
  }, "onAddedToStage");
  onEnterFrame = __name((event) => {
    let now = Date.now();
    TweenUtils._juggler.advanceTime((now - this._lastFrameTime) / 1e3);
    this._lastFrameTime = now;
  }, "onEnterFrame");
  onStageResize = __name((event) => {
    if (!this.disposed) {
      this.layoutMainElements();
    }
  }, "onStageResize");
  onHideError = __name((event) => {
    if (this._errorBalloon != null) {
      this._errorBalloon.visible = false;
    }
  }, "onHideError");
  onClose = __name((event) => {
    if (this._promoCloseIcon != null && this.contains(this._promoCloseIcon)) {
      this.removeChild(this._promoCloseIcon);
    }
    this._loginProvider?.closeCaptcha();
    this.showScreen(LoginFlow.SCREEN_LOGIN);
  }, "onClose");
};
