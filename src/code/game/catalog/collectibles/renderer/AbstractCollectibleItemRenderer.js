var AbstractCollectibleItemRenderer = class {
  constructor(controller, item, clickTarget) {
    this._controller = controller;
    this._item = item;
    this._clickTarget = clickTarget;
    this._clickTarget?.addEventListener(WindowMouseEvent.CLICK, (event) => this.onClick(event));
    this._clickTarget?.addEventListener(WindowMouseEvent.OVER, this.onOver);
    this._clickTarget?.addEventListener(WindowMouseEvent.OUT, this.onOut);
    this._previewer = new CollectibleProductPreviewer(
      this.bitmapWindow,
      this.badgeImageWindow,
      this.petImageWindow,
      this.unknownImageWindow,
    );
    this._controller.previewIcon(this._item, this._previewer);
  }
  static {
    __name(this, "AbstractCollectibleItemRenderer");
  }
  _previewer;
  _active = false;
  _hovered = false;
  refreshVisuals() {
    this.updateVisuals();
    this.updateColoring();
  }
  updateVisuals() {}
  activate() {
    this._active = true;
    this.updateColoring();
  }
  deactivate() {
    this._active = false;
    this.updateColoring();
  }
  dispose() {
    this._previewer.dispose();
    this._clickTarget?.dispose();
    this._clickTarget = null;
  }
  get disposed() {
    return this._clickTarget == null;
  }
  get renderableItem() {
    return this._item;
  }
  get container() {
    return this._clickTarget;
  }
  onClick(windowMouseEvent) {}
  get isComplete() {
    return this._item.amount > 0;
  }
  incompleteColoring() {
    return {
      active: { background: 15132390, outline: 16777215 },
      hovered: { background: 14409183, outline: 16119544 },
      normal: { background: 13159891, outline: 9412017 },
    };
  }
  completeColoring() {
    return {
      active: { background: 14872032, outline: 16777215 },
      hovered: { background: 14346200, outline: 16119544 },
      normal: { background: 13820623, outline: 8823170 },
    };
  }
  get borderOutline() {
    return null;
  }
  get borderBackground() {
    return null;
  }
  get amountText() {
    return null;
  }
  get amountTextBorder() {
    return null;
  }
  get bitmapWindow() {
    return null;
  }
  get unknownImageWindow() {
    return null;
  }
  get badgeImageWindow() {
    return null;
  }
  get petImageWindow() {
    return null;
  }
  onOut = __name((event) => {
    this._hovered = false;
    this.updateColoring();
  }, "onOut");
  onOver = __name((event) => {
    this._hovered = true;
    this.updateColoring();
  }, "onOver");
  updateColoring() {
    let coloring = this.isComplete ? this.completeColoring() : this.incompleteColoring();
    let stateColoring = this._hovered ? coloring.hovered : this._active ? coloring.active : coloring.normal;
    if (this.borderOutline != null) {
      this.borderOutline.color = stateColoring.outline;
    }
    if (this.borderBackground != null) {
      this.borderBackground.color = stateColoring.background;
    }
  }
};
