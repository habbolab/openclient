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
  constructor(manager) {
    this._manager = manager;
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
  createWindow(hostContainer, savedLayerOptions) {
    if (
      this._window != null ||
      this._disposed ||
      (hostContainer != null && (this._hostContainer = hostContainer),
      savedLayerOptions != null && (this._savedLayerOptions = savedLayerOptions),
      this._hostContainer == null || this._savedLayerOptions == null || this._manager?.guildEditorData == null) ||
      ((this._window = this._manager.getXmlWindow("badge_editor")), this._window == null)
    )
      return;
    let childByName = this._window.findChildByName("guild_badge");
    this._badgePreviewImages = [
      childByName?.findChildByName("layer_0"),
      childByName?.findChildByName("layer_1"),
      childByName?.findChildByName("layer_2"),
      childByName?.findChildByName("layer_3"),
      childByName?.findChildByName("layer_4"),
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
  resetLayerOptions(savedLayerOptions) {
    if (this.isIntialized) {
      if (this._partSelectContainer?.visible) {
        this._partSelectContainer.visible = false;
      }
      if (this._partEditContainer != null) {
        this._partEditContainer.visible = true;
      }
      this._savedLayerOptions = savedLayerOptions;
      this._currentLayerOptions = null;
      this._badgeSelectPartCtrl?.loadData();
      for (let i = 0; i < (this._layers?.length ?? 0); i++) {
        let layerOption = this.createLayerOption(i);
        this._layers?.[i].setLayerOptions(layerOption);
        this._layers?.[i].updateSelectedPart();
      }
    }
  }
  onPartSelected(badgeSelectPartCtrl) {
    if (this._currentLayerOptions != null) {
      this._currentLayerOptions.partIndex = badgeSelectPartCtrl.getSelectedPartIndex();
      this._layers?.[this._currentLayerOptions.layerIndex_].setLayerOptions(this._currentLayerOptions);
      if (this._partEditContainer != null) {
        this._partEditContainer.visible = true;
      }
      if (this._partSelectContainer != null) {
        this._partSelectContainer.visible = false;
      }
    }
  }
  onPartHover(badgeSelectPartCtrl) {
    if (badgeSelectPartCtrl.layerOptions != null) {
      this.updatePreviewImage(badgeSelectPartCtrl.layerOptions);
    }
  }
  onPartChanged(badgeLayerCtrl) {
    this.updatePreviewImage(badgeLayerCtrl.layerOptions);
  }
  updatePreviewImage(badgeLayerOptions) {
    let partItemImage = this._badgeSelectPartCtrl?.getPartItemImage(badgeLayerOptions) ?? null;
    let r = this._badgePreviewImages?.[badgeLayerOptions.layerIndex_] ?? null;
    if (r != null) {
      if (partItemImage != null) {
        r.bitmap = partItemImage.clone();
        r.visible = true;
      } else {
        r.visible = false;
      }
    }
  }
  onShowSelectPart(badgeLayerCtrl) {
    let currentLayerOptions = this._currentLayerOptions;
    this._currentLayerOptions = badgeLayerCtrl.layerOptions.clone();
    if (currentLayerOptions == null || !badgeLayerCtrl.layerOptions.equalVisuals(currentLayerOptions)) {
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
      let layerPartId = this.getLayerPartId(t.layerOptions);
      if (layerPartId < 0) continue;
      let layerColorId = this.getLayerColorId(t.layerOptions);
      if (!(layerColorId < 0)) {
        e.push(layerPartId, layerColorId, t.layerOptions.position);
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
    let bitmapData = new BitmapData(BadgeEditorPartItem.IMAGE_WIDTH, BadgeEditorPartItem.IMAGE_HEIGHT, true, 15329761);
    for (let t of this._badgePreviewImages ?? [])
      if (t?.visible && t.bitmap != null) {
        bitmapData.copyPixels(t.bitmap, bitmapData.rect, new FlashPoint(), null, null, true);
      }
    return bitmapData;
  }
  createLayerOption(e) {
    let t = this._savedLayerOptions?.[e];
    let badgeLayerOptions = new BadgeLayerOptions();
    badgeLayerOptions.layerIndex_ = e;
    badgeLayerOptions.colorIndex = 0;
    if (t == null || this._manager?.guildEditorData == null) return badgeLayerOptions;
    badgeLayerOptions.setGrid(t.position);
    for (let i = 0; i < this._manager.guildEditorData.badgeColors.length; i++)
      if (this._manager.guildEditorData.badgeColors[i].id === t.colorId) {
        badgeLayerOptions.colorIndex = i;
        break;
      }
    if (e === BadgeLayerCtrl.BASE_LAYER_INDEX) {
      for (let i = 0; i < this._manager.guildEditorData.baseParts.length; i++)
        if (this._manager.guildEditorData.baseParts[i].id === t.partId) {
          badgeLayerOptions.partIndex = i;
          break;
        }
    } else {
      // patch 071-badge-backgrounds-as-symbols
      for (let i = 0; i < this._manager.guildEditorData.symbolParts.length; i++)
        if (this._manager.guildEditorData.symbolParts[i].id === t.partId) {
          badgeLayerOptions.partIndex = i;
          break;
        }
      // end patch 071-badge-backgrounds-as-symbols
    }
    return badgeLayerOptions;
  }
  getLayerPartId(badgeLayerOptions) {
    // patch 071-badge-backgrounds-as-symbols
    return badgeLayerOptions.partIndex < 0 || this._manager?.guildEditorData == null
      ? -1
      : badgeLayerOptions.layerIndex_ === BadgeLayerCtrl.BASE_LAYER_INDEX
        ? badgeLayerOptions.partIndex >= this._manager.guildEditorData.baseParts.length
          ? -1
          : this._manager.guildEditorData.baseParts[badgeLayerOptions.partIndex].id
        : badgeLayerOptions.partIndex >= this._manager.guildEditorData.symbolParts.length
          ? -1
          : this._manager.guildEditorData.symbolParts[badgeLayerOptions.partIndex].id;
    // end patch 071-badge-backgrounds-as-symbols
  }
  getLayerColorId(badgeLayerOptions) {
    return this._manager?.guildEditorData == null ||
      badgeLayerOptions.colorIndex < 0 ||
      badgeLayerOptions.colorIndex >= this._manager.guildEditorData.badgeColors.length
      ? -1
      : this._manager.guildEditorData.badgeColors[badgeLayerOptions.colorIndex].id;
  }
};
