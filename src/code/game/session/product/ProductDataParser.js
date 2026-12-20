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
  requestData(url) {
    let assetFromFile =
      this._dataAssetLibrary?.loadAssetFromFile("productdata", new URLRequest(url), "text/plain") ?? null;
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
    let retryUrl = ProductDataParser.appendRetryParam(this._dataUrl, this._downloadRetriesLeft);
    this._downloadRetriesLeft--;
    this.requestData(retryUrl);
    return true;
  }
  static appendRetryParam(url, retriesLeft) {
    return url.indexOf("?") > 0 ? `${url}&retry=${retriesLeft}` : `${url}?retry=${retriesLeft}`;
  }
  onMalformedData(event) {
    if (!this.retryLoadIfPossible()) {
      HabboWebTools.logEventLog(`productdata malformed data ${event}`);
      Core.error("XML Product data was malformed", true, Core.ERROR_CATEGORY_PRODUCT_DATA);
    }
  }
  parseProductsData = __name((event) => {
    let target = event.target;
    this.removeLoaderListeners(target);
    if (target == null) {
      this.onMalformedData(event.status);
      return;
    }
    let content = target.assetLoader?.content ?? null;
    let assetByName = this._dataAssetLibrary?.getAssetByName("productdata");
    if (assetByName != null) {
      this._dataAssetLibrary?.removeAsset(assetByName)?.dispose();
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
  }, "parseProductsData");
  parseJsonFormat(json) {
    if (this._products == null) return false;
    let data = null;
    try {
      data = JSON.parse(json);
    } catch {
      return false;
    }
    if (data == null) return false;
    for (let product of ProductDataParser.asArray(data.productdata?.product)) {
      let code = ProductDataParser.stringOrEmpty(product.code);
      if (code.length !== 0) {
        this._products[code] = new ProductData(
          code,
          ProductDataParser.stringOrEmpty(product.name),
          this._includeDescriptions ? ProductDataParser.stringOrEmpty(product.description) : "",
        );
      }
    }
    this.dispatchEvent(new FlashEvent(ProductDataParser.READY));
    return true;
  }
  parseXmlFormat(xml) {
    let root = null;
    try {
      root = xmlFactory(xml);
    } catch {
      return false;
    }
    if (root == null || this._products == null) return false;
    for (let product of iterateChildElementsByTag(root, "product")) {
      let attribute = ProductDataParser.getAttribute(product, "code");
      this._products[attribute] = new ProductData(
        attribute,
        ProductDataParser.getChildText(product, "name"),
        this._includeDescriptions ? ProductDataParser.getChildText(product, "description") : "",
      );
    }
    this.dispatchEvent(new FlashEvent(ProductDataParser.READY));
    return true;
  }
  parseLingoFormat(text) {
    if (this._products == null) return;
    let lines = text.replace(/"{1,}/g, "").split(/\n\r{1,}|\n{1,}|\r{1,}/gm);
    for (let line of lines) {
      let entries = line.match(/\[+?((.)*?)\]/g) ?? [];
      for (let entry of entries) {
        entry = entry.replace(/\[{1,}/g, "").replace(/\]{1,}/g, "");
        let fields = entry.split(",");
        let code = fields.shift() ?? "";
        let name = fields.shift() ?? "";
        this._products[code] = new ProductData(code, name, this._includeDescriptions ? fields.join(",") : "");
      }
    }
    this.dispatchEvent(new FlashEvent(ProductDataParser.READY));
  }
  productsDataError = __name((event) => {
    let target = event.target;
    this.removeLoaderListeners(target);
    !this.retryLoadIfPossible() &&
      (HabboWebTools.logEventLog(`productdata download error ${event.status}`),
      Core.error("Could not download productdata", true, Core.ERROR_CATEGORY_PRODUCT_DATA));
  }, "productsDataError");
  static getAttribute(node, name) {
    return node.attribute(name).toString();
  }
  static getChildText(node, name) {
    return node.child(name).toString();
  }
  static stringOrEmpty(value) {
    return value == null ? "" : String(value);
  }
  static asArray(value) {
    return value == null ? [] : Array.isArray(value) ? value : [value];
  }
};
