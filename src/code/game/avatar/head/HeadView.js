var HeadView = class extends CategoryBaseView {
  static {
    __name(this, "HeadView");
  }
  constructor(model) {
    super(model);
  }
  init() {
    if (this._window == null) {
      this._window = this._model?.controller.view.getCategoryContainer(AvatarEditorFigureCategory.HEAD);
      if (this._window != null) {
        this._window.visible = false;
        this._window.procedure = this.windowEventProc;
      }
    }
    this._isInitialized = true;
    if (this._model != null && this._currentCategoryId === "") {
      this._model.switchCategory(AvatarFigurePartType.HAIR);
    }
  }
  switchCategory(currentCategoryId) {
    if (!(this._window == null || this._window.disposed)) {
      switch (
        (this.inactivateTab(this._currentTabName),
        (currentCategoryId = currentCategoryId === "" ? this._currentCategoryId : currentCategoryId),
        currentCategoryId)
      ) {
        case AvatarFigurePartType.HAIR:
          this._currentTabName = "tab_hair";
          break;
        case AvatarFigurePartType.HEAD_ACCESSORY:
          this._currentTabName = "tab_hat";
          break;
        case AvatarFigurePartType.HEAD_ACCESSORY_EXTRA:
          this._currentTabName = "tab_accessories";
          break;
        case AvatarFigurePartType.EYE_ACCESSORY:
          this._currentTabName = "tab_eyewear";
          break;
        case AvatarFigurePartType.FACE_ACCESSORY:
          this._currentTabName = "tab_masks";
          break;
        default:
          throw new Error(`[HeadView] Unknown item category: "${currentCategoryId}"`);
      }
      this._currentCategoryId = currentCategoryId;
      this.activateTab(this._currentTabName);
      if (!this._isInitialized) {
        this.init();
      }
      this.updateGridView(currentCategoryId);
    }
  }
  windowEventProc = __name((event, target) => {
    if (event.type === WindowMouseEvent.CLICK)
      switch (target.name) {
        case "tab_hair":
          this.switchCategory(AvatarFigurePartType.HAIR);
          break;
        case "tab_hat":
          this.switchCategory(AvatarFigurePartType.HEAD_ACCESSORY);
          break;
        case "tab_accessories":
          this.switchCategory(AvatarFigurePartType.HEAD_ACCESSORY_EXTRA);
          break;
        case "tab_eyewear":
          this.switchCategory(AvatarFigurePartType.EYE_ACCESSORY);
          break;
        case "tab_masks":
          this.switchCategory(AvatarFigurePartType.FACE_ACCESSORY);
          break;
      }
    else if (event.type === WindowMouseEvent.OVER) {
      if (["tab_hair", "tab_hat", "tab_accessories", "tab_eyewear", "tab_masks"].includes(target.name)) {
        this.activateTab(target.name);
      }
    } else {
      if (
        event.type === WindowMouseEvent.OUT &&
        ["tab_hair", "tab_hat", "tab_accessories", "tab_eyewear", "tab_masks"].includes(target.name) &&
        this._currentTabName !== target.name
      ) {
        this.inactivateTab(target.name);
      }
    }
  }, "windowEventProc");
};
