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
  constructor(e, t) {
    this._manager = e;
    this._parentCtrl = t;
  }
  get layerOptions() {
    return this._layerOptions;
  }
  set layerOptions(e) {
    this._layerOptions = e;
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      if (this._parentCtrl?.partSelectGrid != null && this._parentCtrl.partSelectGrid.numGridItems > 0) {
        this._parentCtrl.partSelectGrid.destroyGridItems();
      }
      this._basePartItems?.forEach((e) => e.dispose());
      this._basePartItems = null;
      this._layerPartItems?.forEach((e) => e.dispose());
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
    let e = -1;
    if (this._layerOptions != null && this._parentCtrl?.partSelectGrid != null && this._selectedItem != null) {
      e = this._parentCtrl.partSelectGrid.getGridItemIndex(this._selectedItem);
      if (e !== -1 && this._layerOptions.layerIndex_ !== BadgeLayerCtrl.BASE_LAYER_INDEX) {
        e -= 1;
      }
    }
    return e;
  }
  loadData() {
    if (!(this._basePartItems != null || this._layerPartItems != null || this._manager?.guildEditorData == null)) {
      this._basePartItems = [];
      for (let e of this._manager.guildEditorData.baseParts)
        this._basePartItems.push(
          new BadgeEditorPartItem(this._manager, this, this._basePartItems.length, BadgeEditorPartItem.BASE_PART, e),
        );
      this._layerPartItems = [new BadgeEditorPartItem(this._manager, this, -1, BadgeEditorPartItem.LAYER_PART)];
      // patch 071-badge-backgrounds-as-symbols
      for (let e of this._manager.guildEditorData.symbolParts)
        this._layerPartItems.push(
          new BadgeEditorPartItem(
            this._manager,
            this,
            this._layerPartItems.length - 1,
            BadgeEditorPartItem.LAYER_PART,
            e,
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
    let e =
      this._layerOptions.layerIndex_ === BadgeLayerCtrl.BASE_LAYER_INDEX ? this._basePartItems : this._layerPartItems;
    for (let t of e ?? []) this._parentCtrl.partSelectGrid.addGridItem(this.createGridItem(t));
  }
  onBaseImageLoaded(e) {
    if (
      this._layerOptions?.layerIndex_ === BadgeLayerCtrl.BASE_LAYER_INDEX &&
      this._parentCtrl?.partSelectContainer?.visible
    ) {
      let t = this._parentCtrl.partSelectGrid?.getGridItemAt(e.partIndex);
      if (t != null) {
        this.setGridItemImage(t, e);
      }
    }
  }
  onLayerImageLoaded(e) {
    if (
      this._layerOptions != null &&
      this._layerOptions.layerIndex_ !== BadgeLayerCtrl.BASE_LAYER_INDEX &&
      this._parentCtrl?.partSelectContainer?.visible
    ) {
      let t = this._parentCtrl.partSelectGrid?.getGridItemAt(e.partIndex + 1);
      if (t != null) {
        this.setGridItemImage(t, e);
      }
    }
  }
  getPartItemImage(e) {
    if (e == null || e.partIndex < 0) return null;
    if (e.layerIndex_ === BadgeLayerCtrl.BASE_LAYER_INDEX) {
      if (this._basePartItems != null && e.partIndex < this._basePartItems.length)
        return this._basePartItems[e.partIndex].getComposite(e);
    } else if (this._layerPartItems != null && e.partIndex + 1 < this._layerPartItems.length)
      return this._layerPartItems[e.partIndex + 1].getComposite(e);
    return null;
  }
  createGridItem(e) {
    let t = this._manager?.getXmlWindow("badge_part_item");
    if (t == null) throw new Error("Failed to create badge part item window.");
    t.procedure = (r, a) => {
      this.onPartMouseEvent(r, a);
    };
    this.setGridItemImage(t, e);
    return t;
  }
  setGridItemImage(e, t) {
    let r = this._layerOptions != null ? t.getComposite(this._layerOptions) : null;
    if (r != null) {
      let s = e.findChildByName("part");
      if (s != null) {
        s.bitmap = new BitmapData(r.width, r.height);
        s.bitmap.copyPixels(r, r.rect, new FlashPoint());
      }
    }
    let a = e.findChildByName("selected");
    if (a != null && this._manager != null) {
      a.bitmap = this._manager.getButtonImage("badge_part_picker");
      if (this._layerOptions != null && t.partIndex === this._layerOptions.partIndex) {
        a.visible = true;
        this._selectedPartMarker = a;
      } else {
        a.visible = false;
      }
    }
  }
  onPartMouseEvent(e, t) {
    if (e.type === WindowMouseEvent.OVER && this._selectedItem !== t) {
      let r;
      if (this._selectedItem != null) {
        r = this._selectedItem.findChildByName("background");
        if (r != null) {
          r.color = 15329761;
        }
      }
      this._selectedItem = t;
      if (this._selectedItem != null) {
        r = this._selectedItem.findChildByName("background");
        if (r != null) {
          r.color = 14210761;
        }
        if (this._layerOptions != null) {
          this._layerOptions.partIndex = this.getSelectedPartIndex();
        }
        this._parentCtrl?.onPartHover(this);
      }
    }
    if (e.type === WindowMouseEvent.CLICK) {
      if (this._selectedPartMarker != null) {
        this._selectedPartMarker.visible = false;
      }
      let r = t;
      if (r != null) {
        this._selectedPartMarker = r.findChildByName("selected");
        if (this._selectedPartMarker != null) {
          this._selectedPartMarker.visible = true;
        }
      }
      this._parentCtrl?.onPartSelected(this);
    }
  }
};
