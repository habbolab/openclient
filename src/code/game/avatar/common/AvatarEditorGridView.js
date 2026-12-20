var AvatarEditorGridView = class AvatarEditorGridView {
  static {
    __name(this, "AvatarEditorGridView");
  }
  static REMOVE_ITEM = "REMOVE_ITEM";
  static GET_MORE = "GET_MORE";
  static MAX_COLOR_LAYERS = 2;
  _view;
  _model = null;
  _partGrid;
  _paletteGrids;
  _categoryId = "";
  _notification;
  _title;
  constructor(view) {
    this._view = view;
    this._partGrid = this._view.findChildByName("thumbs");
    this._paletteGrids = [this._view.findChildByName("palette0"), this._view.findChildByName("palette1")];
    this._notification = this._view.findChildByName("content_notification");
    this._title = this._view.findChildByName("content_title");
    if (this._notification != null) {
      this._notification.visible = false;
    }
    if (this._title != null) {
      this._title.visible = false;
    }
  }
  dispose() {
    this._partGrid?.dispose();
    this._partGrid = null;
    for (let paletteGrid of this._paletteGrids) paletteGrid?.dispose();
    this._paletteGrids = [];
    this._model = null;
    this._view?.dispose();
    this._view = null;
    this._notification = null;
    this._title = null;
  }
  get window() {
    return this._view == null || this._view.disposed ? null : this._view;
  }
  initFromList(model, categoryId) {
    let categoryData = model.getCategoryData(categoryId);
    if (!(categoryData == null || this._view == null || this._partGrid == null)) {
      this._view.visible = true;
      this._model = model;
      this._categoryId = categoryId;
      this._partGrid.removeGridItems();
      if (categoryData.parts.length === 0) {
        if (this._title != null) {
          this._title.visible = true;
        }
        if (this._notification != null) {
          this._notification.visible = true;
        }
        this.showPalettes(0);
        return;
      }
      if (this._title != null) {
        this._title.visible = false;
      }
      if (this._notification != null) {
        this._notification.visible = false;
      }
      for (let paletteGrid of this._paletteGrids) paletteGrid?.removeGridItems();
      for (let part of categoryData.parts) {
        if (part.view != null) {
          this._partGrid.addGridItem(part.view);
          part.view.addEventListener?.(WindowMouseEvent.CLICK, this.onGridItemClicked);
        }
        if (part.isSelected) {
          this.showPalettes(part.colorLayerCount);
        }
      }
      for (let i = 0; i < AvatarEditorGridView.MAX_COLOR_LAYERS; i++) {
        let palette = categoryData.getPalette(i);
        let grid = this._paletteGrids[i];
        if (!(palette == null || grid == null))
          for (let paletteItem of palette)
            if (paletteItem.view != null) {
              grid.addGridItem(paletteItem.view);
              paletteItem.view.procedure = this.paletteEventProc;
            }
      }
    }
  }
  showPalettes(colorLayerCount) {
    let palette0 = this._view?.findChildByName("palette0");
    let palette1 = this._view?.findChildByName("palette1");
    if (palette0 == null || palette1 == null || this._partGrid == null) return;
    let width = this._partGrid.width;
    let paletteWidth = Math.trunc((this._partGrid.width - 10) / 2);
    if (colorLayerCount <= 0) {
      palette0.visible = false;
      palette1.visible = false;
    } else {
      if (colorLayerCount === 1) {
        palette0.width = width;
        palette0.visible = true;
        palette1.visible = false;
      } else {
        palette0.width = paletteWidth;
        palette1.width = paletteWidth;
        palette1.x = palette0.right + 10;
        palette0.visible = true;
        palette1.visible = true;
      }
    }
  }
  onGridItemClicked = __name((event) => {
    if (this._partGrid == null || this._model == null) return;
    let window = event.window;
    let itemIndex;
    switch (event.target?.name) {
      case AvatarEditorGridView.REMOVE_ITEM:
        itemIndex = this._partGrid.getGridItemIndex(window);
        this._model.selectPart(this._categoryId, itemIndex);
        break;
      case AvatarEditorGridView.GET_MORE:
        this._model.controller.manager.catalog?.openCatalogPage(
          this._model.controller.manager.getProperty("catalog.clothes.page"),
        );
        break;
      default:
        itemIndex = this._partGrid.getGridItemIndex(window);
        this._model.selectPart(this._categoryId, itemIndex);
        break;
    }
  }, "onGridItemClicked");
  paletteEventProc = __name((event) => {
    if (event.type !== WindowMouseEvent.CLICK || this._model == null) return;
    let window = event.window;
    for (let i = 0; i < AvatarEditorGridView.MAX_COLOR_LAYERS; i++) {
      let gridItemIndex = this._paletteGrids[i]?.getGridItemIndex(window) ?? -1;
      if (gridItemIndex > -1) {
        this._model.selectColor(this._categoryId, gridItemIndex, i);
        return;
      }
    }
  }, "paletteEventProc");
};
