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
  constructor(e) {
    super();
    this._loginView = e;
  }
  get disposed() {
    return false;
  }
  init(e) {
    this._communication = e;
    let t = this.getProperty(HabboProperty.WEB_API);
    if (t != null) {
      this._communication.createHabboWebApiSession(this, t);
    }
    this._roomSession = this.createHabboWebApiSession();
    this.initHabboWebApiSession();
  }
  loginWithCredentials(e, t, r = 0) {
    this._name = e;
    this._password = t;
    this._loginMethod = r;
    if (this._roomSession != null) {
      this._roomSession.login(e, t);
    }
  }
  loginWithCredentialsWeb(e) {
    this._selectedAvatarUniqueId = e;
    if (this._roomSession != null) {
      this._roomSession.selectAvatar(e);
    }
  }
  habboWebApiError(e, t, r, a, s = false) {
    let o = this.asPlainObject(a);
    let d = typeof o?.error == "string" ? o.error : "";
    WebApiLoginProvider.ERROR_CODE_MAINTENANCE;
    let c = false;
    if (r === WebApiLoginProvider.ERROR_TYPE_IO_ERROR) {
      c = true;
    }
    let f = this._communication?.getHabboWebApiSession() ?? null;
    switch (e) {
      case HabboWebApiMethod.SSO_TOKEN:
        if (this._autoLogin && f != null) {
          c = true;
          f.login(this._name, this._password);
        }
      case HabboWebApiMethod.HELLO:
        this._loginView?.showLoginScreen();
        break;
      case HabboWebApiMethod.REGISTER:
        this._loginView?.showRegistrationError(o);
        break;
      case HabboWebApiMethod.AVATARS:
        this._loginView?.showInvalidLoginError(o);
        break;
      case HabboWebApiMethod.NAME_CHECK:
      case HabboWebApiMethod.SELECT_USER:
        this._loginView?.nameCheckResponse(o, e === HabboWebApiMethod.NAME_CHECK);
        break;
      case HabboWebApiMethod.LOGIN:
      case HabboWebApiMethod.FACEBOOK:
      case HabboWebApiMethod.FORCE_TOS_ACCEPT:
        if (o != null && (o.message != null || o.error != null || o.errors != null)) {
          if (s) {
            if (!(o.captcha === true && o.message === "invalid-captcha")) {
              this._pendingLoginError = o;
            }
            this.showCaptchaView();
          } else {
            this._loginView?.showInvalidLoginError(o);
          }
        } else {
          if (s) {
            this.showCaptchaView();
          } else {
            this._loginView?.showInvalidLoginError(null);
          }
        }
        break;
      case HabboWebApiMethod.SELECT_AVATAR:
        if (f != null) {
          this._loginView?.showAccountError(o);
          this._loginView?.showLoadingScreen();
          f.avatars();
        } else {
          this._loginView?.showInvalidLoginError(o);
        }
        break;
      case HabboWebApiMethod.SELECT_ROOM:
        break;
      case HabboWebApiMethod.SAVE_LOOKS:
        this._loginView?.saveLooksError(o);
        break;
      default:
        break;
    }
    if (!c) {
      this._autoLogin = false;
    }
  }
  onUserList(e) {
    if (this._autoLogin) {
      let t = CommunicationUtils.readSOLString(CommunicationUtils.SOL_PROPERTY_CHARACTER_UNIQUE_ID);
      if (!this.userExists(e, t)) {
        this._loginView?.populateCharacterList(e);
      }
    } else this._loginView?.populateCharacterList(e);
  }
  habboWebApiResponse(e, t) {
    let r = this._communication?.getHabboWebApiSession() ?? null;
    if (r == null) return;
    let a = this.asPlainObject(t);
    let s = "";
    if (a?.force instanceof Array) {
      let o = a.force;
      if (o.includes("TOS")) {
        this._loginView?.showTOS();
        return;
      }
      if (o.includes("EMAIL") || o.includes("PASSWORD")) {
        this._loginView?.showInvalidLoginError({ errors: [HabboWebApiError.ACCOUNT_ISSUE] });
        return;
      }
    }
    switch (e) {
      case HabboWebApiMethod.HELLO:
        this._pocketSessionMode;
        WebApiLoginProvider.POCKET_MODE_LOGIN_AND_REGISTER;
        if (this._autoLogin) {
          r.ssoToken();
        } else {
          this._loginView?.environmentReady();
        }
        break;
      case HabboWebApiMethod.SELECT_AVATAR:
        if (this._pocketSessionMode !== WebApiLoginProvider.POCKET_MODE_SSO_TOKEN_RECEIVED) {
          r.ssoToken();
        }
        break;
      case HabboWebApiMethod.LOGIN:
      case HabboWebApiMethod.FACEBOOK:
      case HabboWebApiMethod.FORCE_TOS_ACCEPT:
        s =
          e === HabboWebApiMethod.LOGIN
            ? CommunicationUtils.LOGIN_METHOD_HABBO
            : CommunicationUtils.LOGIN_METHOD_FACEBOOK;
        CommunicationUtils.writeSOLProperty(CommunicationUtils.SOL_PROPERTY_LOGIN_METHOD, s);
        this.fetchAvatars();
        break;
      case HabboWebApiMethod.AVATARS:
        if (this._pocketSessionMode !== WebApiLoginProvider.POCKET_MODE_SSO_TOKEN_RECEIVED && t instanceof Array) {
          let o = t.map((d) => new AvatarData(d));
          if (o.length === 1) {
            CommunicationUtils.writeSOLProperty(
              CommunicationUtils.SOL_PROPERTY_CHARACTER_UNIQUE_ID,
              o[0]?.uniqueId ?? "",
            );
            r.selectAvatar(o[0]?.uniqueId ?? "");
          } else {
            if (!this._autoLogin) {
              this._loginView?.populateCharacterList(o);
            }
          }
        }
        break;
      case HabboWebApiMethod.SSO_TOKEN:
        this._ssoToken = String(a?.ssoToken ?? "");
        this._pocketSessionMode = WebApiLoginProvider.POCKET_MODE_SSO_TOKEN_RECEIVED;
        this.dispatchEvent(new SsoTokenAvailableEvent(SsoTokenAvailableEvent.SSO_TOKEN_AVAILABLE, this._ssoToken));
        break;
      case HabboWebApiMethod.REGISTER:
        if (a?.id != null) {
          let o = Number.parseInt(String(a.id), 10);
          CommunicationUtils.writeSOLProperty(CommunicationUtils.SOL_PROPERTY_CHARACTER_ID, o.toString());
        }
        this._loginView?.showSelectAvatar(a);
        break;
      case HabboWebApiMethod.HOTLOOKS:
        this._loginView?.showPromoAvatars(t);
        break;
      case HabboWebApiMethod.SELECT_USER:
      case HabboWebApiMethod.NAME_CHECK:
        this._loginView?.nameCheckResponse(a, e === HabboWebApiMethod.NAME_CHECK);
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
  webApiRawResponse(e, t) {}
  closeCaptcha() {
    this.removeCaptchaView();
  }
  handleCaptchaError() {
    this.removeCaptchaView();
    this._loginView?.showCaptchaError();
  }
  handleCaptchaResult(e) {
    this.removeCaptchaView();
    this._loginView?.captchaReady();
    if (this._pendingLoginError != null) {
      this._loginView?.showInvalidLoginError(this._pendingLoginError);
      this._pendingLoginError = null;
    }
    if (e == null || this._roomSession == null) {
      this._loginView?.showCaptchaError();
      return;
    }
    this._roomSession.setCaptchaToken(e);
  }
  getProperty(e, t = null) {
    return this._loginView?.getProperty(e, t ?? void 0) ?? "";
  }
  selectAvatar(e) {}
  selectAvatarUniqueid(e) {
    if (this._roomSession != null) {
      this._roomSession.selectAvatar(e);
    }
  }
  createHabboWebApiSession() {
    let e = this._communication?.getHabboWebApiSession() ?? null;
    if (e != null) {
      e.dispose();
      e = null;
    }
    let t = this.getProperty(HabboProperty.WEB_API);
    if (t === "") {
      t = this.getProperty(HabboProperty.URL_PREFIX);
      t = t.replace("http:", "https:");
    }
    if (this._communication == null)
      throw new Error("Tried to create IHabboWebApiSession without communication manager");
    return this._communication.createHabboWebApiSession(this, t);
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
  userExists(e, t) {
    for (let r of e) if (r.uniqueId === t) return true;
    return false;
  }
  fetchAvatars() {
    if (this._roomSession != null)
      if (this._autoLogin) {
        let e = CommunicationUtils.readSOLString(CommunicationUtils.SOL_PROPERTY_CHARACTER_UNIQUE_ID);
        if (e != null) {
          this._roomSession.selectAvatar(e);
        } else {
          this._roomSession.avatars();
        }
      } else if (this._pocketSessionMode === WebApiLoginProvider.POCKET_MODE_LOGIN_AND_REGISTER) {
        this._roomSession.avatars();
      }
  }
  asPlainObject(e) {
    return e != null && typeof e == "object" && !Array.isArray(e) ? e : null;
  }
};
