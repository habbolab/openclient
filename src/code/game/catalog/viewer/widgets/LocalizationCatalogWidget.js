var LocalizationCatalogWidget = class extends CatalogWidget {
  constructor(window, catalog) {
    super(window);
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
  onProductSelected = __name((event) => {}, "onProductSelected");
  initLinks() {
    if (!(!this.page?.hasLinks || this._window == null))
      for (let linkName of this.page.links) {
        let linkWindow = this._window.findChildByName(linkName);
        if (linkWindow != null) {
          linkWindow.setParamFlag(WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR);
          linkWindow.mouseThreshold = 0;
          linkWindow.addEventListener(WindowMouseEvent.CLICK, this.onClickLink);
        }
      }
  }
  onClickLink = __name((event) => {
    let localization = this._catalog?.localization;
    let catalog = this._catalog;
    let target = event.target;
    let name = target?.name ?? "";
    let link = "";
    switch (this.page?.layoutCode) {
      case "frontpage3":
        switch (name) {
          case "ctlg_txt3":
            if ((target?.caption ?? "") !== "") {
              link = this.page.localization.getTextElementContent(6);
              this.page.viewer.catalog.openCatalogPage(link);
            }
            break;
          case "ctlg_txt7":
            if ((target?.caption ?? "") !== "") {
              link = this.page.localization.getTextElementContent(10);
              if (link.indexOf("http") >= 0) {
                this.openExternalLink(link);
              } else {
                if (link === CatalogPageName.CATALOG_PAGE_CREDITS) {
                  HabboWebTools.openWebPageAndMinimizeClient(this._catalog?.getProperty("web.shop.relative.url") ?? "");
                } else {
                  this.page.viewer.catalog.openCatalogPage(link);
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
            link = this.page.localization.getTextElementContent(7);
            this.page.viewer.catalog.openCatalogPage(link);
            break;
        }
        break;
      case "info_credits":
        switch (name) {
          case "ctlg_text_5":
            HabboWebTools.openWebPageAndMinimizeClient(this._catalog?.getProperty("web.shop.relative.url") ?? "");
            break;
          case "ctlg_text_7":
            link = this.page.localization.getTextElementContent(7);
            this.page.viewer.catalog.openCatalogPage(link);
            break;
        }
        break;
      case "collectibles":
        if (name === "ctlg_collectibles_link") {
          link = catalog?.getProperty("link.format.collectibles") ?? "";
          this.openExternalLink(link);
        }
        break;
      case "club1":
        if (name === "ctlg_text_5") {
          this.page.viewer.catalog.openCatalogPage(CatalogPageName.CATALOG_PAGE_CLUB);
        }
        break;
      case "club_buy":
        if (name === "club_link") {
          link = catalog?.getProperty("link.format.club") ?? "";
          this.openExternalLink(link);
        }
        break;
      case "mad_money":
        if (name === "ctlg_madmoney_button") {
          link = catalog?.getProperty("link.format.madmoney") ?? "";
          this.openExternalLink(link);
        }
        break;
      case "monkey":
        if (name === "ctlg_teaserimg_1_region" || name === "ctlg_special_img_region") {
          link = localization?.getLocalization("link.format.monkey", "http://store.apple.com/") ?? "";
          this.openExternalLink(link);
        }
        break;
      case "niko":
        if (name === "ctlg_teaserimg_1_region" || name === "ctlg_special_img_region") {
          link =
            localization?.getLocalization("link.format.niko", "http://itunes.apple.com/us/app/niko/id481670205?mt=8") ??
            "";
          this.openExternalLink(link);
        }
        break;
    }
  }, "onClickLink");
  openExternalLink(url) {
    if (url === "") return;
    this.page?.viewer.catalog?.windowManager.alert(
      "${catalog.alert.external.link.title}",
      "${catalog.alert.external.link.desc}",
      0,
      this.onExternalLink,
    );
    HabboWebTools.navigateToURL(url, "habboMain");
  }
  onExternalLink = __name((alert, event) => {
    alert.dispose();
  }, "onExternalLink");
  initStaticImages() {
    if (this._window == null) return;
    let staticImages = [];
    this._window.groupChildrenWithTag("STATIC_IMAGE", staticImages, 10);
    for (let element of staticImages)
      if (element instanceof Object && "bitmap" in element) {
        let name = element.name;
        let assetName = element.name;
        this._assetNameToElementName.set(assetName, name);
        if (this.page?.viewer.catalog?.assets.hasAsset(assetName)) {
          this.setElementImage(name, assetName);
        } else {
          this.retrieveCatalogImage(assetName);
        }
      }
  }
  initLocalizables() {
    if (this._catalog?.mainContainer != null) {
      let headerDescription = this._catalog.mainContainer.findChildByName(PageLocalization.HEADER_DESCRIPTION);
      if (headerDescription != null) {
        headerDescription.caption = "";
      }
    }
    this._assetNameToElementName = new Map();
    for (let i = 0; i < (this.page?.localization.textCount ?? 0); i++) {
      let textElementName = this.page.localization.getTextElementName(i, this.page.layoutCode);
      let content = this.page.localization.getTextElementContent(i).replace(
        /\r\n/g,
        `
`,
      );
      let element = null;
      if (textElementName === PageLocalization.HEADER_DESCRIPTION) {
        element = this._catalog?.mainContainer?.findChildByName(textElementName) ?? null;
      } else {
        element = this._window?.findChildByName(textElementName) ?? null;
      }
      if (element != null) {
        element.caption = content;
        if (this.isHtmlTextWindow(element)) {
          element.addEventListener(WindowLinkEvent.WINDOW_EVENT_LINK, this.onClickHtmlLink);
          this.setLinkStyle(element);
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
    let headerTitle = this._catalog?.mainContainer?.findChildByName(PageLocalization.HEADER_TITLE);
    let headerIcon = this._catalog?.mainContainer?.findChildByName(PageLocalization.HEADER_ICON);
    if (headerTitle != null) {
      headerTitle.caption =
        nodeById?.localization ??
        (this.page?.mode === CatalogPage.MODE_SEARCH ? "${catalog.search.header}" : "${catalog.header}");
    }
    if (headerIcon != null && nodeById != null) {
      headerIcon.assetUri =
        this.page?.mode === CatalogPage.MODE_SEARCH
          ? "common_small_pen"
          : this._catalog?.catalogType === CatalogType.BUILDER
            ? `${this._catalog.imageGalleryHost}icon_193.png`
            : `${this._catalog?.imageGalleryHost ?? ""}${nodeById.iconName}.png`;
    }
  }
  onClickHtmlLink = __name((event) => {
    let linkEvent = event;
  }, "onClickHtmlLink");
  setElementImage(elementName, assetName) {
    if (this._window == null || this._window.disposed || this.page == null) return;
    let catalog = this.page.viewer.catalog;
    let element =
      elementName === PageLocalization.HEADER_IMAGE
        ? (this._catalog?.mainContainer?.findChildByName(elementName) ?? null)
        : this._window.findChildByName(elementName);
    if (element != null)
      if (this.isBitmapWrapperWindow(element)) {
        let asset = catalog.assets.getAssetByName(assetName);
        if (!(asset instanceof BitmapDataAsset)) return;
        let content = asset.content;
        if (!(content instanceof BitmapData)) return;
        if (element.bitmap == null) {
          element.bitmap = new BitmapData(element.width, element.height, true, 16777215);
        }
        element.bitmap.fillRect(element.bitmap.rect, 16777215);
        let offsetX = Math.floor((element.width - content.width) / 2);
        let offsetY = Math.floor((element.height - content.height) / 2);
        element.bitmap.copyPixels(content, content.rect, new FlashPoint(offsetX, offsetY), null, null, true);
      } else if (this.isStaticBitmapWrapperWindow(element)) {
        element.assetUri = `${this._catalog?.getProperty("image.library.catalogue.url") ?? ""}${assetName}.gif`;
      }
  }
  retrieveCatalogImage(assetName) {
    if (this.page == null) return;
    let catalog = this.page.viewer.catalog;
    let elementName = this._assetNameToElementName.get(assetName) ?? "";
    let element =
      elementName === PageLocalization.HEADER_IMAGE
        ? (this._catalog?.mainContainer?.findChildByName(elementName) ?? null)
        : (this._window?.findChildByName(elementName) ?? null);
    let property = this._catalog?.getProperty("image.library.catalogue.url") ?? "";
    let topStoryUrl = `${this._catalog?.getProperty("image.library.url") ?? ""}Top_Story_Images/`;
    let baseUrl = element?.tags.indexOf("TOP_STORY") !== -1 ? topStoryUrl : property;
    let urlRequest = new URLRequest(`${baseUrl}${assetName}.gif`);
    catalog.assets
      .loadAssetFromFile(assetName, urlRequest, "image/gif")
      .addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.onCatalogImageReady);
  }
  onCatalogImageReady = __name((event) => {
    let target = event.target;
    if (target != null) {
      let assetName = target.assetName;
      let elementName = this._assetNameToElementName.get(assetName) ?? "";
      this.setElementImage(elementName, assetName);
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
  isBitmapWrapperWindow(window) {
    return "bitmap" in window;
  }
  isStaticBitmapWrapperWindow(window) {
    return "assetUri" in window;
  }
  isHtmlTextWindow(window) {
    return "htmlText" in window && "styleSheet" in window;
  }
};
