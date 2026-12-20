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
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._botUsageCheckbox = presetManager.createCheckboxGroup(
      [new CheckboxOptionParam(this.l("bot.usage"))],
      this.onBotUsageChange,
    );
    this._botName = presetManager.createTextInput(
      new TextInputParam("", 32, null, -1, null, true, this.loc("wiredfurni.tooltip.bot.name")),
    );
    let simpleListView = presetManager.createSimpleListView(true, [this._botUsageCheckbox, this._botName]);
    this._options = this.createOptions(BotGiveHandItem.DEFAULT_CODES);
    this._handItemDropdown = presetManager.createDropdown(
      new DropdownParam(this.loc("wiredfurni.tooltip.bot.handitem"), this._options),
    );
    this._captureButton = presetManager.createButton(this.l("capture.handitem"), this.captureHanditem);
    wiredUIBuilder.addElements(
      presetManager.createSection(this.l("bot.name"), simpleListView),
      presetManager.createSection(
        this.l("handitem"),
        presetManager.createSimpleListView(true, [this._handItemDropdown, this._captureButton]),
      ),
    );
  }
  onEditStart(triggerable) {
    let hasBotName = triggerable.stringParam !== "";
    this._botName.text = triggerable.stringParam;
    this._botUsageCheckbox.get(0).selected = hasBotName;
    this._botName.window.visible = hasBotName;
    this.setSelectedHandItemByCode(triggerable.intParams[0] ?? 0);
  }
  readStringParamFromForm() {
    return this._botUsageCheckbox.get(0).selected ? this._botName.text : "";
  }
  readIntParamsFromForm() {
    let selectedId = this._handItemDropdown.selectedId;
    return [selectedId === -1 ? 0 : selectedId];
  }
  setSelectedHandItemByCode(handItemCode) {
    this.ensureOptionExists(handItemCode);
    this._handItemDropdown.selectedId = handItemCode;
  }
  onBotUsageChange = __name((optionIndex, selected) => {
    if (optionIndex === 0) {
      this._botName.window.visible = selected;
    }
  }, "onBotUsageChange");
  createOptions(codes) {
    let options = [];
    for (let code of codes) options.push(new ExpandableDropdownOption(code, `\${handitem${code}}`));
    return options;
  }
  ensureOptionExists(handItemCode) {
    if (handItemCode < 0) return;
    let found = false;
    for (let option of this._options)
      if (option.id === handItemCode) {
        found = true;
        break;
      }
    if (!found) {
      this._options.push(new ExpandableDropdownOption(handItemCode, `\${handitem${handItemCode}}`));
    }
    this._handItemDropdown.reinit(this._options, handItemCode);
  }
  captureHanditem = __name(() => {
    let number =
      this.roomEvents.roomEngine
        .getRoomObject(
          this.roomEvents.roomSession.roomId,
          this.roomEvents.roomSession.ownUserRoomId,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
        )
        ?.getModel()
        ?.getNumber(RoomObjectVariableEnum.AVATAR_CARRY_OBJECT) ?? 0;
    this.setSelectedHandItemByCode(number);
  }, "captureHanditem");
};
