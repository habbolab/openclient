var BadgeEditorCtrl = class {
  static {
    __name(this, "BadgeEditorCtrl");
  }
  _manager;
  _window = null;
  _hostContainer = null;
  _savedLayerOptions = null;
  _badgeSelectPartCtrl;
  _disposed = false;
  _layers;
  _currentLayerOptions = null;
  _partSelectContainer = null;
  _partSelectGrid = null;
  _partEditContainer = null;
  _badgePreviewImages = null;
  constructor(e) {
    this._manager = e;
    this._manager.events.addEventListener?.(HabboGroupsEditorData.EDIT_INFO, this.onHabboGroupsEditorData);
    this._badgeSelectPartCtrl = new BadgeSelectPartCtrl(this._manager, this);
    this._layers = [
      new BadgeLayerCtrl(this._manager, this, 0),
      new BadgeLayerCtrl(this._manager, this, 1),
      new BadgeLayerCtrl(this._manager, this, 2),
      new BadgeLayerCtrl(this._manager, this, 3),
      new BadgeLayerCtrl(this._manager, this, 4),
    ];
  }
  get disposed() {
    return this._disposed;
  }
  get partEditContainer() {
    return this._partEditContainer;
  }
  get partSelectContainer() {
    return this._partSelectContainer;
  }
  get partSelectGrid() {
    return this._partSelectGrid;
  }
  get currentLayerOptions() {
    return this._currentLayerOptions;
  }
  get badgeSelectPartCtrl() {
    return this._badgeSelectPartCtrl;
  }
  get isIntialized() {
    return this._window != null && this._savedLayerOptions != null;
  }
  dispose() {
    if (!this._disposed) {
      this._manager?.events.removeEventListener?.(HabboGroupsEditorData.EDIT_INFO, this.onHabboGroupsEditorData);
      this._layers?.forEach((e) => e.dispose());
      this._layers = null;
      this._badgeSelectPartCtrl?.dispose();
      this._badgeSelectPartCtrl = null;
      this._partSelectContainer?.dispose();
      this._partSelectContainer = null;
      this._partSelectGrid?.dispose();
      this._partSelectGrid = null;
      this._partEditContainer?.dispose();
      this._partEditContainer = null;
      this._badgePreviewImages?.forEach((e) => e.dispose());
      this._badgePreviewImages = null;
      this._window?.dispose();
      this._window = null;
      this._savedLayerOptions = null;
      this._currentLayerOptions = null;
      this._hostContainer = null;
      this._manager = null;
      this._disposed = true;
    }
  }
  onHabboGroupsEditorData = __name((e) => {
    this._badgeSelectPartCtrl?.loadData();
    this.createWindow(null, null);
  }, "onHabboGroupsEditorData");
  createWindow(e, t) {
    if (
      this._window != null ||
      this._disposed ||
      (e != null && (this._hostContainer = e),
      t != null && (this._savedLayerOptions = t),
      this._hostContainer == null || this._savedLayerOptions == null || this._manager?.guildEditorData == null) ||
      ((this._window = this._manager.getXmlWindow("badge_editor")), this._window == null)
    )
      return;
    let r = this._window.findChildByName("guild_badge");
    this._badgePreviewImages = [
      r?.findChildByName("layer_0"),
      r?.findChildByName("layer_1"),
      r?.findChildByName("layer_2"),
      r?.findChildByName("layer_3"),
      r?.findChildByName("layer_4"),
    ];
    this._partEditContainer = this._window.findChildByName("part_edit");
    this._partSelectContainer = this._window.findChildByName("part_select");
    if (this._partSelectContainer != null) {
      this._partSelectContainer.visible = false;
      this._partSelectGrid = this._partSelectContainer.findChildByName("part_select_grid");
    }
    for (let a of this._layers ?? []) a.createWindow();
    this.resetLayerOptions(this._savedLayerOptions);
    this._hostContainer.addChild(this._window);
  }
  resetLayerOptions(e) {
    if (this.isIntialized) {
      if (this._partSelectContainer?.visible) {
        this._partSelectContainer.visible = false;
      }
      if (this._partEditContainer != null) {
        this._partEditContainer.visible = true;
      }
      this._savedLayerOptions = e;
      this._currentLayerOptions = null;
      this._badgeSelectPartCtrl?.loadData();
      for (let t = 0; t < (this._layers?.length ?? 0); t++) {
        let r = this.createLayerOption(t);
        this._layers?.[t].setLayerOptions(r);
        this._layers?.[t].updateSelectedPart();
      }
    }
  }
  onPartSelected(e) {
    if (this._currentLayerOptions != null) {
      this._currentLayerOptions.partIndex = e.getSelectedPartIndex();
      this._layers?.[this._currentLayerOptions.layerIndex_].setLayerOptions(this._currentLayerOptions);
      if (this._partEditContainer != null) {
        this._partEditContainer.visible = true;
      }
      if (this._partSelectContainer != null) {
        this._partSelectContainer.visible = false;
      }
    }
  }
  onPartHover(e) {
    if (e.layerOptions != null) {
      this.updatePreviewImage(e.layerOptions);
    }
  }
  onPartChanged(e) {
    this.updatePreviewImage(e.layerOptions);
  }
  updatePreviewImage(e) {
    let t = this._badgeSelectPartCtrl?.getPartItemImage(e) ?? null;
    let r = this._badgePreviewImages?.[e.layerIndex_] ?? null;
    if (r != null) {
      if (t != null) {
        r.bitmap = t.clone();
        r.visible = true;
      } else {
        r.visible = false;
      }
    }
  }
  onShowSelectPart(e) {
    let t = this._currentLayerOptions;
    this._currentLayerOptions = e.layerOptions.clone();
    if (t == null || !e.layerOptions.equalVisuals(t)) {
      this._badgeSelectPartCtrl?.updateGrid();
    } else {
      this._badgeSelectPartCtrl.layerOptions = this._currentLayerOptions.clone();
    }
    if (this._partEditContainer != null) {
      this._partEditContainer.visible = false;
    }
    if (this._partSelectContainer != null) {
      this._partSelectContainer.visible = true;
    }
  }
  onViewChange() {
    if (this.isIntialized && this._partSelectContainer?.visible && this._currentLayerOptions != null) {
      this.updatePreviewImage(this._currentLayerOptions);
      if (this._partEditContainer != null) {
        this._partEditContainer.visible = true;
      }
      this._partSelectContainer.visible = false;
    }
  }
  getBadgeSettings() {
    let e = [];
    for (let t of this._layers ?? []) {
      let r = this.getLayerPartId(t.layerOptions);
      if (r < 0) continue;
      let a = this.getLayerColorId(t.layerOptions);
      if (!(a < 0)) {
        e.push(r, a, t.layerOptions.position);
      }
    }
    return e;
  }
  get primaryColorIndex() {
    if (this._layers == null) return 0;
    let e = 0;
    for (let t of this._layers)
      if (!(this.getLayerPartId(t.layerOptions) < 0 || this.getLayerColorId(t.layerOptions) < 0)) {
        e = t.layerOptions.colorIndex;
      }
    return e;
  }
  get secondaryColorIndex() {
    return this._layers?.[0].layerOptions.colorIndex ?? 0;
  }
  getBadgeBitmap() {
    let e = new BitmapData(BadgeEditorPartItem.IMAGE_WIDTH, BadgeEditorPartItem.IMAGE_HEIGHT, true, 15329761);
    for (let t of this._badgePreviewImages ?? [])
      if (t?.visible && t.bitmap != null) {
        e.copyPixels(t.bitmap, e.rect, new FlashPoint(), null, null, true);
      }
    return e;
  }
  createLayerOption(e) {
    let t = this._savedLayerOptions?.[e];
    let r = new BadgeLayerOptions();
    r.layerIndex_ = e;
    r.colorIndex = 0;
    if (t == null || this._manager?.guildEditorData == null) return r;
    r.setGrid(t.position);
    for (let a = 0; a < this._manager.guildEditorData.badgeColors.length; a++)
      if (this._manager.guildEditorData.badgeColors[a].id === t.colorId) {
        r.colorIndex = a;
        break;
      }
    if (e === BadgeLayerCtrl.BASE_LAYER_INDEX) {
      for (let a = 0; a < this._manager.guildEditorData.baseParts.length; a++)
        if (this._manager.guildEditorData.baseParts[a].id === t.partId) {
          r.partIndex = a;
          break;
        }
    } else {
      // patch 071-badge-backgrounds-as-symbols
      for (let a = 0; a < this._manager.guildEditorData.symbolParts.length; a++)
        if (this._manager.guildEditorData.symbolParts[a].id === t.partId) {
          r.partIndex = a;
          break;
        }
      // end patch 071-badge-backgrounds-as-symbols
    }
    return r;
  }
  getLayerPartId(e) {
    // patch 071-badge-backgrounds-as-symbols
    return e.partIndex < 0 || this._manager?.guildEditorData == null
      ? -1
      : e.layerIndex_ === BadgeLayerCtrl.BASE_LAYER_INDEX
        ? e.partIndex >= this._manager.guildEditorData.baseParts.length
          ? -1
          : this._manager.guildEditorData.baseParts[e.partIndex].id
        : e.partIndex >= this._manager.guildEditorData.symbolParts.length
          ? -1
          : this._manager.guildEditorData.symbolParts[e.partIndex].id;
    // end patch 071-badge-backgrounds-as-symbols
  }
  getLayerColorId(e) {
    return this._manager?.guildEditorData == null ||
      e.colorIndex < 0 ||
      e.colorIndex >= this._manager.guildEditorData.badgeColors.length
      ? -1
      : this._manager.guildEditorData.badgeColors[e.colorIndex].id;
  }
};
