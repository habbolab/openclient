function recordResizeProfileSample(name, duration, groupName, itemName) {
  let resizeProfile = getResizeProfile();
  if (resizeProfile == null) return;
  let profileBucket = getProfileBucket(resizeProfile, name);
  profileBucket.count += 1;
  profileBucket.total += duration;
  profileBucket.max = Math.max(profileBucket.max, duration);
  if (groupName == null || itemName == null || itemName === "") return;
  let groupProfile = (resizeProfile[groupName] ??= {});
  let profileBucket2 = getProfileBucket(groupProfile, itemName);
  profileBucket2.count += 1;
  profileBucket2.total += duration;
  profileBucket2.max = Math.max(profileBucket2.max, duration);
}
__name(recordResizeProfileSample, "recordResizeProfileSample");
