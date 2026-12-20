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
      new PromoArticlesMessageEvent((e) => {
        this.onPromoArticles(e);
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
  update(e) {
    let t = this._fadeElapsedMs + e;
    if (this._fadeElapsedMs < PromoArticleWidget.FADE_LENGTH) {
      this.setBlend(Math.max(0, 1 - this._fadeElapsedMs / PromoArticleWidget.FADE_LENGTH));
      if (t >= PromoArticleWidget.FADE_LENGTH) {
        this.refreshContent();
      }
    } else {
      this.setBlend(
        Math.min(1, (this._fadeElapsedMs - PromoArticleWidget.FADE_LENGTH) / PromoArticleWidget.FADE_LENGTH),
      );
    }
    this._fadeElapsedMs = t;
    if (this._fadeElapsedMs >= PromoArticleWidget.FADE_LENGTH * 2) {
      this.stopFade();
    }
  }
  refreshContent() {
    this.setArticleContent();
    this.setNavigationDisks();
  }
  setArticleContent() {
    let e = this._articles[this._currentArticleIndex];
    if (!(e == null || this._container == null)) {
      this._container.findChildByName("promo_title").caption = e.title;
      this._container.findChildByName("promo_text").caption = e.bodyText;
      this._container.findChildByName("button").visible = !(
        e.linkType === PromoArticleData.LINK_TYPE_NO_LINK ||
        (e.linkType === PromoArticleData.LINK_TYPE_URL && e.linkContent === "")
      );
      this._container.findChildByName("button").immediateClickMode = true;
      this._container.findChildByName("button").caption = e.buttonText;
      this._container.findChildByName("promo_image").visible = e.imageUrl !== "";
      this._container.findChildByName("promo_image").assetUri = "${image.library.url}" + e.imageUrl;
    }
  }
  setNavigationDisks() {
    let childByName = this._container?.findChildByName("navigation");
    if (childByName != null)
      for (let i = 0; i < PromoArticleWidget.MAX_ARTICLES; i++) {
        let r = childByName.getChildAt(i);
        if (r != null)
          if (this._articles.length > i) {
            let a = r.getChildAt(0);
            if (a != null) {
              a.assetUri = "progress_disk_flat_" + (this._currentArticleIndex === i ? "on" : "off");
            }
            r.visible = true;
          } else r.visible = false;
      }
  }
  goToArticle(currentArticleIndex) {
    let t = currentArticleIndex === this._currentArticleIndex;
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
      if (t) {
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
    let e = this._articles[this._currentArticleIndex];
    if (e != null)
      switch (e.linkType) {
        case PromoArticleData.LINK_TYPE_URL:
          HabboWebTools.openWebPage(e.linkContent);
          break;
        case PromoArticleData.LINK_TYPE_INTERNAL:
          this._landingView?.context.createLinkEvent(e.linkContent);
          break;
      }
  }
  onMouse = __name((e, t) => {
    if (t.name === "article_navigation") {
      if (e.type === WindowMouseEvent.OVER) {
        this.hoverOverNavigation(t, true);
      } else {
        if (e.type === WindowMouseEvent.OUT && t.id !== this._currentArticleIndex) {
          this.hoverOverNavigation(t, false);
        }
      }
    }
    if (e.type === WindowMouseEvent.CLICK)
      switch (t.name) {
        case "button":
          this.followLink();
          break;
        case "article_navigation":
          this.goToArticle(t.id);
          break;
      }
  }, "onMouse");
  hoverOverNavigation(windowModel, t) {
    let r = windowModel.getChildAt(0);
    if (r != null) {
      r.assetUri = "progress_disk_flat_" + (t ? "on" : "off");
    }
  }
  onPromoArticles(promoArticlesMessageEvent) {
    let t = ClassUtils.getParserAs(promoArticlesMessageEvent, PromoArticlesMessageParser);
    if (t != null) {
      this._articles = t?.articles ?? [];
      this.refresh();
    }
  }
  setBlend(e) {
    if (this._container != null) {
      this._container.findChildByName("promo_title").blend = e;
      this._container.findChildByName("promo_text").blend = e;
      this._container.findChildByName("button").blend = e;
      this._container.findChildByName("promo_image").blend = e;
    }
  }
};
