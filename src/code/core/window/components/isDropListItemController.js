function isDropListItemController(i) {
  if (i === null) return false;
  let e = i;
  return "value" in e && "menu" in e;
}
__name(isDropListItemController, "isDropListItemController");
