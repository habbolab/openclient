var CatalogNavigator = class CatalogNavigator {
  constructor(catalog, container, catalogType) {
    this._catalog = catalog;
    this._container = container;
    this._catalogType = catalogType;
    let navigationList = this._container?.findChildByName("navigationList");
    if (navigationList == null) throw new Error("CatalogNavigator requires navigationList.");
    this._list = navigationList;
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
    let marketplaceParent =
      this._catalogType === CatalogType.NORMAL ? CatalogNavigator.findMarketplaceParent(nodeData) : null;
    this._index = this.buildIndexNode(nodeData, 0, null, marketplaceParent);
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
        for (let child of this._index.children)
          if (child.visible && child instanceof CatalogNodeRenderable) {
            this._topViewSelector?.addTabItem(child);
          }
      this._topViewSelector?.selectTabByIndex(0);
    }
  }
  showNodeContent(catalogNode) {
    if (this._index != null && (this._list.removeListItems(), !(catalogNode == null || !catalogNode.visible)))
      if (catalogNode.children.length > 0) {
        for (let child of catalogNode.children)
          if (child.visible && child instanceof CatalogNodeRenderable) {
            child.addToList(this._list);
          }
        let pathToNodeWithLayout = this.getPathToNodeWithLayout(catalogNode);
        if (pathToNodeWithLayout.length > 0)
          for (let i = 0; i < pathToNodeWithLayout.length; i++) {
            let pathNode = pathToNodeWithLayout[i];
            if (i === pathToNodeWithLayout.length - 1 || this._currentNodes.indexOf(pathNode) === -1) {
              this.activateNode(pathNode);
            }
          }
        else this.openCatalogPage(catalogNode);
      } else this.openCatalogPage(catalogNode);
  }
  activateNode(catalogNode) {
    let wasCurrent = this._currentNodes.indexOf(catalogNode) >= 0;
    let isOpen = catalogNode.isOpen;
    let remainingNodes = [];
    for (let currentNode of this._currentNodes) {
      currentNode.deactivate();
      if (currentNode.depth < catalogNode.depth) {
        remainingNodes.push(currentNode);
      } else {
        currentNode.close();
      }
    }
    this._currentNodes = remainingNodes;
    catalogNode.activate();
    if (wasCurrent && isOpen) {
      catalogNode.close();
    } else {
      catalogNode.open();
    }
    if (this._currentNodes.indexOf(catalogNode) < 0) {
      this._currentNodes.push(catalogNode);
    }
    if (catalogNode.isBranch) {
      (catalogNode.parent instanceof CatalogNodeRenderable ? catalogNode.parent : null)?.updateChildListHeight();
      let totalOffset = 0;
      let totalHeight = 0;
      for (let i = 0; i < this._list.numListItems; i++)
        if (this._list.getListItemAt(i)?.visible) {
          totalHeight += this._list.getListItemAt(i)?.height ?? 0;
        }
      for (let activeNode of this._currentNodes) totalOffset += activeNode.offsetV;
      if (totalOffset - this._list.height > 0 && totalHeight > 0) {
        this._list.scrollV = totalOffset / totalHeight;
      }
    }
    if (catalogNode.pageId >= 0 || getPrivateMarketplacePage(catalogNode.pageId) != null) {
      this.openCatalogPage(catalogNode);
    }
  }
  openPage(pageName) {
    let nodeByName = this.getNodeByName(pageName);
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
  openPageById(pageId, offerId) {
    if (!this.initialized) {
      this._catalog?.openCatalogPageById(pageId, offerId, this._catalogType);
      return;
    }
    let node = null;
    if (pageId === CatalogNavigator.DUMMY_PAGE_ID_FOR_OFFER_SEARCH) {
      node = this.getNodesByOfferId(offerId, true)?.[0] ?? null;
    } else {
      node = this.getNodeById(pageId);
    }
    if (node != null) {
      this._catalog?.loadCatalogPage(node.pageId, offerId, this._catalogType);
      this.openNavigatorAtNode(node);
    }
  }
  openPageByOfferId(offerId) {
    if (!this.initialized) {
      this._catalog?.openCatalogPageById(CatalogNavigator.DUMMY_PAGE_ID_FOR_OFFER_SEARCH, offerId, this._catalogType);
      return;
    }
    let node = this.getNodesByOfferId(offerId)?.[0] ?? null;
    if (node != null) {
      this._catalog?.loadCatalogPage(node.pageId, offerId, this._catalogType);
      this.openNavigatorAtNode(node);
    }
  }
  deactivateCurrentNode() {
    for (let node of this._currentNodes) {
      node.deactivate();
      node.close();
    }
    this._currentNodes = [];
  }
  filter(searchText, searchWords, matchingPageIds = null) {
    if (this._index == null) return;
    let map = new Map();
    CatalogNavigator.markSearchNodes(searchText, searchWords, matchingPageIds, this._index, map);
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
  getNodesByOfferId(offerId, visibleOnly = false) {
    let nodes = this._offersToNodes.get(offerId) ?? null;
    if (nodes == null) return null;
    if (!visibleOnly) return nodes;
    let visibleNodes = nodes.filter((node) => node.visible);
    return visibleNodes.length > 0 ? visibleNodes : null;
  }
  getNodeByName(pageName) {
    return this._index != null ? this.getFirstNodeByName(pageName, this._index) : null;
  }
  getOptionalNodeByName(pageName) {
    return this._index != null ? this.getFirstNodeByName(pageName, this._index) : null;
  }
  getNodeById(pageId, catalogNode = null) {
    let root = catalogNode ?? this._index;
    if (root == null) return null;
    if (root.pageId === pageId && root !== this._index) return root;
    for (let child of root.children) {
      let nodeById = this.getNodeById(pageId, child);
      if (nodeById != null) return nodeById;
    }
    return null;
  }
  getItemTemplate(depth) {
    return this.isDeepHierarchy
      ? depth > 2
        ? this._subItemTemplate
        : this._topItemTemplate
      : depth === 1
        ? this._topItemTemplate
        : this._subItemTemplate;
  }
  getPathToNodeWithLayout(catalogNode) {
    for (let child of catalogNode.children)
      if (child.visible) {
        if (child.pageId >= 0 || getPrivateMarketplacePage(child.pageId) != null) return [child];
        if (child.isBranch) {
          let pathToNodeWithLayout = this.getPathToNodeWithLayout(child);
          if (pathToNodeWithLayout.length > 0) {
            pathToNodeWithLayout.unshift(child);
            return pathToNodeWithLayout;
          }
        }
      }
    return [];
  }
  openCategoryForNode(catalogNode) {
    let ancestor = catalogNode.parent;
    for (; ancestor != null && ancestor.parent != null && ancestor.parent.pageName !== "root";)
      ancestor = ancestor.parent;
    if (this._topViewSelector != null && ancestor?.parent != null) {
      let index = ancestor.parent.children.indexOf(ancestor);
      this._topViewSelector.selectTabByIndex(index);
    }
    this.showNodeContent(ancestor);
    return ancestor ?? catalogNode;
  }
  openCatalogPage(catalogNode) {
    this._catalog?.loadCatalogPage(catalogNode.pageId, -1, this._catalogType);
    this._catalog?.events.dispatchEvent?.(new CatalogPageOpenedEvent(catalogNode.pageId, catalogNode.localization));
  }
  openNavigatorAtNode(catalogNode) {
    this.deactivateCurrentNode();
    let ancestor = catalogNode.parent;
    for (; ancestor != null && ancestor.parent != null;) {
      ancestor.open();
      ancestor = ancestor.parent;
    }
    this.openCategoryForNode(catalogNode);
    this.activateNode(catalogNode);
  }
  getFirstNavigable(catalogNode) {
    if (catalogNode.visible && catalogNode !== this._index) return catalogNode;
    for (let child of catalogNode.children) {
      let firstNavigable = this.getFirstNavigable(child);
      if (firstNavigable != null) return firstNavigable;
    }
    return null;
  }
  buildIndexNode(nodeData, depth, parent, marketplaceParent) {
    let node = nodeData.visible
      ? new CatalogNodeRenderable(this, nodeData, depth, parent)
      : new CatalogNode(this, nodeData, depth, parent);
    for (let offerId of node.offerIds) {
      let nodes = this._offersToNodes.get(offerId) ?? [];
      nodes.push(node);
      this._offersToNodes.set(offerId, nodes);
    }
    let childDatas = nodeData === marketplaceParent ? this.getMarketplaceChildren(nodeData) : nodeData.children;
    for (let childData of childDatas) node.addChild(this.buildIndexNode(childData, depth + 1, node, marketplaceParent));
    return node;
  }
  static findMarketplaceParent(nodeData) {
    if (nodeData.visible && nodeData.children.some((child) => child.visible && child.pageName === "marketplace_offers"))
      return nodeData;
    for (let child of nodeData.children) {
      if (!child.visible) continue;
      let marketplaceParent = CatalogNavigator.findMarketplaceParent(child);
      if (marketplaceParent != null) return marketplaceParent;
    }
    return null;
  }
  getMarketplaceChildren(nodeData) {
    let offersNode = nodeData.children.find((node) => node.visible && node.pageName === "marketplace_offers");
    if (offersNode == null) return nodeData.children;
    let mySalesNode = nodeData.children.find(
      (node) => node.visible && (node.pageName === "martketplace_my_sales" || node.pageName === "marketplace_my_sales"),
    );
    let [receivedNode, sentNode] = privateMarketplacePages.map((page) => ({
      pageId: page.pageId,
      pageName: page.pageName,
      localization: this._catalog?.localization?.getLocalization(page.pageLocalizationKey, page.title) ?? page.title,
      visible: true,
      icon: page.direction === "sent" ? (mySalesNode?.icon ?? offersNode.icon) : offersNode.icon,
      offerIds: [],
      children: [],
    }));
    let index = nodeData.children.findIndex((node) => node === offersNode || node === mySalesNode);
    let children = nodeData.children.filter((node) => node !== offersNode && node !== mySalesNode);
    children.splice(index, 0, offersNode, receivedNode, ...(mySalesNode == null ? [] : [mySalesNode]), sentNode);
    return children;
  }
  getFirstNodeByName(pageName, catalogNode) {
    if (catalogNode.pageName === pageName && catalogNode !== this._index) return catalogNode;
    for (let child of catalogNode.children) {
      let firstNodeByName = this.getFirstNodeByName(pageName, child);
      if (firstNodeByName != null) return firstNodeByName;
    }
    return null;
  }
  addSearchNodesToList(catalogNode, visibleNodes, depth) {
    for (let child of catalogNode.children)
      if (child.visible && visibleNodes.get(child) === true && child instanceof CatalogNodeRenderable) {
        child.addSearchResultToList(this._list, depth + 1);
        this.addSearchNodesToList(child, visibleNodes, depth + 1);
      } else {
        this.addSearchNodesToList(child, visibleNodes, depth);
      }
  }
  static markSearchNodes(searchText, searchWords, matchingPageIds, catalogNode, visibleNodes) {
    if (
      CatalogNavigator.isNavigableNode(catalogNode) &&
      CatalogNavigator.isSearchMatch(searchText, searchWords, matchingPageIds, catalogNode)
    ) {
      CatalogNavigator.includeVisibleSubtree(catalogNode, visibleNodes);
      return true;
    }
    let anyChildMatched = false;
    for (let child of catalogNode.children)
      if (CatalogNavigator.markSearchNodes(searchText, searchWords, matchingPageIds, child, visibleNodes)) {
        anyChildMatched = true;
      }
    if (anyChildMatched && CatalogNavigator.isNavigableNode(catalogNode)) {
      visibleNodes.set(catalogNode, true);
    }
    return anyChildMatched;
  }
  static includeVisibleSubtree(catalogNode, visibleNodes) {
    if (CatalogNavigator.isNavigableNode(catalogNode)) {
      visibleNodes.set(catalogNode, true);
    }
    for (let child of catalogNode.children) CatalogNavigator.includeVisibleSubtree(child, visibleNodes);
  }
  static isNavigableNode(node) {
    return node.visible && (node.pageId > 0 || getPrivateMarketplacePage(node.pageId) != null);
  }
  static isSearchMatch(searchText, searchWords, matchingPageIds, catalogNode) {
    if (matchingPageIds?.get(catalogNode.pageId) === true) return true;
    let searchableText = [catalogNode.pageName, catalogNode.localization]
      .join(" ")
      .toLowerCase()
      .replace(/[\s_-]+/gi, "");
    if (searchableText.indexOf(searchText) > -1) return true;
    for (let word of searchWords) if (searchableText.indexOf(word) >= 0) return true;
    return false;
  }
};
