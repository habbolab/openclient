var UserInfoCtrl = class UserInfoCtrl {
  constructor(callerFrame, main, relatedIssue, issueHandler = null, openToolsBelow = false) {
    this._callerFrame = callerFrame;
    this._main = main;
    this._relatedIssue = relatedIssue;
    this._issueHandler = issueHandler;
    this._openToolsBelow = openToolsBelow;
  }
  static {
    __name(this, "UserInfoCtrl");
  }
  static secsInMinute = 60;
  static secsInHour = 3600;
  static SECONDS_PER_DAY = 3600 * 24;
  static SECONDS_PER_YEAR = 3600 * 24 * 365;
  _userId = 0;
  _data = null;
  _hostWindow = null;
  _disposed = false;
  get disposed() {
    return this._disposed;
  }
  load(hostWindow, userId) {
    this._hostWindow = hostWindow;
    this._userId = userId;
    this._data = null;
    this.refresh();
    this._main.messageHandler.addUserInfoListener(this);
    this._main.connection?.send(new GetModeratorUserInfoMessageComposer(userId));
  }
  onUserInfo(data) {
    if (data.userId === this._userId) {
      this._data = data;
      this.refresh();
    }
  }
  refresh() {
    if (this._hostWindow?.disposed ?? true) return;
    let e = this.prepare();
    if (e == null) return;
    if (this._data == null) {
      if (e.findChildByName("fields")) {
        e.findChildByName("fields").visible = false;
      }
      if (e.findChildByName("loading_txt")) {
        e.findChildByName("loading_txt").visible = true;
      }
      return;
    }
    if (e.findChildByName("fields")) {
      e.findChildByName("fields").visible = true;
    }
    if (e.findChildByName("loading_txt")) {
      e.findChildByName("loading_txt").visible = false;
    }
    this.setTxt(e, "name_txt", this._data.userName);
    this.setTxt(e, "registered_txt", UserInfoCtrl.formatTime(this._data.registrationAgeInMinutes * 60));
    this.setTxt(e, "cfh_count_txt", `${this._data.cfhCount}`);
    this.setAlertTxt(e, "abusive_cfh_count_txt", this._data.abusiveCfhCount);
    this.setAlertTxt(e, "caution_count_txt", this._data.cautionCount);
    this.setAlertTxt(e, "ban_count_txt", this._data.banCount);
    this.setAlertTxt(e, "trading_lock_count_txt", this._data.tradingLockCount);
    this.setTxt(e, "trading_lock_expiry_txt", this._data.tradingExpiryDate, "No active lock");
    this.setTxt(e, "last_login_txt", UserInfoCtrl.formatTime(this._data.minutesSinceLastLogin * 60));
    this.setTxt(e, "online_txt", this._data.online ? "Yes" : "No");
    this.setTxt(e, "last_purchase_txt", this._data.lastPurchaseDate, "No purchases");
    this.setTxt(e, "email_address_txt", this._data.primaryEmailAddress, "No email found");
    this.setTxt(e, "id_bans_txt", `${this._data.identityRelatedBanCount}`);
    this.setTxt(e, "user_class_txt", this._data.userClassification, "-");
    this.setTxt(e, "last_sanction_time_txt", this._data.lastSanctionTime);
    let childByName = e.findChildByName("last_sanction_time_txt");
    if (childByName != null && this._data.sanctionAgeHours <= 48) {
      childByName.textColor = ((255 * (48 - this._data.sanctionAgeHours)) / 48) << 16;
    }
    if (this._data.primaryEmailAddress === "No identity") {
      e.findChildByName("modaction_but")?.disable();
    }
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._main.messageHandler.removeUserInfoListener(this);
      this._data = null;
      this._hostWindow = null;
    }
  }
  static formatTime(e) {
    return e < 2 * UserInfoCtrl.secsInMinute
      ? `${e} secs ago`
      : e < 2 * UserInfoCtrl.secsInHour
        ? `${Math.round(e / UserInfoCtrl.secsInMinute)} mins ago`
        : e < 2 * UserInfoCtrl.SECONDS_PER_DAY
          ? `${Math.round(e / UserInfoCtrl.secsInHour)} hours ago`
          : e < 2 * UserInfoCtrl.SECONDS_PER_YEAR
            ? `${Math.round(e / UserInfoCtrl.SECONDS_PER_DAY)} days ago`
            : `${Math.round(e / UserInfoCtrl.SECONDS_PER_YEAR)} years ago`;
  }
  logEvent(e, t) {
    this._main.logEvent(e, t);
  }
  trackAction(e) {
    if (this._issueHandler == null || this._issueHandler.disposed) {
      this._main.trackGoogle(`userInfo_${e}`);
      return;
    }
    if (this === this._issueHandler.callerUserInfo) {
      this._issueHandler.trackAction(`callerUserInfo_${e}`);
    } else {
      if (this === this._issueHandler.reportedUserInfo) {
        this._issueHandler.trackAction(`reportedUserInfo_${e}`);
      } else {
        this._issueHandler.trackAction(`userInfo_${e}`);
      }
    }
  }
  prepare() {
    let e = this._hostWindow?.findChildByName("user_info");
    if (e == null) {
      e = this._main.getXmlWindow("user_info");
      if (e == null || this._hostWindow == null) return null;
      this._hostWindow.addChild(e);
      if (!this._main.initMsg?.chatlogsPermission) {
        e.findChildByName("chatlog_but")?.disable();
      }
      if (!this._main.initMsg?.alertPermission) {
        e.findChildByName("message_but")?.disable();
      }
      if (!(
        this._main.initMsg?.alertPermission ||
        this._main.initMsg?.kickPermission ||
        this._main.initMsg?.banPermission
      )) {
        e.findChildByName("modaction_but")?.disable();
      }
    }
    if (e.findChildByName("chatlog_but")) {
      e.findChildByName("chatlog_but").procedure = this.onChatlogButton;
    }
    if (e.findChildByName("roomvisits_but")) {
      e.findChildByName("roomvisits_but").procedure = this.onRoomVisitsButton;
    }
    if (e.findChildByName("habboinfotool_but")) {
      e.findChildByName("habboinfotool_but").procedure = this.onHabboInfoToolButton;
    }
    if (e.findChildByName("message_but")) {
      e.findChildByName("message_but").procedure = this.onMessageButton;
    }
    if (e.findChildByName("modaction_but")) {
      e.findChildByName("modaction_but").procedure = this.onModActionButton;
    }
    if (e.findChildByName("view_caution_count_txt")) {
      e.findChildByName("view_caution_count_txt").procedure = this.onViewCautions;
    }
    if (e.findChildByName("view_ban_count_txt")) {
      e.findChildByName("view_ban_count_txt").procedure = this.onViewBans;
    }
    if (e.findChildByName("view_trading_lock_count_txt")) {
      e.findChildByName("view_trading_lock_count_txt").procedure = this.onViewTradingLocks;
    }
    if (e.findChildByName("view_id_bans_txt")) {
      e.findChildByName("view_id_bans_txt").procedure = this.onViewIDBans;
    }
    return e;
  }
  setAlertTxt(e, t, r) {
    let childByName = e.findChildByName(t);
    let childByName2 = e.findChildByName(`view_${t}`);
    if (childByName2 != null) {
      childByName2.visible = r > 0;
    }
    if (childByName != null) {
      childByName.caption = `${r}`;
    }
  }
  setTxt(e, t, r, a = "") {
    let childByName = e.findChildByName(t);
    if (childByName != null) {
      childByName.caption = r == null || r.length === 0 ? a : r;
    }
  }
  onChatlogButton = __name((e) => {
    if (!(e.type !== WindowMouseEvent.CLICK || this._data == null)) {
      this.trackAction("chatLog");
      this._main.windowTracker.show(
        new ChatlogCtrl(
          new GetUserChatlogMessageComposer(this._data.userId),
          this._main,
          WindowTracker.TYPE_USERCHATLOG,
          this._data.userId,
        ),
        this._callerFrame,
        this._openToolsBelow,
        false,
        true,
      );
    }
  }, "onChatlogButton");
  onRoomVisitsButton = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK && this._data != null) {
      this._main.windowTracker.show(
        new RoomVisitsCtrl(this._main, this._data.userId),
        this._callerFrame,
        this._openToolsBelow,
        false,
        true,
      );
    }
  }, "onRoomVisitsButton");
  onHabboInfoToolButton = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK && this._data != null) {
      this.trackAction("openInfoTool");
      this._main.openHkPage("habboinfotool.url", this._data.userName);
    }
  }, "onHabboInfoToolButton");
  onMessageButton = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK && this._data != null) {
      this.trackAction("openSendMessage");
      this._main.windowTracker.show(
        new SendMsgsCtrl(this._main, this._data.userId, this._data.userName, this._relatedIssue),
        this._callerFrame,
        this._openToolsBelow,
        false,
        true,
      );
    }
  }, "onMessageButton");
  onModActionButton = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK && this._data != null) {
      this.trackAction("openModAction");
      this._main.windowTracker.show(
        new ModActionCtrl(this._main, this._data.userId, this._data.userName, this._relatedIssue, this),
        this._callerFrame,
        this._openToolsBelow,
        false,
        true,
      );
    }
  }, "onModActionButton");
  onViewCautions = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this.trackAction("viewCautions");
      this.showModeratorLog();
    }
  }, "onViewCautions");
  onViewBans = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this.trackAction("viewBans");
      this.showModeratorLog();
    }
  }, "onViewBans");
  onViewTradingLocks = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this.trackAction("viewTradingLocks");
      this.showModeratorLog();
    }
  }, "onViewTradingLocks");
  onViewIDBans = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this.trackAction("viewIdentityInfo");
      this.showIdentityInformation();
    }
  }, "onViewIDBans");
  showModeratorLog() {
    if (this._data != null) {
      this._main.openHkPage("moderatoractionlog.url", this._data.userName);
    }
  }
  showIdentityInformation() {
    if (this._data != null) {
      this._main.openHkPage("identityinformationtool.url", `${this._data.identityId}`);
    }
  }
};
