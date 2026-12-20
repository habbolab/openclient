var HabboAvatarEditor = class HabboAvatarEditor {
  static {
    __name(this, "HabboAvatarEditor");
  }
  static DEFAULT_MALE_FIGURE = "hr-100.hd-180-7.ch-215-66.lg-270-79.sh-305-62.ha-1002-70.wa-2007";
  static DEFAULT_FEMALE_FIGURE = "hr-515-33.hd-600-1.ch-635-70.lg-716-66-62.sh-735-68";
  static MAX_COLOR_LAYERS = 2;
  _instanceId;
  _manager;
  _figureSetData;
  _view = null;
  _isInitialized = false;
  _categories = null;
  _sideContents = null;
  _figures = new Map();
  _gender = FigureData.MALE;
  _figureString = "";
  _figureSaver = null;
  _isSideContentEnabled = false;
  _effectTypeChanged = false;
  _setNftOutfit = null;
  _clubMemberLevel = 0;
  _supportsSellableFurni = false;
  _nftWardrobeSelectionMessageEvent = null;
  _currentTokenId = null;
  _fallbackFigure = HabboAvatarEditor.DEFAULT_MALE_FIGURE;
  _fallbackGender = FigureData.MALE;
  _savedFigure = HabboAvatarEditor.DEFAULT_MALE_FIGURE;
  _savedGender = FigureData.MALE;
  constructor(instanceId, manager, supportsSellableFurni = false) {
    this._instanceId = instanceId;
    this._manager = manager;
    this._figureSetData = this._manager.avatarRenderManager_.getFigureData();
    this._supportsSellableFurni = supportsSellableFurni;
  }
  dispose() {
    if (this._nftWardrobeSelectionMessageEvent != null) {
      this._manager.communication?.removeHabboConnectionMessageEvent(this._nftWardrobeSelectionMessageEvent);
      this._nftWardrobeSelectionMessageEvent = null;
    }
    for (let e of this._categories?.getValues() ?? []) e.dispose();
    for (let e of this._sideContents?.getValues() ?? []) e.dispose();
    this._categories = null;
    this._sideContents = null;
    this._view?.dispose();
    this._view = null;
    this._figureSetData = null;
    this._figures.clear();
    this._figureSaver = null;
  }
  openWindow(figureSaver, t = null, isSideContentEnabled = false, a = null, s = AvatarEditorFigureCategory.GENERIC) {
    this._figureSaver = figureSaver;
    this._isSideContentEnabled = isSideContentEnabled;
    this.init(t);
    this.selectDefaultCategory(t, s);
    return this._view?.getFrame(t, a) ?? null;
  }
  embedToContext(e = null, figureSaver = null, r = null, isSideContentEnabled = false) {
    this._figureSaver = figureSaver;
    this._isSideContentEnabled = isSideContentEnabled;
    this.init(r);
    this._view?.embedToContext(e, r);
    this.selectDefaultCategory(r);
    return true;
  }
  loadAvatarInEditor(figureString, gender, clubMemberLevel = 0) {
    switch (gender) {
      case FigureData.MALE:
      case "m":
      case "M":
        gender = FigureData.MALE;
        break;
      case FigureData.FEMALE:
      case "f":
      case "F":
        gender = FigureData.FEMALE;
        break;
      default:
        gender = FigureData.MALE;
        break;
    }
    this.clubMemberLevel = clubMemberLevel;
    let a = false;
    let s = this._figures.get(gender) ?? null;
    if (s != null) {
      s.loadAvatarData(figureString, gender);
      if (gender !== this._gender) {
        this.gender = gender;
        a = true;
      }
      if (this._figureString !== figureString) {
        this._figureString = figureString;
        a = true;
      }
      if (this._categories != null && a) for (let o of this._categories.getValues()) o.reset();
      this._view?.update();
    }
  }
  getFigureSetType(e) {
    return this._figureSetData?.getSetType(e) ?? null;
  }
  getPalette(e) {
    return this._figureSetData?.getPalette(e) ?? null;
  }
  hide() {
    this._view?.hide();
  }
  getCategoryWindowContainer(e) {
    return this._categories?.getValue(e)?.getWindowContainer() ?? null;
  }
  activateCategory(e) {
    this._categories?.getValue(e)?.switchCategory();
  }
  getSideContentWindowContainer(e) {
    return this._sideContents?.getValue(e)?.getWindowContainer() ?? null;
  }
  toggleAvatarEditorPage(e) {
    this._view?.toggleCategoryView(e, false);
  }
  useClubClothing() {
    if (this._categories != null) {
      this.update();
    }
  }
  disableClubClothing() {
    if (this._categories != null) {
      this.update();
    }
  }
  get figureData() {
    return this._figures.get(this._gender);
  }
  get instanceId() {
    return this._instanceId;
  }
  saveCurrentSelection() {
    let figureString = this.figureData.getFigureString();
    let gender = this.figureData.gender;
    if (this._figureSaver != null) {
      this._figureSaver.saveFigure(figureString, gender);
    } else {
      if (this._manager.communication != null) {
        if (this._setNftOutfit != null) {
          this._manager.communication.connection?.send(new SaveUserNftWardrobeMessageComposer(this._setNftOutfit.id));
          this.sendGetSelectedNftWardrobeOutfitMessage();
          this._setNftOutfit = null;
        } else {
          this._manager.communication.connection?.send(new UpdateFigureDataMessageComposer(figureString, gender));
        }
      }
      if (this.hasNftOutfit()) {
        this._currentTokenId = null;
      }
      this._manager.events.dispatchEvent?.(new AvatarUpdateEvent(figureString));
      if (this._effectTypeChanged) {
        if (this.figureData.avatarEffectType !== -1) {
          this._manager.inventory?.setEffectSelected(this.figureData.avatarEffectType);
        } else {
          this._manager.inventory?.deselectAllEffects(true);
        }
      }
      this._effectTypeChanged = false;
    }
  }
  generateDataContent(e, t) {
    if (e == null || t == null) return null;
    let r = [];
    let a = [];
    for (let i = 0; i < HabboAvatarEditor.MAX_COLOR_LAYERS; i++) a.push([]);
    let figureSetType = this.getFigureSetType(t);
    if (figureSetType == null) return null;
    let palette = this.getPalette(figureSetType.paletteID);
    if (palette == null) return null;
    let colourIds = this.figureData.getColourIds(t) ?? [];
    let c = new Array(colourIds.length).fill(null);
    let f = this.showClubItemsDimmedConfiguration();
    for (let p of palette.colors.values())
      if (p.isSelectable && (f || this.clubMemberLevel >= p.clubLevel)) {
        for (let i = 0; i < HabboAvatarEditor.MAX_COLOR_LAYERS; i++) {
          let v = this.clubMemberLevel < p.clubLevel;
          a[i].push(new AvatarEditorGridColorItem(AvatarEditorView.COLOUR_WINDOW.clone(), e, p, v));
        }
        if (t !== AvatarFigurePartType.HEAD)
          for (let i = 0; i < colourIds.length; i++)
            if (p.id === colourIds[i]) {
              c[i] = p;
            }
      }
    if (
      this._manager.avatarRenderManager_
        .getMandatoryAvatarPartSetIds(this.gender, f ? 2 : this.clubMemberLevel)
        .indexOf(t) === -1
    ) {
      let m =
        this._manager.windowManager.assets.getAssetByName("avatar_editor_generic_remove_selection")?.content?.clone() ??
        null;
      let v = AvatarEditorView.THUMB_WINDOW.clone();
      v.name = "REMOVE_ITEM";
      let avatarEditorGridPartItem = new AvatarEditorGridPartItem(v, e, null, null, false);
      avatarEditorGridPartItem.iconImage = m;
      r.push(avatarEditorGridPartItem);
    }
    let _ = t !== AvatarFigurePartType.HEAD;
    let partSets = figureSetType.partSets;
    for (let i = partSets.length - 1; i >= 0; i--) {
      let withIndex = partSets.getWithIndex(i);
      if (withIndex == null) continue;
      let v = withIndex.gender === FigureData.UNISEX || withIndex.gender === this.gender;
      if (withIndex.isSelectable && v && (f || this.clubMemberLevel >= withIndex.clubLevel)) {
        let w = this.clubMemberLevel < withIndex.clubLevel;
        if (
          !withIndex.isSellable ||
          this._manager.inventory?.hasFigureSetIdInInventory(withIndex.id) ||
          this.isDevelopmentEditor()
        ) {
          r.push(new AvatarEditorGridPartItem(AvatarEditorView.THUMB_WINDOW.clone(), e, withIndex, c, _, w));
        }
      }
    }
    r.sort(this.showClubItemsFirst ? this.orderByClubDesc : this.orderByClubAsc);
    if (this._supportsSellableFurni || this._manager.getBoolean("avatareditor.support.sellablefurni")) {
      let m = this._manager.windowManager.assets.getAssetByName("camera_zoom_in")?.content?.clone() ?? null;
      let v = AvatarEditorView.THUMB_WINDOW.clone();
      v.name = "GET_MORE";
      let avatarEditorGridPartItem = new AvatarEditorGridPartItem(v, e, null, null, false);
      avatarEditorGridPartItem.iconImage = m;
      r.push(avatarEditorGridPartItem);
    }
    for (let p of a) p.sort(this.orderPaletteByClub);
    return new CategoryData(r, a);
  }
  isSideContentEnabled() {
    return this._isSideContentEnabled;
  }
  hasInvalidClubItems() {
    return this.getCategoryValues().some((e) => e.hasClubItemsOverLevel(this.clubMemberLevel));
  }
  hasInvalidSellableItems() {
    return this.getCategoryValues().some((e) => e.hasInvalidSellableItems(this._manager.inventory));
  }
  stripClubItems() {
    for (let e of this.getCategoryValues()) e.stripClubItemsOverLevel(this.clubMemberLevel);
    this.figureData.updateView();
  }
  stripInvalidSellableItems() {
    for (let e of this.getCategoryValues()) e.stripInvalidSellableItems();
    this.figureData.updateView();
  }
  getDefaultColour(e) {
    let figureSetType = this.getFigureSetType(e);
    let r = figureSetType != null ? this.getPalette(figureSetType.paletteID) : null;
    for (let a of r?.colors.values() ?? []) if (a.isSelectable && this.clubMemberLevel >= a.clubLevel) return a.id;
    return -1;
  }
  get gender() {
    return this._gender;
  }
  set gender(gender) {
    if (this._gender !== gender) {
      this._gender = gender;
      for (let t of this._categories?.getValues() ?? []) t.reset();
      this._view?.update();
    }
  }
  get wardrobe() {
    return this._isInitialized ? this._sideContents?.getValue(AvatarEditorFigureCategory.WARDROBE) : null;
  }
  get effects() {
    return this._isInitialized ? this._categories?.getValue(AvatarEditorFigureCategory.EFFECTS) : null;
  }
  set clubMemberLevel(clubMemberLevel) {
    this._clubMemberLevel = clubMemberLevel;
  }
  get clubMemberLevel() {
    return this._clubMemberLevel || this._manager.sessionData?.clubLevel || 0;
  }
  verifyClubLevel() {
    return this._manager.catalog?.verifyClubLevel() ?? false;
  }
  get manager() {
    return this._manager;
  }
  get handler() {
    return this._manager.handler;
  }
  update() {
    for (let e of this._categories?.getValues() ?? []) e.reset();
    for (let e of this._sideContents?.getValues() ?? []) e.reset();
    this._view?.update();
  }
  setAvatarEffectType(e) {
    this.figureData.avatarEffectType = e;
    this.figureData.updateView();
    this._effectTypeChanged = true;
  }
  setNftOutfit(setNftOutfit) {
    this._setNftOutfit = setNftOutfit;
    this._savedFigure = this.figureData.getFigureString();
    this._savedGender = this.figureData.gender;
  }
  hasSetNftOutfitInViewer() {
    return this._setNftOutfit != null;
  }
  loadNftFigure() {
    if (this._setNftOutfit != null) {
      this.loadAvatarInEditor(this._setNftOutfit.figure, this._setNftOutfit.gender, this._clubMemberLevel);
      return;
    }
    if (this._currentTokenId != null) {
      let nftAvatarByTokenId =
        this._categories
          ?.getValue(AvatarEditorFigureCategory.NFT_FIGURES)
          ?.getNftAvatarByTokenId(this._currentTokenId) ?? null;
      if (nftAvatarByTokenId != null) {
        this.setNftOutfit(nftAvatarByTokenId);
        this.loadAvatarInEditor(nftAvatarByTokenId.figure, nftAvatarByTokenId.gender, this._clubMemberLevel);
      }
    }
  }
  loadRollbackFigure() {
    if (this._setNftOutfit != null) {
      this.loadAvatarInEditor(this._savedFigure, this._savedGender, this._clubMemberLevel);
    }
  }
  loadFallbackFigure() {
    if (this._fallbackFigure !== "") {
      this.loadAvatarInEditor(this._fallbackFigure, this._fallbackGender, this._clubMemberLevel);
    }
  }
  hasNftOutfit() {
    return this._currentTokenId != null;
  }
  get view() {
    if (this._view == null) throw new Error("Avatar editor view is not available.");
    return this._view;
  }
  openHabboClubAdWindow() {
    this._manager.catalog?.openClubCenter();
  }
  isDevelopmentEditor() {
    return this._instanceId === AvatarEditorInstanceId.DEV_TOOL_EDITOR;
  }
  init(e = null) {
    if (!this._isInitialized) {
      if (this._manager.communication != null) {
        this._nftWardrobeSelectionMessageEvent = new UserNftWardrobeSelectionMessageEvent(
          this.onUserNftWardrobeMessage,
        );
        this._manager.communication.addHabboConnectionMessageEvent(this._nftWardrobeSelectionMessageEvent);
        this.sendGetSelectedNftWardrobeOutfitMessage();
      }
      this._categories = new HabboMap();
      this._sideContents = new HabboMap();
      this._sideContents.add(AvatarEditorFigureCategory.WARDROBE, new WardrobeModel(this));
      this._view = new AvatarEditorView(this, e);
      this._figures.set(FigureData.MALE, new FigureData(this));
      this._figures.set(FigureData.FEMALE, new FigureData(this));
      this._figures.get(FigureData.MALE)?.loadAvatarData(HabboAvatarEditor.DEFAULT_MALE_FIGURE, FigureData.MALE);
      this._figures.get(FigureData.FEMALE)?.loadAvatarData(HabboAvatarEditor.DEFAULT_FEMALE_FIGURE, FigureData.FEMALE);
      this._categories.add(AvatarEditorFigureCategory.GENERIC, new BodyModel(this));
      this._categories.add(AvatarEditorFigureCategory.HEAD, new HeadModel(this));
      this._categories.add(AvatarEditorFigureCategory.TORSO, new TorsoModel(this));
      this._categories.add(AvatarEditorFigureCategory.LEGS, new LegsModel(this));
      if (this._manager.getBoolean("clothing.misc.tab.enabled")) {
        this._categories.add(AvatarEditorFigureCategory.MISC, new MiscModel(this));
      }
      if (e == null || e.indexOf(AvatarEditorFigureCategory.HOTLOOKS) > -1) {
        this._categories.add(AvatarEditorFigureCategory.HOTLOOKS, new HotLooksModel(this));
      }
      if (this._manager.getBoolean("effects.in.avatar.editor")) {
        this._categories.add(AvatarEditorFigureCategory.EFFECTS, new EffectsModel(this));
      }
      this._categories.add(AvatarEditorFigureCategory.NFT_FIGURES, new NftAvatarsModel(this));
      this._isInitialized = true;
    }
  }
  sendGetSelectedNftWardrobeOutfitMessage() {
    this._manager.communication?.connection?.send(new GetSelectedNftWardrobeOutfitMessageComposer());
  }
  selectDefaultCategory(e, t = AvatarEditorFigureCategory.GENERIC) {
    let r = e != null && e.length > 0;
    if (t != null && (!r || e.indexOf(t) >= 0)) {
      this.toggleAvatarEditorPage(t);
    } else {
      if (r) {
        this.toggleAvatarEditorPage(e[0]);
      } else {
        this.toggleAvatarEditorPage(AvatarEditorFigureCategory.GENERIC);
      }
    }
  }
  getCategoryValues() {
    return this._categories?.getValues() ?? [];
  }
  orderByClubAsc = __name((e, t) => {
    let clubLevel = e.partSet?.clubLevel ?? -1;
    let clubLevel2 = t.partSet?.clubLevel ?? -1;
    let isSellable = e.partSet?.isSellable ?? false;
    let isSellable2 = t.partSet?.isSellable ?? false;
    return isSellable && !isSellable2
      ? 1
      : (isSellable2 && !isSellable) || clubLevel < clubLevel2
        ? -1
        : clubLevel > clubLevel2
          ? 1
          : (e.partSet?.id ?? -1) - (t.partSet?.id ?? -1);
  }, "orderByClubAsc");
  orderByClubDesc = __name((e, t) => {
    let clubLevel = e.partSet?.clubLevel ?? Number.MAX_SAFE_INTEGER;
    let clubLevel2 = t.partSet?.clubLevel ?? Number.MAX_SAFE_INTEGER;
    let isSellable = e.partSet?.isSellable ?? false;
    let isSellable2 = t.partSet?.isSellable ?? false;
    return isSellable && !isSellable2
      ? 1
      : (isSellable2 && !isSellable) || clubLevel > clubLevel2
        ? -1
        : clubLevel < clubLevel2
          ? 1
          : (t.partSet?.id ?? -1) - (e.partSet?.id ?? -1);
  }, "orderByClubDesc");
  orderPaletteByClub = __name((e, t) => {
    let clubLevel = e.partColor?.clubLevel ?? -1;
    let clubLevel2 = t.partColor?.clubLevel ?? -1;
    return clubLevel < clubLevel2
      ? -1
      : clubLevel > clubLevel2
        ? 1
        : (e.partColor?.index ?? -1) - (t.partColor?.index ?? -1);
  }, "orderPaletteByClub");
  get showClubItemsFirst() {
    return this._manager.getBoolean("avatareditor.show.clubitems.first");
  }
  showClubItemsDimmedConfiguration() {
    return this._manager.getBoolean("avatareditor.show.clubitems.dimmed");
  }
  onUserNftWardrobeMessage = __name((e) => {
    this._currentTokenId = e.getParser().currentTokenId;
    this._fallbackFigure = e.getParser().fallbackFigureString;
    this._fallbackGender = e.getParser().fallbackFigureGender;
    if (this.hasNftOutfit() && this._view?.currentViewId !== AvatarEditorFigureCategory.NFT_FIGURES) {
      this.loadFallbackFigure();
    }
  }, "onUserNftWardrobeMessage");
};
