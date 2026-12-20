function recordResizeProfileSample(i, e, t, r) {
  let resizeProfile = getResizeProfile();
  if (resizeProfile == null) return;
  let profileBucket = getProfileBucket(resizeProfile, i);
  profileBucket.count += 1;
  profileBucket.total += e;
  profileBucket.max = Math.max(profileBucket.max, e);
  if (t == null || r == null || r === "") return;
  let o = (resizeProfile[t] ??= {});
  let profileBucket2 = getProfileBucket(o, r);
  profileBucket2.count += 1;
  profileBucket2.total += e;
  profileBucket2.max = Math.max(profileBucket2.max, e);
}
__name(recordResizeProfileSample, "recordResizeProfileSample");
