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
  constructor(e, t = 0, r = null, a = false) {
    super(e, t | Component.COMPONENT_FLAG_DISPOSABLE, r);
    this._localization ??= null;
    this._inNuxFlow = a;
  }
  get dependencies() {
    return this._inNuxFlow
      ? super.dependencies
      : super.dependencies.concat([
          new ComponentDependency(
            new IIDHabboLocalizationManager(),
            (e) => {
              this._localization = e;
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
    let e = createDefaultAvatarActionsXml();
    this._avatarStructure = new AvatarStructure(this);
    this._avatarStructure.initGeometry(
      toXmlElementForAvatarRenderer(this.assets.getAssetByName("HabboAvatarGeometry")?.content),
    );
    this._avatarStructure.initPartSets(
      toXmlElementForAvatarRenderer(this.assets.getAssetByName("HabboAvatarPartSets")?.content),
    );
    this._avatarStructure.initActions(this.assets, e);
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
    let t = createDefaultAvatarActionsXml();
    this._avatarStructure.updateActions(
      toXmlElementForAvatarRenderer(this.assets.getAssetByName("HabboAvatarActions")?.content) ?? t,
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
    let r = this.assets.getAssetByName(this._figureDataAssetName);
    if (r != null) {
      this.assets.removeAsset(r)?.dispose();
    }
    new AvatarStructureDownload(this.assets, t, this._avatarStructure.figureData).addEventListener(
      AvatarStructureDownload.STRUCTURE_DONE,
      this.onFigureDataDownloadDone,
    );
    if (this._avatarAssetDownloadManager == null) {
      let s = this.getProperty("flash.dynamic.avatar.download.configuration");
      let o = this.getProperty("flash.dynamic.avatar.download.url");
      let d = this.getProperty("flash.dynamic.avatar.download.name.template");
      this._avatarAssetDownloadManager = new AvatarAssetDownloadManager(
        this,
        this.context.assets,
        s,
        o,
        this._avatarStructure,
        d,
      );
      this._avatarAssetDownloadManager.addEventListener(FlashEvent.COMPLETE, this.onAvatarAssetsDownloadManagerReady);
      this._avatarAssetDownloadManager.addEventListener(
        AvatarAssetDownloadManager.LIBRARY_LOADED,
        this.onAvatarAssetsLibraryReady,
      );
    }
    if (this._effectAssetDownloadManager == null) {
      let s = `${this.getProperty("flash.dynamic.avatar.download.url")}effectmap.xml`;
      let o = this.getProperty("flash.dynamic.avatar.download.url");
      let d = this.getProperty("flash.dynamic.avatar.download.name.template");
      this._effectAssetDownloadManager = new EffectAssetDownloadManager(
        this.context.assets,
        s,
        o,
        this._avatarStructure,
        d,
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
    let t = this.assets.getAssetByName(this._figureDataAssetName);
    if (t != null) {
      this.assets.removeAsset(t)?.dispose();
    }
    this._figureDataReady = true;
    this._avatarStructure?.init();
    this.checkIfReady();
  }, "onFigureDataDownloadDone");
  resolveFigureDataUrl() {
    let e = this._localization?.getGameDataResources() ?? null;
    let t = e?.getFigurePartListUrl() ?? "";
    let r = e?.getFigurePartListHash() ?? "";
    return t.length > 0 && r.length > 0 ? `${t}/${r}` : this.getProperty("external.figurepartlist.txt");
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
  isFigureReady(e) {
    return e == null || this._avatarAssetDownloadManager == null ? false : this._avatarAssetDownloadManager.isReady(e);
  }
  downloadFigure(e, t) {
    if (e != null) {
      if (this._avatarAssetDownloadManager == null) {
        this._initDownloadBuffer.push([e, t]);
        return;
      }
      this._avatarAssetDownloadManager.loadFigureSetData(e, t);
    }
  }
  createAvatarImage(e, t, r = null, a = null, s = null) {
    let o = new AvatarFigureContainer(e);
    if (this._avatarStructure == null) {
      this._initDownloadBuffer.push([o, a]);
      return null;
    }
    if (this._avatarAssetDownloadManager == null && this._mode !== RenderMode.LOCAL) {
      this._initDownloadBuffer.push([o, a]);
      return null;
    }
    if (r != null) {
      this.validateAvatarFigure(o, r);
    }
    if (this._mode === RenderMode.LOCAL || this._avatarAssetDownloadManager?.isReady(o)) {
      let c = new AvatarImage(this._avatarStructure, this._aliasCollection, o, t, this._effectAssetDownloadManager, s);
      this._activeImages.add(c);
      return c;
    }
    if (this._placeholderFigure == null) {
      this._placeholderFigure = new AvatarFigureContainer(AvatarRenderManager.AVATAR_PLACEHOLDER_FIGURE);
    }
    let d = new PlaceholderAvatarImage(
      this._avatarStructure,
      this._aliasCollection,
      this._placeholderFigure,
      t,
      this._effectAssetDownloadManager,
    );
    this._avatarAssetDownloadManager?.loadFigureSetData(o, a);
    return d;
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
  unregisterImage(e) {
    this._activeImages.delete(e);
  }
  getFigureData() {
    return this._avatarStructure?.figureData ?? null;
  }
  isValidFigureSetForGender(e, t) {
    let r = this.getFigureData()?.getFigurePartSet(e) ?? null;
    return r == null ? false : r.gender.toUpperCase() === "U" || r.gender.toUpperCase() === t.toUpperCase();
  }
  getFigureStringWithFigureIds(e, t, r) {
    let a = new FigureDataContainer();
    a.loadAvatarData(e, t);
    for (let s of this.resolveFigureSets(r)) a.savePartData(s.type, s.id, a.getColourIds(s.type));
    return a.getFigureString();
  }
  resolveFigureSets(e) {
    let t = this.getFigureData();
    let r = [];
    for (let a of e) {
      let s = t?.getFigurePartSet(a) ?? null;
      if (s != null) {
        r.push(s);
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
  set mode(e) {
    this._mode = e;
  }
  injectFigureData(e) {
    this._avatarStructure?.injectFigureData(toXmlElementForAvatarRenderer(e));
  }
  registerAnimation(e) {
    if (e != null) {
      this._avatarStructure?.registerAnimation(toXmlElementForAvatarRenderer(e));
    }
  }
  validateAvatarFigure(e, t) {
    if (this._avatarStructure == null) {
      ErrorReportStorage.addDebugData("AvatarRenderManager", "validateAvatarFigure: structure is null!");
      return false;
    }
    let r = false;
    let s = this._avatarStructure.getMandatorySetTypeIds(t, 2);
    let o = this._avatarStructure.figureData;
    for (let d of s) {
      if (!e.hasPartType(d)) {
        let b = this._avatarStructure.getDefaultPartSet(d, t);
        if (b != null) {
          e.updatePart(d, b.id, [0]);
          r = true;
        }
        continue;
      }
      let c = o.getSetType(d);
      if (c == null) {
        ErrorReportStorage.addDebugData("AvatarRenderManager", "validateAvatarFigure: setType is null!");
        continue;
      }
      if (c.getPartSet(e.getPartSetId(d)) != null) continue;
      let l = this._avatarStructure.getDefaultPartSet(d, t);
      if (l != null) {
        e.updatePart(d, l.id, [0]);
        r = true;
      }
    }
    return !r;
  }
  resolveClubLevel(e, t, r = null) {
    if (e == null || this._avatarStructure == null) return 0;
    let a = 0;
    let s = this._avatarStructure.figureData;
    let o = e.getPartTypeIds();
    for (let d of o) {
      let c = s.getSetType(d);
      if (c == null) continue;
      let f = c.getPartSet(e.getPartSetId(d));
      if (f == null) continue;
      a = Math.max(f.clubLevel, a);
      let l = s.getPalette(c.paletteID);
      if (l != null)
        for (let b of e.getPartColorIds(d)) {
          let _ = l.getColor(b);
          if (_ != null) {
            a = Math.max(_.clubLevel, a);
          }
        }
    }
    if (r == null) {
      r = this._avatarStructure.getBodyPartsUnordered(AvatarSetType.FULL);
    }
    for (let d of r) {
      let c = s.getSetType(d);
      if (!(c == null || o.includes(d))) {
        a = Math.max(c.optionalFromClubLevel(t), a);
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
