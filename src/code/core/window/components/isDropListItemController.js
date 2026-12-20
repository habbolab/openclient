function isDropListItemController(window) {
  if (window === null) return false;
  let candidate = window;
  return "value" in candidate && "menu" in candidate;
}
__name(isDropListItemController, "isDropListItemController");
