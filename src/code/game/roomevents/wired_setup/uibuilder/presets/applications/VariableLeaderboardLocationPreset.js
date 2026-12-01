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
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset() {
    let e = this._presetManager;
    let t = new TextParam(TextParam.MODE_MULTILINE);
    t.textColor = this._presetWiredStyle.softTextColor;
    this._status = e.createText("", t);
    this._tileX = e.createNumberInput(new NumberInputParam(0, -2147483648, 2147483647, 32));
    this._tileY = e.createNumberInput(new NumberInputParam(0, -2147483648, 2147483647, 32));
    this._offsetX = e.createNumberInput(
      new NumberInputParam(
        0,
        VariableLeaderboardConfigCodec.MIN_OFFSET_X,
        VariableLeaderboardConfigCodec.MAX_OFFSET_X,
        32,
      ),
    );
    this._altitude = e.createNumberInput(new NumberInputParam(0, -2147483648, 2147483647, 32));
    this._tileX.onValueChange = this.onCoordinatesChanged;
    this._tileY.onValueChange = this.onCoordinatesChanged;
    this._offsetX.onValueChange = this.onCoordinatesChanged;
    this._altitude.onValueChange = this.onCoordinatesChanged;
    let r = e.createSimpleListView(
      false,
      [
        e.createText("${wiredfurni.params.variable_leaderboard.location.tile}", new TextParam(TextParam.MODE_STRETCH)),
        this._tileX,
        e.createText("-", new TextParam(TextParam.MODE_STRETCH)),
        this._tileY,
        e.createSpacer(0),
        e.createText(
          "${wiredfurni.params.variable_leaderboard.location.offset}",
          new TextParam(TextParam.MODE_STRETCH),
        ),
        this._offsetX,
        e.createText("-", new TextParam(TextParam.MODE_STRETCH)),
        this._altitude,
      ],
      true,
    );
    r.spacing = this._presetWiredStyle.genericVerticalSpacing - 1;
    this._content = e.createSimpleListView(true, [this._status, r]);
  }
  initialize(e, t, r) {
    this._status.text = t
      ? r
        ? "${wiredfurni.params.variable_leaderboard.location.drag_published}"
        : "${wiredfurni.params.variable_leaderboard.location.drag_status}"
      : "${wiredfurni.params.variable_leaderboard.location.unavailable}";
    this.refreshCoordinates(e);
    this._content.disabled = !t;
  }
  beginEdit(e, t, r, a) {
    this.endEdit();
    this._controller = e;
    this._onChange = a;
    this._active =
      this._controller != null && this._controller.beginLocationEdit(t, r, (s) => this.onLocationChanged(s));
    this.initialize(r.location, this._active, t.published);
    if (this._active) {
      this._controller.updateEditDraft(r);
    } else {
      this._controller = null;
      this._onChange = null;
    }
    return this._active;
  }
  updateEditDraft(e) {
    if (this._active && this._controller != null) {
      this._controller.updateEditDraft(e);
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
  onLocationChanged(e) {
    if (!(!this._active || e == null)) {
      if (!this._editingCoordinates) {
        this.refreshCoordinates(e);
      }
      this._onChange?.(e);
    }
  }
  onCoordinatesChanged = __name((e) => {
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
  refreshCoordinates(e) {
    if (e != null) {
      this._tileX.value = e.tileX;
      this._tileY.value = e.tileY;
      this._offsetX.value = e.offsetX;
      this._altitude.value = e.altitude;
    }
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._content.resizeToWidth(e);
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
