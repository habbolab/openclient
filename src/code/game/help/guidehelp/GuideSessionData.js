var GuideSessionData = class GuideSessionData {
  static {
    __name(this, "GuideSessionData");
  }
  static ROLE_UNDECIDED = 0;
  static ROLE_GUIDE = 1;
  static ROLE_USER = 2;
  static END_REASON_DISCONNECTED = 0;
  static END_REASON_USER_CLOSED = 1;
  static END_REASON_GUIDE_CLOSED = 2;
  _role = GuideSessionData.ROLE_UNDECIDED;
  _activeWindow = GuideSessionStateEnum.CLOSED;
  _requestType = 0;
  _requestDescription = "";
  _userId = 0;
  _userName = "";
  _userFigure = "";
  _guideId = 0;
  _guideName = "";
  _guideFigure = "";
  isActiveSession() {
    return this.isActiveUserSession() || this.isActiveGuideSession() || this.isActiveGuardianSession();
  }
  isActiveUserSession() {
    return (
      this._role === GuideSessionData.ROLE_USER &&
      (this._activeWindow === GuideSessionStateEnum.USER_CREATE ||
        this._activeWindow === GuideSessionStateEnum.USER_PENDING ||
        this._activeWindow === GuideSessionStateEnum.USER_ONGOING ||
        this._activeWindow === GuideSessionStateEnum.USER_FEEDBACK)
    );
  }
  isActiveGuideSession() {
    return (
      this._role === GuideSessionData.ROLE_GUIDE &&
      (this._activeWindow === GuideSessionStateEnum.GUIDE_ACCEPT ||
        this._activeWindow === GuideSessionStateEnum.GUIDE_ONGOING ||
        this._activeWindow === GuideSessionStateEnum.GUIDE_CLOSED)
    );
  }
  isOnGoingSession() {
    return (
      this._activeWindow === GuideSessionStateEnum.GUIDE_ONGOING ||
      this._activeWindow === GuideSessionStateEnum.USER_ONGOING
    );
  }
  isActiveGuardianSession() {
    return (
      this._activeWindow === GuideSessionStateEnum.GUARDIAN_CHAT_REVIEW_ACCEPT ||
      this._activeWindow === GuideSessionStateEnum.GUARDIAN_CHAT_REVIEW_WAIT_FOR_VOTERS ||
      this._activeWindow === GuideSessionStateEnum.GUARDIAN_CHAT_REVIEW_VOTE ||
      this._activeWindow === GuideSessionStateEnum.GUARDIAN_CHAT_REVIEW_WAIT_FOR_RESULTS ||
      this._activeWindow === GuideSessionStateEnum.GUARDIAN_CHAT_REVIEW_RESULTS
    );
  }
  set role(e) {
    this._role = e;
  }
  get activeWindow() {
    return this._activeWindow;
  }
  set activeWindow(e) {
    this._activeWindow = e;
  }
  get requestType() {
    return this._requestType;
  }
  set requestType(e) {
    this._requestType = e;
  }
  get requestDescription() {
    return this._requestDescription;
  }
  set requestDescription(e) {
    this._requestDescription = e;
  }
  get userId() {
    return this._userId;
  }
  set userId(e) {
    this._userId = e;
  }
  get userName() {
    return this._userName;
  }
  set userName(e) {
    this._userName = e;
  }
  get userFigure() {
    return this._userFigure;
  }
  set userFigure(e) {
    this._userFigure = e;
  }
  get guideId() {
    return this._guideId;
  }
  set guideId(e) {
    this._guideId = e;
  }
  get guideName() {
    return this._guideName;
  }
  set guideName(e) {
    this._guideName = e;
  }
  get guideFigure() {
    return this._guideFigure;
  }
  set guideFigure(e) {
    this._guideFigure = e;
  }
};
