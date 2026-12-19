function addName_(i, e, t) {
  let r = t?.trim();
  if (e && r && r !== e) {
    i.set(e, r);
  }
}
__name(addName_, "addName");
