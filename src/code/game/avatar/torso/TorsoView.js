var TorsoView = class extends CategoryBaseView {
  static {
    __name(this, "TorsoView");
  }
  constructor(torsoModel) {
    super(torsoModel);
  }
  init() {
    if (this._window == null) {
      this._window = this._model?.controller.view.getCategoryContainer(AvatarEditorFigureCategory.TORSO);
      if (this._window != null) {
        this._window.visible = false;
        this._window.procedure = this.windowEventProc;
      }
    }
    this._isInitialized = true;
    if (this._model != null && this._currentCategoryId === "") {
      this._model.switchCategory(AvatarFigurePartType.CHEST);
    }
  }
  switchCategory(currentCategoryId) {
    if (!(this._window == null || this._window.disposed)) {
      switch (
        ((currentCategoryId = currentCategoryId === "" ? this._currentCategoryId : currentCategoryId),
        this.inactivateTab(this._currentTabName),
        currentCategoryId)
      ) {
        case AvatarFigurePartType.CHEST:
          this._currentTabName = "tab_shirt";
          break;
        case AvatarFigurePartType.COAT_CHEST:
          this._currentTabName = "tab_jacket";
          break;
        case AvatarFigurePartType.CHEST_PRINT:
          this._currentTabName = "tab_prints";
          break;
        case AvatarFigurePartType.CHEST_ACCESSORY:
          this._currentTabName = "tab_accessories";
          break;
        default:
          throw new Error(`[TorsoView] Unknown item category: "${currentCategoryId}"`);
      }
      this._currentCategoryId = currentCategoryId;
      this.activateTab(this._currentTabName);
      if (!this._isInitialized) {
        this.init();
      }
      this.updateGridView(this._currentCategoryId);
    }
  }
  windowEventProc = __name((event, target) => {
    if (event.type === WindowMouseEvent.CLICK)
      switch (target.name) {
        case "tab_jacket":
          this.switchCategory(AvatarFigurePartType.COAT_CHEST);
          break;
        case "tab_shirt":
          this.switchCategory(AvatarFigurePartType.CHEST);
          break;
        case "tab_accessories":
          this.switchCategory(AvatarFigurePartType.CHEST_ACCESSORY);
          break;
        case "tab_prints":
          this.switchCategory(AvatarFigurePartType.CHEST_PRINT);
          break;
      }
    else if (event.type === WindowMouseEvent.OVER) {
      if (["tab_jacket", "tab_prints", "tab_shirt", "tab_accessories"].includes(target.name)) {
        this.activateTab(target.name);
      }
    } else {
      if (
        event.type === WindowMouseEvent.OUT &&
        ["tab_jacket", "tab_prints", "tab_shirt", "tab_accessories"].includes(target.name) &&
        this._currentTabName !== target.name
      ) {
        this.inactivateTab(target.name);
      }
    }
  }, "windowEventProc");
};
