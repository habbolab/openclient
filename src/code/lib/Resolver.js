function getUrlExtension(url) {
  return url.split(".").pop().split("?").shift().split("#").shift();
}
var Resolver;
var initResolver = __esm(() => {
  "use strict";

  initWarn();
  initPath();
  initConvertToList();
  initProcessX();
  initIsSingleItem();
  Resolver = class {
    static {
      __name(this, "Resolver");
    }
    constructor() {
      this._defaultBundleIdentifierOptions = {
        connector: "-",
        createBundleAssetId: __name(
          (bundleId, assetId) => `${bundleId}${this._bundleIdConnector}${assetId}`,
          "createBundleAssetId",
        ),
        extractAssetIdFromBundle: __name(
          (bundleId, bundleAssetId) => bundleAssetId.replace(`${bundleId}${this._bundleIdConnector}`, ""),
          "extractAssetIdFromBundle",
        ),
      };
      this._bundleIdConnector = this._defaultBundleIdentifierOptions.connector;
      this._createBundleAssetId = this._defaultBundleIdentifierOptions.createBundleAssetId;
      this._extractAssetIdFromBundle = this._defaultBundleIdentifierOptions.extractAssetIdFromBundle;
      this._assetMap = {};
      this._preferredOrder = [];
      this._parsers = [];
      this._resolverHash = {};
      this._bundles = {};
    }
    setBundleIdentifier(bundleIdentifier) {
      this._bundleIdConnector = bundleIdentifier.connector ?? this._bundleIdConnector;
      this._createBundleAssetId = bundleIdentifier.createBundleAssetId ?? this._createBundleAssetId;
      this._extractAssetIdFromBundle = bundleIdentifier.extractAssetIdFromBundle ?? this._extractAssetIdFromBundle;
      if (this._extractAssetIdFromBundle("foo", this._createBundleAssetId("foo", "bar")) !== "bar")
        throw new Error("[Resolver] GenerateBundleAssetId are not working correctly");
    }
    prefer(...preferredOrders) {
      preferredOrders.forEach((preferredOrder) => {
        this._preferredOrder.push(preferredOrder);
        if (!preferredOrder.priority) {
          preferredOrder.priority = Object.keys(preferredOrder.params);
        }
      });
      this._resolverHash = {};
    }
    set basePath(basePath) {
      this._basePath = basePath;
    }
    get basePath() {
      return this._basePath;
    }
    set rootPath(rootPath) {
      this._rootPath = rootPath;
    }
    get rootPath() {
      return this._rootPath;
    }
    get parsers() {
      return this._parsers;
    }
    reset() {
      this.setBundleIdentifier(this._defaultBundleIdentifierOptions);
      this._assetMap = {};
      this._preferredOrder = [];
      this._resolverHash = {};
      this._rootPath = null;
      this._basePath = null;
      this._manifest = null;
      this._bundles = {};
      this._defaultSearchParams = null;
    }
    setDefaultSearchParams(defaultSearchParams) {
      if (typeof defaultSearchParams == "string") this._defaultSearchParams = defaultSearchParams;
      else {
        let params = defaultSearchParams;
        this._defaultSearchParams = Object.keys(params)
          .map((key) => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
          .join("&");
      }
    }
    getAlias(asset) {
      let { alias, src } = asset;
      return convertToList(
        alias || src,
        (value) =>
          typeof value == "string"
            ? value
            : Array.isArray(value)
              ? value.map((item) => item?.src ?? item)
              : value?.src
                ? value.src
                : value,
        true,
      );
    }
    removeAlias(alias, asset) {
      if (this._assetMap[alias]) {
        if (!(asset && asset !== this._resolverHash[alias])) {
          delete this._resolverHash[alias];
          delete this._assetMap[alias];
        }
      }
    }
    addManifest(manifest) {
      if (this._manifest) {
        warn("[Resolver] Manifest already exists, this will be overwritten");
      }
      this._manifest = manifest;
      manifest.bundles.forEach((bundle) => {
        this.addBundle(bundle.name, bundle.assets);
      });
    }
    addBundle(bundleId, assets) {
      let assetIds = [];
      let assetList = assets;
      if (!Array.isArray(assets)) {
        assetList = Object.entries(assets).map(([alias, src]) =>
          typeof src == "string" || Array.isArray(src) ? { alias, src } : { alias, ...src },
        );
      }
      assetList.forEach((asset) => {
        let src = asset.src;
        let alias = asset.alias;
        let aliases;
        if (typeof alias == "string") {
          let bundleAssetId = this._createBundleAssetId(bundleId, alias);
          assetIds.push(bundleAssetId);
          aliases = [alias, bundleAssetId];
        } else {
          let bundleAssetIds = alias.map((aliasName) => this._createBundleAssetId(bundleId, aliasName));
          assetIds.push(...bundleAssetIds);
          aliases = [...alias, ...bundleAssetIds];
        }
        this.add({ ...asset, alias: aliases, src });
      });
      this._bundles[bundleId] = assetIds;
    }
    add(assets) {
      let assetList = [];
      if (Array.isArray(assets)) {
        assetList.push(...assets);
      } else {
        assetList.push(assets);
      }
      let keyCheck;
      keyCheck = __name((key) => {
        if (this.hasKey(key)) {
          warn(`[Resolver] already has key: ${key} overwriting`);
        }
      }, "keyCheck");
      convertToList(assetList).forEach((asset) => {
        let { src } = asset;
        let { data, format, loadParser, parser } = asset;
        let srcVariations = convertToList(src).map((srcItem) =>
          typeof srcItem == "string" ? createStringVariations(srcItem) : Array.isArray(srcItem) ? srcItem : [srcItem],
        );
        let alias = this.getAlias(asset);
        if (Array.isArray(alias)) {
          alias.forEach(keyCheck);
        } else {
          keyCheck(alias);
        }
        let resolvedAssets = [];
        let parseUrl = __name((url) => {
          let matchedParser = this._parsers.find((candidate) => candidate.test(url));
          return { src: url, ...matchedParser?.parse(url) };
        }, "parseUrl");
        srcVariations.forEach((variations) => {
          variations.forEach((variation) => {
            let resolved = {};
            if (typeof variation != "object") {
              resolved = parseUrl(variation);
            } else {
              data = variation.data ?? data;
              format = variation.format ?? format;
              if (variation.loadParser || variation.parser) {
                loadParser = variation.loadParser ?? loadParser;
                parser = variation.parser ?? parser;
              }
              resolved = { ...parseUrl(variation.src), ...variation };
            }
            if (!alias) throw new Error(`[Resolver] alias is undefined for this asset: ${resolved.src}`);
            resolved = this._buildResolvedAsset(resolved, {
              aliases: alias,
              data,
              format,
              loadParser,
              parser,
              progressSize: asset.progressSize,
            });
            resolvedAssets.push(resolved);
          });
        });
        alias.forEach((aliasName) => {
          this._assetMap[aliasName] = resolvedAssets;
          delete this._resolverHash[aliasName];
        });
      });
    }
    resolveBundle(bundleIds) {
      let isSingle = isSingleItem(bundleIds);
      bundleIds = convertToList(bundleIds);
      let result = {};
      bundleIds.forEach((bundleId) => {
        let assetIds = this._bundles[bundleId];
        if (assetIds) {
          let resolved = this.resolve(assetIds);
          let bundle = {};
          for (let assetId in resolved) {
            let asset = resolved[assetId];
            bundle[this._extractAssetIdFromBundle(bundleId, assetId)] = asset;
          }
          result[bundleId] = bundle;
        }
      });
      return isSingle ? result[bundleIds[0]] : result;
    }
    resolveUrl(keys) {
      let resolved = this.resolve(keys);
      if (typeof keys != "string") {
        let urls = {};
        for (let key in resolved) urls[key] = resolved[key].src;
        return urls;
      }
      return resolved.src;
    }
    resolve(keys) {
      let isSingle = isSingleItem(keys);
      keys = convertToList(keys);
      let result = {};
      keys.forEach((key) => {
        if (!this._resolverHash[key])
          if (this._assetMap[key]) {
            let assets = this._assetMap[key];
            let preferredOrder = this._getPreferredOrder(assets);
            preferredOrder?.priority.forEach((priorityKey) => {
              preferredOrder.params[priorityKey].forEach((priorityValue) => {
                let matches = assets.filter((asset) =>
                  asset[priorityKey] ? asset[priorityKey] === priorityValue : false,
                );
                if (matches.length) {
                  assets = matches;
                }
              });
            });
            this._resolverHash[key] = assets[0];
          } else this._resolverHash[key] = this._buildResolvedAsset({ alias: [key], src: key }, {});
        result[key] = this._resolverHash[key];
      });
      return isSingle ? result[keys[0]] : result;
    }
    hasKey(key) {
      return !!this._assetMap[key];
    }
    hasBundle(bundleId) {
      return !!this._bundles[bundleId];
    }
    _getPreferredOrder(assets) {
      for (let i = 0; i < assets.length; i++) {
        let asset = assets[i];
        let preferredOrder = this._preferredOrder.find((candidate) => candidate.params.format.includes(asset.format));
        if (preferredOrder) return preferredOrder;
      }
      return this._preferredOrder[0];
    }
    _appendDefaultSearchParams(url) {
      if (!this._defaultSearchParams || /^(data|blob):/i.test(url)) return url;
      let separator = /\?/.test(url) ? "&" : "?";
      return `${url}${separator}${this._defaultSearchParams}`;
    }
    _buildResolvedAsset(asset, options) {
      let { aliases, data, loadParser, parser, format, progressSize } = options;
      if (this._basePath || this._rootPath) {
        asset.src = path.toAbsolute(asset.src, this._basePath, this._rootPath);
      }
      asset.alias = aliases ?? asset.alias ?? [asset.src];
      asset.src = this._appendDefaultSearchParams(asset.src);
      asset.data = { ...(data || {}), ...asset.data };
      asset.loadParser = loadParser ?? asset.loadParser;
      asset.parser = parser ?? asset.parser;
      asset.format = format ?? asset.format ?? getUrlExtension(asset.src);
      if (progressSize !== void 0) {
        asset.progressSize = progressSize;
      }
      return asset;
    }
  };
  Resolver.RETINA_PREFIX = /@([0-9\.]+)x/;
  __name(getUrlExtension, "getUrlExtension");
});
