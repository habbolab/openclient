var FurnitureDataParser = class FurnitureDataParser extends EventDispatcherWrapper {
  constructor(
    floorItems,
    wallItems,
    itemIds,
    wallItemIds,
    localization,
    critical = true,
    includeDescriptions = false,
    furniNameTranslationSource = null,
  ) {
    super();
    this._floorItems = floorItems;
    this._wallItems = wallItems;
    this._itemIds = itemIds;
    this._wallItemIds = wallItemIds;
    this._localization = localization;
    this._critical = critical;
    this._includeDescriptions = includeDescriptions;
    this._furniNameTranslationSource = furniNameTranslationSource;
  }
  static {
    __name(this, "FurnitureDataParser");
  }
  static READY = "FDP_furniture_data_ready";
  static MAX_DOWNLOAD_RETRIES = 2;
  _dataAssetLibrary = new AssetLibrary("FurniDataParserAssetLib");
  _dataUrl = null;
  _downloadRetriesLeft = 0;
  dispose() {
    super.dispose();
    this._dataAssetLibrary?.dispose();
    this._dataAssetLibrary = null;
    this._localization = null;
    this._floorItems = null;
    this._wallItems = null;
    this._itemIds = null;
    this._wallItemIds = null;
  }
  loadData(dataUrl) {
    this._dataUrl = dataUrl;
    this._downloadRetriesLeft = FurnitureDataParser.MAX_DOWNLOAD_RETRIES;
    this.requestData(dataUrl);
  }
  requestData(url) {
    let assetFromFile =
      this._dataAssetLibrary?.loadAssetFromFile("furnidata", new URLRequest(url), "text/plain") ?? null;
    if (assetFromFile != null) {
      assetFromFile.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.parseFurnitureData);
      assetFromFile.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, this.furnitureDataError);
    }
  }
  removeLoaderListeners(assetLoaderStruct) {
    if (assetLoaderStruct != null) {
      assetLoaderStruct.removeEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.parseFurnitureData);
      assetLoaderStruct.removeEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, this.furnitureDataError);
    }
  }
  retryLoadIfPossible() {
    if (this._dataUrl == null || this._downloadRetriesLeft <= 0) return false;
    let retryUrl = FurnitureDataParser.appendRetryParam(this._dataUrl, this._downloadRetriesLeft);
    this._downloadRetriesLeft--;
    this.requestData(retryUrl);
    return true;
  }
  static appendRetryParam(url, retriesLeft) {
    return url.indexOf("?") > 0 ? `${url}&retry=${retriesLeft}` : `${url}?retry=${retriesLeft}`;
  }
  onMalformedData(event) {
    if (!this.retryLoadIfPossible()) {
      HabboWebTools.logEventLog(`furnituredata malformed data ${event}`);
      Core.error("XML furni data was malformed", this._critical, Core.ERROR_CATEGORY_FURNIDATA_DOWNLOAD);
    }
  }
  parseFurnitureData = __name((event) => {
    let target = event.target;
    this.removeLoaderListeners(target);
    if (target == null) {
      this.onMalformedData(event.status);
      return;
    }
    let content = target.assetLoader?.content ?? null;
    let furnidata = this._dataAssetLibrary?.getAssetByName("furnidata");
    if (furnidata != null) {
      this._dataAssetLibrary?.removeAsset(furnidata)?.dispose();
    }
    if (content == null) {
      this.onMalformedData(event.status);
      return;
    }
    let text;
    if (content instanceof ByteArray) {
      content.position = 0;
      text = content.readUTFBytes(content.length);
    } else {
      text = String(content);
    }
    if (text.length === 0) {
      this.onMalformedData(event.status);
      return;
    }
    let trimmed = text.trimStart();
    if (trimmed.startsWith("{")) {
      if (!this.parseJsonFormat(trimmed)) {
        this.onMalformedData(event.status);
      }
    } else {
      if (trimmed.startsWith("<")) {
        if (!this.parseXmlFormat(trimmed)) {
          this.onMalformedData(event.status);
        }
      } else {
        this.parseLingoFormat(text);
      }
    }
  }, "parseFurnitureData");
  parseJsonFormat(json) {
    let data = null;
    try {
      data = JSON.parse(json);
    } catch {
      return false;
    }
    if (data == null) return false;
    for (let floorData of FurnitureDataParser.asArray(data.roomitemtypes?.furnitype)) {
      let floorItem = this.parseJsonFloorItem(floorData);
      this.storeItem(floorItem);
      this.registerFurnitureLocalization(floorItem);
    }
    for (let wallData of FurnitureDataParser.asArray(data.wallitemtypes?.furnitype)) {
      let wallItem = this.parseJsonWallItem(wallData);
      this.storeItem(wallItem);
      this.registerFurnitureLocalization(wallItem);
    }
    this.dispatchEvent(new FlashEvent(FurnitureDataParser.READY));
    return true;
  }
  parseXmlFormat(xml) {
    let root = null;
    try {
      root = xmlFactory(xml);
    } catch {
      return false;
    }
    if (root == null) return false;
    for (let floorNode of FurnitureDataParser.getNestedChildren(root, "roomitemtypes", "furnitype")) {
      let floorItem = this.parseXmlFloorItem(floorNode);
      this.storeItem(floorItem);
      this.registerFurnitureLocalization(floorItem);
    }
    for (let wallNode of FurnitureDataParser.getNestedChildren(root, "wallitemtypes", "furnitype")) {
      let wallItem = this.parseXmlWallItem(wallNode);
      this.storeItem(wallItem);
      this.registerFurnitureLocalization(wallItem);
    }
    this.dispatchEvent(new FlashEvent(FurnitureDataParser.READY));
    return true;
  }
  parseXmlFloorItem(node) {
    let id = Number.parseInt(FurnitureDataParser.getAttribute(node, "id") || "0", 10);
    let colours = [];
    for (let colourNode of FurnitureDataParser.getNestedChildren(node, "partcolors", "color")) {
      let colourText = String(colourNode);
      if (colourText.startsWith("#")) {
        colours.push(Number.parseInt(colourText.slice(1), 16));
      } else {
        colours.push(-Number.parseInt(colourText, 10));
      }
    }
    let attribute = FurnitureDataParser.getAttribute(node, "classname");
    let classParts = attribute.split("*");
    let className = classParts[0] ?? "";
    let colourIndex = classParts.length > 1 ? Number.parseInt(classParts[1] ?? "0", 10) : 0;
    let hasIndexedColor = classParts.length > 1;
    let specialType = Number.parseInt(FurnitureDataParser.getChildText(node, "specialtype") || "0", 10);
    let childText =
      FurnitureDataParser.getChildText(node, "category") || FurnitureDataParser.getAttribute(node, "category");
    let canPutStuffOn = FurnitureDataParser.getChildText(node, "canputstuffon") === "1";
    let height = Number(FurnitureDataParser.getChildText(node, "height") || "0");
    let recyclable = (FurnitureDataParser.getChildText(node, "recyclable") || "1") === "1";
    return new SessionFurnitureData(
      SessionFurnitureData.TYPE_STUFF,
      id,
      attribute,
      className,
      FurnitureDataParser.getChildText(node, "name"),
      this._includeDescriptions ? FurnitureDataParser.getChildText(node, "description") : "",
      Number.parseInt(FurnitureDataParser.getChildText(node, "revision") || "0", 10),
      Number.parseInt(FurnitureDataParser.getChildText(node, "xdim") || "0", 10),
      Number.parseInt(FurnitureDataParser.getChildText(node, "ydim") || "0", 10),
      0,
      colours,
      hasIndexedColor,
      colourIndex,
      FurnitureDataParser.getChildText(node, "adurl"),
      Number.parseInt(FurnitureDataParser.getChildText(node, "offerid") || "0", 10),
      FurnitureDataParser.getChildText(node, "buyout") === "1",
      Number.parseInt(FurnitureDataParser.getChildText(node, "rentofferid") || "0", 10),
      FurnitureDataParser.getChildText(node, "rentbuyout") === "1",
      FurnitureDataParser.getChildText(node, "bc") === "1",
      FurnitureDataParser.getChildText(node, "customparams"),
      specialType,
      childText,
      FurnitureDataParser.getChildText(node, "canstandon") === "1",
      FurnitureDataParser.getChildText(node, "cansiton") === "1",
      FurnitureDataParser.getChildText(node, "canlayon") === "1",
      canPutStuffOn,
      height,
      FurnitureDataParser.getChildText(node, "excludeddynamic") === "1",
      FurnitureDataParser.getChildText(node, "furniline"),
      Number.parseInt(FurnitureDataParser.getChildText(node, "bcofferid") || "-1", 10),
      (FurnitureDataParser.getChildText(node, "tradeable") || "1") === "1",
      recyclable,
      FurnitureDataParser.getChildText(node, "environment"),
      FurnitureDataParser.getChildText(node, "canrelink") === "1",
    );
  }
  parseJsonFloorItem(item) {
    let fullName = FurnitureDataParser.stringOrEmpty(item.classname);
    let classParts = fullName.split("*");
    let className = classParts[0] ?? "";
    let colourIndex = classParts.length > 1 ? FurnitureDataParser.parseInteger(classParts[1], 0) : 0;
    let hasIndexedColor = classParts.length > 1;
    return new SessionFurnitureData(
      SessionFurnitureData.TYPE_STUFF,
      FurnitureDataParser.parseInteger(item.id),
      fullName,
      className,
      FurnitureDataParser.stringOrEmpty(item.name),
      this._includeDescriptions ? FurnitureDataParser.stringOrEmpty(item.description) : "",
      FurnitureDataParser.parseInteger(item.revision),
      FurnitureDataParser.parseInteger(item.xdim),
      FurnitureDataParser.parseInteger(item.ydim),
      0,
      FurnitureDataParser.parsePartColors(item.partcolors?.color),
      hasIndexedColor,
      colourIndex,
      FurnitureDataParser.stringOrEmpty(item.adurl),
      FurnitureDataParser.parseInteger(item.offerid),
      FurnitureDataParser.parseBoolean(item.buyout),
      FurnitureDataParser.parseInteger(item.rentofferid, -1),
      FurnitureDataParser.parseBoolean(item.rentbuyout),
      FurnitureDataParser.parseBoolean(item.bc),
      FurnitureDataParser.stringOrEmpty(item.customparams),
      FurnitureDataParser.parseInteger(item.specialtype),
      FurnitureDataParser.stringOrEmpty(item.category),
      FurnitureDataParser.parseBoolean(item.canstandon),
      FurnitureDataParser.parseBoolean(item.cansiton),
      FurnitureDataParser.parseBoolean(item.canlayon),
      FurnitureDataParser.parseBoolean(item.canputstuffon),
      FurnitureDataParser.parseFloat(item.height, 0),
      FurnitureDataParser.parseBoolean(item.excludeddynamic),
      FurnitureDataParser.stringOrEmpty(item.furniline),
      FurnitureDataParser.parseInteger(item.bcofferid, -1),
      FurnitureDataParser.parseBoolean(item.tradeable, true),
      FurnitureDataParser.parseBoolean(item.recyclable, true),
      FurnitureDataParser.stringOrEmpty(item.environment),
      FurnitureDataParser.parseBoolean(item.canrelink),
    );
  }
  parseXmlWallItem(node) {
    let recyclable = (FurnitureDataParser.getChildText(node, "recyclable") || "1") === "1";
    return new SessionFurnitureData(
      SessionFurnitureData.TYPE_ITEM,
      Number.parseInt(FurnitureDataParser.getAttribute(node, "id") || "0", 10),
      FurnitureDataParser.getAttribute(node, "classname"),
      FurnitureDataParser.getAttribute(node, "classname"),
      FurnitureDataParser.getChildText(node, "name"),
      this._includeDescriptions ? FurnitureDataParser.getChildText(node, "description") : "",
      Number.parseInt(FurnitureDataParser.getChildText(node, "revision") || "0", 10),
      0,
      0,
      0,
      null,
      false,
      0,
      FurnitureDataParser.getChildText(node, "adurl"),
      Number.parseInt(FurnitureDataParser.getChildText(node, "offerid") || "0", 10),
      FurnitureDataParser.getChildText(node, "buyout") === "1",
      Number.parseInt(FurnitureDataParser.getChildText(node, "rentofferid") || "0", 10),
      FurnitureDataParser.getChildText(node, "rentbuyout") === "1",
      FurnitureDataParser.getChildText(node, "bc") === "1",
      "",
      Number.parseInt(FurnitureDataParser.getChildText(node, "specialtype") || "0", 10),
      FurnitureDataParser.getChildText(node, "category") || FurnitureDataParser.getAttribute(node, "category"),
      false,
      false,
      false,
      false,
      0,
      FurnitureDataParser.getChildText(node, "excludeddynamic") === "1",
      FurnitureDataParser.getChildText(node, "furniline"),
      Number.parseInt(FurnitureDataParser.getChildText(node, "bcofferid") || "-1", 10),
      (FurnitureDataParser.getChildText(node, "tradeable") || "1") === "1",
      recyclable,
      FurnitureDataParser.getChildText(node, "environment"),
    );
  }
  parseJsonWallItem(item) {
    return new SessionFurnitureData(
      SessionFurnitureData.TYPE_ITEM,
      FurnitureDataParser.parseInteger(item.id),
      FurnitureDataParser.stringOrEmpty(item.classname),
      FurnitureDataParser.stringOrEmpty(item.classname),
      FurnitureDataParser.stringOrEmpty(item.name),
      this._includeDescriptions ? FurnitureDataParser.stringOrEmpty(item.description) : "",
      FurnitureDataParser.parseInteger(item.revision),
      0,
      0,
      0,
      null,
      false,
      0,
      FurnitureDataParser.stringOrEmpty(item.adurl),
      FurnitureDataParser.parseInteger(item.offerid),
      FurnitureDataParser.parseBoolean(item.buyout),
      FurnitureDataParser.parseInteger(item.rentofferid, -1),
      FurnitureDataParser.parseBoolean(item.rentbuyout),
      FurnitureDataParser.parseBoolean(item.bc),
      "",
      FurnitureDataParser.parseInteger(item.specialtype),
      FurnitureDataParser.stringOrEmpty(item.category),
      false,
      false,
      false,
      false,
      0,
      FurnitureDataParser.parseBoolean(item.excludeddynamic),
      FurnitureDataParser.stringOrEmpty(item.furniline),
      FurnitureDataParser.parseInteger(item.bcofferid, -1),
      FurnitureDataParser.parseBoolean(item.tradeable, true),
      FurnitureDataParser.parseBoolean(item.recyclable, true),
      FurnitureDataParser.stringOrEmpty(item.environment),
    );
  }
  parseLingoFormat(data) {
    let lines = data.split(/\n\r{1,}|\n{1,}|\r{1,}/gm);
    for (let line of lines) {
      let matches = line.match(/\[+?((.)*?)\]/g) ?? [];
      for (let match of matches) {
        match = match.replace(/\[{1,}/g, "").replace(/\]{1,}/g, "");
        let fields = match.split('"');
        FurnitureDataParser.removePatternFrom(fields, ", ");
        FurnitureDataParser.removePatternFrom(fields, ",");
        fields.splice(0, 1);
        fields.splice(fields.length - 1, 1);
        if (fields.length < 18) {
          Core.error(`Lingo furni data was malformed: ${data}`, true, Core.ERROR_CATEGORY_FURNIDATA_DOWNLOAD);
          return;
        }
        let type = fields[0] ?? "";
        let id = Number.parseInt(fields[1] ?? "0", 10);
        let fullName = fields[2] ?? "";
        let classParts = fullName.split("*");
        let className = classParts[0] ?? "";
        let colourIndex = classParts.length > 1 ? Number.parseInt(classParts[1] ?? "0", 10) : 0;
        let hasIndexedColor = classParts.length > 1;
        let revision = Number.parseInt(fields[3] ?? "0", 10);
        let tileSizeX = Number.parseInt(fields[4] ?? "0", 10);
        let tileSizeY = Number.parseInt(fields[5] ?? "0", 10);
        let tileSizeZ = Number.parseInt(fields[6] ?? "0", 10);
        let colours = [];
        for (let colourValue of (fields[7] ?? "").split(","))
          if (colourValue.startsWith("#")) {
            colours.push(Number.parseInt(colourValue.slice(1), 16));
          } else {
            if (colourValue.length > 0) {
              colours.push(-Number.parseInt(colourValue, 10));
            }
          }
        let adUrl = fields[10] ?? "";
        let purchaseOfferId = Number.parseInt(fields[11] ?? "0", 10);
        let purchaseCouldBeUsedForBuyout = fields[12] === "true";
        let rentOfferId = Number.parseInt(fields[13] ?? "0", 10);
        let rentCouldBeUsedForBuyout = fields[14] === "true";
        let customParams = fields[15] ?? "";
        let category = Number.parseInt(fields[16] ?? "0", 10);
        let availableForBuildersClub = fields[17] === "true";
        let isWallItem = type === "i";
        let canStandOn = !isWallItem && fields[18] === "1";
        let canSitOn = !isWallItem && fields[19] === "1";
        let canLayOn = !isWallItem && fields[20] === "1";
        let excludedFromDynamic = isWallItem ? fields[18] === "1" : fields[21] === "1";
        let sessionFurnitureData = new SessionFurnitureData(
          type,
          id,
          fullName,
          className,
          fields[8] ?? "",
          this._includeDescriptions ? (fields[9] ?? "") : "",
          revision,
          tileSizeX,
          tileSizeY,
          tileSizeZ,
          colours,
          hasIndexedColor,
          colourIndex,
          adUrl,
          purchaseOfferId,
          purchaseCouldBeUsedForBuyout,
          rentOfferId,
          rentCouldBeUsedForBuyout,
          availableForBuildersClub,
          customParams,
          category,
          "",
          canStandOn,
          canSitOn,
          canLayOn,
          false,
          tileSizeZ,
          excludedFromDynamic,
          "",
          -1,
          true,
          true,
        );
        this.storeItem(sessionFurnitureData);
        this.registerFurnitureLocalization(sessionFurnitureData);
      }
    }
    this.dispatchEvent(new FlashEvent(FurnitureDataParser.READY));
  }
  storeItem(furnitureData) {
    furnitureData.setFurniNameTranslationSource(this._furniNameTranslationSource);
    let itemIds = null;
    if (furnitureData.type === SessionFurnitureData.TYPE_STUFF) {
      this._floorItems?.add(furnitureData.id, furnitureData);
      itemIds = this._itemIds;
    } else {
      if (furnitureData.type === SessionFurnitureData.TYPE_ITEM) {
        this._wallItems?.add(furnitureData.id, furnitureData);
        itemIds = this._wallItemIds;
      }
    }
    if (itemIds == null) return;
    let colourIds = itemIds.getValue(furnitureData.className);
    if (colourIds == null) {
      colourIds = [];
      itemIds.add(furnitureData.className, colourIds);
    }
    colourIds[furnitureData.colourIndex] = furnitureData.id;
  }
  furnitureDataError = __name((event) => {
    let target = event.target;
    this.removeLoaderListeners(target);
    !this.retryLoadIfPossible() &&
      (HabboWebTools.logEventLog(`furnituredata download error ${event.status}`),
      Core.error("Could not download furnidata definition", this._critical, Core.ERROR_CATEGORY_FURNIDATA_DOWNLOAD));
  }, "furnitureDataError");
  registerFurnitureLocalization(furnitureData) {
    if (this._localization != null) {
      if (furnitureData.type === SessionFurnitureData.TYPE_STUFF) {
        this._localization.updateLocalization(`roomItem.name.${furnitureData.id}`, furnitureData.localizedName);
        this._localization.updateLocalization(`roomItem.desc.${furnitureData.id}`, furnitureData.description);
        return;
      }
      if (furnitureData.type === SessionFurnitureData.TYPE_ITEM) {
        this._localization.updateLocalization(`wallItem.name.${furnitureData.id}`, furnitureData.localizedName);
        this._localization.updateLocalization(`wallItem.desc.${furnitureData.id}`, furnitureData.description);
      }
    }
  }
  static removePatternFrom(list, pattern) {
    for (let index = 0; index < list.length; index++)
      if (list[index] === pattern) {
        list.splice(index, 1);
        index -= 1;
      }
  }
  static getAttribute(node, name) {
    return node.attribute(name).toString();
  }
  static getChildText(node, name) {
    return node.child(name).toString();
  }
  static *getNestedChildren(node, parentTag, childTag) {
    for (let parent of iterateChildElementsByTag(node, parentTag)) yield* iterateChildElementsByTag(parent, childTag);
  }
  static stringOrEmpty(value) {
    return value == null ? "" : String(value);
  }
  static parseInteger(value, fallback = 0) {
    let parsed = Number.parseInt(FurnitureDataParser.stringOrEmpty(value), 10);
    return Number.isNaN(parsed) ? fallback : parsed;
  }
  static parseFloat(value, fallback = 0) {
    let parsed = Number.parseFloat(FurnitureDataParser.stringOrEmpty(value));
    return Number.isNaN(parsed) ? fallback : parsed;
  }
  static parseBoolean(value, fallback = false) {
    if (typeof value == "boolean") return value;
    if (typeof value == "number") return value !== 0;
    if (typeof value == "string") {
      let lower = value.toLowerCase();
      if (lower === "true" || lower === "1") return true;
      if (lower === "false" || lower === "0") return false;
    }
    return fallback;
  }
  static parsePartColors(value) {
    let colours = [];
    for (let part of FurnitureDataParser.asArray(value)) {
      let text = FurnitureDataParser.stringOrEmpty(part).trim();
      if (text.length !== 0) {
        if (text.startsWith("#")) {
          colours.push(Number.parseInt(text.slice(1), 16));
        } else {
          colours.push(-Number.parseInt(text, 10));
        }
      }
    }
    return colours;
  }
  static asArray(value) {
    return value == null ? [] : Array.isArray(value) ? value : [value];
  }
};
