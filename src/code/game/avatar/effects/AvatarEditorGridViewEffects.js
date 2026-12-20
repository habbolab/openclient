var AvatarEditorGridViewEffects = class {
  static {
    __name(this, "AvatarEditorGridViewEffects");
  }
  _view;
  _firstView = true;
  _model = null;
  _categoryId = "";
  _partGrid;
  _effectItems = [];
  _notification;
  _title;
  constructor(view) {
    this._view = view;
    this._partGrid = this._view.findChildByName("thumbs");
    this._notification = this._view.findChildByName("content_notification");
    this._title = this._view.findChildByName("content_title");
  }
  dispose() {
    this._partGrid?.dispose();
    this._partGrid = null;
    this._model = null;
    this._view?.dispose();
    this._view = null;
    this._notification = null;
    this._title = null;
    this._effectItems = [];
  }
  get window() {
    return this._view;
  }
  initFromList(model, categoryId) {
    this._model = model;
    this._categoryId = categoryId;
    if (this._view == null || this._partGrid == null) return;
    this._view.visible = true;
    let effects = model.effects;
    this._partGrid.removeGridItems();
    this._effectItems = [];
    if (effects.length === 0) {
      if (this._title != null) {
        this._title.visible = true;
      }
      if (this._notification != null) {
        this._notification.visible = true;
      }
    } else {
      if (this._notification != null) {
        this._notification.visible = false;
      }
      if (this._title != null) {
        this._title.visible = false;
      }
      let manager = model.controller.manager;
      this.addGridItem(new AvatarEditorGridItemEffect(null, manager.windowManager, manager.assets));
      for (let effect of effects)
        this.addGridItem(new AvatarEditorGridItemEffect(effect, manager.windowManager, manager.assets));
    }
    this.showPalettes(0);
    this._firstView = false;
  }
  showPalettes(e) {
    let childByName = this._view?.findChildByName("palette0");
    let childByName2 = this._view?.findChildByName("palette1");
    if (childByName != null) {
      childByName.visible = false;
    }
    if (childByName2 != null) {
      childByName2.visible = false;
    }
  }
  updateSelection_(index, isSelected) {
    if (index >= 0 && index < this._effectItems.length) {
      this._effectItems[index].selected = isSelected;
    }
  }
  getGridIndex(effectType) {
    for (let i = 0; i < this._effectItems.length; i++) if (this._effectItems[i].effectType === effectType) return i;
    return -1;
  }
  addGridItem(avatarEditorGridItemEffect) {
    avatarEditorGridItemEffect.window.procedure = this.partEventProc;
    this._effectItems.push(avatarEditorGridItemEffect);
    this._partGrid?.addGridItem(avatarEditorGridItemEffect.window);
  }
  partEventProc = __name((event) => {
    if (event.type !== WindowMouseEvent.DOWN || this._partGrid == null || this._model == null) return;
    let gridItemIndex = this._partGrid.getGridItemIndex(event.window);
    this._model.selectPart(this._categoryId, gridItemIndex);
  }, "partEventProc");
};
