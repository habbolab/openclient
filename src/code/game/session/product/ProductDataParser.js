var ProductDataParser = class ProductDataParser extends EventDispatcherWrapper {
  constructor(dataUrl, products, includeDescriptions = false) {
    super();
    this._products = products;
    this._includeDescriptions = includeDescriptions;
    this._dataUrl = dataUrl;
    this._downloadRetriesLeft = ProductDataParser.MAX_DOWNLOAD_RETRIES;
    this.requestData(dataUrl);
  }
  static {
    __name(this, "ProductDataParser");
  }
  static READY = "PDP_product_data_ready";
  static MAX_DOWNLOAD_RETRIES = 2;
  _dataAssetLibrary = new AssetLibrary("ProductDataParserAssetLib");
  _dataUrl = null;
  _downloadRetriesLeft = 0;
  requestData(t) {
    let assetFromFile =
      this._dataAssetLibrary?.loadAssetFromFile("productdata", new URLRequest(t), "text/plain") ?? null;
    if (assetFromFile != null) {
      assetFromFile.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.parseProductsData);
      assetFromFile.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, this.productsDataError);
    }
  }
  dispose() {
    super.dispose();
    this._dataAssetLibrary?.dispose();
    this._dataAssetLibrary = null;
    this._products = null;
  }
  removeLoaderListeners(assetLoaderStruct) {
    if (assetLoaderStruct != null) {
      assetLoaderStruct.removeEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.parseProductsData);
      assetLoaderStruct.removeEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, this.productsDataError);
    }
  }
  retryLoadIfPossible() {
    if (this._dataUrl == null || this._downloadRetriesLeft <= 0) return false;
    let t = ProductDataParser.appendRetryParam(this._dataUrl, this._downloadRetriesLeft);
    this._downloadRetriesLeft--;
    this.requestData(t);
    return true;
  }
  static appendRetryParam(t, r) {
    return t.indexOf("?") > 0 ? `${t}&retry=${r}` : `${t}?retry=${r}`;
  }
  onMalformedData(event) {
    if (!this.retryLoadIfPossible()) {
      HabboWebTools.logEventLog(`productdata malformed data ${event}`);
      Core.error("XML Product data was malformed", true, Core.ERROR_CATEGORY_PRODUCT_DATA);
    }
  }
  parseProductsData = __name((t) => {
    let target = t.target;
    this.removeLoaderListeners(target);
    if (target == null) {
      this.onMalformedData(t.status);
      return;
    }
    let content = target.assetLoader?.content ?? null;
    let assetByName = this._dataAssetLibrary?.getAssetByName("productdata");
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
  }, "parseProductsData");
  parseJsonFormat(t) {
    if (this._products == null) return false;
    let r = null;
    try {
      r = JSON.parse(t);
    } catch {
      return false;
    }
    if (r == null) return false;
    for (let a of ProductDataParser.asArray(r.productdata?.product)) {
      let s = ProductDataParser.stringOrEmpty(a.code);
      if (s.length !== 0) {
        this._products[s] = new ProductData(
          s,
          ProductDataParser.stringOrEmpty(a.name),
          this._includeDescriptions ? ProductDataParser.stringOrEmpty(a.description) : "",
        );
      }
    }
    this.dispatchEvent(new FlashEvent(ProductDataParser.READY));
    return true;
  }
  parseXmlFormat(t) {
    let r = null;
    try {
      r = xmlFactory(t);
    } catch {
      return false;
    }
    if (r == null || this._products == null) return false;
    for (let a of iterateChildElementsByTag(r, "product")) {
      let attribute = ProductDataParser.getAttribute(a, "code");
      this._products[attribute] = new ProductData(
        attribute,
        ProductDataParser.getChildText(a, "name"),
        this._includeDescriptions ? ProductDataParser.getChildText(a, "description") : "",
      );
    }
    this.dispatchEvent(new FlashEvent(ProductDataParser.READY));
    return true;
  }
  parseLingoFormat(t) {
    if (this._products == null) return;
    let r = t.replace(/"{1,}/g, "").split(/\n\r{1,}|\n{1,}|\r{1,}/gm);
    for (let a of r) {
      let s = a.match(/\[+?((.)*?)\]/g) ?? [];
      for (let o of s) {
        o = o.replace(/\[{1,}/g, "").replace(/\]{1,}/g, "");
        let d = o.split(",");
        let c = d.shift() ?? "";
        let f = d.shift() ?? "";
        this._products[c] = new ProductData(c, f, this._includeDescriptions ? d.join(",") : "");
      }
    }
    this.dispatchEvent(new FlashEvent(ProductDataParser.READY));
  }
  productsDataError = __name((t) => {
    let target = t.target;
    this.removeLoaderListeners(target);
    !this.retryLoadIfPossible() &&
      (HabboWebTools.logEventLog(`productdata download error ${t.status}`),
      Core.error("Could not download productdata", true, Core.ERROR_CATEGORY_PRODUCT_DATA));
  }, "productsDataError");
  static getAttribute(t, r) {
    return t.attribute(r).toString();
  }
  static getChildText(t, r) {
    return t.child(r).toString();
  }
  static stringOrEmpty(t) {
    return t == null ? "" : String(t);
  }
  static asArray(t) {
    return t == null ? [] : Array.isArray(t) ? t : [t];
  }
};
