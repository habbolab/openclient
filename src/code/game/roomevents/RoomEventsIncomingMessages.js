var __yGr = Object.defineProperty;
var __cb = __name((i, value) => __yGr(i, "name", { value, configurable: true }), "__name");
var RoomEventsIncomingMessages = class {
  static {
    __name(this, "IncomingMessages");
  }
  static {
    __cb(this, "IncomingMessages");
  }
  _roomEvents;
  _messageEvents;
  constructor(roomEvents) {
    this._roomEvents = roomEvents;
    this._messageEvents = [];
    this.addMessageEvent(new OpenEvent((event) => this.onOpen(event)));
    this.addMessageEvent(new WiredFurniTriggerEvent((t) => this._ra5515958255664(t)));
    this.addMessageEvent(new WiredFurniActionEvent((t) => this._rc99403502d08a0(t)));
    this.addMessageEvent(new WiredFurniConditionEvent((t) => this._r3f59632fc2be84(t)));
    this.addMessageEvent(new WiredFurniAddonEvent((t) => this._r869b1cd6ca04e9(t)));
    this.addMessageEvent(new WiredFurniVariableEvent((t) => this._re7f6c6c6d7caec(t)));
    this.addMessageEvent(new WiredFurniSelectorEvent((t) => this._r96f01ae45cb31d(t)));
    this.addMessageEvent(new UserObjectEvent((event) => this.onUserObject(event)));
    this.addMessageEvent(new CloseConnectionMessageEvent(this.onRoomExit));
    this.addMessageEvent(new ObjectRemoveMessageEvent((event) => this.onObjectRemove(event)));
    this.addMessageEvent(new WiredRewardResultMessageEvent((t) => this._r16aa832cceecb1(t)));
    this.addMessageEvent(new WiredValidationErrorEvent((t) => this._r0dfa04d19b76ba(t)));
    this.addMessageEvent(new WiredSaveSuccessEvent(this.onSaveSuccess));
    this.addMessageEvent(new GuildMembershipsMessageEvent((event) => this.onGuildMemberships(event)));
  }
  get disposed() {
    return this._roomEvents == null;
  }
  addMessageEvent(e) {
    this._messageEvents?.push(this._roomEvents.communication.addHabboConnectionMessageEvent(e));
  }
  dispose() {
    if (this.disposed) return;
    let communication = this._roomEvents.communication;
    if (this._messageEvents != null)
      for (let t of this._messageEvents) communication.removeHabboConnectionMessageEvent(t);
    this._messageEvents = null;
    this._roomEvents = null;
  }
  onOpen = __cb((e) => {
    let t = ClassUtils.getParserAs(e, OpenMessageParser);
    if (t != null) {
      this._roomEvents.send(new OpenMessageComposer(t.stuffId));
    }
  }, "onOpen");
  _ra5515958255664 = __cb((e) => {
    let t = ClassUtils.getParserAs(e, WiredFurniTriggerMessageParser);
    if (t != null) {
      this._roomEvents.wiredCtrl.prepareForUpdate(t.def);
    }
  }, "_ra5515958255664");
  _rc99403502d08a0 = __cb((e) => {
    let t = ClassUtils.getParserAs(e, WiredFurniActionMessageParser);
    if (t != null) {
      this._roomEvents.wiredCtrl.prepareForUpdate(t.def);
    }
  }, "_rc99403502d08a0");
  _r3f59632fc2be84 = __cb((e) => {
    let t = ClassUtils.getParserAs(e, WiredFurniConditionMessageParser);
    if (t != null) {
      this._roomEvents.wiredCtrl.prepareForUpdate(t.def);
    }
  }, "_r3f59632fc2be84");
  _r869b1cd6ca04e9 = __cb((e) => {
    let t = ClassUtils.getParserAs(e, WiredFurniAddonMessageParser);
    if (t != null) {
      this._roomEvents.wiredCtrl.prepareForUpdate(t.def);
    }
  }, "_r869b1cd6ca04e9");
  _re7f6c6c6d7caec = __cb((e) => {
    let t = ClassUtils.getParserAs(e, WiredFurniVariableMessageParser);
    if (t != null) {
      this._roomEvents.wiredCtrl.prepareForUpdate(t.def);
    }
  }, "_re7f6c6c6d7caec");
  _r96f01ae45cb31d = __cb((e) => {
    let t = ClassUtils.getParserAs(e, WiredFurniSelectorMessageParser);
    if (t != null) {
      this._roomEvents.wiredCtrl.prepareForUpdate(t.def);
    }
  }, "_r96f01ae45cb31d");
  onUserObject = __cb((e) => {
    let t = ClassUtils.getParserAs(e, UserObjectMessageParser);
    if (t != null) {
      this._roomEvents.userName = t.name;
    }
  }, "onUserObject");
  onRoomExit = __cb(() => {
    this._roomEvents.wiredCtrl.close();
  }, "onRoomExit");
  onObjectRemove = __cb((e) => {
    let t = ClassUtils.getParserAs(e, ObjectRemoveMessageParser);
    if (t != null) {
      this._roomEvents.wiredCtrl.stuffRemoved(t.id);
    }
  }, "onObjectRemove");
  _r16aa832cceecb1 = __cb((e) => {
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
  }, "_r16aa832cceecb1");
  _r0dfa04d19b76ba = __cb((e) => {
    let t = ClassUtils.getParserAs(e, WiredValidationErrorParser);
    if (t == null) return;
    let habboMap = new HabboMap();
    for (let d of t.parameters ?? []) habboMap.add(d.key, d.value);
    let localizationKey = t.localizationKey ?? "";
    let localizationWithParamMap = this._roomEvents.localization.getLocalizationWithParamMap(
      localizationKey,
      localizationKey,
      habboMap,
    );
    let localization = this._roomEvents.localization.getLocalization("wiredfurni.error.title", "Update failed");
    this._roomEvents.windowManager.alert(localization, localizationWithParamMap, 0, null);
    this._roomEvents.wiredCtrl.onSaveFailure();
  }, "_r0dfa04d19b76ba");
  onSaveSuccess = __cb(() => {
    this._roomEvents.wiredCtrl.onSaveSuccess();
  }, "onSaveSuccess");
  onGuildMemberships = __cb((e) => {
    this._roomEvents.wiredCtrl.onGuildMemberships(e);
  }, "onGuildMemberships");
};
