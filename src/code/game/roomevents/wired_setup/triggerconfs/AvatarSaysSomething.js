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
  buildInputs(e, t, r) {
    this._chatInput = e.createTextInput(
      new TextInputParam("", 1e3, null, -1, null, true, this.loc("wiredfurni.tooltip.chatinput")),
    );
    this._chatTriggerTypeGroup = e.createRadioGroup(
      [
        new RadioButtonParam(0, this.l("chatcontains")),
        new RadioButtonParam(1, this.l("exactmatch")),
        new RadioButtonParam(2, this.l("allmatch")),
      ],
      this.onTriggerTypeChange,
    );
    this._options = e.createCheckboxGroup([
      new CheckboxOptionParam(this.l("chat.hide"), 1),
      new CheckboxOptionParam(this.l("chat.onlyowner"), 0),
    ]);
    r.addElements(
      e.createUsageInfoSection("${wiredfurni.params.says_keyword.usage_info}", true),
      e.createSection(this.l("whatissaid"), this._chatInput),
      e.createSection(this.l("chattriggertype"), this._chatTriggerTypeGroup),
      e.createSection(this.l("select_options"), this._options),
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
  onEditStart(e) {
    this._chatInput.text = e.stringParam;
    let t = e.intParams;
    this._options.get(0).selected = t[0] !== 0;
    this._options.get(1).selected = t[2] !== 0;
    this._chatTriggerTypeGroup.selected = t[1];
    this.onTriggerTypeChange(this._chatTriggerTypeGroup.selected);
  }
  onTriggerTypeChange = __name((e) => {
    RoomEventsUtil.disableSection(this._chatInput.window, e === 2);
  }, "onTriggerTypeChange");
};
