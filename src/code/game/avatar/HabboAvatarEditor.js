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
    for (let category of this._categories?.getValues() ?? []) category.dispose();
    for (let sideContent of this._sideContents?.getValues() ?? []) sideContent.dispose();
    this._categories = null;
    this._sideContents = null;
    this._view?.dispose();
    this._view = null;
    this._figureSetData = null;
    this._figures.clear();
    this._figureSaver = null;
  }
  openWindow(
    figureSaver,
    allowedCategories = null,
    isSideContentEnabled = false,
    title = null,
    defaultCategory = AvatarEditorFigureCategory.GENERIC,
  ) {
    this._figureSaver = figureSaver;
    this._isSideContentEnabled = isSideContentEnabled;
    this.init(allowedCategories);
    this.selectDefaultCategory(allowedCategories, defaultCategory);
    return this._view?.getFrame(allowedCategories, title) ?? null;
  }
  embedToContext(container = null, figureSaver = null, allowedCategories = null, isSideContentEnabled = false) {
    this._figureSaver = figureSaver;
    this._isSideContentEnabled = isSideContentEnabled;
    this.init(allowedCategories);
    this._view?.embedToContext(container, allowedCategories);
    this.selectDefaultCategory(allowedCategories);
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
    let figureChanged = false;
    let figureData = this._figures.get(gender) ?? null;
    if (figureData != null) {
      figureData.loadAvatarData(figureString, gender);
      if (gender !== this._gender) {
        this.gender = gender;
        figureChanged = true;
      }
      if (this._figureString !== figureString) {
        this._figureString = figureString;
        figureChanged = true;
      }
      if (this._categories != null && figureChanged)
        for (let category of this._categories.getValues()) category.reset();
      this._view?.update();
    }
  }
  getFigureSetType(partType) {
    return this._figureSetData?.getSetType(partType) ?? null;
  }
  getPalette(paletteId) {
    return this._figureSetData?.getPalette(paletteId) ?? null;
  }
  hide() {
    this._view?.hide();
  }
  getCategoryWindowContainer(category) {
    return this._categories?.getValue(category)?.getWindowContainer() ?? null;
  }
  activateCategory(category) {
    this._categories?.getValue(category)?.switchCategory();
  }
  getSideContentWindowContainer(category) {
    return this._sideContents?.getValue(category)?.getWindowContainer() ?? null;
  }
  toggleAvatarEditorPage(category) {
    this._view?.toggleCategoryView(category, false);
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
  generateDataContent(model, partType) {
    if (model == null || partType == null) return null;
    let partItems = [];
    let colorItemLayers = [];
    for (let i = 0; i < HabboAvatarEditor.MAX_COLOR_LAYERS; i++) colorItemLayers.push([]);
    let figureSetType = this.getFigureSetType(partType);
    if (figureSetType == null) return null;
    let palette = this.getPalette(figureSetType.paletteID);
    if (palette == null) return null;
    let colourIds = this.figureData.getColourIds(partType) ?? [];
    let selectedColors = new Array(colourIds.length).fill(null);
    let showClubItemsDimmed = this.showClubItemsDimmedConfiguration();
    for (let paletteColor of palette.colors.values())
      if (paletteColor.isSelectable && (showClubItemsDimmed || this.clubMemberLevel >= paletteColor.clubLevel)) {
        for (let i = 0; i < HabboAvatarEditor.MAX_COLOR_LAYERS; i++) {
          let isClubLocked = this.clubMemberLevel < paletteColor.clubLevel;
          colorItemLayers[i].push(
            new AvatarEditorGridColorItem(AvatarEditorView.COLOUR_WINDOW.clone(), model, paletteColor, isClubLocked),
          );
        }
        if (partType !== AvatarFigurePartType.HEAD)
          for (let i = 0; i < colourIds.length; i++)
            if (paletteColor.id === colourIds[i]) {
              selectedColors[i] = paletteColor;
            }
      }
    if (
      this._manager.avatarRenderManager_
        .getMandatoryAvatarPartSetIds(this.gender, showClubItemsDimmed ? 2 : this.clubMemberLevel)
        .indexOf(partType) === -1
    ) {
      let removeIcon =
        this._manager.windowManager.assets.getAssetByName("avatar_editor_generic_remove_selection")?.content?.clone() ??
        null;
      let removeItemWindow = AvatarEditorView.THUMB_WINDOW.clone();
      removeItemWindow.name = "REMOVE_ITEM";
      let avatarEditorGridPartItem = new AvatarEditorGridPartItem(removeItemWindow, model, null, null, false);
      avatarEditorGridPartItem.iconImage = removeIcon;
      partItems.push(avatarEditorGridPartItem);
    }
    let useColors = partType !== AvatarFigurePartType.HEAD;
    let partSets = figureSetType.partSets;
    for (let i = partSets.length - 1; i >= 0; i--) {
      let withIndex = partSets.getWithIndex(i);
      if (withIndex == null) continue;
      let isGenderMatch = withIndex.gender === FigureData.UNISEX || withIndex.gender === this.gender;
      if (
        withIndex.isSelectable &&
        isGenderMatch &&
        (showClubItemsDimmed || this.clubMemberLevel >= withIndex.clubLevel)
      ) {
        let isClubLocked = this.clubMemberLevel < withIndex.clubLevel;
        if (
          !withIndex.isSellable ||
          this._manager.inventory?.hasFigureSetIdInInventory(withIndex.id) ||
          this.isDevelopmentEditor()
        ) {
          partItems.push(
            new AvatarEditorGridPartItem(
              AvatarEditorView.THUMB_WINDOW.clone(),
              model,
              withIndex,
              selectedColors,
              useColors,
              isClubLocked,
            ),
          );
        }
      }
    }
    partItems.sort(this.showClubItemsFirst ? this.orderByClubDesc : this.orderByClubAsc);
    if (this._supportsSellableFurni || this._manager.getBoolean("avatareditor.support.sellablefurni")) {
      let zoomInIcon = this._manager.windowManager.assets.getAssetByName("camera_zoom_in")?.content?.clone() ?? null;
      let getMoreWindow = AvatarEditorView.THUMB_WINDOW.clone();
      getMoreWindow.name = "GET_MORE";
      let avatarEditorGridPartItem = new AvatarEditorGridPartItem(getMoreWindow, model, null, null, false);
      avatarEditorGridPartItem.iconImage = zoomInIcon;
      partItems.push(avatarEditorGridPartItem);
    }
    for (let colorItems of colorItemLayers) colorItems.sort(this.orderPaletteByClub);
    return new CategoryData(partItems, colorItemLayers);
  }
  isSideContentEnabled() {
    return this._isSideContentEnabled;
  }
  hasInvalidClubItems() {
    return this.getCategoryValues().some((category) => category.hasClubItemsOverLevel(this.clubMemberLevel));
  }
  hasInvalidSellableItems() {
    return this.getCategoryValues().some((category) => category.hasInvalidSellableItems(this._manager.inventory));
  }
  stripClubItems() {
    for (let category of this.getCategoryValues()) category.stripClubItemsOverLevel(this.clubMemberLevel);
    this.figureData.updateView();
  }
  stripInvalidSellableItems() {
    for (let category of this.getCategoryValues()) category.stripInvalidSellableItems();
    this.figureData.updateView();
  }
  getDefaultColour(partType) {
    let figureSetType = this.getFigureSetType(partType);
    let palette = figureSetType != null ? this.getPalette(figureSetType.paletteID) : null;
    for (let color of palette?.colors.values() ?? [])
      if (color.isSelectable && this.clubMemberLevel >= color.clubLevel) return color.id;
    return -1;
  }
  get gender() {
    return this._gender;
  }
  set gender(gender) {
    if (this._gender !== gender) {
      this._gender = gender;
      for (let category of this._categories?.getValues() ?? []) category.reset();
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
    for (let category of this._categories?.getValues() ?? []) category.reset();
    for (let sideContent of this._sideContents?.getValues() ?? []) sideContent.reset();
    this._view?.update();
  }
  setAvatarEffectType(effectType) {
    this.figureData.avatarEffectType = effectType;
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
  init(allowedCategories = null) {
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
      this._view = new AvatarEditorView(this, allowedCategories);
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
      if (allowedCategories == null || allowedCategories.indexOf(AvatarEditorFigureCategory.HOTLOOKS) > -1) {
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
  selectDefaultCategory(allowedCategories, defaultCategory = AvatarEditorFigureCategory.GENERIC) {
    let hasAllowedCategories = allowedCategories != null && allowedCategories.length > 0;
    if (defaultCategory != null && (!hasAllowedCategories || allowedCategories.indexOf(defaultCategory) >= 0)) {
      this.toggleAvatarEditorPage(defaultCategory);
    } else {
      if (hasAllowedCategories) {
        this.toggleAvatarEditorPage(allowedCategories[0]);
      } else {
        this.toggleAvatarEditorPage(AvatarEditorFigureCategory.GENERIC);
      }
    }
  }
  getCategoryValues() {
    return this._categories?.getValues() ?? [];
  }
  orderByClubAsc = __name((firstItem, secondItem) => {
    let clubLevel = firstItem.partSet?.clubLevel ?? -1;
    let secondClubLevel = secondItem.partSet?.clubLevel ?? -1;
    let isSellable = firstItem.partSet?.isSellable ?? false;
    let isSecondSellable = secondItem.partSet?.isSellable ?? false;
    return isSellable && !isSecondSellable
      ? 1
      : (isSecondSellable && !isSellable) || clubLevel < secondClubLevel
        ? -1
        : clubLevel > secondClubLevel
          ? 1
          : (firstItem.partSet?.id ?? -1) - (secondItem.partSet?.id ?? -1);
  }, "orderByClubAsc");
  orderByClubDesc = __name((firstItem, secondItem) => {
    let clubLevel = firstItem.partSet?.clubLevel ?? Number.MAX_SAFE_INTEGER;
    let secondClubLevel = secondItem.partSet?.clubLevel ?? Number.MAX_SAFE_INTEGER;
    let isSellable = firstItem.partSet?.isSellable ?? false;
    let isSecondSellable = secondItem.partSet?.isSellable ?? false;
    return isSellable && !isSecondSellable
      ? 1
      : (isSecondSellable && !isSellable) || clubLevel > secondClubLevel
        ? -1
        : clubLevel < secondClubLevel
          ? 1
          : (secondItem.partSet?.id ?? -1) - (firstItem.partSet?.id ?? -1);
  }, "orderByClubDesc");
  orderPaletteByClub = __name((firstColor, secondColor) => {
    let clubLevel = firstColor.partColor?.clubLevel ?? -1;
    let secondClubLevel = secondColor.partColor?.clubLevel ?? -1;
    return clubLevel < secondClubLevel
      ? -1
      : clubLevel > secondClubLevel
        ? 1
        : (firstColor.partColor?.index ?? -1) - (secondColor.partColor?.index ?? -1);
  }, "orderPaletteByClub");
  get showClubItemsFirst() {
    return this._manager.getBoolean("avatareditor.show.clubitems.first");
  }
  showClubItemsDimmedConfiguration() {
    return this._manager.getBoolean("avatareditor.show.clubitems.dimmed");
  }
  onUserNftWardrobeMessage = __name((event) => {
    this._currentTokenId = event.getParser().currentTokenId;
    this._fallbackFigure = event.getParser().fallbackFigureString;
    this._fallbackGender = event.getParser().fallbackFigureGender;
    if (this.hasNftOutfit() && this._view?.currentViewId !== AvatarEditorFigureCategory.NFT_FIGURES) {
      this.loadFallbackFigure();
    }
  }, "onUserNftWardrobeMessage");
};
