var BotGiveHandItem = class BotGiveHandItem extends DefaultBotActionType {
  static {
    __name(this, "BotGiveHandItem");
  }
  static DEFAULT_CODES = [0, 2, 5, 7, 8, 9, 10, 27, 1126, 1127, 1128];
  _botUsageCheckbox = null;
  _botName = null;
  _handItemDropdown = null;
  _captureButton = null;
  _options = [];
  get code() {
    return ActionTypeCodes.BOT_GIVE_HAND_ITEM;
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._botUsageCheckbox = e.createCheckboxGroup(
      [new CheckboxOptionParam(this.l("bot.usage"))],
      this.onBotUsageChange,
    );
    this._botName = e.createTextInput(
      new TextInputParam("", 32, null, -1, null, true, this.loc("wiredfurni.tooltip.bot.name")),
    );
    let a = e.createSimpleListView(true, [this._botUsageCheckbox, this._botName]);
    this._options = this.createOptions(BotGiveHandItem.DEFAULT_CODES);
    this._handItemDropdown = e.createDropdown(
      new DropdownParam(this.loc("wiredfurni.tooltip.bot.handitem"), this._options),
    );
    this._captureButton = e.createButton(this.l("capture.handitem"), this.captureHanditem);
    r.addElements(
      e.createSection(this.l("bot.name"), a),
      e.createSection(this.l("handitem"), e.createSimpleListView(true, [this._handItemDropdown, this._captureButton])),
    );
  }
  onEditStart(e) {
    let t = e.stringParam !== "";
    this._botName.text = e.stringParam;
    this._botUsageCheckbox.get(0).selected = t;
    this._botName.window.visible = t;
    this.setSelectedHandItemByCode(e.intParams[0] ?? 0);
  }
  readStringParamFromForm() {
    return this._botUsageCheckbox.get(0).selected ? this._botName.text : "";
  }
  readIntParamsFromForm() {
    let e = this._handItemDropdown.selectedId;
    return [e === -1 ? 0 : e];
  }
  setSelectedHandItemByCode(e) {
    this.ensureOptionExists(e);
    this._handItemDropdown.selectedId = e;
  }
  onBotUsageChange = __name((e, t) => {
    if (e === 0) {
      this._botName.window.visible = t;
    }
  }, "onBotUsageChange");
  createOptions(e) {
    let t = [];
    for (let r of e) t.push(new ExpandableDropdownOption(r, `\${handitem${r}}`));
    return t;
  }
  ensureOptionExists(e) {
    if (e < 0) return;
    let t = false;
    for (let r of this._options)
      if (r.id === e) {
        t = true;
        break;
      }
    if (!t) {
      this._options.push(new ExpandableDropdownOption(e, `\${handitem${e}}`));
    }
    this._handItemDropdown.reinit(this._options, e);
  }
  captureHanditem = __name(() => {
    let r =
      this.roomEvents.roomEngine
        .getRoomObject(
          this.roomEvents.roomSession.roomId,
          this.roomEvents.roomSession.ownUserRoomId,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
        )
        ?.getModel()
        ?.getNumber(RoomObjectVariableEnum.AVATAR_CARRY_OBJECT) ?? 0;
    this.setSelectedHandItemByCode(r);
  }, "captureHanditem");
};
