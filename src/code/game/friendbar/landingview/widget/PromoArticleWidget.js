var PromoArticleWidget = class PromoArticleWidget {
  constructor(landingView) {
    this._landingView = landingView;
  }
  static {
    __name(this, "PromoArticleWidget");
  }
  static REFRESH_PERIOD_IN_MILLIS = 600 * 1e3;
  static FADE_LENGTH = 500;
  static MAX_ARTICLES = 10;
  _container = null;
  _currentArticleIndex = 0;
  _articles = [];
  _lastRequestTime = null;
  _fadeElapsedMs = 0;
  get container() {
    return this._container;
  }
  get disposed() {
    return this._landingView == null;
  }
  initialize() {
    this._container = this._landingView?.getXmlWindow("promo_article");
    this._container.procedure = this.onMouse;
    this._landingView?.communicationManager?.addHabboConnectionMessageEvent(
      new PromoArticlesMessageEvent((event) => {
        this.onPromoArticles(event);
      }),
    );
  }
  refresh() {
    if (
      this._lastRequestTime == null ||
      this._lastRequestTime.getTime() + PromoArticleWidget.REFRESH_PERIOD_IN_MILLIS < Date.now()
    ) {
      this._landingView?.send(new GetPromoArticlesMessageComposer());
      this._lastRequestTime = new Date();
    } else {
      this.goToArticle(this._currentArticleIndex);
    }
  }
  dispose() {
    this._container?.dispose();
    this._container = null;
    this._landingView = null;
  }
  set settings(commonWidgetSettings) {
    WidgetContainerLayout.applyCommonWidgetSettings(this._container, commonWidgetSettings);
  }
  update(elapsedMs) {
    let newElapsedMs = this._fadeElapsedMs + elapsedMs;
    if (this._fadeElapsedMs < PromoArticleWidget.FADE_LENGTH) {
      this.setBlend(Math.max(0, 1 - this._fadeElapsedMs / PromoArticleWidget.FADE_LENGTH));
      if (newElapsedMs >= PromoArticleWidget.FADE_LENGTH) {
        this.refreshContent();
      }
    } else {
      this.setBlend(
        Math.min(1, (this._fadeElapsedMs - PromoArticleWidget.FADE_LENGTH) / PromoArticleWidget.FADE_LENGTH),
      );
    }
    this._fadeElapsedMs = newElapsedMs;
    if (this._fadeElapsedMs >= PromoArticleWidget.FADE_LENGTH * 2) {
      this.stopFade();
    }
  }
  refreshContent() {
    this.setArticleContent();
    this.setNavigationDisks();
  }
  setArticleContent() {
    let article = this._articles[this._currentArticleIndex];
    if (!(article == null || this._container == null)) {
      this._container.findChildByName("promo_title").caption = article.title;
      this._container.findChildByName("promo_text").caption = article.bodyText;
      this._container.findChildByName("button").visible = !(
        article.linkType === PromoArticleData.LINK_TYPE_NO_LINK ||
        (article.linkType === PromoArticleData.LINK_TYPE_URL && article.linkContent === "")
      );
      this._container.findChildByName("button").immediateClickMode = true;
      this._container.findChildByName("button").caption = article.buttonText;
      this._container.findChildByName("promo_image").visible = article.imageUrl !== "";
      this._container.findChildByName("promo_image").assetUri = "${image.library.url}" + article.imageUrl;
    }
  }
  setNavigationDisks() {
    let childByName = this._container?.findChildByName("navigation");
    if (childByName != null)
      for (let i = 0; i < PromoArticleWidget.MAX_ARTICLES; i++) {
        let navigationEntry = childByName.getChildAt(i);
        if (navigationEntry != null)
          if (this._articles.length > i) {
            let disk = navigationEntry.getChildAt(0);
            if (disk != null) {
              disk.assetUri = "progress_disk_flat_" + (this._currentArticleIndex === i ? "on" : "off");
            }
            navigationEntry.visible = true;
          } else navigationEntry.visible = false;
      }
  }
  goToArticle(currentArticleIndex) {
    let sameArticle = currentArticleIndex === this._currentArticleIndex;
    if (this._articles.length !== 0) {
      if (currentArticleIndex < 0) {
        this._currentArticleIndex = this._articles.length - 1;
      } else {
        if (currentArticleIndex >= this._articles.length) {
          this._currentArticleIndex = 0;
        } else {
          this._currentArticleIndex = currentArticleIndex;
        }
      }
      if (sameArticle) {
        this.refreshContent();
      } else {
        this.startFade();
      }
    }
  }
  startFade() {
    this._fadeElapsedMs = 0;
    this._landingView?.registerUpdateReceiver(this, 1);
  }
  stopFade() {
    this._landingView?.removeUpdateReceiver(this);
    this.setBlend(1);
  }
  followLink() {
    let article = this._articles[this._currentArticleIndex];
    if (article != null)
      switch (article.linkType) {
        case PromoArticleData.LINK_TYPE_URL:
          HabboWebTools.openWebPage(article.linkContent);
          break;
        case PromoArticleData.LINK_TYPE_INTERNAL:
          this._landingView?.context.createLinkEvent(article.linkContent);
          break;
      }
  }
  onMouse = __name((event, target) => {
    if (target.name === "article_navigation") {
      if (event.type === WindowMouseEvent.OVER) {
        this.hoverOverNavigation(target, true);
      } else {
        if (event.type === WindowMouseEvent.OUT && target.id !== this._currentArticleIndex) {
          this.hoverOverNavigation(target, false);
        }
      }
    }
    if (event.type === WindowMouseEvent.CLICK)
      switch (target.name) {
        case "button":
          this.followLink();
          break;
        case "article_navigation":
          this.goToArticle(target.id);
          break;
      }
  }, "onMouse");
  hoverOverNavigation(windowModel, hovering) {
    let disk = windowModel.getChildAt(0);
    if (disk != null) {
      disk.assetUri = "progress_disk_flat_" + (hovering ? "on" : "off");
    }
  }
  onPromoArticles(promoArticlesMessageEvent) {
    let parser = ClassUtils.getParserAs(promoArticlesMessageEvent, PromoArticlesMessageParser);
    if (parser != null) {
      this._articles = parser?.articles ?? [];
      this.refresh();
    }
  }
  setBlend(blend) {
    if (this._container != null) {
      this._container.findChildByName("promo_title").blend = blend;
      this._container.findChildByName("promo_text").blend = blend;
      this._container.findChildByName("button").blend = blend;
      this._container.findChildByName("promo_image").blend = blend;
    }
  }
};
