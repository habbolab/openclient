function getPrivateMarketplacePage(pageId) {
  return privateMarketplacePages.find((page) => page.pageId === pageId);
}
__name(getPrivateMarketplacePage, "getPrivateMarketplacePage");
