var __yGr = Object.defineProperty;
var __cb = __name((target, value) => __yGr(target, "name", { value, configurable: true }), "__name");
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
    this.addMessageEvent(new WiredFurniTriggerEvent((event) => this._ra5515958255664(event)));
    this.addMessageEvent(new WiredFurniActionEvent((event) => this._rc99403502d08a0(event)));
    this.addMessageEvent(new WiredFurniConditionEvent((event) => this._r3f59632fc2be84(event)));
    this.addMessageEvent(new WiredFurniAddonEvent((event) => this._r869b1cd6ca04e9(event)));
    this.addMessageEvent(new WiredFurniVariableEvent((event) => this._re7f6c6c6d7caec(event)));
    this.addMessageEvent(new WiredFurniSelectorEvent((event) => this._r96f01ae45cb31d(event)));
    this.addMessageEvent(new UserObjectEvent((event) => this.onUserObject(event)));
    this.addMessageEvent(new CloseConnectionMessageEvent(this.onRoomExit));
    this.addMessageEvent(new ObjectRemoveMessageEvent((event) => this.onObjectRemove(event)));
    this.addMessageEvent(new WiredRewardResultMessageEvent((event) => this._r16aa832cceecb1(event)));
    this.addMessageEvent(new WiredValidationErrorEvent((event) => this._r0dfa04d19b76ba(event)));
    this.addMessageEvent(new WiredSaveSuccessEvent(this.onSaveSuccess));
    this.addMessageEvent(new GuildMembershipsMessageEvent((event) => this.onGuildMemberships(event)));
  }
  get disposed() {
    return this._roomEvents == null;
  }
  addMessageEvent(messageEvent) {
    this._messageEvents?.push(this._roomEvents.communication.addHabboConnectionMessageEvent(messageEvent));
  }
  dispose() {
    if (this.disposed) return;
    let communication = this._roomEvents.communication;
    if (this._messageEvents != null)
      for (let messageEvent of this._messageEvents) communication.removeHabboConnectionMessageEvent(messageEvent);
    this._messageEvents = null;
    this._roomEvents = null;
  }
  onOpen = __cb((event) => {
    let parser = ClassUtils.getParserAs(event, OpenMessageParser);
    if (parser != null) {
      this._roomEvents.send(new OpenMessageComposer(parser.stuffId));
    }
  }, "onOpen");
  _ra5515958255664 = __cb((event) => {
    let parser = ClassUtils.getParserAs(event, WiredFurniTriggerMessageParser);
    if (parser != null) {
      this._roomEvents.wiredCtrl.prepareForUpdate(parser.def);
    }
  }, "_ra5515958255664");
  _rc99403502d08a0 = __cb((event) => {
    let parser = ClassUtils.getParserAs(event, WiredFurniActionMessageParser);
    if (parser != null) {
      this._roomEvents.wiredCtrl.prepareForUpdate(parser.def);
    }
  }, "_rc99403502d08a0");
  _r3f59632fc2be84 = __cb((event) => {
    let parser = ClassUtils.getParserAs(event, WiredFurniConditionMessageParser);
    if (parser != null) {
      this._roomEvents.wiredCtrl.prepareForUpdate(parser.def);
    }
  }, "_r3f59632fc2be84");
  _r869b1cd6ca04e9 = __cb((event) => {
    let parser = ClassUtils.getParserAs(event, WiredFurniAddonMessageParser);
    if (parser != null) {
      this._roomEvents.wiredCtrl.prepareForUpdate(parser.def);
    }
  }, "_r869b1cd6ca04e9");
  _re7f6c6c6d7caec = __cb((event) => {
    let parser = ClassUtils.getParserAs(event, WiredFurniVariableMessageParser);
    if (parser != null) {
      this._roomEvents.wiredCtrl.prepareForUpdate(parser.def);
    }
  }, "_re7f6c6c6d7caec");
  _r96f01ae45cb31d = __cb((event) => {
    let parser = ClassUtils.getParserAs(event, WiredFurniSelectorMessageParser);
    if (parser != null) {
      this._roomEvents.wiredCtrl.prepareForUpdate(parser.def);
    }
  }, "_r96f01ae45cb31d");
  onUserObject = __cb((event) => {
    let parser = ClassUtils.getParserAs(event, UserObjectMessageParser);
    if (parser != null) {
      this._roomEvents.userName = parser.name;
    }
  }, "onUserObject");
  onRoomExit = __cb(() => {
    this._roomEvents.wiredCtrl.close();
  }, "onRoomExit");
  onObjectRemove = __cb((event) => {
    let parser = ClassUtils.getParserAs(event, ObjectRemoveMessageParser);
    if (parser != null) {
      this._roomEvents.wiredCtrl.stuffRemoved(parser.id);
    }
  }, "onObjectRemove");
  _r16aa832cceecb1 = __cb((event) => {
    let parser = ClassUtils.getParserAs(event, WiredRewardResultMessageParser);
    if (parser != null) {
      if (parser.reason === WiredRewardResultMessageEvent.PRODUCT_DONATED_CODE) {
        this._roomEvents.windowManager.alert(
          this._roomEvents.localization.getLocalization("wiredfurni.rewardsuccess.title"),
          this._roomEvents.localization.getLocalization("wiredfurni.rewardsuccess.body"),
          0,
          null,
        );
        return;
      }
      if (parser.reason === WiredRewardResultMessageEvent.BADGE_DONATED_CODE) {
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
        this._roomEvents.localization.getLocalization(`wiredfurni.rewardfailed.reason.${parser.reason}`),
        0,
        null,
      );
    }
  }, "_r16aa832cceecb1");
  _r0dfa04d19b76ba = __cb((event) => {
    let parser = ClassUtils.getParserAs(event, WiredValidationErrorParser);
    if (parser == null) return;
    let habboMap = new HabboMap();
    for (let parameter of parser.parameters ?? []) habboMap.add(parameter.key, parameter.value);
    let localizationKey = parser.localizationKey ?? "";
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
  onGuildMemberships = __cb((event) => {
    this._roomEvents.wiredCtrl.onGuildMemberships(event);
  }, "onGuildMemberships");
};
