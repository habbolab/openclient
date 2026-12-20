var AvatarEditorView = class AvatarEditorView {
  static {
    __name(this, "AvatarEditorView");
  }
  static THUMB_WINDOW;
  static COLOUR_WINDOW;
  static TAB_BACKGROUND_COLOUR = 6710886;
  static SAVE_TIMEOUT_MS = 1500;
  static DEFAULT_LOCATION = new FlashPoint(100, 30);
  _editor;
  _contentWindow = null;
  _currentViewId = "";
  _tabContainer = null;
  _frameWindow = null;
  _windowContext = null;
  _saveTimer;
  _avatarDirection = 4;
  _currentSideContentType = "";
  _showWardrobeOnUpdate = true;
  _availableCategories = [];
  _allCategories = [
    AvatarEditorFigureCategory.GENERIC,
    AvatarEditorFigureCategory.HEAD,
    AvatarEditorFigureCategory.TORSO,
    AvatarEditorFigureCategory.LEGS,
    AvatarEditorFigureCategory.HOTLOOKS,
    AvatarEditorFigureCategory.WARDROBE,
    AvatarEditorFigureCategory.NFT_FIGURES,
  ];
  _categoryContainers = new Map();
  _gridView = null;
  _effectsGridView = null;
  _avatarEditorNameChangeView = null;
  constructor(editor, t) {
    this._editor = editor;
    this._saveTimer = new Timer(AvatarEditorView.SAVE_TIMEOUT_MS, 1);
    this._saveTimer.addEventListener(TimerEvent.TIMER, this.onUpdate);
    if (editor.manager.getBoolean("effects.in.avatar.editor")) {
      this._allCategories.push(AvatarEditorFigureCategory.EFFECTS);
    }
    if (editor.manager.getBoolean("clothing.misc.tab.enabled")) {
      this._allCategories.push(AvatarEditorFigureCategory.MISC);
    }
    if (t == null) {
      t = this._allCategories;
    }
    this._availableCategories = [...t];
    this.createWindow();
  }
  dispose() {
    this._saveTimer?.stop();
    this._saveTimer?.removeEventListener(TimerEvent.TIMER, this.onUpdate);
    this._saveTimer = null;
    this._tabContainer?.dispose();
    this._tabContainer = null;
    this._contentWindow?.dispose();
    this._contentWindow = null;
    this._windowContext?.dispose();
    this._windowContext = null;
    this._frameWindow?.dispose();
    this._frameWindow = null;
    this._gridView?.dispose();
    this._gridView = null;
    this._effectsGridView?.dispose();
    this._effectsGridView = null;
    this._editor = null;
  }
  getFrame(e, t = null) {
    if (this._frameWindow != null) {
      this._frameWindow.visible = true;
      this._frameWindow.activate();
      return this._frameWindow;
    }
    let assetByName = this._editor?.manager.assets.getAssetByName("AvatarEditorFrame");
    this._frameWindow =
      assetByName != null ? this._editor?.manager.windowManager.buildFromXML(assetByName.content) : null;
    if (this._frameWindow == null) return null;
    let childByName = this._frameWindow.findChildByName("maincontent");
    if (!this.embedToContext(childByName, e)) {
      this._frameWindow.dispose();
      this._frameWindow = null;
      return null;
    }
    if (t != null && this._frameWindow.header?.title != null) {
      this._frameWindow.header.title.text = t;
    }
    this._frameWindow.position = AvatarEditorView.DEFAULT_LOCATION;
    let childByName2 = this._frameWindow.findChildByName("header_button_close");
    if (childByName2 != null) {
      childByName2.procedure = this.windowEventProc;
    }
    return this._frameWindow;
  }
  embedToContext(e, t) {
    if (!this.validateAvailableCategories(t)) return false;
    if (e != null && this._contentWindow != null) {
      let childIndex = e.getChildIndex(this._contentWindow);
      if (childIndex >= 0) {
        e.removeChildAt(childIndex);
      }
      e.addChild(this._contentWindow);
    } else if (this._contentWindow != null) {
      this._windowContext ??= this._editor?.manager.windowManager.createWindow(
        "avatarEditorContainer",
        "",
        0,
        0,
        0,
        this._contentWindow.rectangle,
        null,
        0,
      );
      this._windowContext.addChild(this._contentWindow);
      this._windowContext.visible = true;
    }
    return true;
  }
  validateAvailableCategories(e) {
    let t = e ?? this._allCategories;
    return t.length !== this._availableCategories.length
      ? false
      : t.every((availableCategorie) => this._availableCategories.indexOf(availableCategorie) >= 0);
  }
  show() {
    if (this._frameWindow != null) {
      this._frameWindow.visible = true;
    } else {
      if (this._contentWindow != null) {
        this._contentWindow.visible = true;
      }
    }
  }
  hide() {
    if (this._frameWindow != null) {
      this._frameWindow.visible = false;
    } else {
      if (this._contentWindow != null) {
        this._contentWindow.visible = false;
      }
    }
  }
  update() {
    let childByName = this._contentWindow?.findChildByName("wardrobeButtonContainer");
    if (childByName != null && this._editor?.manager.sessionData != null) {
      childByName.visible = this._editor.isSideContentEnabled();
    }
    let t = AvatarEditorSideCategory.NOTHING;
    if (this._currentSideContentType === AvatarEditorSideCategory.WARDROBE || this._showWardrobeOnUpdate) {
      t = AvatarEditorSideCategory.WARDROBE;
    }
    if (!this._editor?.isSideContentEnabled()) {
      t = AvatarEditorSideCategory.NOTHING;
    }
    if (this._editor?.hasInvalidClubItems()) {
      this._editor.stripClubItems();
      this._editor.disableClubClothing();
    }
    if (this._editor?.hasInvalidSellableItems()) {
      this._editor.stripInvalidSellableItems();
    }
    this.setSideContent(t);
    this.setViewToCategory(this._currentViewId);
  }
  toggleCategoryView(e, t = false) {
    this.setViewToCategory(e);
  }
  get effectsParamViewContainer() {
    return this._contentWindow?.findChildByName("effectParamsContainer");
  }
  get collectiblesAvatarInfoContainer() {
    return this._contentWindow?.findChildByName("collectible_avatar_info");
  }
  getCategoryContainer(e) {
    return this._categoryContainers.get(e) ?? null;
  }
  get gridView() {
    if (this._gridView == null) throw new Error("Avatar editor grid view is not available.");
    return this._gridView;
  }
  get effectsGridView() {
    if (this._effectsGridView == null) throw new Error("Avatar editor effects grid view is not available.");
    return this._effectsGridView;
  }
  getFigureContainer() {
    return this._contentWindow?.findChildByName("avatarWidget");
  }
  get editor() {
    if (this._editor == null) throw new Error("Avatar editor is not available.");
    return this._editor;
  }
  get avatarEditorNameChangeView() {
    return this._avatarEditorNameChangeView;
  }
  get currentViewId() {
    return this._currentViewId;
  }
  onUpdate = __name((e) => {
    this._saveTimer?.stop();
    this._contentWindow?.findChildByName("save")?.enable();
  }, "onUpdate");
  createWindow() {
    if (this._contentWindow == null) {
      let assetByName = this._editor?.manager.assets.getAssetByName("AvatarEditorContent");
      this._contentWindow =
        assetByName != null ? this._editor?.manager.windowManager.buildFromXML(assetByName.content) : null;
    }
    if (this._contentWindow == null) return;
    if (AvatarEditorView.THUMB_WINDOW == null) {
      AvatarEditorView.THUMB_WINDOW = this._contentWindow.findChildByName("thumb_template");
      this._contentWindow.removeChild(AvatarEditorView.THUMB_WINDOW);
    }
    if (AvatarEditorView.COLOUR_WINDOW == null) {
      AvatarEditorView.COLOUR_WINDOW = this._contentWindow.findChildByName("palette_template");
      this._contentWindow.removeChild(AvatarEditorView.COLOUR_WINDOW);
    }
    if (this._editor?.manager.sessionData != null) {
      let childByName = this._contentWindow.findChildByName("avatar_name");
      if (childByName != null) {
        childByName.caption = this._editor.manager.sessionData.userName;
      }
      let childByName2 = this._contentWindow.findChildByName("avatar_name_change");
      if (childByName2 != null) {
        childByName2.visible = false;
      }
    }
    this._contentWindow.procedure = this.windowEventProc;
    this._tabContainer = this._contentWindow.findChildByName("mainTabs");
    let e = [];
    for (let i = (this._tabContainer?.numTabItems ?? 0) - 1; i >= 0; i--) {
      let s = this._tabContainer?.getTabItemAt(i) ?? null;
      if (s != null && (e.push(s.name), this._availableCategories.indexOf(s.name) < 0)) {
        this._tabContainer?.removeTabItem(s);
        for (let j = i + 1; j < (this._tabContainer?.numTabItems ?? 0); j++) {
          let d = this._tabContainer?.getTabItemAt(j);
          if (d != null) {
            d.x -= s.width;
          }
        }
      }
    }
    let childByName = this._contentWindow.findChildByName("contentArea");
    for (let a of e) {
      let childByName2 = childByName?.findChildByName(`${a}_content`) ?? null;
      if (childByName2 != null && childByName != null) {
        this._categoryContainers.set(a, childByName.removeChild(childByName2));
      }
    }
    this._gridView = new AvatarEditorGridView(this._contentWindow.findChildByName("grid_container"));
    this._effectsGridView = new AvatarEditorGridViewEffects(this._contentWindow.findChildByName("grid_container"));
    let r = this._tabContainer?.getTabItemAt(0) ?? null;
    if (r != null) {
      this._tabContainer?.selector?.setSelected(r);
    }
    this.update();
  }
  toggleWardrobe() {
    if (this._currentSideContentType === AvatarEditorSideCategory.WARDROBE) {
      this._showWardrobeOnUpdate = false;
      this.setSideContent(AvatarEditorSideCategory.NOTHING);
    } else {
      this.setSideContent(AvatarEditorSideCategory.WARDROBE);
    }
  }
  setSideContent(currentSideContentType) {
    if (this._currentSideContentType === currentSideContentType) return;
    let childByName = this._contentWindow?.findChildByName("sideContainer");
    if (childByName == null) return;
    let r = null;
    switch (currentSideContentType) {
      case AvatarEditorSideCategory.WARDROBE:
        r = this._editor?.getSideContentWindowContainer(AvatarEditorSideCategory.WARDROBE) ?? null;
        break;
    }
    let a = childByName.numChildren > 0 ? childByName.removeChildAt(0) : null;
    if (a != null && this._contentWindow != null) {
      this._contentWindow.width -= a.width;
    }
    if (r != null) {
      childByName.addChild(r);
      r.visible = true;
      childByName.width = r.width;
    } else {
      childByName.width = 1;
    }
    this._currentSideContentType = currentSideContentType;
    if (this._frameWindow?.content != null && this._contentWindow != null) {
      this._frameWindow.content.width = this._contentWindow.width;
    }
  }
  setViewToCategory(currentViewId) {
    if (currentViewId == null || currentViewId === "" || this._contentWindow == null) return;
    let childByName = this._contentWindow.findChildByName("contentArea");
    if (childByName == null) return;
    this.effectsParamViewContainer.visible = currentViewId === AvatarEditorFigureCategory.EFFECTS;
    this.collectiblesAvatarInfoContainer.visible = false;
    let childByName2 = this._contentWindow.findChildByName("wardrobe");
    if (AvatarEditorFigureCategory.NFT_FIGURES === currentViewId) {
      this._showWardrobeOnUpdate = false;
      childByName2?.disable();
      this.setSideContent(AvatarEditorSideCategory.NOTHING);
    } else {
      childByName2?.enable();
    }
    if (childByName.numChildren > 0) {
      let o = childByName.getChildAt(0);
      if (o != null) {
        childByName.removeChild(o);
        childByName.invalidate();
      }
    }
    let categoryWindowContainer = this._editor?.getCategoryWindowContainer(currentViewId) ?? null;
    if (categoryWindowContainer == null) return;
    if (this._gridView?.window) {
      this._gridView.window.visible = false;
    }
    if (this._effectsGridView?.window) {
      this._effectsGridView.window.visible = false;
    }
    categoryWindowContainer.visible = true;
    childByName.addChild(categoryWindowContainer);
    this._editor?.activateCategory(currentViewId);
    this._currentViewId = currentViewId;
    let tabItemByName = this._tabContainer?.getTabItemByName(currentViewId) ?? null;
    if (tabItemByName != null) {
      this._tabContainer?.selector?.setSelected(tabItemByName);
    }
  }
  windowEventProc = __name((e, t) => {
    if (e.type === WindowEvent.WINDOW_EVENT_SELECTED) {
      let name = t.selector?.getSelected()?.name ?? "";
      if (name !== this._currentViewId) {
        let a = false;
        let s = false;
        let o = false;
        if (name !== AvatarEditorFigureCategory.EFFECTS && name !== AvatarEditorFigureCategory.HOTLOOKS) {
          if (this._editor?.hasNftOutfit() && AvatarEditorFigureCategory.NFT_FIGURES === name) {
            o = true;
          } else {
            if (this._editor?.hasNftOutfit() && name !== AvatarEditorFigureCategory.NFT_FIGURES) {
              a = true;
            } else {
              if (this._editor?.hasSetNftOutfitInViewer() && name !== AvatarEditorFigureCategory.NFT_FIGURES) {
                s = true;
              }
            }
          }
        }
        if (this._editor?.hasNftOutfit() && name === AvatarEditorFigureCategory.EFFECTS) {
          o = true;
        }
        this._editor?.toggleAvatarEditorPage(name);
        if (a) {
          this._editor?.loadFallbackFigure();
        } else {
          if (s) {
            this._editor?.loadRollbackFigure();
          } else {
            if (o) {
              this._editor?.loadNftFigure();
            }
          }
        }
      }
      return;
    }
    if (e.type === WindowMouseEvent.CLICK)
      switch (t.name) {
        case "save":
          if (this._editor != null && !this._editor.isDevelopmentEditor() && this._editor.hasInvalidSellableItems()) {
            this.startSellablePurchase();
            this._saveTimer?.start();
            this._contentWindow?.findChildByName("save")?.disable();
            return;
          }
          if (this._editor != null && !this._editor.isDevelopmentEditor() && this._editor.hasInvalidClubItems()) {
            this._editor.openHabboClubAdWindow();
            this._saveTimer?.start();
            this._contentWindow?.findChildByName("save")?.disable();
            return;
          }
          this._saveTimer?.start();
          this._contentWindow?.findChildByName("save")?.disable();
          this._editor?.saveCurrentSelection();
          if (this._editor != null) {
            this._editor.manager.close(this._editor.instanceId);
          }
          break;
        case "cancel":
        case "header_button_close":
          if (this._editor?.hasInvalidClubItems()) {
            this._editor.stripClubItems();
            this._editor.disableClubClothing();
          }
          if (this._editor != null) {
            this._editor.manager.close(this._editor.instanceId);
          }
          break;
        case "rotate_avatar":
          this._avatarDirection++;
          if (this._avatarDirection > 7) {
            this._avatarDirection = 0;
          }
          if (this._editor != null) {
            this._editor.figureData.direction = this._avatarDirection;
          }
          break;
        case "wardrobe":
          this.toggleWardrobe();
          break;
        case "avatar_name_change":
          if (this._editor?.manager.paidNameChangeAvailable) {
            this._editor.manager.openPaidNameChange();
            break;
          }
          if (this._avatarEditorNameChangeView != null) {
            this._avatarEditorNameChangeView.focus();
          } else {
            if (this._contentWindow != null) {
              this._avatarEditorNameChangeView = new AvatarEditorNameChangeView(
                this,
                this._contentWindow.x + this._contentWindow.width,
                this._contentWindow.y,
              );
            }
          }
          break;
      }
  }, "windowEventProc");
  startSellablePurchase() {
    this._editor?.manager.catalog?.openCatalogPage(this._editor.manager.getProperty("catalog.clothes.page"));
  }
};
