var VariableLeaderboardLocationPreset = class extends WiredUIPreset {
  static {
    __name(this, "VariableLeaderboardLocationPreset");
  }
  _status;
  _tileX;
  _tileY;
  _offsetX;
  _altitude;
  _content;
  _controller = null;
  _onChange = null;
  _active = false;
  _editingCoordinates = false;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset() {
    let presetManager = this._presetManager;
    let textParam = new TextParam(TextParam.MODE_MULTILINE);
    textParam.textColor = this._presetWiredStyle.softTextColor;
    this._status = presetManager.createText("", textParam);
    this._tileX = presetManager.createNumberInput(new NumberInputParam(0, -2147483648, 2147483647, 32));
    this._tileY = presetManager.createNumberInput(new NumberInputParam(0, -2147483648, 2147483647, 32));
    this._offsetX = presetManager.createNumberInput(
      new NumberInputParam(
        0,
        VariableLeaderboardConfigCodec.MIN_OFFSET_X,
        VariableLeaderboardConfigCodec.MAX_OFFSET_X,
        32,
      ),
    );
    this._altitude = presetManager.createNumberInput(new NumberInputParam(0, -2147483648, 2147483647, 32));
    this._tileX.onValueChange = this.onCoordinatesChanged;
    this._tileY.onValueChange = this.onCoordinatesChanged;
    this._offsetX.onValueChange = this.onCoordinatesChanged;
    this._altitude.onValueChange = this.onCoordinatesChanged;
    let simpleListView = presetManager.createSimpleListView(
      false,
      [
        presetManager.createText(
          "${wiredfurni.params.variable_leaderboard.location.tile}",
          new TextParam(TextParam.MODE_STRETCH),
        ),
        this._tileX,
        presetManager.createText("-", new TextParam(TextParam.MODE_STRETCH)),
        this._tileY,
        presetManager.createSpacer(0),
        presetManager.createText(
          "${wiredfurni.params.variable_leaderboard.location.offset}",
          new TextParam(TextParam.MODE_STRETCH),
        ),
        this._offsetX,
        presetManager.createText("-", new TextParam(TextParam.MODE_STRETCH)),
        this._altitude,
      ],
      true,
    );
    simpleListView.spacing = this._presetWiredStyle.genericVerticalSpacing - 1;
    this._content = presetManager.createSimpleListView(true, [this._status, simpleListView]);
  }
  initialize(variableLeaderboardLocationData, available, published) {
    this._status.text = available
      ? published
        ? "${wiredfurni.params.variable_leaderboard.location.drag_published}"
        : "${wiredfurni.params.variable_leaderboard.location.drag_status}"
      : "${wiredfurni.params.variable_leaderboard.location.unavailable}";
    this.refreshCoordinates(variableLeaderboardLocationData);
    this._content.disabled = !available;
  }
  beginEdit(controller, variableLeaderboardContext, variableLeaderboardConfig, onChange) {
    this.endEdit();
    this._controller = controller;
    this._onChange = onChange;
    this._active =
      this._controller != null &&
      this._controller.beginLocationEdit(variableLeaderboardContext, variableLeaderboardConfig, (event) =>
        this.onLocationChanged(event),
      );
    this.initialize(variableLeaderboardConfig.location, this._active, variableLeaderboardContext.published);
    if (this._active) {
      this._controller.updateEditDraft(variableLeaderboardConfig);
    } else {
      this._controller = null;
      this._onChange = null;
    }
    return this._active;
  }
  updateEditDraft(variableLeaderboardConfig) {
    if (this._active && this._controller != null) {
      this._controller.updateEditDraft(variableLeaderboardConfig);
    }
  }
  endEdit() {
    if (this._active && this._controller != null) {
      this._controller.endLocationEdit();
    }
    this._controller = null;
    this._onChange = null;
    this._active = false;
  }
  onLocationChanged(variableLeaderboardLocationData) {
    if (!(!this._active || variableLeaderboardLocationData == null)) {
      if (!this._editingCoordinates) {
        this.refreshCoordinates(variableLeaderboardLocationData);
      }
      this._onChange?.(variableLeaderboardLocationData);
    }
  }
  onCoordinatesChanged = __name((event) => {
    if (this._active) {
      this._editingCoordinates = true;
      this._controller.updateDraggedLocation(
        new VariableLeaderboardLocationData(
          this._tileX.value,
          this._tileY.value,
          this._offsetX.value,
          this._altitude.value,
        ),
      );
      this._editingCoordinates = false;
    }
  }, "onCoordinatesChanged");
  refreshCoordinates(variableLeaderboardLocationData) {
    if (variableLeaderboardLocationData != null) {
      this._tileX.value = variableLeaderboardLocationData.tileX;
      this._tileY.value = variableLeaderboardLocationData.tileY;
      this._offsetX.value = variableLeaderboardLocationData.offsetX;
      this._altitude.value = variableLeaderboardLocationData.altitude;
    }
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._content.resizeToWidth(width);
  }
  get window() {
    return this._content.window;
  }
  get childPresets() {
    return [this._content];
  }
  dispose() {
    if (!this.disposed) {
      this.endEdit();
      this._tileX.onValueChange =
        this._tileY.onValueChange =
        this._offsetX.onValueChange =
        this._altitude.onValueChange =
          null;
      super.dispose();
      this._status = this._tileX = this._tileY = this._offsetX = this._altitude = this._content = null;
    }
  }
};
