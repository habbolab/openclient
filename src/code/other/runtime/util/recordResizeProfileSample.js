function recordResizeProfileSample(name, duration, groupName, itemName) {
  let resizeProfile = getResizeProfile();
  if (resizeProfile == null) return;
  let profileBucket = getProfileBucket(resizeProfile, name);
  profileBucket.count += 1;
  profileBucket.total += duration;
  profileBucket.max = Math.max(profileBucket.max, duration);
  if (groupName == null || itemName == null || itemName === "") return;
  let groupProfile = (resizeProfile[groupName] ??= {});
  let itemBucket = getProfileBucket(groupProfile, itemName);
  itemBucket.count += 1;
  itemBucket.total += duration;
  itemBucket.max = Math.max(itemBucket.max, duration);
}
__name(recordResizeProfileSample, "recordResizeProfileSample");
