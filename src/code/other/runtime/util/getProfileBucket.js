function getProfileBucket(i, e) {
  let t = i[e];
  if (t != null && typeof t == "object" && "count" in t && "total" in t && "max" in t) return t;
  let r = { count: 0, total: 0, max: 0 };
  i[e] = r;
  return r;
}
__name(getProfileBucket, "getProfileBucket");
