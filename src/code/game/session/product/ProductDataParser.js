var ProductDataParser = class ProductDataParser extends EventDispatcherWrapper {
  constructor(t, r, a = false) {
    super();
    this._products = r;
    this._includeDescriptions = a;
    this._dataUrl = t;
    this._downloadRetriesLeft = ProductDataParser.MAX_DOWNLOAD_RETRIES;
    this.requestData(t);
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
    let r = this._dataAssetLibrary?.loadAssetFromFile("productdata", new URLRequest(t), "text/plain") ?? null;
    if (r != null) {
      r.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.parseProductsData);
      r.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, this.productsDataError);
    }
  }
  dispose() {
    super.dispose();
    this._dataAssetLibrary?.dispose();
    this._dataAssetLibrary = null;
    this._products = null;
  }
  removeLoaderListeners(t) {
    if (t != null) {
      t.removeEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.parseProductsData);
      t.removeEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, this.productsDataError);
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
  onMalformedData(t) {
    if (!this.retryLoadIfPossible()) {
      HabboWebTools.logEventLog(`productdata malformed data ${t}`);
      Core.error("XML Product data was malformed", true, Core.ERROR_CATEGORY_PRODUCT_DATA);
    }
  }
  parseProductsData = __name((t) => {
    let r = t.target;
    this.removeLoaderListeners(r);
    if (r == null) {
      this.onMalformedData(t.status);
      return;
    }
    let a = r.assetLoader?.content ?? null;
    let s = this._dataAssetLibrary?.getAssetByName("productdata");
    if (s != null) {
      this._dataAssetLibrary?.removeAsset(s)?.dispose();
    }
    if (a == null) {
      this.onMalformedData(t.status);
      return;
    }
    let o;
    if (a instanceof ByteArray) {
      a.position = 0;
      o = a.readUTFBytes(a.length);
    } else {
      o = String(a);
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
      let s = ProductDataParser.getAttribute(a, "code");
      this._products[s] = new ProductData(
        s,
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
    let r = t.target;
    this.removeLoaderListeners(r);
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
