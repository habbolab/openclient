var VariableManagementDetailView = class VariableManagementDetailView {
  constructor(controller, windowManager) {
    this._controller = controller;
    this._windowManager = windowManager;
    this._window = this._windowManager.buildFromXML(
      this._controller.assets.getAssetByName("variables_management_detail_xml").content,
      VariableManagementDetailView.DESKTOP_WINDOW_LAYER,
    );
    this._loadingIcon = new LoadingIcon();
    this._variableValuesTableView = new TableView(this._windowManager, this.variableValuesTableContainer);
    this._holderPreviewer = new PermanentVariableHolderPreviewer(
      this.previewWindow,
      this._controller.roomEvents.wiredMenu,
    );
    this.createVariableValuesTable();
    this.createCreateVariableBubble();
    this.refreshButton.addEventListener(WindowMouseEvent.CLICK, this.onRefreshClick);
    this.closeButton.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    this.deleteVariableButton.addEventListener(WindowMouseEvent.CLICK, this.onDeleteVariableClicked);
    this.addVariableButton.addEventListener(WindowMouseEvent.CLICK, this.onAddVariableClicked);
    this.createVariableButton.addEventListener(WindowMouseEvent.CLICK, this.onCreateVariableClicked);
    this._window.procedure = this.windowProcedure;
    this.hide();
  }
  static {
    __name(this, "VariableManagementDetailView");
  }
  static DESKTOP_WINDOW_LAYER = 1;
  static VARIABLES_COLUMN_VARIABLE = "variable";
  static VARIABLES_COLUMN_VALUE = "value";
  _disposed = false;
  _loadingIcon;
  _window;
  _variableValuesTableView;
  _newVariablePicker = null;
  _holderPreviewer;
  get disposed() {
    return this._disposed;
  }
  hide() {
    if (!this.isShowing()) return;
    let desktop = this._windowManager.getDesktop(VariableManagementDetailView.DESKTOP_WINDOW_LAYER);
    desktop?.removeChild(this._window);
  }
  show() {
    if (this.isShowing()) return;
    let desktop = this._windowManager.getDesktop(VariableManagementDetailView.DESKTOP_WINDOW_LAYER);
    if (desktop != null) {
      desktop.addChild(this._window);
      this._window.center();
    }
  }
  isShowing() {
    return this._window.parent != null;
  }
  displayNewData() {
    if (this._controller.data != null) {
      this.updateTableviewUI();
      this.updatePreviewUI();
      this.updateInfoBoxUI();
      this.updateButtonsUI();
      this._loadingIcon.setVisible(this.loadingIconWindow, false);
      this._variableValuesTableView.scrollToTop();
      this._window.activate();
    }
  }
  dispose() {
    if (!this._disposed) {
      this.refreshButton.removeEventListener(WindowMouseEvent.CLICK, this.onRefreshClick);
      this.closeButton.removeEventListener(WindowMouseEvent.CLICK, this.onClose);
      this.deleteVariableButton.removeEventListener(WindowMouseEvent.CLICK, this.onDeleteVariableClicked);
      this.addVariableButton.removeEventListener(WindowMouseEvent.CLICK, this.onAddVariableClicked);
      this.createVariableButton.removeEventListener(WindowMouseEvent.CLICK, this.onCreateVariableClicked);
      this._newVariablePicker?.dispose();
      this._newVariablePicker = null;
      this._loadingIcon?.dispose();
      this._loadingIcon = null;
      this._variableValuesTableView?.dispose();
      this._variableValuesTableView = null;
      this._window?.dispose();
      this._window = null;
      this._holderPreviewer?.dispose();
      this._holderPreviewer = null;
      this._controller = null;
      this._windowManager = null;
      this._disposed = true;
    }
  }
  createVariableValuesTable() {
    let columns = [
      new TableColumn(
        VariableManagementDetailView.VARIABLES_COLUMN_VARIABLE,
        this._controller.localizationManager.getLocalization("wiredmenu.inspection.variables.variable"),
        0.65,
        TextFieldAutoSize.LEFT,
      ),
      new TableColumn(
        VariableManagementDetailView.VARIABLES_COLUMN_VALUE,
        this._controller.localizationManager.getLocalization("wiredmenu.inspection.variables.value"),
        0.35,
        TextFieldAutoSize.RIGHT,
      ),
    ];
    this._variableValuesTableView.initialize(columns);
    this._variableValuesTableView.onCellEditCallback = this.onCellEdit;
    this._variableValuesTableView.onRowSelectedCallback = this.onRowSelected;
  }
  createCreateVariableBubble() {
    let roomEvents = this._controller.roomEvents;
    let layout = roomEvents.wiredCtrl.presetManager.createLayout("search_tree_dropdown");
    this.variablePickerContainer.addChild(layout);
    this._newVariablePicker = new NewVariablePicker(
      roomEvents,
      layout,
      this.variableFilter,
      this.onChangeCreateVariable,
    );
    this._newVariablePicker.width = this.variablePickerContainer.width;
    this.createVariableBubble.visible = false;
  }
  onRefreshClick = __name((event) => {
    let data = this._controller.data;
    this._controller.send(new WiredGetUserPermanentVariablesComposer(data.entityType, data.entityId));
    this._loadingIcon.setVisible(this.loadingIconWindow, true);
  }, "onRefreshClick");
  onClose = __name((event) => {
    this.hide();
  }, "onClose");
  onCellEdit = __name((tableObject, columnId, valueText) => {
    if (columnId !== VariableManagementDetailView.VARIABLES_COLUMN_VALUE) return;
    let valueTableObject = tableObject;
    let variable = valueTableObject?.variable;
    if (
      valueTableObject == null ||
      variable == null ||
      !this.hasWritePermission ||
      !variable.hasValue ||
      !variable.canWriteValue
    )
      return;
    let data = this._controller.data;
    let intFromString = RoomEventsUtil.getIntFromString(valueText, -2147483648, true);
    if (intFromString !== -2147483648) {
      this._controller.send(
        new WiredSetUserPermanentVariableComposer(
          data.entityType,
          data.entityId,
          variable.variableId,
          intFromString,
          WiredSetObjectVariableValueMessageComposer.ACTION_SET_VALUE,
        ),
      );
      this._loadingIcon.setVisible(this.loadingIconWindow, true);
    }
  }, "onCellEdit");
  get hasWritePermission() {
    return this._controller.roomEvents.wiredMenu.hasWritePermission;
  }
  onAddVariableClicked = __name((event) => {
    if (this.createVariableBubble.visible) {
      this.createVariableBubble.visible = false;
    } else {
      this._controller.roomEvents.variablesSynchronizer.getAllVariables(this.initializeCreateVariableBubble, true);
    }
  }, "onAddVariableClicked");
  windowProcedure = __name((event, target) => {
    if (
      event.type === WindowMouseEvent.CLICK &&
      this.createVariableBubble.visible &&
      target.name !== "add_var_btn" &&
      !this.createVariableBubble.windowIsChild(target)
    ) {
      this.createVariableBubble.visible = false;
    }
  }, "windowProcedure");
  initializeCreateVariableBubble = __name((variables) => {
    this._newVariablePicker.init(new VariableList(variables), "", 1);
    RoomEventsUtil.disableSection(this.createVariableButton, true);
    this.createVariableBubble.visible = true;
  }, "initializeCreateVariableBubble");
  onDeleteVariableClicked = __name((event) => {
    if (this._controller.data == null) return;
    let selected = this._variableValuesTableView.selected;
    if (selected == null) return;
    let variable = selected.variable;
    if (!this.hasWritePermission || !variable.canCreateAndDelete) return;
    let data = this._controller.data;
    this._controller.send(
      new WiredSetUserPermanentVariableComposer(
        data.entityType,
        data.entityId,
        variable.variableId,
        0,
        WiredSetObjectVariableValueMessageComposer.ACTION_DELETE,
      ),
    );
    this._loadingIcon.setVisible(this.loadingIconWindow, true);
  }, "onDeleteVariableClicked");
  onCreateVariableClicked = __name((event) => {
    if (this._controller.data == null) return;
    let selected = this._newVariablePicker.selected;
    if (selected == null) return;
    this._newVariablePicker.finalize();
    let value = 0;
    if (selected.hasValue) {
      value = Number(this.valueInput.text) | 0;
    }
    let data = this._controller.data;
    this._controller.send(
      new WiredSetUserPermanentVariableComposer(
        data.entityType,
        data.entityId,
        selected.variableId,
        value,
        WiredSetObjectVariableValueMessageComposer.ACTION_CREATE,
      ),
    );
    this._loadingIcon.setVisible(this.loadingIconWindow, true);
    this.createVariableBubble.visible = false;
    this.valueInput.text = "0";
  }, "onCreateVariableClicked");
  onRowSelected = __name((tableObject) => {
    this.updateButtonsUI();
  }, "onRowSelected");
  onChangeCreateVariable = __name((variable) => {
    RoomEventsUtil.disableSection(this.valueSettingContainer, variable != null && !variable.hasValue);
    RoomEventsUtil.disableSection(this.createVariableButton, variable == null);
  }, "onChangeCreateVariable");
  variableFilter = __name((variable) => {
    let data = this._controller.data;
    return (
      variable.canCreateAndDelete &&
      (data == null || !data.variableIds.has(variable.variableId)) &&
      variable.isPersisted
    );
  }, "variableFilter");
  updateButtonsUI() {
    let canDelete = false;
    let canAdd = false;
    if (this.hasWritePermission) {
      let selected = this._variableValuesTableView.selected;
      if (selected != null && selected.variable != null && selected.variable.canCreateAndDelete) {
        canDelete = true;
      }
      canAdd = true;
    }
    RoomEventsUtil.disableSection(this.deleteVariableButton, !canDelete);
    RoomEventsUtil.disableSection(this.addVariableButton, !canAdd);
  }
  updatePreviewUI() {
    let data = this._controller.data;
    if (data == null) {
      this._holderPreviewer.clearPreviewer();
      return;
    }
    if (data.entityType === RoomObjectTypeEnum.OBJECT_TYPE_PET) {
      this._holderPreviewer.setPetPreview(data.entityFigure);
    } else {
      this._holderPreviewer.setUserPreview(data.entityFigure, data.entityId);
    }
  }
  updateInfoBoxUI() {
    let data = this._controller.data;
    if (data == null) {
      this.infoBoxText.text = "";
      return;
    }
    if (data.entityType === RoomObjectTypeEnum.OBJECT_TYPE_USER) {
      this.infoBoxText.text = this._controller.localizationManager.getLocalizationWithParams(
        "wiredmenu.variable_management_detail.info.user",
        "",
        "name",
        data.entityName,
        "id",
        String(data.entityId),
      );
    } else {
      if (data.entityType === RoomObjectTypeEnum.OBJECT_TYPE_PET) {
        this.infoBoxText.text = this._controller.localizationManager.getLocalizationWithParams(
          "wiredmenu.variable_management_detail.info.pet",
          "",
          "name",
          data.entityName,
          "id",
          String(data.entityId),
          "owner_name",
          data.ownerName,
          "owner_id",
          String(data.ownerId),
        );
      } else {
        if (data.entityType === RoomObjectTypeEnum.OBJECT_TYPE_RENTABLE_BOT) {
          this.infoBoxText.text = this._controller.localizationManager.getLocalizationWithParams(
            "wiredmenu.variable_management_detail.info.bot",
            "",
            "name",
            data.entityName,
            "id",
            String(data.entityId),
            "owner_name",
            data.ownerName,
            "owner_id",
            String(data.ownerId),
          );
        }
      }
    }
  }
  updateTableviewUI() {
    let data = this._controller.data;
    let variables = [];
    let habboMap = new HabboMap();
    for (let storageEntry of data.variableStorage) {
      let variable = this._controller.variablesById[storageEntry.variableId];
      if (variable != null) {
        variables.push(variable);
        habboMap.add(variable.variableId, storageEntry.value);
      }
    }
    RoomEventsUtil.sortVariables(variables);
    let tableObjects = [];
    for (let variable of variables) {
      if (variable.isInvisible) continue;
      let canModify = this.hasWritePermission && variable.hasValue && variable.canWriteValue;
      tableObjects.push(
        new VariableValueTableObject(
          variable,
          habboMap.getValue(variable.variableId),
          canModify,
          false,
          this._controller.localizationManager,
        ),
      );
    }
    this._variableValuesTableView.setObjects(tableObjects);
  }
  get closeButton() {
    return this._window.findChildByName("header_button_close");
  }
  get refreshButton() {
    return this._window.findChildByName("refresh_btn");
  }
  get loadingIconWindow() {
    return this._window.findChildByName("searching_icon");
  }
  get previewWindow() {
    return this._window.findChildByName("info_box");
  }
  get infoBoxText() {
    return this._window.findChildByName("info_box_text");
  }
  get variableValuesTableContainer() {
    return this._window.findChildByName("variable_values_table_container");
  }
  get deleteVariableButton() {
    return this._window.findChildByName("delete_var_btn");
  }
  get addVariableButton() {
    return this._window.findChildByName("add_var_btn");
  }
  get createVariableBubble() {
    return this._window.findChildByName("create_var_bubble");
  }
  get variablePickerContainer() {
    return this.createVariableBubble.findChildByName("var_picker_container");
  }
  get valueInputBorder() {
    return this.createVariableBubble.findChildByName("value_input_border");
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
