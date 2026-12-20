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
    let machineId =
      CommunicationUtils.readSOLString(
        CommunicationUtils.SOL_PROPERTY_MACHINE_ID,
        CommunicationUtils.generateRandomHexString(32),
      ) ?? CommunicationUtils.generateRandomHexString(32);
    CommunicationUtils.writeSOLProperty(CommunicationUtils.SOL_PROPERTY_MACHINE_ID, machineId);
    this._deviceId = this.createDeviceId(machineId);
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
  dispatchApiResponse(uri, response) {
    for (let listener of this._listeners)
      if (!listener.disposed) {
        listener.habboWebApiResponse(uri, response);
      }
  }
  dispatchApiRawResponse(uri, rawResponse) {
    for (let listener of this._listeners)
      if (!listener.disposed) {
        listener.webApiRawResponse(uri, rawResponse);
      }
  }
  apiError(captchaRequiredUri, status, error, errorData, captcha = false) {
    let errors = null;
    let data = errorData;
    this._captchaRequiredUri = null;
    if (typeof data == "string") {
      data = { error: data };
    }
    let errorMessage = status.toString();
    if (typeof data == "object" && data != null) {
      let errorObject = data;
      if (errorObject.error == null) {
        errors = Array.isArray(errorObject.errors) ? errorObject.errors.map(String) : null;
        errorMessage = errors != null && errors.length > 0 ? errors[0] : String(errorObject.message ?? "");
      } else {
        errorMessage = String(errorObject.error);
      }
    }
    switch (errorMessage) {
      case HabboWebApiError.INVALID_CAPTCHA:
      case HabboWebApiError.REGISTRATION_CAPTCHA_EMPTY:
      case HabboWebApiError.REGISTRATION_CAPTCHA_INVALID:
        if (errors == null || errors.length === 1) {
          this._captchaRequiredUri = captchaRequiredUri;
        }
        break;
    }
    for (let listener of this._listeners)
      if (!listener.disposed) {
        listener.habboWebApiError(captchaRequiredUri, status, error, data, captcha);
      }
  }
  dispose() {
    if (!this._previewerDisposed) {
      for (let request of Object.values(this._requests)) request.dispose();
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
  achievementsForId(achievementId) {
    this.executeRequest("achievementsForId", null, ["id", achievementId]);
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
  groups(groupId) {
    this.executeRequest("groups", null, ["id", groupId]);
  }
  members(groupId) {
    this.executeRequest("members", null, ["id", groupId]);
  }
  hello() {
    this.executeRequest("hello");
  }
  register(email, password, day, month, year, termsOfServiceAccepted, captchaToken) {
    this._captchaToken = captchaToken;
    this.executeRequestWithParams("register", {
      email,
      password,
      passwordRepeated: password,
      birthdate: { day, month, year },
      termsOfServiceAccepted,
    });
  }
  popularRooms() {
    this.executeRequest("popularRooms");
  }
  room(roomId) {
    this.executeRequest("room", null, ["roomId", roomId]);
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
  commonFriends(id) {
    this.executeRequest("commonFriends", null, ["id", id]);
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
  executeRequestWithParams(method, params) {
    let urlVariables = new URLVariables();
    Object.assign(urlVariables, params);
    this.executeRequest(method, urlVariables);
  }
  createDeviceId(machineId) {
    let sha1 = new SHA1();
    let hex = Hex.fromString(`${deviceIdSalt}${machineId}`);
    let hash = sha1.hash(ByteArray.fromBytesCopy(Hex.toArray(hex).toUint8Array()));
    return `${machineId}:${Hex.fromArray(hash)}`;
  }
  getMethodForRequest(webApiRequest) {
    for (let [method, request] of Object.entries(this._requests)) if (request.uri === webApiRequest.uri) return method;
    return null;
  }
  buildRequestUrl(path, replacementProperties) {
    let url = path;
    for (let i = 0; replacementProperties != null && i < replacementProperties.length; i += 2) {
      let key = String(replacementProperties[i]);
      let value = String(replacementProperties[i + 1] ?? "");
      url = url.replace(`:${key}`, value);
    }
    return `${this._apiBaseUrl}${url}`;
  }
  executeRequest(method, lastVariables = null, lastReplacementProperties = null) {
    let request = this._requests[method];
    this._lastRequest = request;
    this._lastVariables = lastVariables;
    this._lastReplacementProperties = lastReplacementProperties;
    if (request == null) return;
    if (this._captchaToken != null) {
      lastVariables ??= new URLVariables();
      lastVariables.captchaToken = this._captchaToken;
      this._captchaToken = null;
    }
    let urlRequest = new URLRequest(this.buildRequestUrl(request.uri, lastReplacementProperties));
    urlRequest.manageCookies = true;
    if (request.requestMethod.toUpperCase() === URLRequestMethod.GET) {
      if (lastVariables != null && lastVariables.toString().length > 0) {
        urlRequest.data = lastVariables;
      }
    } else {
      urlRequest.data =
        lastVariables != null && lastVariables.toString().length > 0 ? JSON.stringify(lastVariables) : "{}";
      urlRequest.requestHeaders.push(new URLRequestHeader("Content-type", "application/json"));
    }
    this.addHeaders(urlRequest);
    request.makeRequest(this, urlRequest);
  }
  addHeaders(urlRequest) {
    urlRequest.requestHeaders.push(new URLRequestHeader("X-Habbo-Device-ID", this._deviceId));
    urlRequest.requestHeaders.push(new URLRequestHeader("x-habbo-api-deviceid", this._deviceId));
    urlRequest.requestHeaders.push(new URLRequestHeader("X-Habbo-Device-Type", PlatformData.platformString()));
  }
};
