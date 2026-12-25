var WiredUIDialogEditorPreset = class extends AbstractWiredUIEditorPreset {
  static {
    __name(this, "WiredUIDialogEditorPreset");
  }
  _container;
  _preview;
  _data;
  _editableFields = [];
  _addSecondaryButton;
  _removeButton;
  _isRemoveButtonHovered = false;
  _editable = true;
  setupPreset() {
    this._container = this._presetManager.createLayout("container_view");
    this._container.procedure = (event, target) => {
      if (event instanceof WindowEvent && event.type === WindowMouseEvent.DOWN)
        for (let field of this._editableFields)
          if (!field.isEditInputWindow(target)) {
            field.finishEditing();
          }
    };
    this._preview = new WiredUIDialogBaseView(this._roomEvents);
    this._preview.initialize();
    let window = this._preview.window;
    window.setParamFlag(WindowParam.WINDOW_PARAM_MOUSE_DRAGGING_TARGET, false);
    window.findChildByName("titlebar").setParamFlag(WindowParam.WINDOW_PARAM_MOUSE_DRAGGING_TRIGGER, false);
    window.visible = true;
    this._container.addChild(window);
    this._container.width = window.width;
    this._container.height = window.height;
    let createField = __name(
      (target, fieldKey, maxLength, multiline = false) =>
        new WiredUIEditableField(
          this._roomEvents,
          this._presetManager,
          window,
          target,
          fieldKey,
          maxLength,
          multiline,
          () => this.finishEditing(),
          (key, value) => {
            this._data[key] = value;
            this.refresh();
          },
          this.updateRemoveButtonVisibility,
        ),
      "field",
    );
    this._editableFields = [
      createField(this._preview.messageTitle, "title", 80),
      createField(window.findChildByName("body_scroll"), "body", 2e3, true),
      createField(window.findChildByName("single_button"), "primaryButtonLabel", 40),
      createField(window.findChildByName("primary_button"), "primaryButtonLabel", 40),
      createField(window.findChildByName("secondary_button"), "secondaryButtonLabel", 40),
    ];
    this._addSecondaryButton = this._presetManager.createButton("+", () => this.setSecondaryButtonVisible(true));
    this._addSecondaryButton.resizeToWidth(26);
    this._addSecondaryButton.window.toolTipCaption = "${wired.ui.editor.add_button}";
    window.addChild(this._addSecondaryButton.window);
    let tradeRequirementRule = this._presetWiredStyle.createTradeRequirementRule();
    this._removeButton = tradeRequirementRule.findChildByName("close_rule_region").clone();
    tradeRequirementRule.dispose();
    this._removeButton.name = "remove_secondary_button";
    this._removeButton.mouseThreshold = 0;
    this._removeButton.toolTipCaption = "${wired.ui.editor.remove_button}";
    this._removeButton.addEventListener(WindowMouseEvent.CLICK, this.onRemove);
    this._removeButton.addEventListener(WindowMouseEvent.OVER, this.onRemoveButtonHover);
    this._removeButton.addEventListener(WindowMouseEvent.OUT, this.onRemoveButtonHover);
    window.addChild(this._removeButton);
  }
  show(configuration) {
    this.finishEditing(false);
    this._data = new WiredUIConfiguration();
    let { furniId, type, title, body, primaryButtonLabel, secondaryButtonLabel, showSecondaryButton } = configuration;
    Object.assign(this._data, {
      furniId,
      type,
      title,
      body,
      primaryButtonLabel,
      secondaryButtonLabel,
      showSecondaryButton,
    });
    this._isRemoveButtonHovered = false;
    this.refresh();
  }
  refresh() {
    let data = this._data;
    let window = this._preview.window;
    let showAddButton = this._editable && data.type === WiredUIConfiguration.WARNING && !data.showSecondaryButton;
    this._preview.render(
      data,
      showAddButton ? window.content.width - 2 * (26 + this._addSecondaryButton.window.width) : 0,
    );
    if (!data.body) {
      window.findChildByName("body").text = "${wired.ui.editor.empty_body}";
    }
    let [editableFields, editableFields2, editableFields3, primaryButtonField, secondaryButtonField] =
      this._editableFields;
    editableFields.update(data.title, true);
    editableFields2.update(data.body, true);
    editableFields3.update(data.primaryButtonLabel, !data.showSecondaryButton);
    primaryButtonField.update(data.primaryButtonLabel, data.showSecondaryButton);
    secondaryButtonField.update(data.secondaryButtonLabel, data.showSecondaryButton);
    editableFields3.region.toolTipCaption = primaryButtonField.region.toolTipCaption = this._editable
      ? data.inputPrefix + ".primary"
      : "";
    secondaryButtonField.region.toolTipCaption = this._editable ? data.inputPrefix + ".secondary" : "";
    this._addSecondaryButton.visible = showAddButton;
    this._addSecondaryButton.window.x = window.content.x + window.findChildByName("secondary_button").x;
    this._addSecondaryButton.window.y = editableFields3.region.y;
    this._removeButton.x = secondaryButtonField.region.right - this._removeButton.width;
    this._removeButton.y = secondaryButtonField.region.y - 6;
    this.updateRemoveButtonVisibility();
  }
  finishEditing(commit = true) {
    for (let field of this._editableFields) field.finishEditing(commit);
  }
  getWiredConfiguration() {
    this.finishEditing();
    return this._data;
  }
  set editable(editable) {
    this.finishEditing();
    this._editable = editable;
    for (let field of this._editableFields) field.editable = editable;
    if (this._data) {
      this.refresh();
    }
  }
  setSecondaryButtonVisible(showSecondaryButton) {
    if (this._editable) {
      this.finishEditing();
      this._data.showSecondaryButton = showSecondaryButton;
      if (!showSecondaryButton) {
        this._isRemoveButtonHovered = false;
      }
      this.refresh();
    }
  }
  onRemove = __name(() => this.setSecondaryButtonVisible(false), "onRemove");
  onRemoveButtonHover = __name((event) => {
    this._isRemoveButtonHovered = event instanceof WindowMouseEvent && event.type === WindowMouseEvent.OVER;
    this.updateRemoveButtonVisibility();
  }, "onRemoveButtonHover");
  updateRemoveButtonVisibility = __name((event) => {
    if (this._data) {
      if (event?.type === WindowMouseEvent.OUT && event.related && this._removeButton.windowIsChild(event.related)) {
        this._isRemoveButtonHovered = true;
      }
      this._removeButton.visible =
        this._editable &&
        this._data.type === WiredUIConfiguration.WARNING &&
        this._data.showSecondaryButton &&
        (this._editableFields[4].hovered || this._isRemoveButtonHovered);
    }
  }, "updateRemoveButtonVisibility");
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._container.width = width;
    this._preview.window.x = Math.floor((width - this._preview.window.width) / 2);
    if (this._data) {
      this.refresh();
    }
  }
  get window() {
    return this._container;
  }
  dispose() {
    if (!this.disposed) {
      this._container.procedure = null;
      for (let field of this._editableFields) field.dispose();
      this._removeButton.removeEventListener(WindowMouseEvent.CLICK, this.onRemove);
      this._removeButton.removeEventListener(WindowMouseEvent.OVER, this.onRemoveButtonHover);
      this._removeButton.removeEventListener(WindowMouseEvent.OUT, this.onRemoveButtonHover);
      this._addSecondaryButton.dispose();
      this._preview.dispose();
      this._container.dispose();
      super.dispose();
    }
  }
};
