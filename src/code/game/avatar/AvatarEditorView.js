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
  constructor(editor, availableCategories) {
    this._editor = editor;
    this._saveTimer = new Timer(AvatarEditorView.SAVE_TIMEOUT_MS, 1);
    this._saveTimer.addEventListener(TimerEvent.TIMER, this.onUpdate);
    if (editor.manager.getBoolean("effects.in.avatar.editor")) {
      this._allCategories.push(AvatarEditorFigureCategory.EFFECTS);
    }
    if (editor.manager.getBoolean("clothing.misc.tab.enabled")) {
      this._allCategories.push(AvatarEditorFigureCategory.MISC);
    }
    if (availableCategories == null) {
      availableCategories = this._allCategories;
    }
    this._availableCategories = [...availableCategories];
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
  getFrame(categories, title = null) {
    if (this._frameWindow != null) {
      this._frameWindow.visible = true;
      this._frameWindow.activate();
      return this._frameWindow;
    }
    let avatarEditorFrame = this._editor?.manager.assets.getAssetByName("AvatarEditorFrame");
    this._frameWindow =
      avatarEditorFrame != null ? this._editor?.manager.windowManager.buildFromXML(avatarEditorFrame.content) : null;
    if (this._frameWindow == null) return null;
    let maincontent = this._frameWindow.findChildByName("maincontent");
    if (!this.embedToContext(maincontent, categories)) {
      this._frameWindow.dispose();
      this._frameWindow = null;
      return null;
    }
    if (title != null && this._frameWindow.header?.title != null) {
      this._frameWindow.header.title.text = title;
    }
    this._frameWindow.position = AvatarEditorView.DEFAULT_LOCATION;
    let headerButtonClose = this._frameWindow.findChildByName("header_button_close");
    if (headerButtonClose != null) {
      headerButtonClose.procedure = this.windowEventProc;
    }
    return this._frameWindow;
  }
  embedToContext(container, categories) {
    if (!this.validateAvailableCategories(categories)) return false;
    if (container != null && this._contentWindow != null) {
      let childIndex = container.getChildIndex(this._contentWindow);
      if (childIndex >= 0) {
        container.removeChildAt(childIndex);
      }
      container.addChild(this._contentWindow);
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
  validateAvailableCategories(categories) {
    let categoriesToCheck = categories ?? this._allCategories;
    return categoriesToCheck.length !== this._availableCategories.length
      ? false
      : categoriesToCheck.every((availableCategorie) => this._availableCategories.indexOf(availableCategorie) >= 0);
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
    let wardrobeButtonContainer = this._contentWindow?.findChildByName("wardrobeButtonContainer");
    if (wardrobeButtonContainer != null && this._editor?.manager.sessionData != null) {
      wardrobeButtonContainer.visible = this._editor.isSideContentEnabled();
    }
    let sideContentType = AvatarEditorSideCategory.NOTHING;
    if (this._currentSideContentType === AvatarEditorSideCategory.WARDROBE || this._showWardrobeOnUpdate) {
      sideContentType = AvatarEditorSideCategory.WARDROBE;
    }
    if (!this._editor?.isSideContentEnabled()) {
      sideContentType = AvatarEditorSideCategory.NOTHING;
    }
    if (this._editor?.hasInvalidClubItems()) {
      this._editor.stripClubItems();
      this._editor.disableClubClothing();
    }
    if (this._editor?.hasInvalidSellableItems()) {
      this._editor.stripInvalidSellableItems();
    }
    this.setSideContent(sideContentType);
    this.setViewToCategory(this._currentViewId);
  }
  toggleCategoryView(viewId, toggle = false) {
    this.setViewToCategory(viewId);
  }
  get effectsParamViewContainer() {
    return this._contentWindow?.findChildByName("effectParamsContainer");
  }
  get collectiblesAvatarInfoContainer() {
    return this._contentWindow?.findChildByName("collectible_avatar_info");
  }
  getCategoryContainer(categoryId) {
    return this._categoryContainers.get(categoryId) ?? null;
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
  onUpdate = __name((event) => {
    this._saveTimer?.stop();
    this._contentWindow?.findChildByName("save")?.enable();
  }, "onUpdate");
  createWindow() {
    if (this._contentWindow == null) {
      let avatarEditorContent = this._editor?.manager.assets.getAssetByName("AvatarEditorContent");
      this._contentWindow =
        avatarEditorContent != null
          ? this._editor?.manager.windowManager.buildFromXML(avatarEditorContent.content)
          : null;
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
      let avatarName = this._contentWindow.findChildByName("avatar_name");
      if (avatarName != null) {
        avatarName.caption = this._editor.manager.sessionData.userName;
      }
      let avatarNameChange = this._contentWindow.findChildByName("avatar_name_change");
      if (avatarNameChange != null) {
        avatarNameChange.visible = false;
      }
    }
    this._contentWindow.procedure = this.windowEventProc;
    this._tabContainer = this._contentWindow.findChildByName("mainTabs");
    let categoryNames = [];
    for (let i = (this._tabContainer?.numTabItems ?? 0) - 1; i >= 0; i--) {
      let tabItem = this._tabContainer?.getTabItemAt(i) ?? null;
      if (tabItem != null && (categoryNames.push(tabItem.name), this._availableCategories.indexOf(tabItem.name) < 0)) {
        this._tabContainer?.removeTabItem(tabItem);
        for (let j = i + 1; j < (this._tabContainer?.numTabItems ?? 0); j++) {
          let nextTabItem = this._tabContainer?.getTabItemAt(j);
          if (nextTabItem != null) {
            nextTabItem.x -= tabItem.width;
          }
        }
      }
    }
    let contentArea = this._contentWindow.findChildByName("contentArea");
    for (let categoryName of categoryNames) {
      let categoryContent = contentArea?.findChildByName(`${categoryName}_content`) ?? null;
      if (categoryContent != null && contentArea != null) {
        this._categoryContainers.set(categoryName, contentArea.removeChild(categoryContent));
      }
    }
    this._gridView = new AvatarEditorGridView(this._contentWindow.findChildByName("grid_container"));
    this._effectsGridView = new AvatarEditorGridViewEffects(this._contentWindow.findChildByName("grid_container"));
    let firstTabItem = this._tabContainer?.getTabItemAt(0) ?? null;
    if (firstTabItem != null) {
      this._tabContainer?.selector?.setSelected(firstTabItem);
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
    let sideContainer = this._contentWindow?.findChildByName("sideContainer");
    if (sideContainer == null) return;
    let sideContent = null;
    switch (currentSideContentType) {
      case AvatarEditorSideCategory.WARDROBE:
        sideContent = this._editor?.getSideContentWindowContainer(AvatarEditorSideCategory.WARDROBE) ?? null;
        break;
    }
    let removedContent = sideContainer.numChildren > 0 ? sideContainer.removeChildAt(0) : null;
    if (removedContent != null && this._contentWindow != null) {
      this._contentWindow.width -= removedContent.width;
    }
    if (sideContent != null) {
      sideContainer.addChild(sideContent);
      sideContent.visible = true;
      sideContainer.width = sideContent.width;
    } else {
      sideContainer.width = 1;
    }
    this._currentSideContentType = currentSideContentType;
    if (this._frameWindow?.content != null && this._contentWindow != null) {
      this._frameWindow.content.width = this._contentWindow.width;
    }
  }
  setViewToCategory(currentViewId) {
    if (currentViewId == null || currentViewId === "" || this._contentWindow == null) return;
    let contentArea = this._contentWindow.findChildByName("contentArea");
    if (contentArea == null) return;
    this.effectsParamViewContainer.visible = currentViewId === AvatarEditorFigureCategory.EFFECTS;
    this.collectiblesAvatarInfoContainer.visible = false;
    let wardrobe = this._contentWindow.findChildByName("wardrobe");
    if (AvatarEditorFigureCategory.NFT_FIGURES === currentViewId) {
      this._showWardrobeOnUpdate = false;
      wardrobe?.disable();
      this.setSideContent(AvatarEditorSideCategory.NOTHING);
    } else {
      wardrobe?.enable();
    }
    if (contentArea.numChildren > 0) {
      let currentContent = contentArea.getChildAt(0);
      if (currentContent != null) {
        contentArea.removeChild(currentContent);
        contentArea.invalidate();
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
    contentArea.addChild(categoryWindowContainer);
    this._editor?.activateCategory(currentViewId);
    this._currentViewId = currentViewId;
    let tabItemByName = this._tabContainer?.getTabItemByName(currentViewId) ?? null;
    if (tabItemByName != null) {
      this._tabContainer?.selector?.setSelected(tabItemByName);
    }
  }
  windowEventProc = __name((event, targetWindow) => {
    if (event.type === WindowEvent.WINDOW_EVENT_SELECTED) {
      let name = targetWindow.selector?.getSelected()?.name ?? "";
      if (name !== this._currentViewId) {
        let loadFallbackFigure = false;
        let loadRollbackFigure = false;
        let loadNftFigure = false;
        if (name !== AvatarEditorFigureCategory.EFFECTS && name !== AvatarEditorFigureCategory.HOTLOOKS) {
          if (this._editor?.hasNftOutfit() && AvatarEditorFigureCategory.NFT_FIGURES === name) {
            loadNftFigure = true;
          } else {
            if (this._editor?.hasNftOutfit() && name !== AvatarEditorFigureCategory.NFT_FIGURES) {
              loadFallbackFigure = true;
            } else {
              if (this._editor?.hasSetNftOutfitInViewer() && name !== AvatarEditorFigureCategory.NFT_FIGURES) {
                loadRollbackFigure = true;
              }
            }
          }
        }
        if (this._editor?.hasNftOutfit() && name === AvatarEditorFigureCategory.EFFECTS) {
          loadNftFigure = true;
        }
        this._editor?.toggleAvatarEditorPage(name);
        if (loadFallbackFigure) {
          this._editor?.loadFallbackFigure();
        } else {
          if (loadRollbackFigure) {
            this._editor?.loadRollbackFigure();
          } else {
            if (loadNftFigure) {
              this._editor?.loadNftFigure();
            }
          }
        }
      }
      return;
    }
    if (event.type === WindowMouseEvent.CLICK)
      switch (targetWindow.name) {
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
