function getProfileBucket(buckets, key) {
  let existing = buckets[key];
  if (
    existing != null &&
    typeof existing == "object" &&
    "count" in existing &&
    "total" in existing &&
    "max" in existing
  )
    return existing;
  let bucket = { count: 0, total: 0, max: 0 };
  buckets[key] = bucket;
  return bucket;
}
__name(getProfileBucket, "getProfileBucket");
