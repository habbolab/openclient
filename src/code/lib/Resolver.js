function getUrlExtension(i) {
  return i.split(".").pop().split("?").shift().split("#").shift();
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
        createBundleAssetId: __name((e, t) => `${e}${this._bundleIdConnector}${t}`, "createBundleAssetId"),
        extractAssetIdFromBundle: __name(
          (e, t) => t.replace(`${e}${this._bundleIdConnector}`, ""),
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
    setBundleIdentifier(e) {
      this._bundleIdConnector = e.connector ?? this._bundleIdConnector;
      this._createBundleAssetId = e.createBundleAssetId ?? this._createBundleAssetId;
      this._extractAssetIdFromBundle = e.extractAssetIdFromBundle ?? this._extractAssetIdFromBundle;
      if (this._extractAssetIdFromBundle("foo", this._createBundleAssetId("foo", "bar")) !== "bar")
        throw new Error("[Resolver] GenerateBundleAssetId are not working correctly");
    }
    prefer(...e) {
      e.forEach((t) => {
        this._preferredOrder.push(t);
        if (!t.priority) {
          t.priority = Object.keys(t.params);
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
        let t = defaultSearchParams;
        this._defaultSearchParams = Object.keys(t)
          .map((r) => `${encodeURIComponent(r)}=${encodeURIComponent(t[r])}`)
          .join("&");
      }
    }
    getAlias(e) {
      let { alias: t, src: r } = e;
      return convertToList(
        t || r,
        (s) => (typeof s == "string" ? s : Array.isArray(s) ? s.map((o) => o?.src ?? o) : s?.src ? s.src : s),
        true,
      );
    }
    removeAlias(e, t) {
      if (this._assetMap[e]) {
        if (!(t && t !== this._resolverHash[e])) {
          delete this._resolverHash[e];
          delete this._assetMap[e];
        }
      }
    }
    addManifest(manifest) {
      if (this._manifest) {
        warn("[Resolver] Manifest already exists, this will be overwritten");
      }
      this._manifest = manifest;
      manifest.bundles.forEach((t) => {
        this.addBundle(t.name, t.assets);
      });
    }
    addBundle(e, t) {
      let r = [];
      let a = t;
      if (!Array.isArray(t)) {
        a = Object.entries(t).map(([s, o]) =>
          typeof o == "string" || Array.isArray(o) ? { alias: s, src: o } : { alias: s, ...o },
        );
      }
      a.forEach((s) => {
        let src = s.src;
        let alias = s.alias;
        let c;
        if (typeof alias == "string") {
          let f = this._createBundleAssetId(e, alias);
          r.push(f);
          c = [alias, f];
        } else {
          let f = alias.map((l) => this._createBundleAssetId(e, l));
          r.push(...f);
          c = [...alias, ...f];
        }
        this.add({ ...s, alias: c, src });
      });
      this._bundles[e] = r;
    }
    add(e) {
      let t = [];
      if (Array.isArray(e)) {
        t.push(...e);
      } else {
        t.push(e);
      }
      let r;
      r = __name((s) => {
        if (this.hasKey(s)) {
          warn(`[Resolver] already has key: ${s} overwriting`);
        }
      }, "keyCheck");
      convertToList(t).forEach((s) => {
        let { src: o } = s;
        let { data: d, format: c, loadParser: f, parser: l } = s;
        let b = convertToList(o).map((m) =>
          typeof m == "string" ? createStringVariations(m) : Array.isArray(m) ? m : [m],
        );
        let alias = this.getAlias(s);
        if (Array.isArray(alias)) {
          alias.forEach(r);
        } else {
          r(alias);
        }
        let u = [];
        let p = __name((m) => {
          let v = this._parsers.find((w) => w.test(m));
          return { src: m, ...v?.parse(m) };
        }, "parseUrl");
        b.forEach((m) => {
          m.forEach((v) => {
            let w = {};
            if (typeof v != "object") {
              w = p(v);
            } else {
              d = v.data ?? d;
              c = v.format ?? c;
              if (v.loadParser || v.parser) {
                f = v.loadParser ?? f;
                l = v.parser ?? l;
              }
              w = { ...p(v.src), ...v };
            }
            if (!alias) throw new Error(`[Resolver] alias is undefined for this asset: ${w.src}`);
            w = this._buildResolvedAsset(w, {
              aliases: alias,
              data: d,
              format: c,
              loadParser: f,
              parser: l,
              progressSize: s.progressSize,
            });
            u.push(w);
          });
        });
        alias.forEach((m) => {
          this._assetMap[m] = u;
        });
      });
    }
    resolveBundle(e) {
      let t = isSingleItem(e);
      e = convertToList(e);
      let r = {};
      e.forEach((a) => {
        let s = this._bundles[a];
        if (s) {
          let o = this.resolve(s);
          let d = {};
          for (let c in o) {
            let f = o[c];
            d[this._extractAssetIdFromBundle(a, c)] = f;
          }
          r[a] = d;
        }
      });
      return t ? r[e[0]] : r;
    }
    resolveUrl(e) {
      let t = this.resolve(e);
      if (typeof e != "string") {
        let r = {};
        for (let a in t) r[a] = t[a].src;
        return r;
      }
      return t.src;
    }
    resolve(e) {
      let t = isSingleItem(e);
      e = convertToList(e);
      let r = {};
      e.forEach((a) => {
        if (!this._resolverHash[a])
          if (this._assetMap[a]) {
            let s = this._assetMap[a];
            let o = this._getPreferredOrder(s);
            o?.priority.forEach((d) => {
              o.params[d].forEach((c) => {
                let f = s.filter((l) => (l[d] ? l[d] === c : false));
                if (f.length) {
                  s = f;
                }
              });
            });
            this._resolverHash[a] = s[0];
          } else this._resolverHash[a] = this._buildResolvedAsset({ alias: [a], src: a }, {});
        r[a] = this._resolverHash[a];
      });
      return t ? r[e[0]] : r;
    }
    hasKey(e) {
      return !!this._assetMap[e];
    }
    hasBundle(e) {
      return !!this._bundles[e];
    }
    _getPreferredOrder(e) {
      for (let i = 0; i < e.length; i++) {
        let r = e[i];
        let a = this._preferredOrder.find((s) => s.params.format.includes(r.format));
        if (a) return a;
      }
      return this._preferredOrder[0];
    }
    _appendDefaultSearchParams(e) {
      if (!this._defaultSearchParams) return e;
      let t = /\?/.test(e) ? "&" : "?";
      return `${e}${t}${this._defaultSearchParams}`;
    }
    _buildResolvedAsset(e, t) {
      let { aliases: r, data: a, loadParser: s, parser: o, format: d, progressSize: c } = t;
      if (this._basePath || this._rootPath) {
        e.src = path.toAbsolute(e.src, this._basePath, this._rootPath);
      }
      e.alias = r ?? e.alias ?? [e.src];
      e.src = this._appendDefaultSearchParams(e.src);
      e.data = { ...(a || {}), ...e.data };
      e.loadParser = s ?? e.loadParser;
      e.parser = o ?? e.parser;
      e.format = d ?? e.format ?? getUrlExtension(e.src);
      if (c !== void 0) {
        e.progressSize = c;
      }
      return e;
    }
  };
  Resolver.RETINA_PREFIX = /@([0-9\.]+)x/;
  __name(getUrlExtension, "getUrlExtension");
});
