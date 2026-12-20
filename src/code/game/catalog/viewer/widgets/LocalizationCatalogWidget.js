var LocalizationCatalogWidget = class extends CatalogWidget {
  constructor(t, catalog) {
    super(t);
    this._catalog = catalog;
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
        let childByName = this._window.findChildByName(t);
        if (childByName != null) {
          childByName.setParamFlag(WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR);
          childByName.mouseThreshold = 0;
          childByName.addEventListener(WindowMouseEvent.CLICK, this.onClickLink);
        }
      }
  }
  onClickLink = __name((t) => {
    let localization = this._catalog?.localization;
    let catalog = this._catalog;
    let target = t.target;
    let name = target?.name ?? "";
    let d = "";
    switch (this.page?.layoutCode) {
      case "frontpage3":
        switch (name) {
          case "ctlg_txt3":
            if ((target?.caption ?? "") !== "") {
              d = this.page.localization.getTextElementContent(6);
              this.page.viewer.catalog.openCatalogPage(d);
            }
            break;
          case "ctlg_txt7":
            if ((target?.caption ?? "") !== "") {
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
        switch (name) {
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
        switch (name) {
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
        if (name === "ctlg_collectibles_link") {
          d = catalog?.getProperty("link.format.collectibles") ?? "";
          this.openExternalLink(d);
        }
        break;
      case "club1":
        if (name === "ctlg_text_5") {
          this.page.viewer.catalog.openCatalogPage(CatalogPageName.CATALOG_PAGE_CLUB);
        }
        break;
      case "club_buy":
        if (name === "club_link") {
          d = catalog?.getProperty("link.format.club") ?? "";
          this.openExternalLink(d);
        }
        break;
      case "mad_money":
        if (name === "ctlg_madmoney_button") {
          d = catalog?.getProperty("link.format.madmoney") ?? "";
          this.openExternalLink(d);
        }
        break;
      case "monkey":
        if (name === "ctlg_teaserimg_1_region" || name === "ctlg_special_img_region") {
          d = localization?.getLocalization("link.format.monkey", "http://store.apple.com/") ?? "";
          this.openExternalLink(d);
        }
        break;
      case "niko":
        if (name === "ctlg_teaserimg_1_region" || name === "ctlg_special_img_region") {
          d =
            localization?.getLocalization("link.format.niko", "http://itunes.apple.com/us/app/niko/id481670205?mt=8") ??
            "";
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
        let name = r.name;
        let name2 = r.name;
        this._assetNameToElementName.set(name2, name);
        if (this.page?.viewer.catalog?.assets.hasAsset(name2)) {
          this.setElementImage(name, name2);
        } else {
          this.retrieveCatalogImage(name2);
        }
      }
  }
  initLocalizables() {
    if (this._catalog?.mainContainer != null) {
      let childByName = this._catalog.mainContainer.findChildByName(PageLocalization.HEADER_DESCRIPTION);
      if (childByName != null) {
        childByName.caption = "";
      }
    }
    this._assetNameToElementName = new Map();
    for (let i = 0; i < (this.page?.localization.textCount ?? 0); i++) {
      let textElementName = this.page.localization.getTextElementName(i, this.page.layoutCode);
      let d = this.page.localization.getTextElementContent(i).replace(
        /\r\n/g,
        `
`,
      );
      let c = null;
      if (textElementName === PageLocalization.HEADER_DESCRIPTION) {
        c = this._catalog?.mainContainer?.findChildByName(textElementName) ?? null;
      } else {
        c = this._window?.findChildByName(textElementName) ?? null;
      }
      if (c != null) {
        c.caption = d;
        if (this.isHtmlTextWindow(c)) {
          c.addEventListener(WindowLinkEvent.WINDOW_EVENT_LINK, this.onClickHtmlLink);
          this.setLinkStyle(c);
        }
      }
    }
    for (let i = 0; i < (this.page?.localization.imageCount ?? 0); i++) {
      let imageElementName = this.page.localization.getImageElementName(i, this.page.layoutCode);
      let imageElementContent = this.page.localization.getImageElementContent(i);
      if (!(imageElementName === "" || imageElementContent === "")) {
        this._assetNameToElementName.set(imageElementContent, imageElementName);
        if (this.page?.viewer.catalog?.assets.hasAsset(imageElementContent)) {
          this.setElementImage(imageElementName, imageElementContent);
        } else {
          this.retrieveCatalogImage(imageElementContent);
        }
      }
    }
    let nodeById = this._catalog?.currentCatalogNavigator?.getNodeById(this.page?.pageId ?? 0) ?? null;
    let childByName = this._catalog?.mainContainer?.findChildByName(PageLocalization.HEADER_TITLE);
    let childByName2 = this._catalog?.mainContainer?.findChildByName(PageLocalization.HEADER_ICON);
    if (childByName != null) {
      childByName.caption =
        nodeById?.localization ??
        (this.page?.mode === CatalogPage.MODE_SEARCH ? "${catalog.search.header}" : "${catalog.header}");
    }
    if (childByName2 != null && nodeById != null) {
      childByName2.assetUri =
        this.page?.mode === CatalogPage.MODE_SEARCH
          ? "common_small_pen"
          : this._catalog?.catalogType === CatalogType.BUILDER
            ? `${this._catalog.imageGalleryHost}icon_193.png`
            : `${this._catalog?.imageGalleryHost ?? ""}${nodeById.iconName}.png`;
    }
  }
  onClickHtmlLink = __name((t) => {
    let r = t;
  }, "onClickHtmlLink");
  setElementImage(t, r) {
    if (this._window == null || this._window.disposed || this.page == null) return;
    let catalog = this.page.viewer.catalog;
    let s =
      t === PageLocalization.HEADER_IMAGE
        ? (this._catalog?.mainContainer?.findChildByName(t) ?? null)
        : this._window.findChildByName(t);
    if (s != null)
      if (this.isBitmapWrapperWindow(s)) {
        let assetByName = catalog.assets.getAssetByName(r);
        if (!(assetByName instanceof BitmapDataAsset)) return;
        let content = assetByName.content;
        if (!(content instanceof BitmapData)) return;
        if (s.bitmap == null) {
          s.bitmap = new BitmapData(s.width, s.height, true, 16777215);
        }
        s.bitmap.fillRect(s.bitmap.rect, 16777215);
        let c = Math.floor((s.width - content.width) / 2);
        let f = Math.floor((s.height - content.height) / 2);
        s.bitmap.copyPixels(content, content.rect, new FlashPoint(c, f), null, null, true);
      } else if (this.isStaticBitmapWrapperWindow(s)) {
        s.assetUri = `${this._catalog?.getProperty("image.library.catalogue.url") ?? ""}${r}.gif`;
      }
  }
  retrieveCatalogImage(t) {
    if (this.page == null) return;
    let catalog = this.page.viewer.catalog;
    let a = this._assetNameToElementName.get(t) ?? "";
    let s =
      a === PageLocalization.HEADER_IMAGE
        ? (this._catalog?.mainContainer?.findChildByName(a) ?? null)
        : (this._window?.findChildByName(a) ?? null);
    let property = this._catalog?.getProperty("image.library.catalogue.url") ?? "";
    let d = `${this._catalog?.getProperty("image.library.url") ?? ""}Top_Story_Images/`;
    let c = s?.tags.indexOf("TOP_STORY") !== -1 ? d : property;
    let urlRequest = new URLRequest(`${c}${t}.gif`);
    catalog.assets
      .loadAssetFromFile(t, urlRequest, "image/gif")
      .addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.onCatalogImageReady);
  }
  onCatalogImageReady = __name((t) => {
    let target = t.target;
    if (target != null) {
      let assetName = target.assetName;
      let s = this._assetNameToElementName.get(assetName) ?? "";
      this.setElementImage(s, assetName);
    }
  }, "onCatalogImageReady");
  setLinkStyle(textWindow) {
    let flashStyleSheet = new FlashStyleSheet();
    flashStyleSheet.setStyle("a:link", { textDecoration: "underline", color: "#333333" });
    flashStyleSheet.setStyle("a:hover", { color: "#336a95" });
    flashStyleSheet.setStyle("a:active", { color: "#41b7d9" });
    flashStyleSheet.setStyle(".visited", { textDecoration: "underline" });
    textWindow.styleSheet = flashStyleSheet;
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
