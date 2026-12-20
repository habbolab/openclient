var RoomContentLoader = class RoomContentLoader {
  constructor(baseUrl) {
    this._baseUrl = baseUrl;
  }
  static {
    __name(this, "RoomContentLoader");
  }
  static CONTENT_LOADER_READY = "RCL_LOADER_READY";
  static ASSET_LIBRARY_NAME_PREFIX = "RoomContentLoader ";
  static STATE_CREATED = 0;
  static STATE_INITIALIZING = 1;
  static STATE_READY = 2;
  static PLACE_HOLDER = "place_holder";
  static PLACE_HOLDER_WALL_ITEM = "wall_place_holder";
  static PLACE_HOLDER_PET = "pet_place_holder";
  static PLACE_HOLDER_DEFAULT = RoomContentLoader.PLACE_HOLDER;
  static ROOM_CONTENT = "room";
  static TILE_CURSOR = "tile_cursor";
  static SELECTION_ARROW = "selection_arrow";
  static PLACE_HOLDER_TYPES = [
    RoomContentLoader.PLACE_HOLDER,
    RoomContentLoader.PLACE_HOLDER_WALL_ITEM,
    RoomContentLoader.PLACE_HOLDER_PET,
    RoomContentLoader.ROOM_CONTENT,
    RoomContentLoader.TILE_CURSOR,
    RoomContentLoader.SELECTION_ARROW,
  ];
  static PLACE_HOLDER_TYPES_GPU = [
    RoomContentLoader.PLACE_HOLDER,
    RoomContentLoader.PLACE_HOLDER_WALL_ITEM,
    RoomContentLoader.PLACE_HOLDER_PET,
    RoomContentLoader.ROOM_CONTENT,
    RoomContentLoader.SELECTION_ARROW,
  ];
  static UNUSED_CONTENT_PURGE_DELAY_MS = 20 * 1e3;
  static CONTENT_LOAD_TIMEOUT_MS = 30 * 1e3;
  _libraries = new HabboMap();
  _events = new HabboMap();
  _additionalObjectTypeLibraries = new HabboMap();
  _graphicAssetCollections = new HabboMap();
  _activeObjectTypes = new HabboMap();
  _activeObjectTypeIds = new HabboMap();
  _wallItemTypes = new HabboMap();
  _roomContentLoaderWallItemTypeIds = new HabboMap();
  _petTypes = new HabboMap();
  _petColors = new HabboMap();
  _petLayers = new HabboMap();
  _furniRevisions = new HabboMap();
  _objectAliases = new HabboMap();
  _objectOriginalNames = new HabboMap();
  _objectAdUrls = new HabboMap();
  _activeObjects = {};
  _wallItems = {};
  _pets = {};
  _visualizationFactory = null;
  _state = RoomContentLoader.STATE_CREATED;
  _stateEvents = null;
  _previewerDisposed = false;
  _furniDataPopulated = false;
  _dynamicDownloadUrl = "";
  _dynamicDownloadNameTemplate = "";
  _iconDownloadNameTemplate = "";
  _petDownloadUrl = "";
  _petDownloadNameTemplate = "";
  _waitingForSessionDataManager = false;
  _lastAssetCompressionTime = 0;
  _sessionDataManager = null;
  _iconAssets = null;
  _iconListener = null;
  _configuration = null;
  _ignoredFurniTypes = null;
  get fileProxy() {
    return Core.instance?.fileProxy ?? null;
  }
  get disposed() {
    return this._previewerDisposed;
  }
  get isReady() {
    return this._state === RoomContentLoader.STATE_READY;
  }
  set sessionDataManager(sessionDataManager) {
    this._sessionDataManager = sessionDataManager;
    if (this._waitingForSessionDataManager) {
      this._waitingForSessionDataManager = false;
      this.initFurnitureData();
    }
  }
  set visualizationFactory(visualizationFactory) {
    this._visualizationFactory = visualizationFactory;
  }
  set iconAssets(iconAssets) {
    this._iconAssets = iconAssets;
  }
  set iconListener(iconListener) {
    this._iconListener = iconListener;
  }
  initialize(stateEvents, configuration) {
    this._stateEvents = stateEvents;
    this._dynamicDownloadUrl = configuration.getProperty("flash.dynamic.download.url");
    this._dynamicDownloadNameTemplate = configuration.getProperty("flash.dynamic.download.name.template");
    this._iconDownloadNameTemplate = configuration.getProperty("flash.dynamic.icon.download.name.template");
    this._petDownloadUrl = configuration.getProperty("pet.dynamic.download.url");
    this._petDownloadNameTemplate = configuration.getProperty("pet.dynamic.download.name.template");
    this._configuration = configuration;
    this._state = RoomContentLoader.STATE_INITIALIZING;
    this.initFurnitureData();
    this.initPetData(configuration);
  }
  dispose() {
    if (!this._previewerDisposed) {
      for (let e of this._libraries.getValues()) e.dispose();
      this._libraries.dispose();
      this._events.dispose();
      this._activeObjectTypes.dispose();
      this._activeObjectTypeIds.dispose();
      this._wallItemTypes.dispose();
      this._roomContentLoaderWallItemTypeIds.dispose();
      this._petTypes.dispose();
      this._petColors.dispose();
      this._petLayers.dispose();
      this._furniRevisions.dispose();
      this._objectAliases.dispose();
      this._objectOriginalNames.dispose();
      this._objectAdUrls.dispose();
      for (let e of this._graphicAssetCollections.getValues()) e.dispose();
      this._graphicAssetCollections.dispose();
      this._additionalObjectTypeLibraries.dispose();
      for (let e of Object.keys(this._activeObjects)) delete this._activeObjects[e];
      for (let e of Object.keys(this._wallItems)) delete this._wallItems[e];
      for (let e of Object.keys(this._pets)) delete this._pets[e];
      this._stateEvents = null;
      this._sessionDataManager = null;
      this._configuration = null;
      this._visualizationFactory = null;
      this._iconAssets = null;
      this._iconListener = null;
      this._ignoredFurniTypes = null;
      this._previewerDisposed = true;
    }
  }
  initPetData(e) {
    let t = e.getProperty("pet.configuration").split(",");
    let r = 0;
    for (let a of t) {
      this._pets[a] = r;
      this._petTypes.add(r, a);
      r++;
    }
  }
  initFurnitureData() {
    if (this._sessionDataManager == null) {
      this._waitingForSessionDataManager = true;
      return;
    }
    let furniData = this._sessionDataManager.getFurniData(this);
    if (furniData != null) {
      this._sessionDataManager.removeFurniDataListener(this);
      this.populateFurniData(furniData);
      this._furniDataPopulated = true;
      this.parseIgnoredFurniTypes();
      this.continueInitilization();
    }
  }
  parseIgnoredFurniTypes() {
    let property = this._configuration?.getProperty("gpu.ignored_furni") ?? "";
    if (property) {
      this._ignoredFurniTypes = property.split(",").map((t) => StringUtil.trim(t));
    }
  }
  isIgnoredFurniType(e) {
    return this._ignoredFurniTypes?.includes(e) ?? false;
  }
  populateFurniData(e) {
    for (let t of e) {
      let r = t.id;
      let a = t.className;
      if (t.hasIndexedColor) {
        a = `${a}*${t.colourIndex}`;
      }
      if (t.adUrl != null && t.adUrl.length > 0) {
        this._objectAdUrls.add(a, t.adUrl);
      }
      let s = t.className;
      if (t.type === "s") {
        this._activeObjectTypes.add(r, a);
        this._activeObjectTypeIds.add(a, r);
        if (this._activeObjects[s] == null) {
          this._activeObjects[s] = true;
        }
      } else {
        if (t.type === "i") {
          if (a === "post.it") {
            a = "post_it";
            s = "post_it";
          }
          if (a === "post.it.vd") {
            a = "post_it_vd";
            s = "post_it_vd";
          }
          this._wallItemTypes.add(r, a);
          this._roomContentLoaderWallItemTypeIds.add(a, r);
          if (this._wallItems[s] == null) {
            this._wallItems[s] = true;
          }
        }
      }
      let value = this._furniRevisions.getValue(s) ?? 0;
      if (t.revision > value) {
        this._furniRevisions.remove(s);
        this._furniRevisions.add(s, t.revision);
      }
    }
  }
  continueInitilization() {
    if (this._furniDataPopulated) {
      this._state = RoomContentLoader.STATE_READY;
      this._stateEvents?.dispatchEvent?.(new FlashEvent(RoomContentLoader.CONTENT_LOADER_READY));
    }
  }
  setRoomObjectAlias(e, t) {
    this._objectAliases.remove(e);
    this._objectAliases.add(e, t);
    this._objectOriginalNames.remove(t);
    this._objectOriginalNames.add(t, e);
  }
  getRoomObjectAlias(e) {
    return this._objectAliases.getValue(e) ?? e;
  }
  getRoomObjectOriginalName(e) {
    return this._objectOriginalNames.getValue(e) ?? e;
  }
  getObjectCategory(e) {
    return e == null
      ? RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED
      : this._activeObjects[e] != null
        ? RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE
        : this._wallItems[e] != null
          ? RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
          : this._pets[e] != null
            ? RoomObjectCategoryEnum.OBJECT_CATEGORY_USER
            : e.indexOf("poster") === 0
              ? RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
              : e === "room"
                ? RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM
                : e === RoomObjectUserTypes.USER ||
                    e === RoomObjectUserTypes.PET ||
                    e === RoomObjectUserTypes.BOT ||
                    e === RoomObjectUserTypes.RENTABLE_BOT
                  ? RoomObjectCategoryEnum.OBJECT_CATEGORY_USER
                  : e === RoomContentLoader.TILE_CURSOR || e === RoomContentLoader.SELECTION_ARROW
                    ? RoomObjectCategoryEnum.OBJECT_CATEGORY_CURSOR
                    : RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED;
  }
  getPlaceHolderType(e) {
    return this._activeObjects[e] != null
      ? RoomContentLoader.PLACE_HOLDER
      : this._wallItems[e] != null
        ? RoomContentLoader.PLACE_HOLDER_WALL_ITEM
        : this._pets[e] != null
          ? RoomContentLoader.PLACE_HOLDER_PET
          : RoomContentLoader.PLACE_HOLDER_DEFAULT;
  }
  getPlaceHolderTypes() {
    return [...RoomContentLoader.PLACE_HOLDER_TYPES];
  }
  getActiveObjectType(e) {
    let value = this._activeObjectTypes.getValue(e) ?? null;
    value == null;
    return this.getObjectType(value);
  }
  getActiveObjectTypeId(e) {
    return this._activeObjectTypeIds.getValue(e) ?? -1;
  }
  getWallItemType(e, t = null) {
    let r = this._wallItemTypes.getValue(e) ?? null;
    if (r === "poster" && t != null) {
      r = r + t;
    }
    return this.getObjectType(r);
  }
  getWallItemTypeId(e) {
    return this._roomContentLoaderWallItemTypeIds.getValue(e) ?? -1;
  }
  getPetType(e) {
    return this._petTypes.getValue(e) ?? null;
  }
  getPetTypeId(e) {
    return this._pets[e] ?? -1;
  }
  getPetColor(e, t) {
    return (this._petColors.getValue(e) ?? null)?.getValue(String(t)) ?? null;
  }
  getPetColorsByTag(e, t) {
    let value = this._petColors.getValue(e) ?? null;
    let a = [];
    if (value != null)
      for (let s of value.getValues())
        if (s.tag === t) {
          a.push(s);
        }
    return a;
  }
  getPetLayerIdForTag(e, t, r = 64) {
    let value = (this._petLayers.getValue(e) ?? null)?.getValue(String(r)) ?? null;
    return value == null ? -1 : (value.get(t) ?? -1);
  }
  getPetDefaultPalette(e, t) {
    let value = this._petColors.getValue(e) ?? null;
    if (value == null) return null;
    for (let a of value.getValues()) if (a.layerTags.includes(t) && a.isMaster) return a;
    return null;
  }
  getActiveObjectColorIndex(e) {
    return this.getObjectColorIndex(this._activeObjectTypes.getValue(e) ?? null);
  }
  getWallItemColorIndex(e) {
    return this.getObjectColorIndex(this._wallItemTypes.getValue(e) ?? null);
  }
  getRoomObjectAdURL(e) {
    return this._objectAdUrls.getValue(e) ?? "";
  }
  getObjectType(e) {
    if (e == null) return null;
    let index = e.indexOf("*");
    return index >= 0 ? e.substring(0, index) : e;
  }
  getObjectColorIndex(e) {
    if (e == null) return -1;
    let index = e.indexOf("*");
    return index >= 0 ? Number.parseInt(e.substring(index + 1), 10) : 0;
  }
  getContentType(e) {
    return e;
  }
  hasInternalContent(e) {
    e = RoomObjectUserTypes.getVisualizationType(e);
    return (
      e === RoomObjectVisualizationEnum.USER ||
      e === RoomObjectVisualizationEnum.SNOWBALL ||
      e === RoomObjectVisualizationEnum.SNOW_SPLASH
    );
  }
  getObjectRevision(e) {
    let objectCategory = this.getObjectCategory(e);
    return objectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE ||
      objectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
      ? (e.indexOf("poster") === 0 && (e = "poster"), this._furniRevisions.getValue(e) ?? 0)
      : 0;
  }
  getObjectContentURLs(e, t = null, r = false) {
    let contentType = this.getContentType(e);
    switch (contentType) {
      case RoomContentLoader.PLACE_HOLDER:
        return [this.resolveLocalOrAssetBaseUrl("PlaceHolderFurniture.swf")];
      case RoomContentLoader.PLACE_HOLDER_WALL_ITEM:
        return [this.resolveLocalOrAssetBaseUrl("PlaceHolderWallItem.swf")];
      case RoomContentLoader.PLACE_HOLDER_PET:
        return [this.resolveLocalOrAssetBaseUrl("PlaceHolderPet.swf")];
      case RoomContentLoader.ROOM_CONTENT:
        return [this.resolveLocalOrAssetBaseUrl("HabboRoomContent.swf")];
      case RoomContentLoader.TILE_CURSOR:
        return [this.resolveLocalOrAssetBaseUrl("TileCursor.swf")];
      case RoomContentLoader.SELECTION_ARROW:
        return [this.resolveLocalOrAssetBaseUrl("SelectionArrow.swf")];
      default: {
        let objectCategory = this.getObjectCategory(contentType);
        if (
          objectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE ||
          objectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
        ) {
          let roomObjectAlias = this.getRoomObjectAlias(contentType);
          let d = r ? this._iconDownloadNameTemplate : this._dynamicDownloadNameTemplate;
          d = d.replace(/%typeid%/, roomObjectAlias);
          d = d.replace(/%revision%/, String(this.getObjectRevision(contentType)));
          if (r) {
            let c = t != null && t !== "" && this._activeObjectTypeIds.hasKey(`${e}*${t}`);
            d = d.replace(/%param%/, c ? `_${t}` : "");
          }
          return [`${this._dynamicDownloadUrl}${d}`];
        }
        if (objectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
          let o = `${this._petDownloadUrl}${this._petDownloadNameTemplate}`;
          o = o.replace(/%type%/, contentType);
          return [o];
        }
        return [];
      }
    }
  }
  resolveLocalOrAssetBaseUrl(e) {
    return this.fileProxy?.localFileExists(e) ? this.fileProxy.localFilePath(e) : `${this._petDownloadUrl}${e}`;
  }
  insertObjectContent(e, t, assetLibraryCollection) {
    if (assetLibraryCollection == null) return false;
    let assetLibraryType = this.getAssetLibraryType(assetLibraryCollection);
    if (assetLibraryType == null) return false;
    switch (t) {
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE:
        this._activeObjectTypes.setProperty(e, assetLibraryType);
        this._activeObjectTypeIds.add(assetLibraryType, e);
        break;
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM:
        this._wallItemTypes.setProperty(e, assetLibraryType);
        break;
      default:
        throw new Error(`Registering content library for unsupported category ${t}!`);
    }
    let s = this.addAssetLibraryCollection(assetLibraryType, null);
    if (
      s == null ||
      (s.addAssetLibrary(assetLibraryCollection),
      !this.initializeGraphicAssetCollection(assetLibraryType, assetLibraryCollection))
    )
      return false;
    switch (t) {
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE:
        if (this._activeObjects[assetLibraryType] == null) {
          this._activeObjects[assetLibraryType] = true;
        }
        break;
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM:
        if (this._wallItems[assetLibraryType] == null) {
          this._wallItems[assetLibraryType] = true;
        }
        break;
      default:
        throw new Error(`Registering content library for unsupported category ${t}!`);
    }
    let roomContentLoadedEvent = new RoomContentLoadedEvent(
      RoomContentLoadedEvent.CONTENT_LOAD_SUCCESS,
      assetLibraryType,
    );
    this.getAssetLibraryEventDispatcher(assetLibraryType, true)?.dispatchEvent?.(roomContentLoadedEvent);
    return true;
  }
  getObjectUrl(e, t) {
    let r = null;
    if (e.includes(",")) {
      r = e;
      e = r.split(",")[0];
    }
    let a = r != null ? this.getObjectContentURLs(r, t, true) : this.getObjectContentURLs(e, t, true);
    return a.length > 0 ? a[0] : null;
  }
  loadThumbnailContent(e, t, r, eventDispatcher) {
    let s = null;
    if (t.includes(",")) {
      s = t;
      t = s.split(",")[0];
    }
    let o = s != null ? this.getObjectContentURLs(s, r, true) : this.getObjectContentURLs(t, r, true);
    if (this._iconAssets == null || o.length === 0) return false;
    for (let d of o) {
      let assetFromFile = this._iconAssets.loadAssetFromFile([t, r].join("_"), new URLRequest(d), "image/png", e);
      assetFromFile.addEventListener?.(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.onContentLoaded);
      assetFromFile.addEventListener?.(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, this.onContentLoaded);
    }
    return true;
  }
  loadObjectContent(e, eventDispatcher) {
    if (e == null || e === "") return false;
    let r = null;
    if (e.includes(",")) {
      r = e;
      e = r.split(",")[0];
    }
    if (this.getAssetLibrary(e) != null || this.getAssetLibraryEventDispatcher(e) != null) return false;
    let a = this.addAssetLibraryCollection(e, eventDispatcher);
    if (a == null || this.isIgnoredFurniType(e)) return false;
    let s = r != null ? this.getObjectContentURLs(r) : this.getObjectContentURLs(e);
    if (s.length === 0) return false;
    a.addEventListener?.(AssetLibrary.ASSET_LIBRARY_LOADED, this.onContentLoaded);
    for (let o of s) {
      let libraryLoader = new LibraryLoader();
      a.loadFromFile(libraryLoader, true);
      libraryLoader.addEventListener?.(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_ERROR, this.onContentLoadError);
      libraryLoader.load(new URLRequest(o));
    }
    return true;
  }
  onContentLoadError = __name((e) => {
    let t = e instanceof FlashEvent ? e.target : null;
    if (t != null)
      for (let r of this.getPlaceHolderTypes()) {
        let objectContentURLs = this.getObjectContentURLs(r);
        if (objectContentURLs.length > 0 && t.url != null && t.url.indexOf(objectContentURLs[0]) === 0) {
          Core.crash(`Failed to load asset: ${t.url}`, Core.ERROR_CATEGORY_DOWNLOAD_CRITICAL_ASSET);
          return;
        }
      }
  }, "onContentLoadError");
  onContentLoaded = __name((e) => {
    if (this.disposed || !(e instanceof FlashEvent)) return;
    if (e.target instanceof AssetLoaderStruct) {
      let { assetLoader: target, assetName: target2 } = e.target;
      let s = target.id;
      if (e.type === AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR) {
        queueMicrotask(() => this._iconListener?.iconLoaded(s, target2, false));
      } else {
        this._iconListener?.iconLoaded(s, target2, true);
      }
      return;
    }
    let target = e.target;
    if (target != null) {
      this.processLoadedLibrary(target);
    }
  }, "onContentLoaded");
  processLoadedLibrary(assetLibraryCollection) {
    let t = false;
    let r = this.getAssetLibraryType(assetLibraryCollection);
    r = r != null ? this.getRoomObjectOriginalName(r) : null;
    if (r != null) {
      t = this.initializeGraphicAssetCollection(r, assetLibraryCollection);
    }
    if (t && r != null && this._pets[r] != null) {
      this.extractPetDataFromLoadedContent(r);
    }
    let roomContentLoadedEvent = new RoomContentLoadedEvent(
      t ? RoomContentLoadedEvent.CONTENT_LOAD_SUCCESS : RoomContentLoadedEvent.CONTENT_LOAD_FAILURE,
      r ?? "",
    );
    this.getAssetLibraryEventDispatcher(r ?? "", true)?.dispatchEvent?.(roomContentLoadedEvent);
  }
  extractPetDataFromLoadedContent(e) {
    let t = this._pets[e];
    let graphicAssetCollection = this.getGraphicAssetCollection(e);
    if (graphicAssetCollection != null) {
      let habboMap = new HabboMap();
      for (let d of graphicAssetCollection.getPaletteNames()) {
        let paletteColors = graphicAssetCollection.getPaletteColors(d);
        if (paletteColors == null || paletteColors.length < 2) continue;
        let paletteXML = graphicAssetCollection.getPaletteXML(d);
        let l = Number.parseInt(this.getXmlAttributeOrNull(paletteXML, "breed") ?? "0", 10);
        let b = Number.parseInt(this.getXmlAttributeOrNull(paletteXML, "colortag") ?? "-1", 10);
        let xmlAttributeOrNull = this.getXmlAttributeOrNull(paletteXML, "tags");
        let u = xmlAttributeOrNull != null && xmlAttributeOrNull !== "" ? xmlAttributeOrNull.split(",") : [];
        let p = this.getXmlAttributeOrNull(paletteXML, "master") === "true";
        habboMap.add(d, new PetColorResult(paletteColors[0], paletteColors[1], l, b, d, p, u));
      }
      this._petColors.add(t, habboMap);
    }
    let a = this.xmlToDomElement(this.getVisualizationXML(e));
    if (a == null) return;
    let habboMap = new HabboMap();
    for (let o of this.getChildElementsByTag(a, "visualization")) {
      let map = new Map();
      let firstChildElementByTag = this.getFirstChildElementByTag(o, "layers");
      if (firstChildElementByTag != null)
        for (let f of this.getChildElementsByTag(firstChildElementByTag, "layer")) {
          let attribute = f.getAttribute("tag");
          if (attribute) {
            map.set(attribute, Number.parseInt(f.getAttribute("id") ?? "-1", 10));
          }
        }
      habboMap.add(o.getAttribute("size") ?? "", map);
    }
    this._petLayers.add(t, habboMap);
  }
  initializeGraphicAssetCollection(e, assetLibraryCollection) {
    if (e == null || assetLibraryCollection == null) return false;
    let graphicAssetCollection = this.createGraphicAssetCollection(e, assetLibraryCollection);
    return graphicAssetCollection == null
      ? false
      : graphicAssetCollection.define(this.getAssetXML(e))
        ? true
        : (this.disposeGraphicAssetCollection(e), false);
  }
  extractObjectContent(e, t) {
    let assetLibrary = this.getAssetLibrary(e);
    return assetLibrary == null
      ? false
      : (this._additionalObjectTypeLibraries.add(t, e),
        this.initializeGraphicAssetCollection(t, assetLibrary)
          ? true
          : (this._additionalObjectTypeLibraries.remove(t), false));
  }
  getAssetLibraryName(e) {
    return `${RoomContentLoader.ASSET_LIBRARY_NAME_PREFIX}${e}`;
  }
  getAssetLibrary(e) {
    let t = this.getContentType(e);
    t = this.getRoomObjectOriginalName(t);
    let r = this._libraries.getValue(this.getAssetLibraryName(t)) ?? null;
    if (r == null) {
      let value = this._additionalObjectTypeLibraries.getValue(t) ?? null;
      if (value != null) {
        t = this.getContentType(value);
        r = this._libraries.getValue(this.getAssetLibraryName(t)) ?? null;
      }
    }
    return r;
  }
  addAssetLibraryCollection(e, eventDispatcher) {
    let contentType = this.getContentType(e);
    let assetLibrary = this.getAssetLibrary(e);
    if (assetLibrary != null) return assetLibrary;
    let assetLibraryName = this.getAssetLibraryName(contentType);
    let assetLibraryCollection = new AssetLibraryCollection(assetLibraryName);
    this._libraries.add(assetLibraryName, assetLibraryCollection);
    if (eventDispatcher != null && this.getAssetLibraryEventDispatcher(e) == null) {
      this._events.add(contentType, eventDispatcher);
    }
    return assetLibraryCollection;
  }
  getAssetLibraryEventDispatcher(e, t = false) {
    let contentType = this.getContentType(e);
    return t ? (this._events.remove(contentType) ?? null) : (this._events.getValue(contentType) ?? null);
  }
  getIconAssetType(assetLoaderStruct) {
    if (assetLoaderStruct == null) return null;
    let t = assetLoaderStruct.assetName.split("_");
    let r = Number.parseInt(t.pop() ?? "0", 10);
    let a = t.join("_");
    return r > 0 ? `${a}*${r}` : a;
  }
  getAssetLibraryType(assetLibraryCollection) {
    if (assetLibraryCollection == null) return null;
    let assetByName = assetLibraryCollection.getAssetByName("index");
    return this.getXmlAttributeOrNull(this.asXmlOrNull(assetByName?.content), "type");
  }
  getVisualizationType(e) {
    return this.getXmlAttributeOrNull(this.getIndexXML(e), "visualization") ?? "";
  }
  getLogicType(e) {
    return this.getXmlAttributeOrNull(this.getIndexXML(e), "logic") ?? "";
  }
  hasVisualizationXML(e) {
    return this.hasXML(e, "_visualization");
  }
  getVisualizationXML(e) {
    return this.getXML(e, "_visualization");
  }
  hasAssetXML(e) {
    return this.hasXML(e, "_assets");
  }
  getAssetXML(e) {
    return this.getXML(e, "_assets");
  }
  hasLogicXML(e) {
    return this.hasXML(e, "_logic");
  }
  getLogicXML(e) {
    return this.getXML(e, "_logic");
  }
  getXML(e, t) {
    let assetLibrary = this.getAssetLibrary(e);
    if (assetLibrary == null) return null;
    let contentType = this.getContentType(e);
    let roomObjectAlias = this.getRoomObjectAlias(contentType);
    let assetByName = assetLibrary.getAssetByName(`${roomObjectAlias}${t}`);
    return this.asXmlOrNull(assetByName?.content);
  }
  hasXML(e, t) {
    let assetLibrary = this.getAssetLibrary(e);
    if (assetLibrary == null) return false;
    let contentType = this.getContentType(e);
    let roomObjectAlias = this.getRoomObjectAlias(contentType);
    return assetLibrary.hasAsset(`${roomObjectAlias}${t}`);
  }
  addGraphicAsset(e, t, bitmapData, a, s = true) {
    return this.getGraphicAssetCollection(e)?.addAsset(t, bitmapData, a, 0, 0, false, false) ?? false;
  }
  createGraphicAssetCollection(e, assetLibraryCollection) {
    let graphicAssetCollection = this.getGraphicAssetCollection(e);
    if (graphicAssetCollection != null) return graphicAssetCollection;
    if (this._visualizationFactory == null) return null;
    let graphicAssetCollection2 = this._visualizationFactory.createGraphicAssetCollection();
    if (graphicAssetCollection2 != null) {
      graphicAssetCollection2.assetLibrary = assetLibraryCollection;
      this._graphicAssetCollections.add(e, graphicAssetCollection2);
    }
    return graphicAssetCollection2;
  }
  getGraphicAssetCollection(e) {
    return this._graphicAssetCollections.getValue(this.getContentType(e)) ?? null;
  }
  roomObjectCreated(roomObject, t) {
    roomObject?.getModelController()?.setString(RoomObjectVariableEnum.OBJECT_ROOM_ID, t, true);
  }
  disposeGraphicAssetCollection(e) {
    let t = this._graphicAssetCollections.remove(this.getContentType(e)) ?? null;
    return t == null ? false : (t.dispose(), true);
  }
  furniDataReady() {
    this.initFurnitureData();
  }
  setActiveObjectType(e, t) {
    this._activeObjectTypes.remove(e);
    this._activeObjectTypes.add(e, t);
  }
  compressAssets() {
    let placeHolderTypes = this.getPlaceHolderTypes();
    for (let i = this._graphicAssetCollections.length - 1; i >= 0; i--) {
      let key = this._graphicAssetCollections.getKey(i);
      if (key == null || placeHolderTypes.includes(key)) continue;
      let value = this._libraries.getValue(this.getAssetLibraryName(key)) ?? null;
      if (value != null)
        for (let j = 0; j < value.numAssets; j++) {
          let assetByIndex = value.getAssetByIndex(j);
          assetByIndex != null;
        }
    }
    this._lastAssetCompressionTime = getTimer();
  }
  purge() {
    if (this._previewerDisposed) return;
    let timer = getTimer();
    for (let i = this._graphicAssetCollections.length - 1; i >= 0; i--) {
      let key = this._graphicAssetCollections.getKey(i);
      if (key == null || RoomContentLoader.PLACE_HOLDER_TYPES.includes(key)) continue;
      let value = this._graphicAssetCollections.getValue(key) ?? null;
      if (
        value != null &&
        value.getReferenceCount() < 1 &&
        timer - value.getLastReferenceTimeStamp() >= RoomContentLoader.UNUSED_CONTENT_PURGE_DELAY_MS
      ) {
        this._graphicAssetCollections.remove(key);
        value.dispose();
        let assetLibraryName = this.getAssetLibraryName(key);
        let value2 = this._libraries.getValue(assetLibraryName) ?? null;
        if (value2 != null) {
          this._libraries.remove(assetLibraryName);
          value2.dispose();
        }
      }
    }
  }
  getIndexXML(e) {
    let assetLibrary = this.getAssetLibrary(e);
    return assetLibrary == null
      ? null
      : this.asXmlOrNull(
          assetLibrary.getAssetByName(`${e}_index`)?.content ?? assetLibrary.getAssetByName("index")?.content,
        );
  }
  asXmlOrNull(e) {
    return e instanceof xmlFactory ? e : null;
  }
  getXmlAttributeOrNull(e, t) {
    if (e == null) return null;
    let r = e.attribute(t).toString();
    return r.length > 0 ? r : null;
  }
  xmlToDomElement(e) {
    return e?.toDomElement() ?? null;
  }
  getChildElementsByTag(e, t) {
    return Array.from(e.children).filter((r) => r.tagName === t);
  }
  getFirstChildElementByTag(e, t) {
    return this.getChildElementsByTag(e, t)[0] ?? null;
  }
};
