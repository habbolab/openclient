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
    let defaultSanctionButton = this._frame.findChildByName("default_sanction_button");
    if (defaultSanctionButton != null) {
      defaultSanctionButton.procedure = this.onDefaultSanctionButton;
      defaultSanctionButton.disable();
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
  showDefaultSanction(userId, caption) {
    if (this._frame == null || userId !== this._targetUserId) return;
    let defaultSanctionLabel = this._frame.findChildByName("default_sanction_label");
    if (defaultSanctionLabel != null) {
      defaultSanctionLabel.caption = caption;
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
  logEvent(action, type = "") {
    this._userInfoCtrl?.logEvent(action, type);
  }
  trackAction(action) {
    this._userInfoCtrl?.trackAction(`modAction_${action}`);
  }
  initializeTopicToSanctionTypeMapping() {
    if (ModActionCtrl._topicIdToSanctionTypeId == null) {
      ModActionCtrl._topicIdToSanctionTypeId = new HabboMap();
      let property = this._main.getProperty("cfh.topic_id.to.sanction_type_id");
      if (property.length > 0)
        for (let entry of property.split(",")) {
          let parts = entry.split("=");
          if (parts.length === 2) {
            let topicId = Number.parseInt(parts[0] ?? "", 10);
            let sanctionTypeId = Number.parseInt(parts[1] ?? "", 10);
            if (!Number.isNaN(topicId) && !Number.isNaN(sanctionTypeId)) {
              ModActionCtrl._topicIdToSanctionTypeId.add(topicId, sanctionTypeId);
            }
          }
        }
    }
  }
  initializeTopicDropdown() {
    this._topicDropdown = this._frame?.findChildByName("cfh_topics");
    this._topicDropdown?.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.refreshSanctionDataForSelectedTopic);
    this._topicIds = [];
    let topicLabels = [];
    let index = 0;
    for (let category of this._main.issueManager.getCfhTopics())
      for (let topic of category.topics ?? []) {
        topicLabels[index] = `\${help.cfh.topic.${topic.id}}`;
        this._topicIds[index] = topic.id;
        index++;
      }
    this._topicDropdown?.populate(topicLabels);
  }
  initializeActionTypeDropdown() {
    this._actionTypeDropdown = this._frame?.findChildByName("sanction_type");
    this._actionTypeDropdown?.populate((ModActionCtrl._actionTypes ?? []).map((actionType) => actionType.name));
  }
  refreshSanctionDataForSelectedTopic = __name(() => {
    let selection = this._topicDropdown?.selection ?? -1;
    let topicId = this._topicIds[selection] ?? 0;
    let sanctionTypeId = ModActionCtrl._topicIdToSanctionTypeId?.getValue(topicId) ?? 0;
    if (!sanctionTypeId) {
      sanctionTypeId = ModActionCtrl._topicIdToSanctionTypeId?.getValue(0) ?? 0;
    }
    if (sanctionTypeId) {
      for (let i = 0; i < (ModActionCtrl._actionTypes?.length ?? 0); i++)
        if (ModActionCtrl._actionTypes?.[i]?.actionId === sanctionTypeId) {
          if (this._actionTypeDropdown != null) {
            this._actionTypeDropdown.selection = i;
          }
          break;
        }
    } else if (this._actionTypeDropdown != null) {
      this._actionTypeDropdown.selection = -1;
    }
    this._main.issueManager.requestSanctionDataForAccount(this._targetUserId, topicId);
  }, "refreshSanctionDataForSelectedTopic");
  onDefaultSanctionButton = __name((event) => {
    if (event.type !== WindowMouseEvent.CLICK) return;
    if ((this._topicDropdown?.selection ?? -1) < 0) {
      this._main.windowManager.alert("Alert", "Please select a topic.", 0, this.onAlertClose);
      return;
    }
    this.trackAction("defaultAction");
    this.logEvent("action.default");
    let topicId = this._topicIds[this._topicDropdown?.selection ?? -1] ?? 0;
    this._main.connection?.send(
      new DefaultSanctionMessageComposer(
        this._targetUserId,
        topicId,
        this._messageInput?.text ?? "",
        this.getIssueId(),
      ),
    );
    this.dispose();
  }, "onDefaultSanctionButton");
  onCustomSanctionButton = __name((event) => {
    if (event.type !== WindowMouseEvent.CLICK) return;
    if ((this._topicDropdown?.selection ?? -1) < 0) {
      this._main.windowManager.alert("Alert", "Please select a topic.", 0, this.onAlertClose);
      return;
    }
    if ((this._actionTypeDropdown?.selection ?? -1) < 0) {
      this._main.windowManager.alert("Alert", "Please select a sanction.", 0, this.onAlertClose);
      return;
    }
    let topicId = this._topicIds[this._topicDropdown?.selection ?? -1] ?? 0;
    let actionType = ModActionCtrl._actionTypes?.[this._actionTypeDropdown?.selection ?? -1] ?? null;
    if (actionType != null) {
      switch (actionType.actionType) {
        case ModActionDefinition.ALERT:
          if (!this._main.initMsg?.alertPermission) {
            this._main.windowManager.alert("Alert", "You have insufficient permissions.", 0, this.onAlertClose);
            return;
          }
          this.trackAction("sendCaution");
          this._main.connection?.send(
            new ModAlertMessageComposer(this._targetUserId, this._messageInput?.text ?? "", topicId, this.getIssueId()),
          );
          break;
        case ModActionDefinition.MUTE:
          this.trackAction("mute");
          this._main.connection?.send(
            new ModMuteMessageComposer(this._targetUserId, this._messageInput?.text ?? "", topicId, this.getIssueId()),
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
              topicId,
              actionType.sanctionTypeId,
              actionType.actionId === 106,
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
            new ModKickMessageComposer(this._targetUserId, this._messageInput?.text ?? "", topicId, this.getIssueId()),
          );
          break;
        case ModActionDefinition.TRADING_LOCK:
          this.trackAction("trading_lock");
          this._main.connection?.send(
            new ModTradingLockMessageComposer(
              this._targetUserId,
              this._messageInput?.text ?? "",
              actionType.actionLengthHours * 60,
              topicId,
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
            new ModMessageMessageComposer(
              this._targetUserId,
              this._messageInput?.text ?? "",
              topicId,
              this.getIssueId(),
            ),
          );
          break;
      }
      this.logEvent("action.custom", "unknown");
      this.dispose();
    }
  }, "onCustomSanctionButton");
  onClose = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this.trackAction("close");
      this.dispose();
    }
  }, "onClose");
  onAlertClose = __name((alert) => {
    alert.dispose();
  }, "onAlertClose");
  getIssueId() {
    return this._relatedIssue?.issueId ?? ModBanMessageComposer.NO_ISSUE_ID;
  }
};
