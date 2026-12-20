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
  constructor(e, t = 0, assetLibraryCollection = null, inNuxFlow = false) {
    super(e, t | Component.COMPONENT_FLAG_DISPOSABLE, assetLibraryCollection);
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
            { type: FlashEvent.COMPLETE, callback: __name((...e) => this.onConfigurationComplete(...e), "callback") },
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
      this._petImageListeners.clear();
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
    let e = `${this.getProperty("flash.dynamic.avatar.download.url")}HabboAvatarActions.xml`;
    this.assets
      .loadAssetFromFile("HabboAvatarActions", new URLRequest(e), "text/xml")
      .addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.onAvatarActionsLoaded);
  }
  onAvatarActionsLoaded = __name((e = null) => {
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
      for (let e of AvatarRenderManager.BUILT_IN_ANIMATION_ASSET_NAMES) {
        let t = toXmlElementForAvatarRenderer(this.assets.getAssetByName(e)?.content);
        if (t != null) {
          this._avatarStructure.registerAnimation(t);
        }
      }
  }
  onConfigurationComplete = __name((e) => {
    this.requestActions();
    if (this._avatarStructure == null) return;
    let t = this.resolveFigureDataUrl();
    this._figureDataAssetName = t;
    let assetByName = this.assets.getAssetByName(this._figureDataAssetName);
    if (assetByName != null) {
      this.assets.removeAsset(assetByName)?.dispose();
    }
    new AvatarStructureDownload(this.assets, t, this._avatarStructure.figureData).addEventListener(
      AvatarStructureDownload.STRUCTURE_DONE,
      this.onFigureDataDownloadDone,
    );
    if (this._avatarAssetDownloadManager == null) {
      let property = this.getProperty("flash.dynamic.avatar.download.configuration");
      let property2 = this.getProperty("flash.dynamic.avatar.download.url");
      let property3 = this.getProperty("flash.dynamic.avatar.download.name.template");
      this._avatarAssetDownloadManager = new AvatarAssetDownloadManager(
        this,
        this.context.assets,
        property,
        property2,
        this._avatarStructure,
        property3,
      );
      this._avatarAssetDownloadManager.addEventListener(FlashEvent.COMPLETE, this.onAvatarAssetsDownloadManagerReady);
      this._avatarAssetDownloadManager.addEventListener(
        AvatarAssetDownloadManager.LIBRARY_LOADED,
        this.onAvatarAssetsLibraryReady,
      );
    }
    if (this._effectAssetDownloadManager == null) {
      let s = `${this.getProperty("flash.dynamic.avatar.download.url")}effectmap.xml`;
      let property = this.getProperty("flash.dynamic.avatar.download.url");
      let property2 = this.getProperty("flash.dynamic.avatar.download.name.template");
      this._effectAssetDownloadManager = new EffectAssetDownloadManager(
        this.context.assets,
        s,
        property,
        this._avatarStructure,
        property2,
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
  onAvatarAssetsLibraryReady = __name((e) => {
    this._aliasCollection?.onAvatarAssetsLibraryReady(e.library);
  }, "onAvatarAssetsLibraryReady");
  onEffectAssetsLibraryReady = __name((e) => {
    this._aliasCollection?.onAvatarAssetsLibraryReady(e.library);
  }, "onEffectAssetsLibraryReady");
  onFigureDataDownloadDone = __name((e = null) => {
    let assetByName = this.assets.getAssetByName(this._figureDataAssetName);
    if (assetByName != null) {
      this.assets.removeAsset(assetByName)?.dispose();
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
  onAvatarAssetsDownloadManagerReady = __name((e = null) => {
    this._avatarAssetsDownloadManagerReady = true;
    this.checkIfReady();
  }, "onAvatarAssetsDownloadManagerReady");
  onEffectAssetsDownloadManagerReady = __name((e = null) => {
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
      for (let [e, t] of this._initDownloadBuffer)
        if (t == null || !t.disposed) {
          this._avatarAssetDownloadManager.loadFigureSetData(e, t);
        }
      this._initDownloadBuffer = [];
    }
  }
  createFigureContainer(e) {
    return new AvatarFigureContainer(e);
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
  createAvatarImage(e, t, r = null, unknownIHabboAvatar1 = null, s = null) {
    let avatarFigureContainer = new AvatarFigureContainer(e);
    if (this._avatarStructure == null) {
      this._initDownloadBuffer.push([avatarFigureContainer, unknownIHabboAvatar1]);
      return null;
    }
    if (this._avatarAssetDownloadManager == null && this._mode !== RenderMode.LOCAL) {
      this._initDownloadBuffer.push([avatarFigureContainer, unknownIHabboAvatar1]);
      return null;
    }
    if (r != null) {
      this.validateAvatarFigure(avatarFigureContainer, r);
    }
    if (this._mode === RenderMode.LOCAL || this._avatarAssetDownloadManager?.isReady(avatarFigureContainer)) {
      let avatarImage = new AvatarImage(
        this._avatarStructure,
        this._aliasCollection,
        avatarFigureContainer,
        t,
        this._effectAssetDownloadManager,
        s,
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
      t,
      this._effectAssetDownloadManager,
    );
    this._avatarAssetDownloadManager?.loadFigureSetData(avatarFigureContainer, unknownIHabboAvatar1);
    return placeholderAvatarImage;
  }
  createBlockedAvatarImage(e, t) {
    if (this._blockedAvatarFigure == null) {
      this._blockedAvatarFigure = new AvatarFigureContainer(AvatarRenderManager.AVATAR_PLACEHOLDER_FIGURE);
    }
    return new BlockedAvatarImage(
      this._avatarStructure,
      this._aliasCollection,
      this._blockedAvatarFigure,
      t,
      this._effectAssetDownloadManager,
    );
  }
  unregisterImage(avatarImage) {
    this._activeImages.delete(avatarImage);
  }
  getFigureData() {
    return this._avatarStructure?.figureData ?? null;
  }
  isValidFigureSetForGender(e, t) {
    let figurePartSet = this.getFigureData()?.getFigurePartSet(e) ?? null;
    return figurePartSet == null
      ? false
      : figurePartSet.gender.toUpperCase() === "U" || figurePartSet.gender.toUpperCase() === t.toUpperCase();
  }
  getFigureStringWithFigureIds(e, t, r) {
    let figureDataContainer = new FigureDataContainer();
    figureDataContainer.loadAvatarData(e, t);
    for (let s of this.resolveFigureSets(r))
      figureDataContainer.savePartData(s.type, s.id, figureDataContainer.getColourIds(s.type));
    return figureDataContainer.getFigureString();
  }
  resolveFigureSets(e) {
    let figureData = this.getFigureData();
    let r = [];
    for (let a of e) {
      let figurePartSet = figureData?.getFigurePartSet(a) ?? null;
      if (figurePartSet != null) {
        r.push(figurePartSet);
      }
    }
    return r;
  }
  getItemIds() {
    return this._avatarStructure?.getItemIds() ?? [];
  }
  getAnimationManager() {
    return this._avatarStructure?.animationManager ?? null;
  }
  getMandatoryAvatarPartSetIds(e, t) {
    return this._avatarStructure?.getMandatorySetTypeIds(e, t) ?? [];
  }
  getAssetByName(e) {
    return this._aliasCollection?.getAssetByName(e) ?? null;
  }
  get mode() {
    return this._mode;
  }
  set mode(mode) {
    this._mode = mode;
  }
  injectFigureData(e) {
    this._avatarStructure?.injectFigureData(toXmlElementForAvatarRenderer(e));
  }
  registerAnimation(e) {
    if (e != null) {
      this._avatarStructure?.registerAnimation(toXmlElementForAvatarRenderer(e));
    }
  }
  validateAvatarFigure(avatarFigureContainer, t) {
    if (this._avatarStructure == null) {
      ErrorReportStorage.addDebugData("AvatarRenderManager", "validateAvatarFigure: structure is null!");
      return false;
    }
    let r = false;
    let mandatorySetTypeIds = this._avatarStructure.getMandatorySetTypeIds(t, 2);
    let figureData = this._avatarStructure.figureData;
    for (let d of mandatorySetTypeIds) {
      if (!avatarFigureContainer.hasPartType(d)) {
        let defaultPartSet = this._avatarStructure.getDefaultPartSet(d, t);
        if (defaultPartSet != null) {
          avatarFigureContainer.updatePart(d, defaultPartSet.id, [0]);
          r = true;
        }
        continue;
      }
      let setType = figureData.getSetType(d);
      if (setType == null) {
        ErrorReportStorage.addDebugData("AvatarRenderManager", "validateAvatarFigure: setType is null!");
        continue;
      }
      if (setType.getPartSet(avatarFigureContainer.getPartSetId(d)) != null) continue;
      let defaultPartSet = this._avatarStructure.getDefaultPartSet(d, t);
      if (defaultPartSet != null) {
        avatarFigureContainer.updatePart(d, defaultPartSet.id, [0]);
        r = true;
      }
    }
    return !r;
  }
  resolveClubLevel(avatarFigureContainer, t, r = null) {
    if (avatarFigureContainer == null || this._avatarStructure == null) return 0;
    let a = 0;
    let figureData = this._avatarStructure.figureData;
    let partTypeIds = avatarFigureContainer.getPartTypeIds();
    for (let d of partTypeIds) {
      let setType = figureData.getSetType(d);
      if (setType == null) continue;
      let partSet = setType.getPartSet(avatarFigureContainer.getPartSetId(d));
      if (partSet == null) continue;
      a = Math.max(partSet.clubLevel, a);
      let palette = figureData.getPalette(setType.paletteID);
      if (palette != null)
        for (let b of avatarFigureContainer.getPartColorIds(d)) {
          let color = palette.getColor(b);
          if (color != null) {
            a = Math.max(color.clubLevel, a);
          }
        }
    }
    if (r == null) {
      r = this._avatarStructure.getBodyPartsUnordered(AvatarSetType.FULL);
    }
    for (let d of r) {
      let setType = figureData.getSetType(d);
      if (!(setType == null || partTypeIds.includes(d))) {
        a = Math.max(setType.optionalFromClubLevel(t), a);
      }
    }
    return a;
  }
  resetAssetManager() {
    this._aliasCollection?.reset();
  }
  resetAllCaches() {
    for (let e of this._activeImages) e.resetCache();
  }
  purgeAssets() {
    this._avatarAssetDownloadManager?.purge();
  }
  get isReady() {
    return this._isReady;
  }
};
