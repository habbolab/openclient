var CatalogNavigator = class CatalogNavigator {
  constructor(catalog, container, catalogType) {
    this._catalog = catalog;
    this._container = container;
    this._catalogType = catalogType;
    let childByName = this._container?.findChildByName("navigationList");
    if (childByName == null) throw new Error("CatalogNavigator requires navigationList.");
    this._list = childByName;
    this._topItemTemplate = this._list.removeListItem(
      this._list.getListItemByName(`${this._catalogType.toLowerCase()}_topitem_template`),
    );
    this._subItemTemplate = this._list.removeListItem(
      this._list.getListItemByName(`${this._catalogType.toLowerCase()}_subitem_template`),
    );
    this._listTemplate = this._list.removeListItem(
      this._list.getListItemByName(`${this._catalogType.toLowerCase()}_list_template`),
    );
    this._tabs = this._container?.findChildByName("tab_context");
    if (this._tabs != null) {
      if (this._catalog?.useNonTabbedCatalog(this._catalogType)) {
        this._tabs.visible = false;
      } else {
        this._topViewSelector = new TopViewSelector(this, this._tabs);
      }
    }
  }
  static {
    __name(this, "CatalogNavigator");
  }
  static DUMMY_PAGE_ID_FOR_OFFER_SEARCH = -12345678;
  _tabs;
  _list;
  _index = null;
  _currentNodes = [];
  _offersToNodes = new Map();
  _topItemTemplate;
  _subItemTemplate;
  _listTemplate;
  _topViewSelector = null;
  get catalog() {
    if (this._catalog == null) throw new Error("CatalogNavigator catalog is not available.");
    return this._catalog;
  }
  get initialized() {
    return this._index != null;
  }
  get listTemplate() {
    return this._listTemplate;
  }
  get isDeepHierarchy() {
    return this._catalog?.getBoolean("catalog.deep.hierarchy") ?? false;
  }
  dispose() {
    this._index?.dispose();
    this._index = null;
    this._offersToNodes.clear();
    this._currentNodes = [];
    this._catalog = null;
    this._container = null;
    this._tabs = null;
    this._topItemTemplate = null;
    this._subItemTemplate = null;
    this._listTemplate = null;
    this._topViewSelector = null;
  }
  buildCatalogIndex(nodeData) {
    this._index?.dispose();
    this._offersToNodes.clear();
    let t = this._catalogType === CatalogType.NORMAL ? CatalogNavigator.findMarketplaceParent(nodeData) : null;
    this._index = this.buildIndexNode(nodeData, 0, null, t);
  }
  showIndex() {
    if (this._index != null) {
      this._list.removeListItems();
      this._topViewSelector?.clearTabs();
      if (this._catalog?.useNonTabbedCatalog(this._catalogType)) {
        if (this._topViewSelector == null) {
          this.showNodeContent(this._index.children[0] ?? null);
        }
      } else
        for (let e of this._index.children)
          if (e.visible && e instanceof CatalogNodeRenderable) {
            this._topViewSelector?.addTabItem(e);
          }
      this._topViewSelector?.selectTabByIndex(0);
    }
  }
  showNodeContent(catalogNode) {
    if (this._index != null && (this._list.removeListItems(), !(catalogNode == null || !catalogNode.visible)))
      if (catalogNode.children.length > 0) {
        for (let r of catalogNode.children)
          if (r.visible && r instanceof CatalogNodeRenderable) {
            r.addToList(this._list);
          }
        let pathToNodeWithLayout = this.getPathToNodeWithLayout(catalogNode);
        if (pathToNodeWithLayout.length > 0)
          for (let i = 0; i < pathToNodeWithLayout.length; i++) {
            let a = pathToNodeWithLayout[i];
            if (i === pathToNodeWithLayout.length - 1 || this._currentNodes.indexOf(a) === -1) {
              this.activateNode(a);
            }
          }
        else this.openCatalogPage(catalogNode);
      } else this.openCatalogPage(catalogNode);
  }
  activateNode(catalogNode) {
    let t = this._currentNodes.indexOf(catalogNode) >= 0;
    let isOpen = catalogNode.isOpen;
    let a = [];
    for (let s of this._currentNodes) {
      s.deactivate();
      if (s.depth < catalogNode.depth) {
        a.push(s);
      } else {
        s.close();
      }
    }
    this._currentNodes = a;
    catalogNode.activate();
    if (t && isOpen) {
      catalogNode.close();
    } else {
      catalogNode.open();
    }
    if (this._currentNodes.indexOf(catalogNode) < 0) {
      this._currentNodes.push(catalogNode);
    }
    if (catalogNode.isBranch) {
      (catalogNode.parent instanceof CatalogNodeRenderable ? catalogNode.parent : null)?.updateChildListHeight();
      let o = 0;
      let d = 0;
      for (let i = 0; i < this._list.numListItems; i++)
        if (this._list.getListItemAt(i)?.visible) {
          d += this._list.getListItemAt(i)?.height ?? 0;
        }
      for (let c of this._currentNodes) o += c.offsetV;
      if (o - this._list.height > 0 && d > 0) {
        this._list.scrollV = o / d;
      }
    }
    if (catalogNode.pageId >= 0 || getPrivateMarketplacePage(catalogNode.pageId) != null) {
      this.openCatalogPage(catalogNode);
    }
  }
  openPage(e) {
    let nodeByName = this.getNodeByName(e);
    if (nodeByName != null && nodeByName.visible) {
      this._catalog?.loadCatalogPage(nodeByName.pageId, -1, this._catalogType);
      this.openNavigatorAtNode(nodeByName);
    } else {
      if (nodeByName != null && !nodeByName.visible) {
        this._catalog?.events.dispatchEvent?.(new CatalogEvent(CatalogEvent.CATALOG_INVISIBLE_PAGE_VISITED));
      }
      this.loadFrontPage();
    }
  }
  openPageById(e, t) {
    if (!this.initialized) {
      this._catalog?.openCatalogPageById(e, t, this._catalogType);
      return;
    }
    let r = null;
    if (e === CatalogNavigator.DUMMY_PAGE_ID_FOR_OFFER_SEARCH) {
      r = this.getNodesByOfferId(t, true)?.[0] ?? null;
    } else {
      r = this.getNodeById(e);
    }
    if (r != null) {
      this._catalog?.loadCatalogPage(r.pageId, t, this._catalogType);
      this.openNavigatorAtNode(r);
    }
  }
  openPageByOfferId(e) {
    if (!this.initialized) {
      this._catalog?.openCatalogPageById(CatalogNavigator.DUMMY_PAGE_ID_FOR_OFFER_SEARCH, e, this._catalogType);
      return;
    }
    let t = this.getNodesByOfferId(e)?.[0] ?? null;
    if (t != null) {
      this._catalog?.loadCatalogPage(t.pageId, e, this._catalogType);
      this.openNavigatorAtNode(t);
    }
  }
  deactivateCurrentNode() {
    for (let e of this._currentNodes) {
      e.deactivate();
      e.close();
    }
    this._currentNodes = [];
  }
  filter(e, t, r = null) {
    if (this._index == null) return;
    let map = new Map();
    CatalogNavigator.markSearchNodes(e, t, r, this._index, map);
    this.deactivateCurrentNode();
    this._list.removeListItems();
    this.addSearchNodesToList(this._index, map, 1);
  }
  loadFrontPage() {
    if (this._index == null) return;
    let firstNavigable = this.getFirstNavigable(this._index);
    if (firstNavigable != null) {
      this.showNodeContent(firstNavigable);
    }
  }
  getNodesByOfferId(e, t = false) {
    let r = this._offersToNodes.get(e) ?? null;
    if (r == null) return null;
    if (!t) return r;
    let a = r.filter((s) => s.visible);
    return a.length > 0 ? a : null;
  }
  getNodeByName(e) {
    return this._index != null ? this.getFirstNodeByName(e, this._index) : null;
  }
  getOptionalNodeByName(e) {
    return this._index != null ? this.getFirstNodeByName(e, this._index) : null;
  }
  getNodeById(e, catalogNode = null) {
    let r = catalogNode ?? this._index;
    if (r == null) return null;
    if (r.pageId === e && r !== this._index) return r;
    for (let a of r.children) {
      let nodeById = this.getNodeById(e, a);
      if (nodeById != null) return nodeById;
    }
    return null;
  }
  getItemTemplate(e) {
    return this.isDeepHierarchy
      ? e > 2
        ? this._subItemTemplate
        : this._topItemTemplate
      : e === 1
        ? this._topItemTemplate
        : this._subItemTemplate;
  }
  getPathToNodeWithLayout(catalogNode) {
    for (let t of catalogNode.children)
      if (t.visible) {
        if (t.pageId >= 0 || getPrivateMarketplacePage(t.pageId) != null) return [t];
        if (t.isBranch) {
          let pathToNodeWithLayout = this.getPathToNodeWithLayout(t);
          if (pathToNodeWithLayout.length > 0) {
            pathToNodeWithLayout.unshift(t);
            return pathToNodeWithLayout;
          }
        }
      }
    return [];
  }
  openCategoryForNode(catalogNode) {
    let t = catalogNode.parent;
    for (; t != null && t.parent != null && t.parent.pageName !== "root";) t = t.parent;
    if (this._topViewSelector != null && t?.parent != null) {
      let index = t.parent.children.indexOf(t);
      this._topViewSelector.selectTabByIndex(index);
    }
    this.showNodeContent(t);
    return t ?? catalogNode;
  }
  openCatalogPage(catalogNode) {
    this._catalog?.loadCatalogPage(catalogNode.pageId, -1, this._catalogType);
    this._catalog?.events.dispatchEvent?.(new CatalogPageOpenedEvent(catalogNode.pageId, catalogNode.localization));
  }
  openNavigatorAtNode(catalogNode) {
    this.deactivateCurrentNode();
    let t = catalogNode.parent;
    for (; t != null && t.parent != null;) {
      t.open();
      t = t.parent;
    }
    this.openCategoryForNode(catalogNode);
    this.activateNode(catalogNode);
  }
  getFirstNavigable(catalogNode) {
    if (catalogNode.visible && catalogNode !== this._index) return catalogNode;
    for (let t of catalogNode.children) {
      let firstNavigable = this.getFirstNavigable(t);
      if (firstNavigable != null) return firstNavigable;
    }
    return null;
  }
  buildIndexNode(e, t, r, a) {
    let s = e.visible ? new CatalogNodeRenderable(this, e, t, r) : new CatalogNode(this, e, t, r);
    for (let d of s.offerIds) {
      let c = this._offersToNodes.get(d) ?? [];
      c.push(s);
      this._offersToNodes.set(d, c);
    }
    let o = e === a ? this.getMarketplaceChildren(e) : e.children;
    for (let d of o) s.addChild(this.buildIndexNode(d, t + 1, s, a));
    return s;
  }
  static findMarketplaceParent(e) {
    if (e.visible && e.children.some((t) => t.visible && t.pageName === "marketplace_offers")) return e;
    for (let t of e.children) {
      if (!t.visible) continue;
      let marketplaceParent = CatalogNavigator.findMarketplaceParent(t);
      if (marketplaceParent != null) return marketplaceParent;
    }
    return null;
  }
  getMarketplaceChildren(e) {
    let t = e.children.find((c) => c.visible && c.pageName === "marketplace_offers");
    if (t == null) return e.children;
    let r = e.children.find(
      (c) => c.visible && (c.pageName === "martketplace_my_sales" || c.pageName === "marketplace_my_sales"),
    );
    let [a, s] = privateMarketplacePages.map((c) => ({
      pageId: c.pageId,
      pageName: c.pageName,
      localization: this._catalog?.localization?.getLocalization(c.pageLocalizationKey, c.title) ?? c.title,
      visible: true,
      icon: c.direction === "sent" ? (r?.icon ?? t.icon) : t.icon,
      offerIds: [],
      children: [],
    }));
    let index = e.children.findIndex((c) => c === t || c === r);
    let d = e.children.filter((c) => c !== t && c !== r);
    d.splice(index, 0, t, a, ...(r == null ? [] : [r]), s);
    return d;
  }
  getFirstNodeByName(e, catalogNode) {
    if (catalogNode.pageName === e && catalogNode !== this._index) return catalogNode;
    for (let r of catalogNode.children) {
      let firstNodeByName = this.getFirstNodeByName(e, r);
      if (firstNodeByName != null) return firstNodeByName;
    }
    return null;
  }
  addSearchNodesToList(catalogNode, t, r) {
    for (let a of catalogNode.children)
      if (a.visible && t.get(a) === true && a instanceof CatalogNodeRenderable) {
        a.addSearchResultToList(this._list, r + 1);
        this.addSearchNodesToList(a, t, r + 1);
      } else {
        this.addSearchNodesToList(a, t, r);
      }
  }
  static markSearchNodes(e, t, r, catalogNode, s) {
    if (CatalogNavigator.isNavigableNode(catalogNode) && CatalogNavigator.isSearchMatch(e, t, r, catalogNode)) {
      CatalogNavigator.includeVisibleSubtree(catalogNode, s);
      return true;
    }
    let o = false;
    for (let d of catalogNode.children)
      if (CatalogNavigator.markSearchNodes(e, t, r, d, s)) {
        o = true;
      }
    if (o && CatalogNavigator.isNavigableNode(catalogNode)) {
      s.set(catalogNode, true);
    }
    return o;
  }
  static includeVisibleSubtree(catalogNode, t) {
    if (CatalogNavigator.isNavigableNode(catalogNode)) {
      t.set(catalogNode, true);
    }
    for (let r of catalogNode.children) CatalogNavigator.includeVisibleSubtree(r, t);
  }
  static isNavigableNode(e) {
    return e.visible && (e.pageId > 0 || getPrivateMarketplacePage(e.pageId) != null);
  }
  static isSearchMatch(e, t, r, catalogNode) {
    if (r?.get(catalogNode.pageId) === true) return true;
    let s = [catalogNode.pageName, catalogNode.localization]
      .join(" ")
      .toLowerCase()
      .replace(/[\s_-]+/gi, "");
    if (s.indexOf(e) > -1) return true;
    for (let o of t) if (s.indexOf(o) >= 0) return true;
    return false;
  }
};
