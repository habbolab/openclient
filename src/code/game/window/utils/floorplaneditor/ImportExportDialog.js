var ImportExportDialog = class {
  constructor(bcFloorPlanEditor, layout) {
    this._bcFloorPlanEditor = bcFloorPlanEditor;
    this._layout = layout;
  }
  static {
    __name(this, "ImportExportDialog");
  }
  _window = null;
  set visible(visible) {
    if (this._window == null) {
      this._window = this._bcFloorPlanEditor.windowManager.buildFromXML(this._layout);
      this._window.center();
      this._window.procedure = this.windowProcedure;
    }
    if (visible) {
      this._window.visible = true;
      let childByName = this._window.findChildByName("data");
      if (childByName != null) {
        childByName.caption = this._bcFloorPlanEditor.floorPlanCache.getData();
      }
      if (
        this._bcFloorPlanEditor.bcSecondsLeft > 0 ||
        this._bcFloorPlanEditor.windowManager.sessionDataManager?.hasSecurity(SecurityLevelEnum.EMPLOYEE)
      ) {
        this._window.findChildByName("save")?.enable();
      } else {
        this._window.findChildByName("save")?.disable();
      }
      this._window.activate();
    } else this._window.visible = false;
  }
  get visible() {
    return this._window?.visible ?? false;
  }
  windowProcedure = __name((windowEvent, windowModel) => {
    if (!(windowEvent.type !== WindowMouseEvent.CLICK || this._window == null))
      switch (windowModel.name) {
        case "header_button_close":
          this.visible = false;
          break;
        case "revert": {
          let childByName = this._window.findChildByName("data");
          if (childByName != null) {
            childByName.caption = this._bcFloorPlanEditor.lastReceivedFloorPlan;
          }
          break;
        }
        case "save": {
          let caption = this._window.findChildByName("data")?.caption ?? "";
          this._bcFloorPlanEditor.windowManager.communication?.connection?.send(
            new UpdateFloorPropertiesMessageComposer(
              caption,
              this._bcFloorPlanEditor.floorPlanCache.entryPoint.x,
              this._bcFloorPlanEditor.floorPlanCache.entryPoint.y,
              this._bcFloorPlanEditor.floorPlanCache.entryPointDir,
              BCFloorPlanEditor.getThicknessSettingBySelectionIndex(this._bcFloorPlanEditor.wallThickness),
              BCFloorPlanEditor.getThicknessSettingBySelectionIndex(this._bcFloorPlanEditor.floorThickness),
            ),
          );
          break;
        }
      }
  }, "windowProcedure");
};
