var WiredMenuInspectionTab = class WiredMenuInspectionTab extends WiredMenuDefaultTab {
  static {
    __name(this, "WiredMenuInspectionTab");
  }
  static POLL_VARIABLES_MS = 500;
  static STATE_NOTHING = 0;
  static STATE_FETCHING_HOLDING_VARIABLES = 1;
  static STATE_AWAITING_VARIABLES = 2;
  static STATE_DISPLAYING = 3;
  static VARIABLES_COLUMN_VARIABLE = "variable";
  static VARIABLES_COLUMN_VALUE = "value";
  _variableValuesTableView;
  _typePicker;
  _holderPreviewer;
  _state = WiredMenuInspectionTab.STATE_NOTHING;
  _lastDataRequestTime = 0;
  _variablesById = Object.create(null);
  _data = null;
  _previousDataType = -1;
  _previousObjectId = 0;
  _highlightingForFurni = -1;
  _highlighter;
  _removedVariable = -1;
  _newVariablePicker;
  constructor(wiredMenuController, t) {
    super(wiredMenuController, t);
    this._highlighter = new VariableHoldersHighlighter(wiredMenuController.roomEvents);
    this._variableValuesTableView = new TableView(wiredMenuController.windowManager, this.variableValuesTableContainer);
    this._typePicker = new VariableTypePicker(this.typePickerContainer, this.onSelectVariableType);
    this._holderPreviewer = new VariableHolderPreviewer(this.previewContainer, wiredMenuController);
    this.createVariableValuesTable();
    this.createCreateVariableBubble();
    this.updateTableUI();
    this.updatePreviewUI();
    this.addMessageEvent(new WiredVariablesForObjectEvent((event) => this.onWiredVariablesForObject(event)));
    this.addMessageEvent(new WiredMenuErrorEvent((event) => this.onWiredMenuError(event)));
    this.highlightWiredButton.addEventListener(WindowMouseEvent.CLICK, this.onHighlightWiredsClicked);
    this.deleteVariableButton.addEventListener(WindowMouseEvent.CLICK, this.onDeleteVariableClicked);
    this.addVariableButton.addEventListener(WindowMouseEvent.CLICK, this.onAddVariableClicked);
    this.createVariableButton.addEventListener(WindowMouseEvent.CLICK, this.onCreateVariableClicked);
    t.procedure = this.windowProcedure;
  }
  startViewing() {
    super.startViewing();
    this.maybePollNewVariables(false);
  }
  stopViewing() {
    super.stopViewing();
    this.clearHighlights();
    this.createVariableBubble.visible = false;
  }
  dispose() {
    if (!this.disposed) {
      this.controller?.variablesSynchronizer?.removeListener(this.onAllVariables);
      this._typePicker.dispose();
      this._variableValuesTableView.dispose();
      this._state = WiredMenuInspectionTab.STATE_NOTHING;
      this._variablesById = Object.create(null);
      this._data = null;
      this._holderPreviewer.dispose();
      this._highlighter.dispose();
      super.dispose();
    }
  }
  update(e) {
    if (!this.isViewing) return;
    this._typePicker.update(e);
    let timer = getTimer();
    if (this._lastDataRequestTime < timer - WiredMenuInspectionTab.POLL_VARIABLES_MS && this.isDataReady()) {
      this.maybePollNewVariables();
    }
    this._highlighter.update(e);
  }
  inspectFurni(e, t = false) {
    if (
      !this.isViewing ||
      (this.pinCheckbox.isSelected && this._state === WiredMenuInspectionTab.STATE_DISPLAYING && !t)
    )
      return;
    if (t) {
      this.pinCheckbox.select();
    }
    let r = this._typePicker.selectedType === WiredObjectInspectionData.INSPECTION_TYPE_FURNI;
    if (t && !r) {
      this._typePicker.selectedType = WiredObjectInspectionData.INSPECTION_TYPE_FURNI;
      this.updatePreviewUI();
    } else if (!r) return;
    if (this._typePicker.selectedType === WiredObjectInspectionData.INSPECTION_TYPE_FURNI) {
      if (
        this._data != null &&
        this._data.type === WiredObjectInspectionData.INSPECTION_TYPE_FURNI &&
        this._data.objectId === e
      )
        return;
      this._state = WiredMenuInspectionTab.STATE_FETCHING_HOLDING_VARIABLES;
      this.updateLoadingState();
      this.requestVariablesForObject(WiredObjectInspectionData.INSPECTION_TYPE_FURNI, e);
    }
  }
  inspectUser(e, t = false) {
    if (
      !this.isViewing ||
      (this.pinCheckbox.isSelected && this._state === WiredMenuInspectionTab.STATE_DISPLAYING && !t)
    )
      return;
    if (t) {
      this.pinCheckbox.select();
    }
    let r = this._typePicker.selectedType === WiredObjectInspectionData.INSPECTION_TYPE_USER;
    if (t && !r) {
      this._typePicker.selectedType = WiredObjectInspectionData.INSPECTION_TYPE_USER;
      this.updatePreviewUI();
    } else if (!r) return;
    if (this._typePicker.selectedType === WiredObjectInspectionData.INSPECTION_TYPE_USER) {
      if (
        this._data != null &&
        this._data.type === WiredObjectInspectionData.INSPECTION_TYPE_USER &&
        this._data.userIndex === e
      )
        return;
      this._state = WiredMenuInspectionTab.STATE_FETCHING_HOLDING_VARIABLES;
      this.updateLoadingState();
      this.requestVariablesForObject(WiredObjectInspectionData.INSPECTION_TYPE_USER, e);
    }
  }
  isDataReady() {
    return (
      this._state === WiredMenuInspectionTab.STATE_NOTHING || this._state === WiredMenuInspectionTab.STATE_DISPLAYING
    );
  }
  createVariableValuesTable() {
    this._variableValuesTableView.initialize([
      new TableColumn(
        WiredMenuInspectionTab.VARIABLES_COLUMN_VARIABLE,
        this.loc("wiredmenu.inspection.variables.variable"),
        0.65,
        TextFieldAutoSize.LEFT,
      ),
      new TableColumn(
        WiredMenuInspectionTab.VARIABLES_COLUMN_VALUE,
        this.loc("wiredmenu.inspection.variables.value"),
        0.35,
        TextFieldAutoSize.RIGHT,
      ),
    ]);
    this._variableValuesTableView.onCellEditCallback = this.onCellEdit;
    this._variableValuesTableView.onRowSelectedCallback = this.onRowSelected;
  }
  createCreateVariableBubble() {
    let layout = this.controller.roomEvents.wiredCtrl.presetManager.createLayout("search_tree_dropdown");
    this.variablePickerContainer.addChild(layout);
    this._newVariablePicker = new NewVariablePicker(
      this.controller.roomEvents,
      layout,
      this.variableFilter,
      this.onChangeCreateVariable,
    );
    this._newVariablePicker.width = this.variablePickerContainer.width;
    this.createVariableBubble.visible = false;
  }
  maybePollNewVariables(e = true) {
    if (this._state === WiredMenuInspectionTab.STATE_DISPLAYING) {
      if (!e) {
        this._state = WiredMenuInspectionTab.STATE_FETCHING_HOLDING_VARIABLES;
        this.updateLoadingState();
      }
      this.requestVariablesForObject(this._data.type, this.getObjectIdForType());
    }
  }
  getObjectIdForType() {
    return this._data.type === WiredObjectInspectionData.INSPECTION_TYPE_USER
      ? this._data.userIndex
      : this._data.type === WiredObjectInspectionData.INSPECTION_TYPE_FURNI
        ? this._data.objectId
        : 0;
  }
  clearDataAndState() {
    this._state = WiredMenuInspectionTab.STATE_NOTHING;
    let data = this._data;
    this._data = null;
    this.onDataChanged(data, null);
    this.updateTableUI();
  }
  onCellEdit = __name((e, t, r) => {
    if (t !== WiredMenuInspectionTab.VARIABLES_COLUMN_VALUE) return;
    let a = e;
    let variable = a?.variable;
    if (
      a == null ||
      variable == null ||
      !this.controller.hasWritePermission ||
      !variable.hasValue ||
      !variable.canWriteValue
    )
      return;
    let intFromString = RoomEventsUtil.getIntFromString(r, -2147483648, true);
    if (intFromString !== -2147483648) {
      this.controller.send(
        new WiredSetObjectVariableValueMessageComposer(
          variable.variableTarget,
          this.getObjectIdForType(),
          variable.variableId,
          intFromString,
          WiredSetObjectVariableValueMessageComposer.ACTION_SET_VALUE,
        ),
      );
    }
  }, "onCellEdit");
  onAddVariableClicked = __name((e) => {
    if (this.createVariableBubble.visible) {
      this.createVariableBubble.visible = false;
    } else {
      this.controller.variablesSynchronizer.getAllVariables(this.initializeCreateVariableBubble, true);
    }
  }, "onAddVariableClicked");
  windowProcedure = __name((e, t) => {
    if (
      e.type === WindowMouseEvent.CLICK &&
      this.createVariableBubble.visible &&
      t.name !== "add_var_btn" &&
      !this.createVariableBubble.windowIsChild(t)
    ) {
      this.createVariableBubble.visible = false;
    }
  }, "windowProcedure");
  initializeCreateVariableBubble = __name((e) => {
    this._newVariablePicker.init(new VariableList(e), "", this._typePicker.selectedType);
    RoomEventsUtil.disableSection(this.createVariableButton, true);
    this.createVariableBubble.visible = true;
  }, "initializeCreateVariableBubble");
  onDeleteVariableClicked = __name((e) => {
    if (this._data == null) return;
    let selected = this._variableValuesTableView.selected;
    if (selected == null) return;
    let variable = selected.variable;
    if (!(!this.controller.hasWritePermission || !variable.canCreateAndDelete)) {
      this._removedVariable = this._variableValuesTableView.getIndexOfObject(selected);
      this.controller.send(
        new WiredSetObjectVariableValueMessageComposer(
          variable.variableTarget,
          this.getObjectIdForType(),
          variable.variableId,
          0,
          WiredSetObjectVariableValueMessageComposer.ACTION_DELETE,
        ),
      );
    }
  }, "onDeleteVariableClicked");
  onCreateVariableClicked = __name((e) => {
    if (this._data == null) return;
    let selected = this._newVariablePicker.selected;
    if (selected == null) return;
    this._newVariablePicker.finalize();
    let r = 0;
    if (selected.hasValue) {
      r = Number(this.valueInput.text) | 0;
    }
    this.controller.send(
      new WiredSetObjectVariableValueMessageComposer(
        selected.variableTarget,
        this.getObjectIdForType(),
        selected.variableId,
        r,
        WiredSetObjectVariableValueMessageComposer.ACTION_CREATE,
      ),
    );
    this.createVariableBubble.visible = false;
    this.valueInput.text = "0";
  }, "onCreateVariableClicked");
  onWiredVariablesForObject(wiredVariablesForObjectEvent) {
    if (
      this._state !== WiredMenuInspectionTab.STATE_FETCHING_HOLDING_VARIABLES &&
      this._state !== WiredMenuInspectionTab.STATE_DISPLAYING
    )
      return;
    let data = wiredVariablesForObjectEvent.getParser().data;
    if (data == null || data.type !== this._typePicker.selectedType) return;
    let data2 = this._data;
    this._data = data;
    this.onDataChanged(data2, this._data);
    this._state = WiredMenuInspectionTab.STATE_AWAITING_VARIABLES;
    if (!this.controller.variablesSynchronizer.getAllVariables(this.onAllVariables, !this.allVariablesAvailable)) {
      this.updateLoadingState();
    }
  }
  onWiredMenuError(wiredMenuErrorEvent) {
    let t = ClassUtils.getParserAs(wiredMenuErrorEvent, WiredMenuErrorMessageParser);
    if (
      t != null &&
      t.errorCode === WiredMenuErrorMessageParser.ERROR_OBJECT_NOT_FOUND &&
      this._state !== WiredMenuInspectionTab.STATE_DISPLAYING
    ) {
      this.clearDataAndState();
      this.updatePreviewUI();
      this.updateLoadingState();
    }
  }
  get allVariablesAvailable() {
    for (let e of this._data.variableValues.getKeys()) if (!(e in this._variablesById)) return false;
    return true;
  }
  updatePreviewUI() {
    let e = this._typePicker.selectedType === VariableExtraSourceTypes.GLOBAL_SOURCE;
    RoomEventsUtil.disableSection(this.pinContainer, e);
    let t = this._typePicker.selectedType === WiredObjectInspectionData.INSPECTION_TYPE_FURNI;
    let r = this._typePicker.selectedType === WiredObjectInspectionData.INSPECTION_TYPE_USER;
    RoomEventsUtil.disableSection(
      this.highlightWiredButton,
      this._data == null ||
        this._data.type !== WiredObjectInspectionData.INSPECTION_TYPE_FURNI ||
        this._data.configuredInWireds == null ||
        this._data.configuredInWireds.length === 0,
    );
    this.highlightWiredButton.visible = t;
    if (e) {
      this._holderPreviewer.setGlobalPlaceholder();
      return;
    }
    if (!t && !r) {
      this._holderPreviewer.clearPreviewer();
      return;
    }
    if (this._state === WiredMenuInspectionTab.STATE_NOTHING) {
      if (t) {
        this._holderPreviewer.setFurniInstructions();
      } else {
        if (r) {
          this._holderPreviewer.setUserInstructions();
        }
      }
    } else {
      if (this._state === WiredMenuInspectionTab.STATE_DISPLAYING) {
        if (t) {
          this._holderPreviewer.setFurniByObjectId(this._data.objectId);
        } else {
          if (r) {
            this._holderPreviewer.setPreviewByUserIndex(this._data.userIndex);
          }
        }
      }
    }
  }
  onHighlightWiredsClicked = __name((e) => {
    this._highlighter.clear();
    if (
      this._highlightingForFurni === -1 &&
      this._data != null &&
      this._data.configuredInWireds != null &&
      this._data.configuredInWireds.length > 0
    ) {
      for (let t of this._data.configuredInWireds) this._highlighter.highlightObject(t, null);
      this._highlightingForFurni = this._data.objectId;
    } else this._highlightingForFurni = -1;
  }, "onHighlightWiredsClicked");
  onDataChanged(e, t) {
    if (t == null) {
      this.clearHighlights();
    }
    if (
      t != null &&
      this._highlightingForFurni !== -1 &&
      (t.type !== WiredObjectInspectionData.INSPECTION_TYPE_FURNI || t.objectId !== this._highlightingForFurni)
    ) {
      this.clearHighlights();
    }
    if (e == null || t == null || e.type !== t.type || e.objectId !== t.objectId || e.userIndex !== t.userIndex) {
      this.createVariableBubble.visible = false;
    }
  }
  clearHighlights() {
    this._highlighter.clear();
    this._highlightingForFurni = -1;
  }
  updateTableUI() {
    if (this._state === WiredMenuInspectionTab.STATE_NOTHING) {
      this._variableValuesTableView.clear();
      RoomEventsUtil.disableSection(this.variableValuesTableContainer);
    } else if (this._state === WiredMenuInspectionTab.STATE_DISPLAYING) {
      if (!this.variableValuesTableContainer.isEnabled()) {
        RoomEventsUtil.disableSection(this.variableValuesTableContainer, false);
      }
      let variableValues = this._data.variableValues;
      let t = [];
      for (let s of variableValues.getKeys()) {
        let o = this._variablesById[s];
        if (o != null) {
          t.push(o);
        }
      }
      RoomEventsUtil.sortVariables(t);
      let r = this.getObjectIdForType() === this._previousObjectId && this._data.type === this._previousDataType;
      let a = [];
      for (let s of t)
        if (!s.isInvisible) {
          a.push(
            new VariableValueTableObject(
              s,
              variableValues.getValue(s.variableId),
              this.controller.hasWritePermission,
              r,
              this.localization,
            ),
          );
        }
      this._variableValuesTableView.setObjects(a);
      this._previousObjectId = this.getObjectIdForType();
      this._previousDataType = this._data.type;
    }
    this.updateButtonsUI();
  }
  updateButtonsUI() {
    let e = false;
    let t = false;
    if (this.controller.hasWritePermission) {
      let selected = this._variableValuesTableView.selected;
      if (this._data != null && this._data.type !== VariableExtraSourceTypes.GLOBAL_SOURCE) {
        if (selected != null && selected.variable != null && selected.variable.canCreateAndDelete) {
          e = true;
        }
        t = true;
      }
    }
    RoomEventsUtil.disableSection(this.deleteVariableButton, !e);
    RoomEventsUtil.disableSection(this.addVariableButton, !t);
  }
  onRowSelected = __name((e) => {
    this.updateButtonsUI();
    if (e == null && this._removedVariable !== -1) {
      let objectByIndex = this._variableValuesTableView.getObjectByIndex(this._removedVariable);
      this._variableValuesTableView.trySelect(objectByIndex);
      this._removedVariable = -1;
    }
  }, "onRowSelected");
  onAllVariables = __name((e) => {
    this._variablesById = Object.create(null);
    for (let t of e) this._variablesById[t.variableId] = t;
    if (this._state === WiredMenuInspectionTab.STATE_AWAITING_VARIABLES) {
      this._state = WiredMenuInspectionTab.STATE_DISPLAYING;
      this.updateTableUI();
      this.updateLoadingState();
      this.updatePreviewUI();
    }
  }, "onAllVariables");
  onSelectVariableType = __name((e) => {
    this.clearDataAndState();
    this.initializeInterface();
    if (e === VariableExtraSourceTypes.GLOBAL_SOURCE) {
      this._state = WiredMenuInspectionTab.STATE_FETCHING_HOLDING_VARIABLES;
      this.requestVariablesForObject(e, 0);
      this.updateLoadingState();
    }
    this.updatePreviewUI();
    this.updateButtonsUI();
  }, "onSelectVariableType");
  requestVariablesForObject(e, t) {
    this._lastDataRequestTime = getTimer();
    this.controller.send(new WiredGetVariablesForObjectMessageComposer(e, t));
  }
  onChangeCreateVariable = __name((e) => {
    RoomEventsUtil.disableSection(this.valueSettingContainer, e != null && !e.hasValue);
    RoomEventsUtil.disableSection(this.createVariableButton, e == null);
  }, "onChangeCreateVariable");
  variableFilter = __name(
    (e) => e.canCreateAndDelete && (this._data == null || !this._data.variableValues.hasKey(e.variableId)),
    "variableFilter",
  );
  get variableValuesTableContainer() {
    return this.container.findChildByName("variable_values_table_container");
  }
  get typePickerContainer() {
    return this.container.findChildByName("type_picker_container");
  }
  get previewContainer() {
    return this.container.findChildByName("preview_container");
  }
  get pinContainer() {
    return this.container.findChildByName("pin_option_container");
  }
  get pinCheckbox() {
    return this.container.findChildByName("pin_checkbox");
  }
  get highlightWiredButton() {
    return this.container.findChildByName("highlight_wired_btn");
  }
  get deleteVariableButton() {
    return this.container.findChildByName("delete_var_btn");
  }
  get addVariableButton() {
    return this.container.findChildByName("add_var_btn");
  }
  get createVariableBubble() {
    return this.container.findChildByName("create_var_bubble");
  }
  get variablePickerContainer() {
    return this.createVariableBubble.findChildByName("var_picker_container");
  }
  get valueInput() {
    return this.createVariableBubble.findChildByName("value_input");
  }
  get createVariableButton() {
    return this.createVariableBubble.findChildByName("create_var_btn");
  }
  get valueSettingContainer() {
    return this.createVariableBubble.findChildByName("value_setting");
  }
};
