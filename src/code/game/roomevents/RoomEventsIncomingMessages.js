var RoomEventsIncomingMessages = class {
  static {
    __name(this, "IncomingMessages");
  }
  _roomEvents;
  _messageEvents;
  constructor(roomEvents) {
    this._roomEvents = roomEvents;
    this._messageEvents = [];
    this.addMessageEvent(new OpenEvent((event) => this.onOpen(event)));
    this.addMessageEvent(new WiredFurniTriggerEvent((event) => this.onWiredFurniTrigger(event)));
    this.addMessageEvent(new WiredFurniActionEvent((event) => this.onWiredFurniAction(event)));
    this.addMessageEvent(new WiredFurniConditionEvent((event) => this.onWiredFurniCondition(event)));
    this.addMessageEvent(new WiredFurniAddonEvent((event) => this.onWiredFurniAddon(event)));
    this.addMessageEvent(new WiredFurniVariableEvent((event) => this.onWiredFurniVariable(event)));
    this.addMessageEvent(new WiredFurniSelectorEvent((event) => this.onWiredFurniSelector(event)));
    this.addMessageEvent(new UserObjectEvent((event) => this.onUserObject(event)));
    this.addMessageEvent(new CloseConnectionMessageEvent(this.onRoomExit));
    this.addMessageEvent(new ObjectRemoveMessageEvent((event) => this.onObjectRemove(event)));
    this.addMessageEvent(new WiredRewardResultMessageEvent((event) => this.onWiredRewardResult(event)));
    this.addMessageEvent(new WiredValidationErrorEvent((event) => this.onWiredValidationError(event)));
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
  onOpen = __name((event) => {
    let parser = ClassUtils.getParserAs(event, OpenMessageParser);
    if (parser != null) {
      this._roomEvents.send(new OpenMessageComposer(parser.stuffId));
    }
  }, "onOpen");
  onWiredFurniTrigger = __name((event) => {
    let parser = ClassUtils.getParserAs(event, WiredFurniTriggerMessageParser);
    if (parser != null) {
      this._roomEvents.wiredCtrl.prepareForUpdate(parser.def);
    }
  }, "onWiredFurniTrigger");
  onWiredFurniAction = __name((event) => {
    let parser = ClassUtils.getParserAs(event, WiredFurniActionMessageParser);
    if (parser != null) {
      this._roomEvents.wiredCtrl.prepareForUpdate(parser.def);
    }
  }, "onWiredFurniAction");
  onWiredFurniCondition = __name((event) => {
    let parser = ClassUtils.getParserAs(event, WiredFurniConditionMessageParser);
    if (parser != null) {
      this._roomEvents.wiredCtrl.prepareForUpdate(parser.def);
    }
  }, "onWiredFurniCondition");
  onWiredFurniAddon = __name((event) => {
    let parser = ClassUtils.getParserAs(event, WiredFurniAddonMessageParser);
    if (parser != null) {
      this._roomEvents.wiredCtrl.prepareForUpdate(parser.def);
    }
  }, "onWiredFurniAddon");
  onWiredFurniVariable = __name((event) => {
    let parser = ClassUtils.getParserAs(event, WiredFurniVariableMessageParser);
    if (parser != null) {
      this._roomEvents.wiredCtrl.prepareForUpdate(parser.def);
    }
  }, "onWiredFurniVariable");
  onWiredFurniSelector = __name((event) => {
    let parser = ClassUtils.getParserAs(event, WiredFurniSelectorMessageParser);
    if (parser != null) {
      this._roomEvents.wiredCtrl.prepareForUpdate(parser.def);
    }
  }, "onWiredFurniSelector");
  onUserObject = __name((event) => {
    let parser = ClassUtils.getParserAs(event, UserObjectMessageParser);
    if (parser != null) {
      this._roomEvents.userName = parser.name;
    }
  }, "onUserObject");
  onRoomExit = __name(() => {
    this._roomEvents.wiredCtrl.close();
  }, "onRoomExit");
  onObjectRemove = __name((event) => {
    let parser = ClassUtils.getParserAs(event, ObjectRemoveMessageParser);
    if (parser != null) {
      this._roomEvents.wiredCtrl.stuffRemoved(parser.id);
    }
  }, "onObjectRemove");
  onWiredRewardResult = __name((event) => {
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
  }, "onWiredRewardResult");
  onWiredValidationError = __name((event) => {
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
  }, "onWiredValidationError");
  onSaveSuccess = __name(() => {
    this._roomEvents.wiredCtrl.onSaveSuccess();
  }, "onSaveSuccess");
  onGuildMemberships = __name((event) => {
    this._roomEvents.wiredCtrl.onGuildMemberships(event);
  }, "onGuildMemberships");
};
