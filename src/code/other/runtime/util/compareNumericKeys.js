function compareNumericKeys(i, e) {
  let t = Number(i);
  let r = Number(e);
  let a = Number.isFinite(t) && `${t}` === i;
  let s = Number.isFinite(r) && `${r}` === e;
  return a && s ? t - r : i.localeCompare(e);
}
__name(compareNumericKeys, "compareNumericKeys");
