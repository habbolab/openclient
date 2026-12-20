var ModActionCtrl = class ModActionCtrl {
  constructor(main, targetUserId, targetUserName, relatedIssue, userInfoCtrl) {
    this._main = main;
    this._targetUserId = targetUserId;
    this._targetUserName = targetUserName;
    this._relatedIssue = relatedIssue;
    this._userInfoCtrl = userInfoCtrl;
    if (ModActionCtrl._actionTypes == null) {
      ModActionCtrl._actionTypes = [
        new ModActionDefinition(1, "Alert", ModActionDefinition.ALERT, 1, 0),
        new ModActionDefinition(2, "Mute 1h", ModActionDefinition.MUTE, 2, 0),
        new ModActionDefinition(3, "Ban 18h", ModActionDefinition.BAN, 3, 0),
        new ModActionDefinition(4, "Ban 7 days", ModActionDefinition.BAN, 4, 0),
        new ModActionDefinition(5, "Ban 30 days (step 1)", ModActionDefinition.BAN, 5, 0),
        new ModActionDefinition(7, "Ban 30 days (step 2)", ModActionDefinition.BAN, 7, 0),
        new ModActionDefinition(6, "Ban 100 years", ModActionDefinition.BAN, 6, 0),
        new ModActionDefinition(106, "Ban avatar-only 100 years", ModActionDefinition.BAN, 6, 0),
        new ModActionDefinition(101, "Kick", ModActionDefinition.KICK, 0, 0),
        new ModActionDefinition(102, "Lock trade 1 week", ModActionDefinition.TRADING_LOCK, 0, 168),
        new ModActionDefinition(104, "Lock trade permanent", ModActionDefinition.TRADING_LOCK, 0, 876e3),
        new ModActionDefinition(105, "Message", ModActionDefinition.MESSAGE, 0, 0),
      ];
    }
    this._main.issueManager.addModActionView(this._targetUserId, this);
  }
  static {
    __name(this, "ModActionCtrl");
  }
  static _actionTypes = null;
  static _topicIdToSanctionTypeId = null;
  _frame = null;
  _topicDropdown = null;
  _topicIds = [];
  _actionTypeDropdown = null;
  _messageInput = null;
  _disposed = false;
  get disposed() {
    return this._disposed;
  }
  show() {
    this._frame = this._main.getXmlWindow("modact_summary");
    if (this._frame == null) return;
    this._frame.caption = `Mod action on: ${this._targetUserName}`;
    if (this._frame.findChildByName("custom_sanction_button")) {
      this._frame.findChildByName("custom_sanction_button").procedure = this.onCustomSanctionButton;
    }
    this._messageInput = this._frame.findChildByName("message_input");
    let childByName = this._frame.findChildByName("default_sanction_button");
    if (childByName != null) {
      childByName.procedure = this.onDefaultSanctionButton;
      childByName.disable();
    }
    this.initializeTopicToSanctionTypeMapping();
    this.initializeTopicDropdown();
    this.initializeActionTypeDropdown();
    this._frame.findChildByTag("close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    this._frame.visible = true;
  }
  getType() {
    return WindowTracker.TYPE_MODACTION;
  }
  getId() {
    return this._targetUserName;
  }
  getFrame() {
    return this._frame;
  }
  showDefaultSanction(e, t) {
    if (this._frame == null || e !== this._targetUserId) return;
    let childByName = this._frame.findChildByName("default_sanction_label");
    if (childByName != null) {
      childByName.caption = t;
    }
    this._frame.findChildByName("default_sanction_button")?.enable();
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._frame?.destroy();
      this._frame = null;
      this._topicDropdown = null;
      this._actionTypeDropdown = null;
      this._messageInput = null;
      this._main.issueManager.removeModActionView(this._targetUserId);
    }
  }
  logEvent(e, t = "") {
    this._userInfoCtrl?.logEvent(e, t);
  }
  trackAction(e) {
    this._userInfoCtrl?.trackAction(`modAction_${e}`);
  }
  initializeTopicToSanctionTypeMapping() {
    if (ModActionCtrl._topicIdToSanctionTypeId == null) {
      ModActionCtrl._topicIdToSanctionTypeId = new HabboMap();
      let property = this._main.getProperty("cfh.topic_id.to.sanction_type_id");
      if (property.length > 0)
        for (let t of property.split(",")) {
          let r = t.split("=");
          if (r.length === 2) {
            let a = Number.parseInt(r[0] ?? "", 10);
            let s = Number.parseInt(r[1] ?? "", 10);
            if (!Number.isNaN(a) && !Number.isNaN(s)) {
              ModActionCtrl._topicIdToSanctionTypeId.add(a, s);
            }
          }
        }
    }
  }
  initializeTopicDropdown() {
    this._topicDropdown = this._frame?.findChildByName("cfh_topics");
    this._topicDropdown?.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.refreshSanctionDataForSelectedTopic);
    this._topicIds = [];
    let e = [];
    let t = 0;
    for (let r of this._main.issueManager.getCfhTopics())
      for (let a of r.topics ?? []) {
        e[t] = `\${help.cfh.topic.${a.id}}`;
        this._topicIds[t] = a.id;
        t++;
      }
    this._topicDropdown?.populate(e);
  }
  initializeActionTypeDropdown() {
    this._actionTypeDropdown = this._frame?.findChildByName("sanction_type");
    this._actionTypeDropdown?.populate((ModActionCtrl._actionTypes ?? []).map((e) => e.name));
  }
  refreshSanctionDataForSelectedTopic = __name(() => {
    let selection = this._topicDropdown?.selection ?? -1;
    let t = this._topicIds[selection] ?? 0;
    let r = ModActionCtrl._topicIdToSanctionTypeId?.getValue(t) ?? 0;
    if (!r) {
      r = ModActionCtrl._topicIdToSanctionTypeId?.getValue(0) ?? 0;
    }
    if (r) {
      for (let i = 0; i < (ModActionCtrl._actionTypes?.length ?? 0); i++)
        if (ModActionCtrl._actionTypes?.[i]?.actionId === r) {
          if (this._actionTypeDropdown != null) {
            this._actionTypeDropdown.selection = i;
          }
          break;
        }
    } else if (this._actionTypeDropdown != null) {
      this._actionTypeDropdown.selection = -1;
    }
    this._main.issueManager.requestSanctionDataForAccount(this._targetUserId, t);
  }, "refreshSanctionDataForSelectedTopic");
  onDefaultSanctionButton = __name((e) => {
    if (e.type !== WindowMouseEvent.CLICK) return;
    if ((this._topicDropdown?.selection ?? -1) < 0) {
      this._main.windowManager.alert("Alert", "Please select a topic.", 0, this.onAlertClose);
      return;
    }
    this.trackAction("defaultAction");
    this.logEvent("action.default");
    let t = this._topicIds[this._topicDropdown?.selection ?? -1] ?? 0;
    this._main.connection?.send(
      new DefaultSanctionMessageComposer(this._targetUserId, t, this._messageInput?.text ?? "", this.getIssueId()),
    );
    this.dispose();
  }, "onDefaultSanctionButton");
  onCustomSanctionButton = __name((e) => {
    if (e.type !== WindowMouseEvent.CLICK) return;
    if ((this._topicDropdown?.selection ?? -1) < 0) {
      this._main.windowManager.alert("Alert", "Please select a topic.", 0, this.onAlertClose);
      return;
    }
    if ((this._actionTypeDropdown?.selection ?? -1) < 0) {
      this._main.windowManager.alert("Alert", "Please select a sanction.", 0, this.onAlertClose);
      return;
    }
    let t = this._topicIds[this._topicDropdown?.selection ?? -1] ?? 0;
    let r = ModActionCtrl._actionTypes?.[this._actionTypeDropdown?.selection ?? -1] ?? null;
    if (r != null) {
      switch (r.actionType) {
        case ModActionDefinition.ALERT:
          if (!this._main.initMsg?.alertPermission) {
            this._main.windowManager.alert("Alert", "You have insufficient permissions.", 0, this.onAlertClose);
            return;
          }
          this.trackAction("sendCaution");
          this._main.connection?.send(
            new ModAlertMessageComposer(this._targetUserId, this._messageInput?.text ?? "", t, this.getIssueId()),
          );
          break;
        case ModActionDefinition.MUTE:
          this.trackAction("mute");
          this._main.connection?.send(
            new ModMuteMessageComposer(this._targetUserId, this._messageInput?.text ?? "", t, this.getIssueId()),
          );
          break;
        case ModActionDefinition.BAN:
          if (!this._main.initMsg?.banPermission) {
            this._main.windowManager.alert("Alert", "You have insufficient permissions.", 0, this.onAlertClose);
            return;
          }
          this.trackAction("ban");
          this._main.connection?.send(
            new ModBanMessageComposer(
              this._targetUserId,
              this._messageInput?.text ?? "",
              t,
              r.sanctionTypeId,
              r.actionId === 106,
              this.getIssueId(),
            ),
          );
          break;
        case ModActionDefinition.KICK:
          if (!this._main.initMsg?.kickPermission) {
            this._main.windowManager.alert("Alert", "You have insufficient permissions.", 0, this.onAlertClose);
            return;
          }
          this.trackAction("kick");
          this._main.connection?.send(
            new ModKickMessageComposer(this._targetUserId, this._messageInput?.text ?? "", t, this.getIssueId()),
          );
          break;
        case ModActionDefinition.TRADING_LOCK:
          this.trackAction("trading_lock");
          this._main.connection?.send(
            new ModTradingLockMessageComposer(
              this._targetUserId,
              this._messageInput?.text ?? "",
              r.actionLengthHours * 60,
              t,
              this.getIssueId(),
            ),
          );
          break;
        case ModActionDefinition.MESSAGE:
          if (StringUtil.isEmpty(this._messageInput?.text ?? "")) {
            this._main.windowManager.alert("Alert", "Please write a message to user.", 0, this.onAlertClose);
            return;
          }
          this.trackAction("sendCaution");
          this._main.connection?.send(
            new ModMessageMessageComposer(this._targetUserId, this._messageInput?.text ?? "", t, this.getIssueId()),
          );
          break;
      }
      this.logEvent("action.custom", "unknown");
      this.dispose();
    }
  }, "onCustomSanctionButton");
  onClose = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this.trackAction("close");
      this.dispose();
    }
  }, "onClose");
  onAlertClose = __name((e) => {
    e.dispose();
  }, "onAlertClose");
  getIssueId() {
    return this._relatedIssue?.issueId ?? ModBanMessageComposer.NO_ISSUE_ID;
  }
};
