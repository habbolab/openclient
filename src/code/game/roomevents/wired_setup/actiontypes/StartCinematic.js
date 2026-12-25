var StartCinematic = class extends DefaultActionType {
  static {
    __name(this, "StartCinematic");
  }
  _permissions;
  _keepRoomSpeechVisible;
  _zoom;
  _duration;
  get code() {
    return ActionTypeCodes.START_CINEMATIC;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  advancedAlwaysVisible() {
    return true;
  }
  userSelectionTitle(selectionIndex) {
    return "wiredfurni.params.cinematic.viewers";
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let textParam = new TextParam(TextParam.MODE_MULTILINE);
    textParam.textColor = wiredStyle.softTextColor;
    this._keepRoomSpeechVisible = presetManager.createCheckboxOption(
      new CheckboxOptionParam(this.l("cinematic.allow_chat")),
      true,
    );
    this._permissions = presetManager.createCheckboxGroup(
      [
        new CheckboxOptionParam(
          this.l("cinematic.allow_skip"),
          4,
          null,
          presetManager.createText(this.l("cinematic.allow_skip.info"), textParam),
        ),
        new CheckboxOptionParam(this.l("cinematic.allow_walking"), 0),
        new CheckboxOptionParam(this.l("cinematic.keep_room_speech_visible"), 1, null, this._keepRoomSpeechVisible),
        new CheckboxOptionParam(this.l("cinematic.allow_zoom"), 2),
        new CheckboxOptionParam(this.l("cinematic.allow_clicking_users"), 5),
        new CheckboxOptionParam(this.l("cinematic.allow_clicking_furni"), 6),
        new CheckboxOptionParam(this.l("cinematic.allow_furniture_interaction"), 3),
      ],
      (optionId, selected) => {
        if (optionId === 1 && !selected) {
          this._keepRoomSpeechVisible.selected = false;
        }
      },
    );
    this._zoom = presetManager.createNamedNumberInput(
      new NumberInputParam(200, 50, 1600, 45, 2),
      this.l("cinematic.initial_zoom"),
    );
    this._duration = presetManager.createNamedNumberInput(
      new NumberInputParam(800, 0, 2e4),
      this.l("cinematic.zoom_duration"),
    );
    wiredUIBuilder.addElements(
      presetManager.createSection(this.l("cinematic.permissions"), this._permissions),
      presetManager.createSection(
        this.l("cinematic.camera"),
        presetManager.createSimpleListView(true, [this._zoom, this._duration]),
      ),
    );
  }
  onEditStart(event) {
    this._permissions.get(0).selected = event.getBoolean(0);
    this._permissions.get(1).selected = event.getBoolean(7);
    this._keepRoomSpeechVisible.selected = this._permissions.get(1).selected && event.getBoolean(1);
    this._permissions.get(2).selected = event.getBoolean(2);
    this._permissions.get(3).selected = event.getBoolean(5);
    this._permissions.get(4).selected = event.getBoolean(6);
    this._permissions.get(5).selected = event.getBoolean(8);
    this._permissions.get(6).selected = event.getBoolean(9);
    this._zoom.value = event.getInt(3);
    this._duration.value = event.getInt(4);
  }
  readIntParamsFromForm() {
    return [
      Number(this._permissions.get(0).selected),
      Number(this._permissions.get(1).selected && this._keepRoomSpeechVisible.selected),
      Number(this._permissions.get(2).selected),
      this._zoom.value,
      this._duration.value,
      Number(this._permissions.get(3).selected),
      Number(this._permissions.get(4).selected),
      Number(this._permissions.get(1).selected),
      Number(this._permissions.get(5).selected),
      Number(this._permissions.get(6).selected),
    ];
  }
};
