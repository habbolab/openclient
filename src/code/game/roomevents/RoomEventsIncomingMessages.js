var roomEventsIncomingMessagesDefineProperty = Object.defineProperty;
var roomEventsIncomingMessagesSetName = __name(
  (i, e) => roomEventsIncomingMessagesDefineProperty(i, "name", { value: e, configurable: true }),
  "__name",
);
var RoomEventsIncomingMessages = class {
  static {
    __name(this, "IncomingMessages");
  }
  static {
    roomEventsIncomingMessagesSetName(this, "IncomingMessages");
  }
  _roomEvents;
  _messageEvents;
  constructor(e) {
    this._roomEvents = e;
    this._messageEvents = [];
    this.addMessageEvent(new OpenEvent((t) => this.onOpen(t)));
    this.addMessageEvent(new WiredFurniTriggerEvent((t) => this.onTrigger(t)));
    this.addMessageEvent(new WiredFurniActionEvent((t) => this.onAction(t)));
    this.addMessageEvent(new WiredFurniConditionEvent((t) => this.onCondition(t)));
    this.addMessageEvent(new WiredFurniAddonEvent((t) => this.onAddon(t)));
    this.addMessageEvent(new WiredFurniVariableEvent((t) => this.onVariable(t)));
    this.addMessageEvent(new WiredFurniSelectorEvent((t) => this.onSelector(t)));
    this.addMessageEvent(new UserObjectEvent((t) => this.onUserObject(t)));
    this.addMessageEvent(new CloseConnectionMessageEvent(this.onRoomExit));
    this.addMessageEvent(new ObjectRemoveMessageEvent((t) => this.onObjectRemove(t)));
    this.addMessageEvent(new WiredRewardResultMessageEvent((t) => this.onRewardFailed(t)));
    this.addMessageEvent(new WiredValidationErrorEvent((t) => this.onValidationError(t)));
    this.addMessageEvent(new WiredSaveSuccessEvent(this.onSaveSuccess));
    this.addMessageEvent(new GuildMembershipsMessageEvent((t) => this.onGuildMemberships(t)));
  }
  get disposed() {
    return this._roomEvents == null;
  }
  addMessageEvent(e) {
    this._messageEvents?.push(this._roomEvents.communication.addHabboConnectionMessageEvent(e));
  }
  dispose() {
    if (this.disposed) return;
    let e = this._roomEvents.communication;
    if (this._messageEvents != null) for (let t of this._messageEvents) e.removeHabboConnectionMessageEvent(t);
    this._messageEvents = null;
    this._roomEvents = null;
  }
  onOpen = roomEventsIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, OpenMessageParser);
    if (t != null) {
      this._roomEvents.send(new OpenMessageComposer(t.stuffId));
    }
  }, "onOpen");
  onTrigger = roomEventsIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, WiredFurniTriggerMessageParser);
    if (t != null) {
      this._roomEvents.wiredCtrl.prepareForUpdate(t.def);
    }
  }, "onTrigger");
  onAction = roomEventsIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, WiredFurniActionMessageParser);
    if (t != null) {
      this._roomEvents.wiredCtrl.prepareForUpdate(t.def);
    }
  }, "onAction");
  onCondition = roomEventsIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, WiredFurniConditionMessageParser);
    if (t != null) {
      this._roomEvents.wiredCtrl.prepareForUpdate(t.def);
    }
  }, "onCondition");
  onAddon = roomEventsIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, WiredFurniAddonMessageParser);
    if (t != null) {
      this._roomEvents.wiredCtrl.prepareForUpdate(t.def);
    }
  }, "onAddon");
  onVariable = roomEventsIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, WiredFurniVariableMessageParser);
    if (t != null) {
      this._roomEvents.wiredCtrl.prepareForUpdate(t.def);
    }
  }, "onVariable");
  onSelector = roomEventsIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, WiredFurniSelectorMessageParser);
    if (t != null) {
      this._roomEvents.wiredCtrl.prepareForUpdate(t.def);
    }
  }, "onSelector");
  onUserObject = roomEventsIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, UserObjectMessageParser);
    if (t != null) {
      this._roomEvents.userName = t.name;
    }
  }, "onUserObject");
  onRoomExit = roomEventsIncomingMessagesSetName(() => {
    this._roomEvents.wiredCtrl.close();
  }, "onRoomExit");
  onObjectRemove = roomEventsIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, ObjectRemoveMessageParser);
    if (t != null) {
      this._roomEvents.wiredCtrl.stuffRemoved(t.id);
    }
  }, "onObjectRemove");
  onRewardFailed = roomEventsIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, WiredRewardResultMessageParser);
    if (t != null) {
      if (t.reason === WiredRewardResultMessageEvent.PRODUCT_DONATED_CODE) {
        this._roomEvents.windowManager.alert(
          this._roomEvents.localization.getLocalization("wiredfurni.rewardsuccess.title"),
          this._roomEvents.localization.getLocalization("wiredfurni.rewardsuccess.body"),
          0,
          null,
        );
        return;
      }
      if (t.reason === WiredRewardResultMessageEvent.BADGE_DONATED_CODE) {
        this._roomEvents.windowManager.alert(
          this._roomEvents.localization.getLocalization("wiredfurni.badgereceived.title"),
          this._roomEvents.localization.getLocalization("wiredfurni.badgereceived.body"),
          0,
          null,
        );
        return;
      }
      this._roomEvents.windowManager.alert(
        this._roomEvents.localization.getLocalization("wiredfurni.rewardfailed.title"),
        this._roomEvents.localization.getLocalization(`wiredfurni.rewardfailed.reason.${t.reason}`),
        0,
        null,
      );
    }
  }, "onRewardFailed");
  onValidationError = roomEventsIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, WiredValidationErrorParser);
    if (t == null) return;
    let r = new HabboMap();
    for (let d of t.parameters ?? []) r.add(d.key, d.value);
    let a = t.localizationKey ?? "";
    let s = this._roomEvents.localization.getLocalizationWithParamMap(a, a, r);
    let o = this._roomEvents.localization.getLocalization("wiredfurni.error.title", "Update failed");
    this._roomEvents.windowManager.alert(o, s, 0, null);
    this._roomEvents.wiredCtrl.onSaveFailure();
  }, "onValidationError");
  onSaveSuccess = roomEventsIncomingMessagesSetName(() => {
    this._roomEvents.wiredCtrl.onSaveSuccess();
  }, "onSaveSuccess");
  onGuildMemberships = roomEventsIncomingMessagesSetName((e) => {
    this._roomEvents.wiredCtrl.onGuildMemberships(e);
  }, "onGuildMemberships");
};
