function recordResizeProfileSample(i, e, t, r) {
  let a = getResizeProfile();
  if (a == null) return;
  let s = getProfileBucket(a, i);
  s.count += 1;
  s.total += e;
  s.max = Math.max(s.max, e);
  if (t == null || r == null || r === "") return;
  let o = (a[t] ??= {});
  let d = getProfileBucket(o, r);
  d.count += 1;
  d.total += e;
  d.max = Math.max(d.max, e);
}
__name(recordResizeProfileSample, "recordResizeProfileSample");
