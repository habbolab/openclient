var LocalizationCatalogWidget = class extends CatalogWidget {
  constructor(t, r) {
    super(t);
    this._catalog = r;
  }
  static {
    __name(this, "LocalizationCatalogWidget");
  }
  _assetNameToElementName = new Map();
  dispose() {
    this.events?.removeEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onProductSelected);
    this._assetNameToElementName.clear();
    this._catalog = null;
    super.dispose();
  }
  init() {
    return super.init()
      ? (this.initLocalizables(),
        this.initStaticImages(),
        this.initLinks(),
        this.events?.addEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onProductSelected),
        true)
      : false;
  }
  onProductSelected = __name((t) => {}, "onProductSelected");
  initLinks() {
    if (!(!this.page?.hasLinks || this._window == null))
      for (let t of this.page.links) {
        let r = this._window.findChildByName(t);
        if (r != null) {
          r.setParamFlag(WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR);
          r.mouseThreshold = 0;
          r.addEventListener(WindowMouseEvent.CLICK, this.onClickLink);
        }
      }
  }
  onClickLink = __name((t) => {
    let r = this._catalog?.localization;
    let a = this._catalog;
    let s = t.target;
    let o = s?.name ?? "";
    let d = "";
    switch (this.page?.layoutCode) {
      case "frontpage3":
        switch (o) {
          case "ctlg_txt3":
            if ((s?.caption ?? "") !== "") {
              d = this.page.localization.getTextElementContent(6);
              this.page.viewer.catalog.openCatalogPage(d);
            }
            break;
          case "ctlg_txt7":
            if ((s?.caption ?? "") !== "") {
              d = this.page.localization.getTextElementContent(10);
              if (d.indexOf("http") >= 0) {
                this.openExternalLink(d);
              } else {
                if (d === CatalogPageName.CATALOG_PAGE_CREDITS) {
                  HabboWebTools.openWebPageAndMinimizeClient(this._catalog?.getProperty("web.shop.relative.url") ?? "");
                } else {
                  this.page.viewer.catalog.openCatalogPage(d);
                }
              }
            }
            break;
        }
        break;
      case "info_pixels":
        switch (o) {
          case "ctlg_text_5":
            this._catalog?.questEngine?.showAchievements();
            break;
          case "ctlg_text_7":
            d = this.page.localization.getTextElementContent(7);
            this.page.viewer.catalog.openCatalogPage(d);
            break;
        }
        break;
      case "info_credits":
        switch (o) {
          case "ctlg_text_5":
            HabboWebTools.openWebPageAndMinimizeClient(this._catalog?.getProperty("web.shop.relative.url") ?? "");
            break;
          case "ctlg_text_7":
            d = this.page.localization.getTextElementContent(7);
            this.page.viewer.catalog.openCatalogPage(d);
            break;
        }
        break;
      case "collectibles":
        if (o === "ctlg_collectibles_link") {
          d = a?.getProperty("link.format.collectibles") ?? "";
          this.openExternalLink(d);
        }
        break;
      case "club1":
        if (o === "ctlg_text_5") {
          this.page.viewer.catalog.openCatalogPage(CatalogPageName.CATALOG_PAGE_CLUB);
        }
        break;
      case "club_buy":
        if (o === "club_link") {
          d = a?.getProperty("link.format.club") ?? "";
          this.openExternalLink(d);
        }
        break;
      case "mad_money":
        if (o === "ctlg_madmoney_button") {
          d = a?.getProperty("link.format.madmoney") ?? "";
          this.openExternalLink(d);
        }
        break;
      case "monkey":
        if (o === "ctlg_teaserimg_1_region" || o === "ctlg_special_img_region") {
          d = r?.getLocalization("link.format.monkey", "http://store.apple.com/") ?? "";
          this.openExternalLink(d);
        }
        break;
      case "niko":
        if (o === "ctlg_teaserimg_1_region" || o === "ctlg_special_img_region") {
          d = r?.getLocalization("link.format.niko", "http://itunes.apple.com/us/app/niko/id481670205?mt=8") ?? "";
          this.openExternalLink(d);
        }
        break;
    }
  }, "onClickLink");
  openExternalLink(t) {
    if (t === "") return;
    this.page?.viewer.catalog?.windowManager.alert(
      "${catalog.alert.external.link.title}",
      "${catalog.alert.external.link.desc}",
      0,
      this.onExternalLink,
    );
    HabboWebTools.navigateToURL(t, "habboMain");
  }
  onExternalLink = __name((t, r) => {
    t.dispose();
  }, "onExternalLink");
  initStaticImages() {
    if (this._window == null) return;
    let t = [];
    this._window.groupChildrenWithTag("STATIC_IMAGE", t, 10);
    for (let r of t)
      if (r instanceof Object && "bitmap" in r) {
        let a = r.name;
        let s = r.name;
        this._assetNameToElementName.set(s, a);
        if (this.page?.viewer.catalog?.assets.hasAsset(s)) {
          this.setElementImage(a, s);
        } else {
          this.retrieveCatalogImage(s);
        }
      }
  }
  initLocalizables() {
    if (this._catalog?.mainContainer != null) {
      let s = this._catalog.mainContainer.findChildByName(PageLocalization.HEADER_DESCRIPTION);
      if (s != null) {
        s.caption = "";
      }
    }
    this._assetNameToElementName = new Map();
    for (let s = 0; s < (this.page?.localization.textCount ?? 0); s++) {
      let o = this.page.localization.getTextElementName(s, this.page.layoutCode);
      let d = this.page.localization.getTextElementContent(s).replace(
        /\r\n/g,
        `
`,
      );
      let c = null;
      if (o === PageLocalization.HEADER_DESCRIPTION) {
        c = this._catalog?.mainContainer?.findChildByName(o) ?? null;
      } else {
        c = this._window?.findChildByName(o) ?? null;
      }
      if (c != null) {
        c.caption = d;
        if (this.isHtmlTextWindow(c)) {
          c.addEventListener(WindowLinkEvent.WINDOW_EVENT_LINK, this.onClickHtmlLink);
          this.setLinkStyle(c);
        }
      }
    }
    for (let s = 0; s < (this.page?.localization.imageCount ?? 0); s++) {
      let o = this.page.localization.getImageElementName(s, this.page.layoutCode);
      let d = this.page.localization.getImageElementContent(s);
      if (!(o === "" || d === "")) {
        this._assetNameToElementName.set(d, o);
        if (this.page?.viewer.catalog?.assets.hasAsset(d)) {
          this.setElementImage(o, d);
        } else {
          this.retrieveCatalogImage(d);
        }
      }
    }
    let t = this._catalog?.currentCatalogNavigator?.getNodeById(this.page?.pageId ?? 0) ?? null;
    let r = this._catalog?.mainContainer?.findChildByName(PageLocalization.HEADER_TITLE);
    let a = this._catalog?.mainContainer?.findChildByName(PageLocalization.HEADER_ICON);
    if (r != null) {
      r.caption =
        t?.localization ??
        (this.page?.mode === CatalogPage.MODE_SEARCH ? "${catalog.search.header}" : "${catalog.header}");
    }
    if (a != null && t != null) {
      a.assetUri =
        this.page?.mode === CatalogPage.MODE_SEARCH
          ? "common_small_pen"
          : this._catalog?.catalogType === CatalogType.BUILDER
            ? `${this._catalog.imageGalleryHost}icon_193.png`
            : `${this._catalog?.imageGalleryHost ?? ""}${t.iconName}.png`;
    }
  }
  onClickHtmlLink = __name((t) => {
    let r = t;
  }, "onClickHtmlLink");
  setElementImage(t, r) {
    if (this._window == null || this._window.disposed || this.page == null) return;
    let a = this.page.viewer.catalog;
    let s =
      t === PageLocalization.HEADER_IMAGE
        ? (this._catalog?.mainContainer?.findChildByName(t) ?? null)
        : this._window.findChildByName(t);
    if (s != null)
      if (this.isBitmapWrapperWindow(s)) {
        let o = a.assets.getAssetByName(r);
        if (!(o instanceof BitmapDataAsset)) return;
        let d = o.content;
        if (!(d instanceof BitmapData)) return;
        if (s.bitmap == null) {
          s.bitmap = new BitmapData(s.width, s.height, true, 16777215);
        }
        s.bitmap.fillRect(s.bitmap.rect, 16777215);
        let c = Math.floor((s.width - d.width) / 2);
        let f = Math.floor((s.height - d.height) / 2);
        s.bitmap.copyPixels(d, d.rect, new FlashPoint(c, f), null, null, true);
      } else if (this.isStaticBitmapWrapperWindow(s)) {
        s.assetUri = `${this._catalog?.getProperty("image.library.catalogue.url") ?? ""}${r}.gif`;
      }
  }
  retrieveCatalogImage(t) {
    if (this.page == null) return;
    let r = this.page.viewer.catalog;
    let a = this._assetNameToElementName.get(t) ?? "";
    let s =
      a === PageLocalization.HEADER_IMAGE
        ? (this._catalog?.mainContainer?.findChildByName(a) ?? null)
        : (this._window?.findChildByName(a) ?? null);
    let o = this._catalog?.getProperty("image.library.catalogue.url") ?? "";
    let d = `${this._catalog?.getProperty("image.library.url") ?? ""}Top_Story_Images/`;
    let c = s?.tags.indexOf("TOP_STORY") !== -1 ? d : o;
    let f = new URLRequest(`${c}${t}.gif`);
    r.assets
      .loadAssetFromFile(t, f, "image/gif")
      .addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.onCatalogImageReady);
  }
  onCatalogImageReady = __name((t) => {
    let r = t.target;
    if (r != null) {
      let a = r.assetName;
      let s = this._assetNameToElementName.get(a) ?? "";
      this.setElementImage(s, a);
    }
  }, "onCatalogImageReady");
  setLinkStyle(t) {
    let r = new FlashStyleSheet();
    r.setStyle("a:link", { textDecoration: "underline", color: "#333333" });
    r.setStyle("a:hover", { color: "#336a95" });
    r.setStyle("a:active", { color: "#41b7d9" });
    r.setStyle(".visited", { textDecoration: "underline" });
    t.styleSheet = r;
  }
  isBitmapWrapperWindow(t) {
    return "bitmap" in t;
  }
  isStaticBitmapWrapperWindow(t) {
    return "assetUri" in t;
  }
  isHtmlTextWindow(t) {
    return "htmlText" in t && "styleSheet" in t;
  }
};
