var deviceIdSalt = "CnurvLf7UP";
var webApiRequests = {
  emailChange: new WebApiRequest(HabboWebApiMethod.FORCE_EMAIL_CHANGE, URLRequestMethod.POST, true),
  passwordChange: new WebApiRequest(HabboWebApiMethod.FORCE_PASSWORD_CHANGE, URLRequestMethod.POST, true),
  tosAccept: new WebApiRequest(HabboWebApiMethod.FORCE_TOS_ACCEPT, URLRequestMethod.POST, true),
  captcha: new WebApiRequest("/api/public/captcha", URLRequestMethod.GET, false),
  achievements: new WebApiRequest("/api/public/achievements", URLRequestMethod.GET, false),
  achievementsForId: new WebApiRequest("/api/public/achievements/:id", URLRequestMethod.GET, false),
  activate: new WebApiRequest(HabboWebApiMethod.ACTIVATE, URLRequestMethod.POST, false),
  login: new WebApiRequest(HabboWebApiMethod.LOGIN, URLRequestMethod.POST, false),
  facebook: new WebApiRequest(HabboWebApiMethod.FACEBOOK, URLRequestMethod.POST, false),
  rpx: new WebApiRequest(HabboWebApiMethod.RPX, URLRequestMethod.POST, false),
  logout: new WebApiRequest(HabboWebApiMethod.LOGOUT, URLRequestMethod.POST, false),
  authenticateUser: new WebApiRequest(HabboWebApiMethod.AUTHENTICATE_USER, URLRequestMethod.GET, false),
  forgotPassword: new WebApiRequest(HabboWebApiMethod.FORGOT_PASSWORD, URLRequestMethod.POST, false),
  changePassword: new WebApiRequest(HabboWebApiMethod.CHANGE_PASSWORD, URLRequestMethod.POST, false),
  groups: new WebApiRequest(HabboWebApiMethod.GROUPS, URLRequestMethod.GET, false),
  members: new WebApiRequest(HabboWebApiMethod.MEMBERS, URLRequestMethod.GET, false),
  hello: new WebApiRequest(HabboWebApiMethod.HELLO, URLRequestMethod.GET, false),
  time: new WebApiRequest("/api/public/info/time", URLRequestMethod.GET, false),
  register: new WebApiRequest(HabboWebApiMethod.REGISTER, URLRequestMethod.POST, false),
  popularRooms: new WebApiRequest(HabboWebApiMethod.POPULAR_ROOMS, URLRequestMethod.GET, false),
  room: new WebApiRequest(HabboWebApiMethod.ROOM, URLRequestMethod.GET, false),
  hotlooks: new WebApiRequest(HabboWebApiMethod.HOTLOOKS, URLRequestMethod.GET, false),
  logCrash: new WebApiRequest(HabboWebApiMethod.LOG_CRASH, URLRequestMethod.POST, false),
  logError: new WebApiRequest(HabboWebApiMethod.LOG_ERROR, URLRequestMethod.POST, false),
  logLoginStep: new WebApiRequest(HabboWebApiMethod.LOG_LOGIN_STEP, URLRequestMethod.POST, false),
  clientUrl: new WebApiRequest(HabboWebApiMethod.CLIENT_URL, URLRequestMethod.GET, false),
  nameCheck: new WebApiRequest(HabboWebApiMethod.NAME_CHECK, URLRequestMethod.POST, false),
  selectUser: new WebApiRequest(HabboWebApiMethod.SELECT_USER, URLRequestMethod.POST, false),
  selectRoom: new WebApiRequest(HabboWebApiMethod.SELECT_ROOM, URLRequestMethod.POST, false),
  safetyLockStatus: new WebApiRequest(HabboWebApiMethod.SAFETY_LOCK_STATUS, URLRequestMethod.GET, true),
  safetyLockDisable: new WebApiRequest(HabboWebApiMethod.SAFETY_LOCK_DISABLE, URLRequestMethod.GET, true),
  resetTrustedLogins: new WebApiRequest(HabboWebApiMethod.RESET_TRUSTED_LOGINS, URLRequestMethod.GET, true),
  safetyLockSave: new WebApiRequest(HabboWebApiMethod.SAFETY_LOCK_SAVE, URLRequestMethod.POST, true),
  safetyLockQuestions: new WebApiRequest(HabboWebApiMethod.SAFETY_LOCK_QUESTIONS, URLRequestMethod.GET, true),
  safetyLockUnlock: new WebApiRequest(HabboWebApiMethod.SAFETY_LOCK_UNLOCK, URLRequestMethod.POST, true),
  commonFriends: new WebApiRequest(HabboWebApiMethod.COMMON_FRIENDS, URLRequestMethod.GET, true),
  preferences: new WebApiRequest(HabboWebApiMethod.PREFERENCES, URLRequestMethod.GET, true),
  self: new WebApiRequest(HabboWebApiMethod.SELF, URLRequestMethod.GET, true),
  ping: new WebApiRequest(HabboWebApiMethod.PING, URLRequestMethod.GET, true),
  saveUser: new WebApiRequest(HabboWebApiMethod.SAVE_USER, URLRequestMethod.POST, true),
  saveVisibility: new WebApiRequest(HabboWebApiMethod.SAVE_VISIBILITY, URLRequestMethod.POST, true),
  campaignMessages: new WebApiRequest(HabboWebApiMethod.CAMPAIGN_MESSAGES, URLRequestMethod.GET, true),
  campaignMessagesAll: new WebApiRequest(HabboWebApiMethod.CAMPAIGN_MESSAGES_ALL, URLRequestMethod.GET, true),
  campaignMessagesSeen: new WebApiRequest(HabboWebApiMethod.CAMPAIGN_MESSAGES_SEEN, URLRequestMethod.GET, true),
  discussions: new WebApiRequest(HabboWebApiMethod.DISCUSSIONS, URLRequestMethod.GET, true),
  creditBalance: new WebApiRequest(HabboWebApiMethod.CREDIT_BALANCE, URLRequestMethod.GET, true),
  friendRequestsSent: new WebApiRequest(HabboWebApiMethod.FRIEND_REQUESTS_SENT, URLRequestMethod.GET, true),
  friendRequestsReceived: new WebApiRequest(HabboWebApiMethod.FRIEND_REQUESTS_RECEIVED, URLRequestMethod.GET, true),
  saveLooks: new WebApiRequest(HabboWebApiMethod.SAVE_LOOKS, URLRequestMethod.POST, true),
  avatars: new WebApiRequest(HabboWebApiMethod.AVATARS, URLRequestMethod.GET, true),
  selectAvatar: new WebApiRequest(HabboWebApiMethod.SELECT_AVATAR, URLRequestMethod.POST, true),
  changeEmail: new WebApiRequest(HabboWebApiMethod.CHANGE_EMAIL, URLRequestMethod.POST, true),
  createAvatar: new WebApiRequest(HabboWebApiMethod.CREATE_AVATAR, URLRequestMethod.POST, true),
  profile: new WebApiRequest(HabboWebApiMethod.PROFILE, URLRequestMethod.GET, true),
  ssoToken: new WebApiRequest(HabboWebApiMethod.SSO_TOKEN, URLRequestMethod.GET, true),
  validateItunesIAP: new WebApiRequest(HabboWebApiMethod.IAP_VALIDATE_ITUNES_RECEIPT, URLRequestMethod.POST, true),
  validatePlaystoreIAP: new WebApiRequest(
    HabboWebApiMethod.IAP_VALIDATE_PLAYSTORE_RECEIPT,
    URLRequestMethod.POST,
    true,
  ),
  setDeviceToken: new WebApiRequest(HabboWebApiMethod.SET_DEVICE_TOKEN, URLRequestMethod.POST, true),
};
var HabboWebApiSession = class {
  constructor(e) {
    this._apiBaseUrl = e;
    let t =
      CommunicationUtils.readSOLString(
        CommunicationUtils.SOL_PROPERTY_MACHINE_ID,
        CommunicationUtils.generateRandomHexString(32),
      ) ?? CommunicationUtils.generateRandomHexString(32);
    CommunicationUtils.writeSOLProperty(CommunicationUtils.SOL_PROPERTY_MACHINE_ID, t);
    this._deviceId = this.createDeviceId(t);
  }
  static {
    __name(this, "HabboWebApiSession");
  }
  _requests = { ...webApiRequests };
  _captchaToken = null;
  _listeners = [];
  _previewerDisposed = false;
  _deviceId;
  _deviceToken = "";
  _lastRequest = null;
  _lastVariables = null;
  _lastReplacementProperties = null;
  _captchaRequiredUri = null;
  setCaptchaToken(e) {
    this._captchaToken = e;
    if (this._lastRequest != null && this._captchaRequiredUri === this._lastRequest.uri) {
      let t = this.getMethodForRequest(this._lastRequest);
      if (t != null) {
        this.executeRequest(t, this._lastVariables, this._lastReplacementProperties);
        return true;
      }
    }
    return false;
  }
  addListener(e) {
    return this._listeners.includes(e) ? false : (this._listeners.push(e), true);
  }
  removeListener(e) {
    let t = this._listeners.indexOf(e);
    if (t >= 0) {
      this._listeners.splice(t, 1);
    }
  }
  dispatchApiResponse(e, t) {
    for (let r of this._listeners)
      if (!r.disposed) {
        r.habboWebApiResponse(e, t);
      }
  }
  dispatchApiRawResponse(e, t) {
    for (let r of this._listeners)
      if (!r.disposed) {
        r.webApiRawResponse(e, t);
      }
  }
  apiError(e, t, r, a, s = false) {
    let o = null;
    let d = a;
    this._captchaRequiredUri = null;
    if (typeof d == "string") {
      d = { error: d };
    }
    let c = t.toString();
    if (typeof d == "object" && d != null) {
      let f = d;
      if (f.error == null) {
        o = Array.isArray(f.errors) ? f.errors.map(String) : null;
        c = o != null && o.length > 0 ? o[0] : String(f.message ?? "");
      } else {
        c = String(f.error);
      }
    }
    switch (c) {
      case HabboWebApiError.INVALID_CAPTCHA:
      case HabboWebApiError.REGISTRATION_CAPTCHA_EMPTY:
      case HabboWebApiError.REGISTRATION_CAPTCHA_INVALID:
        if (o == null || o.length === 1) {
          this._captchaRequiredUri = e;
        }
        break;
    }
    for (let f of this._listeners)
      if (!f.disposed) {
        f.habboWebApiError(e, t, r, d, s);
      }
  }
  dispose() {
    if (!this._previewerDisposed) {
      for (let e of Object.values(this._requests)) e.dispose();
      this._requests = {};
      this._listeners = [];
      this._apiBaseUrl = "";
      this._previewerDisposed = true;
    }
  }
  get disposed() {
    return this._previewerDisposed;
  }
  emailChange(e) {
    this.executeRequestWithParams("emailChange", { newEmail: e });
  }
  passwordChange(e) {
    this.executeRequestWithParams("passwordChange", { newPassword: e });
  }
  tosAccept() {
    this.executeRequest("tosAccept");
  }
  captcha() {
    this.executeRequest("captcha");
  }
  achievements() {
    this.executeRequest("achievements");
  }
  achievementsForId(e) {
    this.executeRequest("achievementsForId", null, ["id", e]);
  }
  time() {
    this.executeRequest("time");
  }
  activate(e) {
    this.executeRequestWithParams("activate", { token: e });
  }
  login(e, t) {
    this.executeRequestWithParams("login", { email: e, password: t });
  }
  facebook(e) {
    this.executeRequestWithParams("facebook", { accessToken: e });
  }
  rpx(e) {
    this.executeRequestWithParams("rpx", { token: e });
  }
  logout() {
    this.executeRequest("logout");
  }
  authenticateUser() {
    this.executeRequest("authenticateUser");
  }
  forgotPassword(e) {
    this.executeRequestWithParams("forgotPassword", { email: e });
  }
  changePassword(e, t, r, a) {
    this.executeRequestWithParams("changePassword", { token: e, password: t, answer1: r, answer2: a });
  }
  groups(e) {
    this.executeRequest("groups", null, ["id", e]);
  }
  members(e) {
    this.executeRequest("members", null, ["id", e]);
  }
  hello() {
    this.executeRequest("hello");
  }
  register(e, t, r, a, s, o, d) {
    this._captchaToken = d;
    this.executeRequestWithParams("register", {
      email: e,
      password: t,
      passwordRepeated: t,
      birthdate: { day: r, month: a, year: s },
      termsOfServiceAccepted: o,
    });
  }
  popularRooms() {
    this.executeRequest("popularRooms");
  }
  room(e) {
    this.executeRequest("room", null, ["roomId", e]);
  }
  hotlooks() {
    this.executeRequest("hotlooks");
  }
  logCrash(e) {
    this.executeRequestWithParams("logCrash", { message: e });
  }
  logError(e) {
    this.executeRequestWithParams("logError", { message: e });
  }
  logLoginStep(e, t) {
    this.executeRequestWithParams("logLoginStep", { step: e, data: t });
  }
  clientUrl() {
    this.executeRequest("clientUrl");
  }
  nameCheck(e) {
    this.executeRequestWithParams("nameCheck", { name: e });
  }
  selectUser(e) {
    this.executeRequestWithParams("selectUser", { name: e });
  }
  selectRoom(e) {
    this.executeRequestWithParams("selectRoom", { roomIndex: e });
  }
  safetyLockStatus() {
    this.executeRequest("safetyLockStatus");
  }
  safetyLockDisable() {
    this.executeRequest("safetyLockDisable");
  }
  resetTrustedLogins() {
    this.executeRequest("resetTrustedLogins");
  }
  safetyLockSave(e, t, r, a, s) {
    this.executeRequestWithParams("safetyLockSave", {
      password: e,
      questionId1: t,
      answer1: r,
      questionId2: a,
      answer2: s,
    });
  }
  safetyLockQuestions() {
    this.executeRequest("safetyLockQuestions");
  }
  safetyLockUnlock(e, t, r) {
    this.executeRequestWithParams("safetyLockUnlock", { answer1: e, answer2: t, trustDevice: r });
  }
  commonFriends(e) {
    this.executeRequest("commonFriends", null, ["id", e]);
  }
  preferences() {
    this.executeRequest("preferences");
  }
  self() {
    this.executeRequest("self");
  }
  ping() {
    this.executeRequest("ping");
  }
  saveUser() {
    this.executeRequest("saveUser");
  }
  saveVisibility(e) {
    this.executeRequestWithParams("saveVisibility", { visibility: e });
  }
  campaignMessages() {
    this.executeRequest("campaignMessages");
  }
  campaignMessagesAll() {
    this.executeRequest("campaignMessagesAll");
  }
  campaignMessagesSeen() {
    this.executeRequest("campaignMessagesSeen");
  }
  discussions() {
    this.executeRequest("discussions");
  }
  creditBalance() {
    this.executeRequest("creditBalance");
  }
  friendRequestsSent() {
    this.executeRequest("friendRequestsSent");
  }
  friendRequestsReceived() {
    this.executeRequest("friendRequestsReceived");
  }
  saveLooks(e, t) {
    this.executeRequestWithParams("saveLooks", { figure: e, gender: t });
  }
  avatars() {
    this.executeRequest("avatars");
  }
  selectAvatar(e) {
    this.executeRequestWithParams("selectAvatar", { uniqueId: e });
  }
  changeEmail(e, t) {
    this.executeRequestWithParams("changeEmail", { newEmail: e, currentPassword: t });
  }
  createAvatar(e) {
    this.executeRequestWithParams("createAvatar", { name: e });
  }
  profile() {
    this.executeRequest("profile");
  }
  ssoToken() {
    this.executeRequest("ssoToken");
  }
  validateItunesIAP(e, t, r, a) {
    this.executeRequestWithParams("validateItunesIAP", { transactionId: e, receipt: t, centPrice: r, priceLocale: a });
  }
  validatePlaystoreIAP(e, t, r, a, s) {
    this.executeRequestWithParams("validatePlaystoreIAP", {
      transactionId: e,
      receipt: t,
      centPrice: r,
      priceLocale: a,
      signature: s,
    });
  }
  setDeviceToken(e) {
    this._deviceToken = e;
    this.executeRequestWithParams("setDeviceToken", { device_token: e });
  }
  getDeviceToken() {
    return this._deviceToken;
  }
  executeRequestWithParams(e, t) {
    let r = new URLVariables();
    Object.assign(r, t);
    this.executeRequest(e, r);
  }
  createDeviceId(e) {
    let t = new SHA1();
    let r = Hex.fromString(`${deviceIdSalt}${e}`);
    let a = t.hash(ByteArray.fromBytesCopy(Hex.toArray(r).toUint8Array()));
    return `${e}:${Hex.fromArray(a)}`;
  }
  getMethodForRequest(e) {
    for (let [t, r] of Object.entries(this._requests)) if (r.uri === e.uri) return t;
    return null;
  }
  buildRequestUrl(e, t) {
    let r = e;
    for (let a = 0; t != null && a < t.length; a += 2) {
      let s = String(t[a]);
      let o = String(t[a + 1] ?? "");
      r = r.replace(`:${s}`, o);
    }
    return `${this._apiBaseUrl}${r}`;
  }
  executeRequest(e, t = null, r = null) {
    let a = this._requests[e];
    this._lastRequest = a;
    this._lastVariables = t;
    this._lastReplacementProperties = r;
    if (a == null) return;
    if (this._captchaToken != null) {
      t ??= new URLVariables();
      t.captchaToken = this._captchaToken;
      this._captchaToken = null;
    }
    let s = new URLRequest(this.buildRequestUrl(a.uri, r));
    s.manageCookies = true;
    if (a.requestMethod.toUpperCase() === URLRequestMethod.GET) {
      if (t != null && t.toString().length > 0) {
        s.data = t;
      }
    } else {
      s.data = t != null && t.toString().length > 0 ? JSON.stringify(t) : "{}";
      s.requestHeaders.push(new URLRequestHeader("Content-type", "application/json"));
    }
    this.addHeaders(s);
    a.makeRequest(this, s);
  }
  addHeaders(e) {
    e.requestHeaders.push(new URLRequestHeader("X-Habbo-Device-ID", this._deviceId));
    e.requestHeaders.push(new URLRequestHeader("x-habbo-api-deviceid", this._deviceId));
    e.requestHeaders.push(new URLRequestHeader("X-Habbo-Device-Type", PlatformData.platformString()));
  }
};
