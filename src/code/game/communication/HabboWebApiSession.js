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
  constructor(apiBaseUrl) {
    this._apiBaseUrl = apiBaseUrl;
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
  setCaptchaToken(captchaToken) {
    this._captchaToken = captchaToken;
    if (this._lastRequest != null && this._captchaRequiredUri === this._lastRequest.uri) {
      let methodForRequest = this.getMethodForRequest(this._lastRequest);
      if (methodForRequest != null) {
        this.executeRequest(methodForRequest, this._lastVariables, this._lastReplacementProperties);
        return true;
      }
    }
    return false;
  }
  addListener(listener) {
    return this._listeners.includes(listener) ? false : (this._listeners.push(listener), true);
  }
  removeListener(listener) {
    let index = this._listeners.indexOf(listener);
    if (index >= 0) {
      this._listeners.splice(index, 1);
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
  apiError(captchaRequiredUri, t, r, a, s = false) {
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
          this._captchaRequiredUri = captchaRequiredUri;
        }
        break;
    }
    for (let f of this._listeners)
      if (!f.disposed) {
        f.habboWebApiError(captchaRequiredUri, t, r, d, s);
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
  emailChange(newEmail) {
    this.executeRequestWithParams("emailChange", { newEmail });
  }
  passwordChange(newPassword) {
    this.executeRequestWithParams("passwordChange", { newPassword });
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
  activate(token) {
    this.executeRequestWithParams("activate", { token });
  }
  login(email, password) {
    this.executeRequestWithParams("login", { email, password });
  }
  facebook(accessToken) {
    this.executeRequestWithParams("facebook", { accessToken });
  }
  rpx(token) {
    this.executeRequestWithParams("rpx", { token });
  }
  logout() {
    this.executeRequest("logout");
  }
  authenticateUser() {
    this.executeRequest("authenticateUser");
  }
  forgotPassword(email) {
    this.executeRequestWithParams("forgotPassword", { email });
  }
  changePassword(token, password, answer1, answer2) {
    this.executeRequestWithParams("changePassword", { token, password, answer1, answer2 });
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
  register(email, t, day, month, year, termsOfServiceAccepted, captchaToken) {
    this._captchaToken = captchaToken;
    this.executeRequestWithParams("register", {
      email,
      password: t,
      passwordRepeated: t,
      birthdate: { day, month, year },
      termsOfServiceAccepted,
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
  logCrash(message) {
    this.executeRequestWithParams("logCrash", { message });
  }
  logError(message) {
    this.executeRequestWithParams("logError", { message });
  }
  logLoginStep(step, data) {
    this.executeRequestWithParams("logLoginStep", { step, data });
  }
  clientUrl() {
    this.executeRequest("clientUrl");
  }
  nameCheck(name) {
    this.executeRequestWithParams("nameCheck", { name });
  }
  selectUser(name) {
    this.executeRequestWithParams("selectUser", { name });
  }
  selectRoom(roomIndex) {
    this.executeRequestWithParams("selectRoom", { roomIndex });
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
  safetyLockSave(password, questionId1, answer1, questionId2, answer2) {
    this.executeRequestWithParams("safetyLockSave", { password, questionId1, answer1, questionId2, answer2 });
  }
  safetyLockQuestions() {
    this.executeRequest("safetyLockQuestions");
  }
  safetyLockUnlock(answer1, answer2, trustDevice) {
    this.executeRequestWithParams("safetyLockUnlock", { answer1, answer2, trustDevice });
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
  saveVisibility(visibility) {
    this.executeRequestWithParams("saveVisibility", { visibility });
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
  saveLooks(figure, gender) {
    this.executeRequestWithParams("saveLooks", { figure, gender });
  }
  avatars() {
    this.executeRequest("avatars");
  }
  selectAvatar(uniqueId) {
    this.executeRequestWithParams("selectAvatar", { uniqueId });
  }
  changeEmail(newEmail, currentPassword) {
    this.executeRequestWithParams("changeEmail", { newEmail, currentPassword });
  }
  createAvatar(name) {
    this.executeRequestWithParams("createAvatar", { name });
  }
  profile() {
    this.executeRequest("profile");
  }
  ssoToken() {
    this.executeRequest("ssoToken");
  }
  validateItunesIAP(transactionId, receipt, centPrice, priceLocale) {
    this.executeRequestWithParams("validateItunesIAP", { transactionId, receipt, centPrice, priceLocale });
  }
  validatePlaystoreIAP(transactionId, receipt, centPrice, priceLocale, signature) {
    this.executeRequestWithParams("validatePlaystoreIAP", {
      transactionId,
      receipt,
      centPrice,
      priceLocale,
      signature,
    });
  }
  setDeviceToken(deviceToken) {
    this._deviceToken = deviceToken;
    this.executeRequestWithParams("setDeviceToken", { device_token: deviceToken });
  }
  getDeviceToken() {
    return this._deviceToken;
  }
  executeRequestWithParams(e, t) {
    let urlVariables = new URLVariables();
    Object.assign(urlVariables, t);
    this.executeRequest(e, urlVariables);
  }
  createDeviceId(e) {
    let sha1 = new SHA1();
    let r = Hex.fromString(`${deviceIdSalt}${e}`);
    let a = sha1.hash(ByteArray.fromBytesCopy(Hex.toArray(r).toUint8Array()));
    return `${e}:${Hex.fromArray(a)}`;
  }
  getMethodForRequest(webApiRequest) {
    for (let [t, r] of Object.entries(this._requests)) if (r.uri === webApiRequest.uri) return t;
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
  executeRequest(e, lastVariables = null, lastReplacementProperties = null) {
    let a = this._requests[e];
    this._lastRequest = a;
    this._lastVariables = lastVariables;
    this._lastReplacementProperties = lastReplacementProperties;
    if (a == null) return;
    if (this._captchaToken != null) {
      lastVariables ??= new URLVariables();
      lastVariables.captchaToken = this._captchaToken;
      this._captchaToken = null;
    }
    let urlRequest = new URLRequest(this.buildRequestUrl(a.uri, lastReplacementProperties));
    urlRequest.manageCookies = true;
    if (a.requestMethod.toUpperCase() === URLRequestMethod.GET) {
      if (lastVariables != null && lastVariables.toString().length > 0) {
        urlRequest.data = lastVariables;
      }
    } else {
      urlRequest.data =
        lastVariables != null && lastVariables.toString().length > 0 ? JSON.stringify(lastVariables) : "{}";
      urlRequest.requestHeaders.push(new URLRequestHeader("Content-type", "application/json"));
    }
    this.addHeaders(urlRequest);
    a.makeRequest(this, urlRequest);
  }
  addHeaders(urlRequest) {
    urlRequest.requestHeaders.push(new URLRequestHeader("X-Habbo-Device-ID", this._deviceId));
    urlRequest.requestHeaders.push(new URLRequestHeader("x-habbo-api-deviceid", this._deviceId));
    urlRequest.requestHeaders.push(new URLRequestHeader("X-Habbo-Device-Type", PlatformData.platformString()));
  }
};
