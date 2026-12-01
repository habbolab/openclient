function formatCurrentTimeStamp() {
  let i = new Date();
  let e = i.getHours();
  let t = i.getMinutes();
  let r = i.getSeconds();
  let a = e < 10 ? `0${e}` : e.toString();
  a += `:${t < 10 ? `0${t}` : t.toString()}`;
  a += `:${r < 10 ? `0${r}` : r.toString()}`;
  return a;
}
__name(formatCurrentTimeStamp, "formatCurrentTimeStamp");
