var BadgeSelectPartCtrl = class {
  static {
    __name(this, "BadgeSelectPartCtrl");
  }
  _manager;
  _parentCtrl;
  _layerPartItems = null;
  _basePartItems = null;
  _layerOptions = null;
  _selectedItem = null;
  _selectedPartMarker = null;
  _disposed = false;
  constructor(manager, parentCtrl) {
    this._manager = manager;
    this._parentCtrl = parentCtrl;
  }
  get layerOptions() {
    return this._layerOptions;
  }
  set layerOptions(layerOptions) {
    this._layerOptions = layerOptions;
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      if (this._parentCtrl?.partSelectGrid != null && this._parentCtrl.partSelectGrid.numGridItems > 0) {
        this._parentCtrl.partSelectGrid.destroyGridItems();
      }
      this._basePartItems?.forEach((partItem) => partItem.dispose());
      this._basePartItems = null;
      this._layerPartItems?.forEach((partItem) => partItem.dispose());
      this._layerPartItems = null;
      this._layerOptions = null;
      this._selectedPartMarker = null;
      this._selectedItem = null;
      this._parentCtrl = null;
      this._manager = null;
      this._disposed = true;
    }
  }
  getSelectedPartIndex() {
    let partIndex = -1;
    if (this._layerOptions != null && this._parentCtrl?.partSelectGrid != null && this._selectedItem != null) {
      partIndex = this._parentCtrl.partSelectGrid.getGridItemIndex(this._selectedItem);
      if (partIndex !== -1 && this._layerOptions.layerIndex_ !== BadgeLayerCtrl.BASE_LAYER_INDEX) {
        partIndex -= 1;
      }
    }
    return partIndex;
  }
  loadData() {
    if (!(this._basePartItems != null || this._layerPartItems != null || this._manager?.guildEditorData == null)) {
      this._basePartItems = [];
      for (let basePart of this._manager.guildEditorData.baseParts)
        this._basePartItems.push(
          new BadgeEditorPartItem(
            this._manager,
            this,
            this._basePartItems.length,
            BadgeEditorPartItem.BASE_PART,
            basePart,
          ),
        );
      this._layerPartItems = [new BadgeEditorPartItem(this._manager, this, -1, BadgeEditorPartItem.LAYER_PART)];
      // patch 071-badge-backgrounds-as-symbols
      for (let symbolPart of this._manager.guildEditorData.symbolParts)
        this._layerPartItems.push(
          new BadgeEditorPartItem(
            this._manager,
            this,
            this._layerPartItems.length - 1,
            BadgeEditorPartItem.LAYER_PART,
            symbolPart,
          ),
        );
      // end patch 071-badge-backgrounds-as-symbols
    }
  }
  updateGrid() {
    if (this._parentCtrl?.partSelectGrid == null || this._parentCtrl.currentLayerOptions == null) return;
    this._selectedItem = null;
    this._selectedPartMarker = null;
    this._layerOptions = this._parentCtrl.currentLayerOptions.clone();
    this._parentCtrl.partSelectGrid.destroyGridItems();
    let partItems =
      this._layerOptions.layerIndex_ === BadgeLayerCtrl.BASE_LAYER_INDEX ? this._basePartItems : this._layerPartItems;
    for (let partItem of partItems ?? []) this._parentCtrl.partSelectGrid.addGridItem(this.createGridItem(partItem));
  }
  onBaseImageLoaded(badgeEditorPartItem) {
    if (
      this._layerOptions?.layerIndex_ === BadgeLayerCtrl.BASE_LAYER_INDEX &&
      this._parentCtrl?.partSelectContainer?.visible
    ) {
      let gridItem = this._parentCtrl.partSelectGrid?.getGridItemAt(badgeEditorPartItem.partIndex);
      if (gridItem != null) {
        this.setGridItemImage(gridItem, badgeEditorPartItem);
      }
    }
  }
  onLayerImageLoaded(badgeEditorPartItem) {
    if (
      this._layerOptions != null &&
      this._layerOptions.layerIndex_ !== BadgeLayerCtrl.BASE_LAYER_INDEX &&
      this._parentCtrl?.partSelectContainer?.visible
    ) {
      let gridItem = this._parentCtrl.partSelectGrid?.getGridItemAt(badgeEditorPartItem.partIndex + 1);
      if (gridItem != null) {
        this.setGridItemImage(gridItem, badgeEditorPartItem);
      }
    }
  }
  getPartItemImage(badgeLayerOptions) {
    if (badgeLayerOptions == null || badgeLayerOptions.partIndex < 0) return null;
    if (badgeLayerOptions.layerIndex_ === BadgeLayerCtrl.BASE_LAYER_INDEX) {
      if (this._basePartItems != null && badgeLayerOptions.partIndex < this._basePartItems.length)
        return this._basePartItems[badgeLayerOptions.partIndex].getComposite(badgeLayerOptions);
    } else if (this._layerPartItems != null && badgeLayerOptions.partIndex + 1 < this._layerPartItems.length)
      return this._layerPartItems[badgeLayerOptions.partIndex + 1].getComposite(badgeLayerOptions);
    return null;
  }
  createGridItem(badgeEditorPartItem) {
    let xmlWindow = this._manager?.getXmlWindow("badge_part_item");
    if (xmlWindow == null) throw new Error("Failed to create badge part item window.");
    xmlWindow.procedure = (windowEvent, windowModel) => {
      this.onPartMouseEvent(windowEvent, windowModel);
    };
    this.setGridItemImage(xmlWindow, badgeEditorPartItem);
    return xmlWindow;
  }
  setGridItemImage(gridItem, badgeEditorPartItem) {
    let partImage = this._layerOptions != null ? badgeEditorPartItem.getComposite(this._layerOptions) : null;
    if (partImage != null) {
      let part = gridItem.findChildByName("part");
      if (part != null) {
        part.bitmap = new BitmapData(partImage.width, partImage.height);
        part.bitmap.copyPixels(partImage, partImage.rect, new FlashPoint());
      }
    }
    let selected = gridItem.findChildByName("selected");
    if (selected != null && this._manager != null) {
      selected.bitmap = this._manager.getButtonImage("badge_part_picker");
      if (this._layerOptions != null && badgeEditorPartItem.partIndex === this._layerOptions.partIndex) {
        selected.visible = true;
        this._selectedPartMarker = selected;
      } else {
        selected.visible = false;
      }
    }
  }
  onPartMouseEvent(windowEvent, selectedItem) {
    if (windowEvent.type === WindowMouseEvent.OVER && this._selectedItem !== selectedItem) {
      let background;
      if (this._selectedItem != null) {
        background = this._selectedItem.findChildByName("background");
        if (background != null) {
          background.color = 15329761;
        }
      }
      this._selectedItem = selectedItem;
      if (this._selectedItem != null) {
        background = this._selectedItem.findChildByName("background");
        if (background != null) {
          background.color = 14210761;
        }
        if (this._layerOptions != null) {
          this._layerOptions.partIndex = this.getSelectedPartIndex();
        }
        this._parentCtrl?.onPartHover(this);
      }
    }
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      if (this._selectedPartMarker != null) {
        this._selectedPartMarker.visible = false;
      }
      let clickedItem = selectedItem;
      if (clickedItem != null) {
        this._selectedPartMarker = clickedItem.findChildByName("selected");
        if (this._selectedPartMarker != null) {
          this._selectedPartMarker.visible = true;
        }
      }
      this._parentCtrl?.onPartSelected(this);
    }
  }
};
