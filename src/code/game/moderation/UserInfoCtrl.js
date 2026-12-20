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
    let infoWindow = this.prepare();
    if (infoWindow == null) return;
    if (this._data == null) {
      if (infoWindow.findChildByName("fields")) {
        infoWindow.findChildByName("fields").visible = false;
      }
      if (infoWindow.findChildByName("loading_txt")) {
        infoWindow.findChildByName("loading_txt").visible = true;
      }
      return;
    }
    if (infoWindow.findChildByName("fields")) {
      infoWindow.findChildByName("fields").visible = true;
    }
    if (infoWindow.findChildByName("loading_txt")) {
      infoWindow.findChildByName("loading_txt").visible = false;
    }
    this.setTxt(infoWindow, "name_txt", this._data.userName);
    this.setTxt(infoWindow, "registered_txt", UserInfoCtrl.formatTime(this._data.registrationAgeInMinutes * 60));
    this.setTxt(infoWindow, "cfh_count_txt", `${this._data.cfhCount}`);
    this.setAlertTxt(infoWindow, "abusive_cfh_count_txt", this._data.abusiveCfhCount);
    this.setAlertTxt(infoWindow, "caution_count_txt", this._data.cautionCount);
    this.setAlertTxt(infoWindow, "ban_count_txt", this._data.banCount);
    this.setAlertTxt(infoWindow, "trading_lock_count_txt", this._data.tradingLockCount);
    this.setTxt(infoWindow, "trading_lock_expiry_txt", this._data.tradingExpiryDate, "No active lock");
    this.setTxt(infoWindow, "last_login_txt", UserInfoCtrl.formatTime(this._data.minutesSinceLastLogin * 60));
    this.setTxt(infoWindow, "online_txt", this._data.online ? "Yes" : "No");
    this.setTxt(infoWindow, "last_purchase_txt", this._data.lastPurchaseDate, "No purchases");
    this.setTxt(infoWindow, "email_address_txt", this._data.primaryEmailAddress, "No email found");
    this.setTxt(infoWindow, "id_bans_txt", `${this._data.identityRelatedBanCount}`);
    this.setTxt(infoWindow, "user_class_txt", this._data.userClassification, "-");
    this.setTxt(infoWindow, "last_sanction_time_txt", this._data.lastSanctionTime);
    let lastSanctionTimeText = infoWindow.findChildByName("last_sanction_time_txt");
    if (lastSanctionTimeText != null && this._data.sanctionAgeHours <= 48) {
      lastSanctionTimeText.textColor = ((255 * (48 - this._data.sanctionAgeHours)) / 48) << 16;
    }
    if (this._data.primaryEmailAddress === "No identity") {
      infoWindow.findChildByName("modaction_but")?.disable();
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
  static formatTime(seconds) {
    return seconds < 2 * UserInfoCtrl.secsInMinute
      ? `${seconds} secs ago`
      : seconds < 2 * UserInfoCtrl.secsInHour
        ? `${Math.round(seconds / UserInfoCtrl.secsInMinute)} mins ago`
        : seconds < 2 * UserInfoCtrl.SECONDS_PER_DAY
          ? `${Math.round(seconds / UserInfoCtrl.secsInHour)} hours ago`
          : seconds < 2 * UserInfoCtrl.SECONDS_PER_YEAR
            ? `${Math.round(seconds / UserInfoCtrl.SECONDS_PER_DAY)} days ago`
            : `${Math.round(seconds / UserInfoCtrl.SECONDS_PER_YEAR)} years ago`;
  }
  logEvent(action, type) {
    this._main.logEvent(action, type);
  }
  trackAction(action) {
    if (this._issueHandler == null || this._issueHandler.disposed) {
      this._main.trackGoogle(`userInfo_${action}`);
      return;
    }
    if (this === this._issueHandler.callerUserInfo) {
      this._issueHandler.trackAction(`callerUserInfo_${action}`);
    } else {
      if (this === this._issueHandler.reportedUserInfo) {
        this._issueHandler.trackAction(`reportedUserInfo_${action}`);
      } else {
        this._issueHandler.trackAction(`userInfo_${action}`);
      }
    }
  }
  prepare() {
    let infoWindow = this._hostWindow?.findChildByName("user_info");
    if (infoWindow == null) {
      infoWindow = this._main.getXmlWindow("user_info");
      if (infoWindow == null || this._hostWindow == null) return null;
      this._hostWindow.addChild(infoWindow);
      if (!this._main.initMsg?.chatlogsPermission) {
        infoWindow.findChildByName("chatlog_but")?.disable();
      }
      if (!this._main.initMsg?.alertPermission) {
        infoWindow.findChildByName("message_but")?.disable();
      }
      if (!(
        this._main.initMsg?.alertPermission ||
        this._main.initMsg?.kickPermission ||
        this._main.initMsg?.banPermission
      )) {
        infoWindow.findChildByName("modaction_but")?.disable();
      }
    }
    if (infoWindow.findChildByName("chatlog_but")) {
      infoWindow.findChildByName("chatlog_but").procedure = this.onChatlogButton;
    }
    if (infoWindow.findChildByName("roomvisits_but")) {
      infoWindow.findChildByName("roomvisits_but").procedure = this.onRoomVisitsButton;
    }
    if (infoWindow.findChildByName("habboinfotool_but")) {
      infoWindow.findChildByName("habboinfotool_but").procedure = this.onHabboInfoToolButton;
    }
    if (infoWindow.findChildByName("message_but")) {
      infoWindow.findChildByName("message_but").procedure = this.onMessageButton;
    }
    if (infoWindow.findChildByName("modaction_but")) {
      infoWindow.findChildByName("modaction_but").procedure = this.onModActionButton;
    }
    if (infoWindow.findChildByName("view_caution_count_txt")) {
      infoWindow.findChildByName("view_caution_count_txt").procedure = this.onViewCautions;
    }
    if (infoWindow.findChildByName("view_ban_count_txt")) {
      infoWindow.findChildByName("view_ban_count_txt").procedure = this.onViewBans;
    }
    if (infoWindow.findChildByName("view_trading_lock_count_txt")) {
      infoWindow.findChildByName("view_trading_lock_count_txt").procedure = this.onViewTradingLocks;
    }
    if (infoWindow.findChildByName("view_id_bans_txt")) {
      infoWindow.findChildByName("view_id_bans_txt").procedure = this.onViewIDBans;
    }
    return infoWindow;
  }
  setAlertTxt(infoWindow, name, count) {
    let countWindow = infoWindow.findChildByName(name);
    let viewWindow = infoWindow.findChildByName(`view_${name}`);
    if (viewWindow != null) {
      viewWindow.visible = count > 0;
    }
    if (countWindow != null) {
      countWindow.caption = `${count}`;
    }
  }
  setTxt(infoWindow, name, value, fallback = "") {
    let textWindow = infoWindow.findChildByName(name);
    if (textWindow != null) {
      textWindow.caption = value == null || value.length === 0 ? fallback : value;
    }
  }
  onChatlogButton = __name((event) => {
    if (!(event.type !== WindowMouseEvent.CLICK || this._data == null)) {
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
  onRoomVisitsButton = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK && this._data != null) {
      this._main.windowTracker.show(
        new RoomVisitsCtrl(this._main, this._data.userId),
        this._callerFrame,
        this._openToolsBelow,
        false,
        true,
      );
    }
  }, "onRoomVisitsButton");
  onHabboInfoToolButton = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK && this._data != null) {
      this.trackAction("openInfoTool");
      this._main.openHkPage("habboinfotool.url", this._data.userName);
    }
  }, "onHabboInfoToolButton");
  onMessageButton = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK && this._data != null) {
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
  onModActionButton = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK && this._data != null) {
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
  onViewCautions = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this.trackAction("viewCautions");
      this.showModeratorLog();
    }
  }, "onViewCautions");
  onViewBans = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this.trackAction("viewBans");
      this.showModeratorLog();
    }
  }, "onViewBans");
  onViewTradingLocks = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this.trackAction("viewTradingLocks");
      this.showModeratorLog();
    }
  }, "onViewTradingLocks");
  onViewIDBans = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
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
