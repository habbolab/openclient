var AvatarSaysSomething = class extends DefaultTriggerConf {
  static {
    __name(this, "AvatarSaysSomething");
  }
  _chatInput = null;
  _chatTriggerTypeGroup = null;
  _options = null;
  get code() {
    return TriggerConfCodes.AVATAR_SAYS_SOMETHING;
  }
  get inputMode() {
    return DefaultTriggerConf.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._chatInput = presetManager.createTextInput(
      new TextInputParam("", 1e3, null, -1, null, true, this.loc("wiredfurni.tooltip.chatinput")),
    );
    this._chatTriggerTypeGroup = presetManager.createRadioGroup(
      [
        new RadioButtonParam(0, this.l("chatcontains")),
        new RadioButtonParam(1, this.l("exactmatch")),
        new RadioButtonParam(2, this.l("allmatch")),
      ],
      this.onTriggerTypeChange,
    );
    this._options = presetManager.createCheckboxGroup([
      new CheckboxOptionParam(this.l("chat.hide"), 1),
      new CheckboxOptionParam(this.l("chat.onlyowner"), 0),
    ]);
    wiredUIBuilder.addElements(
      presetManager.createUsageInfoSection("${wiredfurni.params.says_keyword.usage_info}", true),
      presetManager.createSection(this.l("whatissaid"), this._chatInput),
      presetManager.createSection(this.l("chattriggertype"), this._chatTriggerTypeGroup),
      presetManager.createSection(this.l("select_options"), this._options),
    );
  }
  readIntParamsFromForm() {
    return [
      this._options.get(0).selected ? 1 : 0,
      this._chatTriggerTypeGroup.selected,
      this._options.get(1).selected ? 1 : 0,
    ];
  }
  readStringParamFromForm() {
    return this._chatInput.text;
  }
  onEditStart(triggerable) {
    this._chatInput.text = triggerable.stringParam;
    let intParams = triggerable.intParams;
    this._options.get(0).selected = intParams[0] !== 0;
    this._options.get(1).selected = intParams[2] !== 0;
    this._chatTriggerTypeGroup.selected = intParams[1];
    this.onTriggerTypeChange(this._chatTriggerTypeGroup.selected);
  }
  onTriggerTypeChange = __name((triggerType) => {
    RoomEventsUtil.disableSection(this._chatInput.window, triggerType === 2);
  }, "onTriggerTypeChange");
};
