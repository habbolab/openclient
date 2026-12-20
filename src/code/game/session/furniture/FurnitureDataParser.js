var FurnitureDataParser = class FurnitureDataParser extends EventDispatcherWrapper {
  constructor(
    floorItems,
    wallItems,
    itemIds,
    wallItemIds,
    localization,
    critical = true,
    includeDescriptions = false,
    rd809b48e72a47f = null,
  ) {
    super();
    this._floorItems = floorItems;
    this._wallItems = wallItems;
    this._itemIds = itemIds;
    this._wallItemIds = wallItemIds;
    this._localization = localization;
    this._critical = critical;
    this._includeDescriptions = includeDescriptions;
    this._rd809b48e72a47f = rd809b48e72a47f;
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
  requestData(t) {
    let assetFromFile = this._dataAssetLibrary?.loadAssetFromFile("furnidata", new URLRequest(t), "text/plain") ?? null;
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
    let t = FurnitureDataParser.appendRetryParam(this._dataUrl, this._downloadRetriesLeft);
    this._downloadRetriesLeft--;
    this.requestData(t);
    return true;
  }
  static appendRetryParam(t, r) {
    return t.indexOf("?") > 0 ? `${t}&retry=${r}` : `${t}?retry=${r}`;
  }
  onMalformedData(event) {
    if (!this.retryLoadIfPossible()) {
      HabboWebTools.logEventLog(`furnituredata malformed data ${event}`);
      Core.error("XML furni data was malformed", this._critical, Core.ERROR_CATEGORY_FURNIDATA_DOWNLOAD);
    }
  }
  parseFurnitureData = __name((t) => {
    let target = t.target;
    this.removeLoaderListeners(target);
    if (target == null) {
      this.onMalformedData(t.status);
      return;
    }
    let content = target.assetLoader?.content ?? null;
    let assetByName = this._dataAssetLibrary?.getAssetByName("furnidata");
    if (assetByName != null) {
      this._dataAssetLibrary?.removeAsset(assetByName)?.dispose();
    }
    if (content == null) {
      this.onMalformedData(t.status);
      return;
    }
    let o;
    if (content instanceof ByteArray) {
      content.position = 0;
      o = content.readUTFBytes(content.length);
    } else {
      o = String(content);
    }
    if (o.length === 0) {
      this.onMalformedData(t.status);
      return;
    }
    let d = o.trimStart();
    if (d.startsWith("{")) {
      if (!this.parseJsonFormat(d)) {
        this.onMalformedData(t.status);
      }
    } else {
      if (d.startsWith("<")) {
        if (!this.parseXmlFormat(d)) {
          this.onMalformedData(t.status);
        }
      } else {
        this.parseLingoFormat(o);
      }
    }
  }, "parseFurnitureData");
  parseJsonFormat(t) {
    let r = null;
    try {
      r = JSON.parse(t);
    } catch {
      return false;
    }
    if (r == null) return false;
    for (let a of FurnitureDataParser.asArray(r.roomitemtypes?.furnitype)) {
      let s = this.parseJsonFloorItem(a);
      this.storeItem(s);
      this.registerFurnitureLocalization(s);
    }
    for (let a of FurnitureDataParser.asArray(r.wallitemtypes?.furnitype)) {
      let s = this.parseJsonWallItem(a);
      this.storeItem(s);
      this.registerFurnitureLocalization(s);
    }
    this.dispatchEvent(new FlashEvent(FurnitureDataParser.READY));
    return true;
  }
  parseXmlFormat(t) {
    let r = null;
    try {
      r = xmlFactory(t);
    } catch {
      return false;
    }
    if (r == null) return false;
    for (let a of FurnitureDataParser.getNestedChildren(r, "roomitemtypes", "furnitype")) {
      let s = this.parseXmlFloorItem(a);
      this.storeItem(s);
      this.registerFurnitureLocalization(s);
    }
    for (let a of FurnitureDataParser.getNestedChildren(r, "wallitemtypes", "furnitype")) {
      let s = this.parseXmlWallItem(a);
      this.storeItem(s);
      this.registerFurnitureLocalization(s);
    }
    this.dispatchEvent(new FlashEvent(FurnitureDataParser.READY));
    return true;
  }
  parseXmlFloorItem(t) {
    let r = Number.parseInt(FurnitureDataParser.getAttribute(t, "id") || "0", 10);
    let a = [];
    for (let m of FurnitureDataParser.getNestedChildren(t, "partcolors", "color")) {
      let v = String(m);
      if (v.startsWith("#")) {
        a.push(Number.parseInt(v.slice(1), 16));
      } else {
        a.push(-Number.parseInt(v, 10));
      }
    }
    let attribute = FurnitureDataParser.getAttribute(t, "classname");
    let o = attribute.split("*");
    let d = o[0] ?? "";
    let c = o.length > 1 ? Number.parseInt(o[1] ?? "0", 10) : 0;
    let f = o.length > 1;
    let l = Number.parseInt(FurnitureDataParser.getChildText(t, "specialtype") || "0", 10);
    let childText = FurnitureDataParser.getChildText(t, "category") || FurnitureDataParser.getAttribute(t, "category");
    let _ = FurnitureDataParser.getChildText(t, "canputstuffon") === "1";
    let u = Number(FurnitureDataParser.getChildText(t, "height") || "0");
    let p = (FurnitureDataParser.getChildText(t, "recyclable") || "1") === "1";
    return new SessionFurnitureData(
      SessionFurnitureData.TYPE_STUFF,
      r,
      attribute,
      d,
      FurnitureDataParser.getChildText(t, "name"),
      this._includeDescriptions ? FurnitureDataParser.getChildText(t, "description") : "",
      Number.parseInt(FurnitureDataParser.getChildText(t, "revision") || "0", 10),
      Number.parseInt(FurnitureDataParser.getChildText(t, "xdim") || "0", 10),
      Number.parseInt(FurnitureDataParser.getChildText(t, "ydim") || "0", 10),
      0,
      a,
      f,
      c,
      FurnitureDataParser.getChildText(t, "adurl"),
      Number.parseInt(FurnitureDataParser.getChildText(t, "offerid") || "0", 10),
      FurnitureDataParser.getChildText(t, "buyout") === "1",
      Number.parseInt(FurnitureDataParser.getChildText(t, "rentofferid") || "0", 10),
      FurnitureDataParser.getChildText(t, "rentbuyout") === "1",
      FurnitureDataParser.getChildText(t, "bc") === "1",
      FurnitureDataParser.getChildText(t, "customparams"),
      l,
      childText,
      FurnitureDataParser.getChildText(t, "canstandon") === "1",
      FurnitureDataParser.getChildText(t, "cansiton") === "1",
      FurnitureDataParser.getChildText(t, "canlayon") === "1",
      _,
      u,
      FurnitureDataParser.getChildText(t, "excludeddynamic") === "1",
      FurnitureDataParser.getChildText(t, "furniline"),
      Number.parseInt(FurnitureDataParser.getChildText(t, "bcofferid") || "-1", 10),
      (FurnitureDataParser.getChildText(t, "tradeable") || "1") === "1",
      p,
      FurnitureDataParser.getChildText(t, "environment"),
      FurnitureDataParser.getChildText(t, "canrelink") === "1",
    );
  }
  parseJsonFloorItem(t) {
    let r = FurnitureDataParser.stringOrEmpty(t.classname);
    let a = r.split("*");
    let s = a[0] ?? "";
    let o = a.length > 1 ? FurnitureDataParser.parseInteger(a[1], 0) : 0;
    let d = a.length > 1;
    return new SessionFurnitureData(
      SessionFurnitureData.TYPE_STUFF,
      FurnitureDataParser.parseInteger(t.id),
      r,
      s,
      FurnitureDataParser.stringOrEmpty(t.name),
      this._includeDescriptions ? FurnitureDataParser.stringOrEmpty(t.description) : "",
      FurnitureDataParser.parseInteger(t.revision),
      FurnitureDataParser.parseInteger(t.xdim),
      FurnitureDataParser.parseInteger(t.ydim),
      0,
      FurnitureDataParser.parsePartColors(t.partcolors?.color),
      d,
      o,
      FurnitureDataParser.stringOrEmpty(t.adurl),
      FurnitureDataParser.parseInteger(t.offerid),
      FurnitureDataParser.parseBoolean(t.buyout),
      FurnitureDataParser.parseInteger(t.rentofferid, -1),
      FurnitureDataParser.parseBoolean(t.rentbuyout),
      FurnitureDataParser.parseBoolean(t.bc),
      FurnitureDataParser.stringOrEmpty(t.customparams),
      FurnitureDataParser.parseInteger(t.specialtype),
      FurnitureDataParser.stringOrEmpty(t.category),
      FurnitureDataParser.parseBoolean(t.canstandon),
      FurnitureDataParser.parseBoolean(t.cansiton),
      FurnitureDataParser.parseBoolean(t.canlayon),
      FurnitureDataParser.parseBoolean(t.canputstuffon),
      FurnitureDataParser.parseFloat(t.height, 0),
      FurnitureDataParser.parseBoolean(t.excludeddynamic),
      FurnitureDataParser.stringOrEmpty(t.furniline),
      FurnitureDataParser.parseInteger(t.bcofferid, -1),
      FurnitureDataParser.parseBoolean(t.tradeable, true),
      FurnitureDataParser.parseBoolean(t.recyclable, true),
      FurnitureDataParser.stringOrEmpty(t.environment),
      FurnitureDataParser.parseBoolean(t.canrelink),
    );
  }
  parseXmlWallItem(t) {
    let r = (FurnitureDataParser.getChildText(t, "recyclable") || "1") === "1";
    return new SessionFurnitureData(
      SessionFurnitureData.TYPE_ITEM,
      Number.parseInt(FurnitureDataParser.getAttribute(t, "id") || "0", 10),
      FurnitureDataParser.getAttribute(t, "classname"),
      FurnitureDataParser.getAttribute(t, "classname"),
      FurnitureDataParser.getChildText(t, "name"),
      this._includeDescriptions ? FurnitureDataParser.getChildText(t, "description") : "",
      Number.parseInt(FurnitureDataParser.getChildText(t, "revision") || "0", 10),
      0,
      0,
      0,
      null,
      false,
      0,
      FurnitureDataParser.getChildText(t, "adurl"),
      Number.parseInt(FurnitureDataParser.getChildText(t, "offerid") || "0", 10),
      FurnitureDataParser.getChildText(t, "buyout") === "1",
      Number.parseInt(FurnitureDataParser.getChildText(t, "rentofferid") || "0", 10),
      FurnitureDataParser.getChildText(t, "rentbuyout") === "1",
      FurnitureDataParser.getChildText(t, "bc") === "1",
      "",
      Number.parseInt(FurnitureDataParser.getChildText(t, "specialtype") || "0", 10),
      FurnitureDataParser.getChildText(t, "category") || FurnitureDataParser.getAttribute(t, "category"),
      false,
      false,
      false,
      false,
      0,
      FurnitureDataParser.getChildText(t, "excludeddynamic") === "1",
      FurnitureDataParser.getChildText(t, "furniline"),
      Number.parseInt(FurnitureDataParser.getChildText(t, "bcofferid") || "-1", 10),
      (FurnitureDataParser.getChildText(t, "tradeable") || "1") === "1",
      r,
      FurnitureDataParser.getChildText(t, "environment"),
    );
  }
  parseJsonWallItem(t) {
    return new SessionFurnitureData(
      SessionFurnitureData.TYPE_ITEM,
      FurnitureDataParser.parseInteger(t.id),
      FurnitureDataParser.stringOrEmpty(t.classname),
      FurnitureDataParser.stringOrEmpty(t.classname),
      FurnitureDataParser.stringOrEmpty(t.name),
      this._includeDescriptions ? FurnitureDataParser.stringOrEmpty(t.description) : "",
      FurnitureDataParser.parseInteger(t.revision),
      0,
      0,
      0,
      null,
      false,
      0,
      FurnitureDataParser.stringOrEmpty(t.adurl),
      FurnitureDataParser.parseInteger(t.offerid),
      FurnitureDataParser.parseBoolean(t.buyout),
      FurnitureDataParser.parseInteger(t.rentofferid, -1),
      FurnitureDataParser.parseBoolean(t.rentbuyout),
      FurnitureDataParser.parseBoolean(t.bc),
      "",
      FurnitureDataParser.parseInteger(t.specialtype),
      FurnitureDataParser.stringOrEmpty(t.category),
      false,
      false,
      false,
      false,
      0,
      FurnitureDataParser.parseBoolean(t.excludeddynamic),
      FurnitureDataParser.stringOrEmpty(t.furniline),
      FurnitureDataParser.parseInteger(t.bcofferid, -1),
      FurnitureDataParser.parseBoolean(t.tradeable, true),
      FurnitureDataParser.parseBoolean(t.recyclable, true),
      FurnitureDataParser.stringOrEmpty(t.environment),
    );
  }
  parseLingoFormat(t) {
    let r = t.split(/\n\r{1,}|\n{1,}|\r{1,}/gm);
    for (let a of r) {
      let s = a.match(/\[+?((.)*?)\]/g) ?? [];
      for (let o of s) {
        o = o.replace(/\[{1,}/g, "").replace(/\]{1,}/g, "");
        let d = o.split('"');
        FurnitureDataParser.removePatternFrom(d, ", ");
        FurnitureDataParser.removePatternFrom(d, ",");
        d.splice(0, 1);
        d.splice(d.length - 1, 1);
        if (d.length < 18) {
          Core.error(`Lingo furni data was malformed: ${t}`, true, Core.ERROR_CATEGORY_FURNIDATA_DOWNLOAD);
          return;
        }
        let c = d[0] ?? "";
        let f = Number.parseInt(d[1] ?? "0", 10);
        let l = d[2] ?? "";
        let b = l.split("*");
        let _ = b[0] ?? "";
        let u = b.length > 1 ? Number.parseInt(b[1] ?? "0", 10) : 0;
        let p = b.length > 1;
        let m = Number.parseInt(d[3] ?? "0", 10);
        let v = Number.parseInt(d[4] ?? "0", 10);
        let w = Number.parseInt(d[5] ?? "0", 10);
        let I = Number.parseInt(d[6] ?? "0", 10);
        let C = [];
        for (let Ct of (d[7] ?? "").split(","))
          if (Ct.startsWith("#")) {
            C.push(Number.parseInt(Ct.slice(1), 16));
          } else {
            if (Ct.length > 0) {
              C.push(-Number.parseInt(Ct, 10));
            }
          }
        let W = d[10] ?? "";
        let T = Number.parseInt(d[11] ?? "0", 10);
        let k = d[12] === "true";
        let S = Number.parseInt(d[13] ?? "0", 10);
        let V = d[14] === "true";
        let z = d[15] ?? "";
        let X = Number.parseInt(d[16] ?? "0", 10);
        let Y = d[17] === "true";
        let te = c === "i";
        let J = !te && d[18] === "1";
        let ce = !te && d[19] === "1";
        let Ue = !te && d[20] === "1";
        let me = te ? d[18] === "1" : d[21] === "1";
        let sessionFurnitureData = new SessionFurnitureData(
          c,
          f,
          l,
          _,
          d[8] ?? "",
          this._includeDescriptions ? (d[9] ?? "") : "",
          m,
          v,
          w,
          I,
          C,
          p,
          u,
          W,
          T,
          k,
          S,
          V,
          Y,
          z,
          X,
          "",
          J,
          ce,
          Ue,
          false,
          I,
          me,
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
    furnitureData._r3633f48ea79e23(this._rd809b48e72a47f);
    let r = null;
    if (furnitureData.type === SessionFurnitureData.TYPE_STUFF) {
      this._floorItems?.add(furnitureData.id, furnitureData);
      r = this._itemIds;
    } else {
      if (furnitureData.type === SessionFurnitureData.TYPE_ITEM) {
        this._wallItems?.add(furnitureData.id, furnitureData);
        r = this._wallItemIds;
      }
    }
    if (r == null) return;
    let a = r.getValue(furnitureData.className);
    if (a == null) {
      a = [];
      r.add(furnitureData.className, a);
    }
    a[furnitureData.colourIndex] = furnitureData.id;
  }
  furnitureDataError = __name((t) => {
    let target = t.target;
    this.removeLoaderListeners(target);
    !this.retryLoadIfPossible() &&
      (HabboWebTools.logEventLog(`furnituredata download error ${t.status}`),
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
  static removePatternFrom(t, r) {
    for (let a = 0; a < t.length; a++)
      if (t[a] === r) {
        t.splice(a, 1);
        a -= 1;
      }
  }
  static getAttribute(t, r) {
    return t.attribute(r).toString();
  }
  static getChildText(t, r) {
    return t.child(r).toString();
  }
  static *getNestedChildren(t, r, a) {
    for (let s of iterateChildElementsByTag(t, r)) yield* iterateChildElementsByTag(s, a);
  }
  static stringOrEmpty(t) {
    return t == null ? "" : String(t);
  }
  static parseInteger(t, r = 0) {
    let a = Number.parseInt(FurnitureDataParser.stringOrEmpty(t), 10);
    return Number.isNaN(a) ? r : a;
  }
  static parseFloat(t, r = 0) {
    let a = Number.parseFloat(FurnitureDataParser.stringOrEmpty(t));
    return Number.isNaN(a) ? r : a;
  }
  static parseBoolean(t, r = false) {
    if (typeof t == "boolean") return t;
    if (typeof t == "number") return t !== 0;
    if (typeof t == "string") {
      let a = t.toLowerCase();
      if (a === "true" || a === "1") return true;
      if (a === "false" || a === "0") return false;
    }
    return r;
  }
  static parsePartColors(t) {
    let r = [];
    for (let a of FurnitureDataParser.asArray(t)) {
      let s = FurnitureDataParser.stringOrEmpty(a).trim();
      if (s.length !== 0) {
        if (s.startsWith("#")) {
          r.push(Number.parseInt(s.slice(1), 16));
        } else {
          r.push(-Number.parseInt(s, 10));
        }
      }
    }
    return r;
  }
  static asArray(t) {
    return t == null ? [] : Array.isArray(t) ? t : [t];
  }
};
