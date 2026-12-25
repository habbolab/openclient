var AvatarRenderManager = class AvatarRenderManager extends Component {
  static {
    __name(this, "AvatarRenderManager");
  }
  static AVATAR_PLACEHOLDER_FIGURE = "hd-99999-99999";
  static BUILT_IN_ANIMATION_ASSET_NAMES = ["dance_sixseven_animation"];
  _figureDataAssetName = "";
  _avatarAssetDownloadManager = null;
  _effectAssetDownloadManager = null;
  _placeholderFigure = null;
  _blockedAvatarFigure = null;
  _avatarAssetsDownloadManagerReady = false;
  _figureDataReady = false;
  _mandatoryLibrariesReady = false;
  _isReady = false;
  _inNuxFlow;
  _configurationComplete = false;
  _effectAssetsDownloadManagerReady = false;
  _initDownloadBuffer = [];
  _activeImages = new Set();
  constructor(context, flags = 0, assetLibraryCollection = null, inNuxFlow = false) {
    super(context, flags | Component.COMPONENT_FLAG_DISPOSABLE, assetLibraryCollection);
    this._localization ??= null;
    this._inNuxFlow = inNuxFlow;
  }
  get dependencies() {
    return this._inNuxFlow
      ? super.dependencies
      : super.dependencies.concat([
          new ComponentDependency(
            new IIDHabboLocalizationManager(),
            (localization) => {
              this._localization = localization;
            },
            false,
          ),
          new ComponentDependency(new IIDHabboConfigurationManager(), null, true, [
            {
              type: FlashEvent.COMPLETE,
              callback: __name((...args) => this.onConfigurationComplete(...args), "callback"),
            },
          ]),
        ]);
  }
  initComponent() {
    this._mode = RenderMode.COMPONENT;
    this._petImageListeners = new Map();
    let defaultAvatarActionsXml = createDefaultAvatarActionsXml();
    this._avatarStructure = new AvatarStructure(this);
    this._avatarStructure.initGeometry(
      toXmlElementForAvatarRenderer(this.assets.getAssetByName("HabboAvatarGeometry")?.content),
    );
    this._avatarStructure.initPartSets(
      toXmlElementForAvatarRenderer(this.assets.getAssetByName("HabboAvatarPartSets")?.content),
    );
    this._avatarStructure.initActions(this.assets, defaultAvatarActionsXml);
    this._avatarStructure.initAnimation(
      toXmlElementForAvatarRenderer(this.assets.getAssetByName("HabboAvatarAnimation")?.content),
    );
    this._avatarStructure.initFigureData(
      toXmlElementForAvatarRenderer(this.assets.getAssetByName("HabboAvatarFigure")?.content),
    );
    this._aliasCollection = new AssetAliasCollection(this, requireAssetLibraryCollection(this.context));
    this._aliasCollection.init();
    this.checkIfReady();
  }
  dispose() {
    if (!this.disposed) {
      this._avatarStructure?.dispose();
      this._avatarStructure = null;
      this._aliasCollection?.dispose();
      this._aliasCollection = null;
      this._petImageListeners?.clear();
      this._avatarAssetDownloadManager?.removeEventListener?.(
        FlashEvent.COMPLETE,
        this.onAvatarAssetsDownloadManagerReady,
      );
      this._avatarAssetDownloadManager?.dispose();
      this._avatarAssetDownloadManager = null;
      this._effectAssetDownloadManager?.removeEventListener?.(
        FlashEvent.COMPLETE,
        this.onEffectAssetsDownloadManagerReady,
      );
      this._effectAssetDownloadManager?.dispose();
      this._effectAssetDownloadManager = null;
      this._initDownloadBuffer = [];
      this._activeImages.clear();
      this._localization = null;
      this._figureDataAssetName = "";
      super.dispose();
    }
  }
  requestActions() {
    let actionsUrl = `${this.getProperty("flash.dynamic.avatar.download.url")}HabboAvatarActions.xml`;
    this.assets
      .loadAssetFromFile("HabboAvatarActions", new URLRequest(actionsUrl), "text/xml")
      .addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.onAvatarActionsLoaded);
  }
  onAvatarActionsLoaded = __name((event = null) => {
    if (this._avatarStructure == null) return;
    let defaultAvatarActionsXml = createDefaultAvatarActionsXml();
    this._avatarStructure.updateActions(
      toXmlElementForAvatarRenderer(this.assets.getAssetByName("HabboAvatarActions")?.content) ??
        defaultAvatarActionsXml,
    );
    this.registerBuiltInAnimations();
    this._configurationComplete = true;
    this.checkIfReady();
  }, "onAvatarActionsLoaded");
  registerBuiltInAnimations() {
    if (this._avatarStructure != null)
      for (let assetName of AvatarRenderManager.BUILT_IN_ANIMATION_ASSET_NAMES) {
        let animationXml = toXmlElementForAvatarRenderer(this.assets.getAssetByName(assetName)?.content);
        if (animationXml != null) {
          this._avatarStructure.registerAnimation(animationXml);
        }
      }
  }
  onConfigurationComplete = __name((event) => {
    this.requestActions();
    if (this._avatarStructure == null) return;
    let figureDataUrl = this.resolveFigureDataUrl();
    this._figureDataAssetName = figureDataUrl;
    let figureDataAsset = this.assets.getAssetByName(this._figureDataAssetName);
    if (figureDataAsset != null) {
      this.assets.removeAsset(figureDataAsset)?.dispose();
    }
    new AvatarStructureDownload(this.assets, figureDataUrl, this._avatarStructure.figureData).addEventListener(
      AvatarStructureDownload.STRUCTURE_DONE,
      this.onFigureDataDownloadDone,
    );
    if (this._avatarAssetDownloadManager == null) {
      let property = this.getProperty("flash.dynamic.avatar.download.configuration");
      let downloadUrl = this.getProperty("flash.dynamic.avatar.download.url");
      let nameTemplate = this.getProperty("flash.dynamic.avatar.download.name.template");
      this._avatarAssetDownloadManager = new AvatarAssetDownloadManager(
        this,
        this.context.assets,
        property,
        downloadUrl,
        this._avatarStructure,
        nameTemplate,
      );
      this._avatarAssetDownloadManager.addEventListener(FlashEvent.COMPLETE, this.onAvatarAssetsDownloadManagerReady);
      this._avatarAssetDownloadManager.addEventListener(
        AvatarAssetDownloadManager.LIBRARY_LOADED,
        this.onAvatarAssetsLibraryReady,
      );
    }
    if (this._effectAssetDownloadManager == null) {
      let effectMapUrl = `${this.getProperty("flash.dynamic.avatar.download.url")}effectmap.xml`;
      let property = this.getProperty("flash.dynamic.avatar.download.url");
      let nameTemplate = this.getProperty("flash.dynamic.avatar.download.name.template");
      this._effectAssetDownloadManager = new EffectAssetDownloadManager(
        this.context.assets,
        effectMapUrl,
        property,
        this._avatarStructure,
        nameTemplate,
      );
      this._effectAssetDownloadManager.addEventListener(FlashEvent.COMPLETE, this.onEffectAssetsDownloadManagerReady);
      this._effectAssetDownloadManager.addEventListener(
        EffectAssetDownloadManager.LIBRARY_LOADED,
        this.onEffectAssetsLibraryReady,
      );
    }
  }, "onConfigurationComplete");
  onMandatoryLibrariesReady() {
    this._mandatoryLibrariesReady = true;
    this.checkIfReady();
  }
  onAvatarAssetsLibraryReady = __name((event) => {
    this._aliasCollection?.onAvatarAssetsLibraryReady(event.library);
  }, "onAvatarAssetsLibraryReady");
  onEffectAssetsLibraryReady = __name((event) => {
    this._aliasCollection?.onAvatarAssetsLibraryReady(event.library);
  }, "onEffectAssetsLibraryReady");
  onFigureDataDownloadDone = __name((event = null) => {
    let figureDataAsset = this.assets.getAssetByName(this._figureDataAssetName);
    if (figureDataAsset != null) {
      this.assets.removeAsset(figureDataAsset)?.dispose();
    }
    this._figureDataReady = true;
    this._avatarStructure?.init();
    this.checkIfReady();
  }, "onFigureDataDownloadDone");
  resolveFigureDataUrl() {
    let gameDataResources = this._localization?.getGameDataResources() ?? null;
    let figurePartListUrl = gameDataResources?.getFigurePartListUrl() ?? "";
    let figurePartListHash = gameDataResources?.getFigurePartListHash() ?? "";
    return figurePartListUrl.length > 0 && figurePartListHash.length > 0
      ? `${figurePartListUrl}/${figurePartListHash}`
      : this.getProperty("external.figurepartlist.txt");
  }
  onAvatarAssetsDownloadManagerReady = __name((event = null) => {
    this._avatarAssetsDownloadManagerReady = true;
    this.checkIfReady();
  }, "onAvatarAssetsDownloadManagerReady");
  onEffectAssetsDownloadManagerReady = __name((event = null) => {
    this._effectAssetsDownloadManagerReady = true;
    this.checkIfReady();
  }, "onEffectAssetsDownloadManagerReady");
  get effectMap() {
    return this._effectAssetsDownloadManagerReady ? (this._effectAssetDownloadManager?.map ?? null) : null;
  }
  checkIfReady() {
    if (!this._isReady) {
      if (
        this._mandatoryLibrariesReady &&
        this._avatarAssetsDownloadManagerReady &&
        this._figureDataReady &&
        this._configurationComplete &&
        this._effectAssetsDownloadManagerReady
      ) {
        this._isReady = true;
        this.events.dispatchEvent?.(new FlashEvent(AvatarRenderEvent.AVATAR_RENDER_READY));
        this.purgeInitDownloadBuffer();
      }
    }
  }
  purgeInitDownloadBuffer() {
    if (this._avatarAssetDownloadManager != null) {
      for (let [figureContainer, avatarImage] of this._initDownloadBuffer)
        if (avatarImage == null || !avatarImage.disposed) {
          this._avatarAssetDownloadManager.loadFigureSetData(figureContainer, avatarImage);
        }
      this._initDownloadBuffer = [];
    }
  }
  createFigureContainer(figureString) {
    return new AvatarFigureContainer(figureString);
  }
  isFigureReady(avatarFigureContainer) {
    return avatarFigureContainer == null || this._avatarAssetDownloadManager == null
      ? false
      : this._avatarAssetDownloadManager.isReady(avatarFigureContainer);
  }
  downloadFigure(avatarFigureContainer, unknownIHabboAvatar1) {
    if (avatarFigureContainer != null) {
      if (this._avatarAssetDownloadManager == null) {
        this._initDownloadBuffer.push([avatarFigureContainer, unknownIHabboAvatar1]);
        return;
      }
      this._avatarAssetDownloadManager.loadFigureSetData(avatarFigureContainer, unknownIHabboAvatar1);
    }
  }
  createAvatarImage(figureString, scale, gender = null, unknownIHabboAvatar1 = null, effectListener = null) {
    let avatarFigureContainer = new AvatarFigureContainer(figureString);
    if (this._avatarStructure == null) {
      this._initDownloadBuffer.push([avatarFigureContainer, unknownIHabboAvatar1]);
      return null;
    }
    if (this._avatarAssetDownloadManager == null && this._mode !== RenderMode.LOCAL) {
      this._initDownloadBuffer.push([avatarFigureContainer, unknownIHabboAvatar1]);
      return null;
    }
    if (gender != null) {
      this.validateAvatarFigure(avatarFigureContainer, gender);
    }
    if (this._mode === RenderMode.LOCAL || this._avatarAssetDownloadManager?.isReady(avatarFigureContainer)) {
      let avatarImage = new AvatarImage(
        this._avatarStructure,
        this._aliasCollection,
        avatarFigureContainer,
        scale,
        this._effectAssetDownloadManager,
        effectListener,
      );
      this._activeImages.add(avatarImage);
      return avatarImage;
    }
    if (this._placeholderFigure == null) {
      this._placeholderFigure = new AvatarFigureContainer(AvatarRenderManager.AVATAR_PLACEHOLDER_FIGURE);
    }
    let placeholderAvatarImage = new PlaceholderAvatarImage(
      this._avatarStructure,
      this._aliasCollection,
      this._placeholderFigure,
      scale,
      this._effectAssetDownloadManager,
    );
    this._avatarAssetDownloadManager?.loadFigureSetData(avatarFigureContainer, unknownIHabboAvatar1);
    return placeholderAvatarImage;
  }
  createBlockedAvatarImage(figureString, scale) {
    if (this._blockedAvatarFigure == null) {
      this._blockedAvatarFigure = new AvatarFigureContainer(AvatarRenderManager.AVATAR_PLACEHOLDER_FIGURE);
    }
    return new BlockedAvatarImage(
      this._avatarStructure,
      this._aliasCollection,
      this._blockedAvatarFigure,
      scale,
      this._effectAssetDownloadManager,
    );
  }
  unregisterImage(avatarImage) {
    this._activeImages.delete(avatarImage);
  }
  getFigureData() {
    return this._avatarStructure?.figureData ?? null;
  }
  isValidFigureSetForGender(setId, gender) {
    let figurePartSet = this.getFigureData()?.getFigurePartSet(setId) ?? null;
    return figurePartSet == null
      ? false
      : figurePartSet.gender.toUpperCase() === "U" || figurePartSet.gender.toUpperCase() === gender.toUpperCase();
  }
  getFigureStringWithFigureIds(figure, gender, setIds) {
    let figureDataContainer = new FigureDataContainer();
    figureDataContainer.loadAvatarData(figure, gender);
    for (let figurePartSet of this.resolveFigureSets(setIds))
      figureDataContainer.savePartData(
        figurePartSet.type,
        figurePartSet.id,
        figureDataContainer.getColourIds(figurePartSet.type),
      );
    return figureDataContainer.getFigureString();
  }
  resolveFigureSets(setIds) {
    let figureData = this.getFigureData();
    let figurePartSets = [];
    for (let setId of setIds) {
      let figurePartSet = figureData?.getFigurePartSet(setId) ?? null;
      if (figurePartSet != null) {
        figurePartSets.push(figurePartSet);
      }
    }
    return figurePartSets;
  }
  getItemIds() {
    return this._avatarStructure?.getItemIds() ?? [];
  }
  getAnimationManager() {
    return this._avatarStructure?.animationManager ?? null;
  }
  getMandatoryAvatarPartSetIds(gender, clubLevel) {
    return this._avatarStructure?.getMandatorySetTypeIds(gender, clubLevel) ?? [];
  }
  getAssetByName(name) {
    return this._aliasCollection?.getAssetByName(name) ?? null;
  }
  get mode() {
    return this._mode;
  }
  set mode(mode) {
    this._mode = mode;
  }
  injectFigureData(figureData) {
    this._avatarStructure?.injectFigureData(toXmlElementForAvatarRenderer(figureData));
  }
  registerAnimation(animation) {
    if (animation != null) {
      this._avatarStructure?.registerAnimation(toXmlElementForAvatarRenderer(animation));
    }
  }
  validateAvatarFigure(avatarFigureContainer, gender) {
    if (this._avatarStructure == null) {
      ErrorReportStorage.addDebugData("AvatarRenderManager", "validateAvatarFigure: structure is null!");
      return false;
    }
    let changed = false;
    let mandatorySetTypeIds = this._avatarStructure.getMandatorySetTypeIds(gender, 2);
    let figureData = this._avatarStructure.figureData;
    for (let setTypeId of mandatorySetTypeIds) {
      if (!avatarFigureContainer.hasPartType(setTypeId)) {
        let defaultPartSet = this._avatarStructure.getDefaultPartSet(setTypeId, gender);
        if (defaultPartSet != null) {
          avatarFigureContainer.updatePart(setTypeId, defaultPartSet.id, [0]);
          changed = true;
        }
        continue;
      }
      let setType = figureData.getSetType(setTypeId);
      if (setType == null) {
        ErrorReportStorage.addDebugData("AvatarRenderManager", "validateAvatarFigure: setType is null!");
        continue;
      }
      if (setType.getPartSet(avatarFigureContainer.getPartSetId(setTypeId)) != null) continue;
      let defaultPartSet = this._avatarStructure.getDefaultPartSet(setTypeId, gender);
      if (defaultPartSet != null) {
        avatarFigureContainer.updatePart(setTypeId, defaultPartSet.id, [0]);
        changed = true;
      }
    }
    return !changed;
  }
  resolveClubLevel(avatarFigureContainer, userClubLevel, bodyPartIds = null) {
    if (avatarFigureContainer == null || this._avatarStructure == null) return 0;
    let maxClubLevel = 0;
    let figureData = this._avatarStructure.figureData;
    let partTypeIds = avatarFigureContainer.getPartTypeIds();
    for (let partTypeId of partTypeIds) {
      let setType = figureData.getSetType(partTypeId);
      if (setType == null) continue;
      let partSet = setType.getPartSet(avatarFigureContainer.getPartSetId(partTypeId));
      if (partSet == null) continue;
      maxClubLevel = Math.max(partSet.clubLevel, maxClubLevel);
      let palette = figureData.getPalette(setType.paletteID);
      if (palette != null)
        for (let colorId of avatarFigureContainer.getPartColorIds(partTypeId)) {
          let color = palette.getColor(colorId);
          if (color != null) {
            maxClubLevel = Math.max(color.clubLevel, maxClubLevel);
          }
        }
    }
    if (bodyPartIds == null) {
      bodyPartIds = this._avatarStructure.getBodyPartsUnordered(AvatarSetType.FULL);
    }
    for (let bodyPartId of bodyPartIds) {
      let setType = figureData.getSetType(bodyPartId);
      if (!(setType == null || partTypeIds.includes(bodyPartId))) {
        maxClubLevel = Math.max(setType.optionalFromClubLevel(userClubLevel), maxClubLevel);
      }
    }
    return maxClubLevel;
  }
  resetAssetManager() {
    this._aliasCollection?.reset();
  }
  resetAllCaches() {
    for (let avatarImage of this._activeImages) avatarImage.resetCache();
  }
  purgeAssets() {
    this._avatarAssetDownloadManager?.purge();
  }
  get isReady() {
    return this._isReady;
  }
};
