var LegsView = class extends CategoryBaseView {
  static {
    __name(this, "LegsView");
  }
  constructor(model) {
    super(model);
  }
  init() {
    if (this._window == null) {
      this._window = this._model?.controller.view.getCategoryContainer(AvatarEditorFigureCategory.LEGS);
      if (this._window != null) {
        this._window.visible = false;
        this._window.procedure = this.windowEventProc;
      }
    }
    this._isInitialized = true;
    if (this._model != null && this._currentCategoryId === "") {
      this._model.switchCategory(AvatarFigurePartType.LEGS);
    }
  }
  switchCategory(currentCategoryId) {
    if (!(this._window == null || this._window.disposed)) {
      switch (
        ((currentCategoryId = currentCategoryId === "" ? this._currentCategoryId : currentCategoryId),
        this.inactivateTab(this._currentTabName),
        currentCategoryId)
      ) {
        case AvatarFigurePartType.LEGS:
          this._currentTabName = "tab_pants";
          break;
        case AvatarFigurePartType.SHOES:
          this._currentTabName = "tab_shoes";
          break;
        case AvatarFigurePartType.WAIST_ACCESSORY:
          this._currentTabName = "tab_belts";
          break;
        default:
          throw new Error(`[LegsView] Unknown item category: "${currentCategoryId}"`);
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
        case "tab_pants":
          this.switchCategory(AvatarFigurePartType.LEGS);
          break;
        case "tab_shoes":
          this.switchCategory(AvatarFigurePartType.SHOES);
          break;
        case "tab_belts":
          this.switchCategory(AvatarFigurePartType.WAIST_ACCESSORY);
          break;
      }
    else if (event.type === WindowMouseEvent.OVER) {
      if (["tab_pants", "tab_shoes", "tab_belts"].includes(target.name)) {
        this.activateTab(target.name);
      }
    } else {
      if (
        event.type === WindowMouseEvent.OUT &&
        ["tab_pants", "tab_shoes", "tab_belts"].includes(target.name) &&
        this._currentTabName !== target.name
      ) {
        this.inactivateTab(target.name);
      }
    }
  }, "windowEventProc");
};
