var WebApiLoginProvider = class WebApiLoginProvider extends EventDispatcher {
  static {
    __name(this, "WebApiLoginProvider");
  }
  static ERROR_TYPE_IO_ERROR = "ioError";
  static ERROR_CODE_MAINTENANCE = "maintenance";
  static AUTO_RECONNECT = false;
  static POCKET_MODE_LOGIN_AND_REGISTER = 1;
  static POCKET_MODE_SSO_TOKEN_RECEIVED = 2;
  _communication = null;
  _environmentId = "";
  _loginView;
  _pendingLoginError = null;
  _autoLogin = false;
  _loginInProgress = false;
  _disconnected = false;
  _reconnecting = false;
  _pocketSessionMode = WebApiLoginProvider.POCKET_MODE_LOGIN_AND_REGISTER;
  _name = "";
  _password = "";
  _loginMethod = 0;
  _selectedAvatarUniqueId = "";
  _ssoToken = "";
  _roomSession = null;
  _captchaView = null;
  constructor(loginView) {
    super();
    this._loginView = loginView;
  }
  get disposed() {
    return false;
  }
  init(communication) {
    this._communication = communication;
    let property = this.getProperty(HabboProperty.WEB_API);
    if (property != null) {
      this._communication.createHabboWebApiSession(this, property);
    }
    this._roomSession = this.createHabboWebApiSession();
    this.initHabboWebApiSession();
  }
  loginWithCredentials(name, password, loginMethod = 0) {
    this._name = name;
    this._password = password;
    this._loginMethod = loginMethod;
    if (this._roomSession != null) {
      this._roomSession.login(name, password);
    }
  }
  loginWithCredentialsWeb(selectedAvatarUniqueId) {
    this._selectedAvatarUniqueId = selectedAvatarUniqueId;
    if (this._roomSession != null) {
      this._roomSession.selectAvatar(selectedAvatarUniqueId);
    }
  }
  habboWebApiError(method, status, errorType, data, captcha = false) {
    let plainData = this.asPlainObject(data);
    let errorCode = typeof plainData?.error == "string" ? plainData.error : "";
    WebApiLoginProvider.ERROR_CODE_MAINTENANCE;
    let isIoError = false;
    if (errorType === WebApiLoginProvider.ERROR_TYPE_IO_ERROR) {
      isIoError = true;
    }
    let habboWebApiSession = this._communication?.getHabboWebApiSession() ?? null;
    switch (method) {
      case HabboWebApiMethod.SSO_TOKEN:
        if (this._autoLogin && habboWebApiSession != null) {
          isIoError = true;
          habboWebApiSession.login(this._name, this._password);
        }
      case HabboWebApiMethod.HELLO:
        this._loginView?.showLoginScreen();
        break;
      case HabboWebApiMethod.REGISTER:
        this._loginView?.showRegistrationError(plainData);
        break;
      case HabboWebApiMethod.AVATARS:
        this._loginView?.showInvalidLoginError(plainData);
        break;
      case HabboWebApiMethod.NAME_CHECK:
      case HabboWebApiMethod.SELECT_USER:
        this._loginView?.nameCheckResponse(plainData, method === HabboWebApiMethod.NAME_CHECK);
        break;
      case HabboWebApiMethod.LOGIN:
      case HabboWebApiMethod.FACEBOOK:
      case HabboWebApiMethod.FORCE_TOS_ACCEPT:
        if (plainData != null && (plainData.message != null || plainData.error != null || plainData.errors != null)) {
          if (captcha) {
            if (!(plainData.captcha === true && plainData.message === "invalid-captcha")) {
              this._pendingLoginError = plainData;
            }
            this.showCaptchaView();
          } else {
            this._loginView?.showInvalidLoginError(plainData);
          }
        } else {
          if (captcha) {
            this.showCaptchaView();
          } else {
            this._loginView?.showInvalidLoginError(null);
          }
        }
        break;
      case HabboWebApiMethod.SELECT_AVATAR:
        if (habboWebApiSession != null) {
          this._loginView?.showAccountError(plainData);
          this._loginView?.showLoadingScreen();
          habboWebApiSession.avatars();
        } else {
          this._loginView?.showInvalidLoginError(plainData);
        }
        break;
      case HabboWebApiMethod.SELECT_ROOM:
        break;
      case HabboWebApiMethod.SAVE_LOOKS:
        this._loginView?.saveLooksError(plainData);
        break;
      default:
        break;
    }
    if (!isIoError) {
      this._autoLogin = false;
    }
  }
  onUserList(event) {
    if (this._autoLogin) {
      let uniqueId = CommunicationUtils.readSOLString(CommunicationUtils.SOL_PROPERTY_CHARACTER_UNIQUE_ID);
      if (!this.userExists(event, uniqueId)) {
        this._loginView?.populateCharacterList(event);
      }
    } else this._loginView?.populateCharacterList(event);
  }
  habboWebApiResponse(method, response) {
    let habboWebApiSession = this._communication?.getHabboWebApiSession() ?? null;
    if (habboWebApiSession == null) return;
    let plainResponse = this.asPlainObject(response);
    let loginMethod = "";
    if (plainResponse?.force instanceof Array) {
      let force = plainResponse.force;
      if (force.includes("TOS")) {
        this._loginView?.showTOS();
        return;
      }
      if (force.includes("EMAIL") || force.includes("PASSWORD")) {
        this._loginView?.showInvalidLoginError({ errors: [HabboWebApiError.ACCOUNT_ISSUE] });
        return;
      }
    }
    switch (method) {
      case HabboWebApiMethod.HELLO:
        this._pocketSessionMode;
        WebApiLoginProvider.POCKET_MODE_LOGIN_AND_REGISTER;
        if (this._autoLogin) {
          habboWebApiSession.ssoToken();
        } else {
          this._loginView?.environmentReady();
        }
        break;
      case HabboWebApiMethod.SELECT_AVATAR:
        if (this._pocketSessionMode !== WebApiLoginProvider.POCKET_MODE_SSO_TOKEN_RECEIVED) {
          habboWebApiSession.ssoToken();
        }
        break;
      case HabboWebApiMethod.LOGIN:
      case HabboWebApiMethod.FACEBOOK:
      case HabboWebApiMethod.FORCE_TOS_ACCEPT:
        loginMethod =
          method === HabboWebApiMethod.LOGIN
            ? CommunicationUtils.LOGIN_METHOD_HABBO
            : CommunicationUtils.LOGIN_METHOD_FACEBOOK;
        CommunicationUtils.writeSOLProperty(CommunicationUtils.SOL_PROPERTY_LOGIN_METHOD, loginMethod);
        this.fetchAvatars();
        break;
      case HabboWebApiMethod.AVATARS:
        if (
          this._pocketSessionMode !== WebApiLoginProvider.POCKET_MODE_SSO_TOKEN_RECEIVED &&
          response instanceof Array
        ) {
          let avatars = response.map((avatarJson) => new AvatarData(avatarJson));
          if (avatars.length === 1) {
            CommunicationUtils.writeSOLProperty(
              CommunicationUtils.SOL_PROPERTY_CHARACTER_UNIQUE_ID,
              avatars[0]?.uniqueId ?? "",
            );
            habboWebApiSession.selectAvatar(avatars[0]?.uniqueId ?? "");
          } else {
            if (!this._autoLogin) {
              this._loginView?.populateCharacterList(avatars);
            }
          }
        }
        break;
      case HabboWebApiMethod.SSO_TOKEN:
        this._ssoToken = String(plainResponse?.ssoToken ?? "");
        this._pocketSessionMode = WebApiLoginProvider.POCKET_MODE_SSO_TOKEN_RECEIVED;
        this.dispatchEvent(new SsoTokenAvailableEvent(SsoTokenAvailableEvent.SSO_TOKEN_AVAILABLE, this._ssoToken));
        break;
      case HabboWebApiMethod.REGISTER:
        if (plainResponse?.id != null) {
          let characterId = Number.parseInt(String(plainResponse.id), 10);
          CommunicationUtils.writeSOLProperty(CommunicationUtils.SOL_PROPERTY_CHARACTER_ID, characterId.toString());
        }
        this._loginView?.showSelectAvatar(plainResponse);
        break;
      case HabboWebApiMethod.HOTLOOKS:
        this._loginView?.showPromoAvatars(response);
        break;
      case HabboWebApiMethod.SELECT_USER:
      case HabboWebApiMethod.NAME_CHECK:
        this._loginView?.nameCheckResponse(plainResponse, method === HabboWebApiMethod.NAME_CHECK);
        break;
      case HabboWebApiMethod.SAVE_LOOKS:
        this._loginView?.showSelectRoom();
        break;
      case HabboWebApiMethod.SELECT_ROOM:
        CommunicationUtils.writeSOLProperty(
          CommunicationUtils.SOL_PROPERTY_LOGIN_METHOD,
          CommunicationUtils.LOGIN_METHOD_HABBO,
        );
        this.fetchAvatars();
        break;
    }
  }
  webApiRawResponse(method, response) {}
  closeCaptcha() {
    this.removeCaptchaView();
  }
  handleCaptchaError() {
    this.removeCaptchaView();
    this._loginView?.showCaptchaError();
  }
  handleCaptchaResult(event) {
    this.removeCaptchaView();
    this._loginView?.captchaReady();
    if (this._pendingLoginError != null) {
      this._loginView?.showInvalidLoginError(this._pendingLoginError);
      this._pendingLoginError = null;
    }
    if (event == null || this._roomSession == null) {
      this._loginView?.showCaptchaError();
      return;
    }
    this._roomSession.setCaptchaToken(event);
  }
  getProperty(key, defaultValue = null) {
    return this._loginView?.getProperty(key, defaultValue ?? void 0) ?? "";
  }
  selectAvatar(uniqueId) {}
  selectAvatarUniqueid(uniqueId) {
    if (this._roomSession != null) {
      this._roomSession.selectAvatar(uniqueId);
    }
  }
  createHabboWebApiSession() {
    let existingSession = this._communication?.getHabboWebApiSession() ?? null;
    if (existingSession != null) {
      existingSession.dispose();
      existingSession = null;
    }
    let apiBaseUrl = this.getProperty(HabboProperty.WEB_API);
    if (apiBaseUrl === "") {
      apiBaseUrl = this.getProperty(HabboProperty.URL_PREFIX);
      apiBaseUrl = apiBaseUrl.replace("http:", "https:");
    }
    if (this._communication == null)
      throw new Error("Tried to create IHabboWebApiSession without communication manager");
    return this._communication.createHabboWebApiSession(this, apiBaseUrl);
  }
  initHabboWebApiSession() {
    if (this._roomSession != null) this._roomSession.hello();
    else throw new Error("Tried to init null IHabboWebApiSession");
  }
  showCaptchaView() {
    this._captchaView = this._loginView?.createCaptchaView() ?? null;
    if (this._captchaView == null) {
      this._loginView?.showCaptchaError();
    }
  }
  removeCaptchaView() {
    if (this._captchaView != null) {
      this._captchaView.dispose();
      this._captchaView = null;
    }
  }
  userExists(avatars, uniqueId) {
    for (let avatar of avatars) if (avatar.uniqueId === uniqueId) return true;
    return false;
  }
  fetchAvatars() {
    if (this._roomSession != null)
      if (this._autoLogin) {
        let uniqueId = CommunicationUtils.readSOLString(CommunicationUtils.SOL_PROPERTY_CHARACTER_UNIQUE_ID);
        if (uniqueId != null) {
          this._roomSession.selectAvatar(uniqueId);
        } else {
          this._roomSession.avatars();
        }
      } else if (this._pocketSessionMode === WebApiLoginProvider.POCKET_MODE_LOGIN_AND_REGISTER) {
        this._roomSession.avatars();
      }
  }
  asPlainObject(value) {
    return value != null && typeof value == "object" && !Array.isArray(value) ? value : null;
  }
};
