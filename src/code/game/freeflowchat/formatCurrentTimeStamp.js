function formatCurrentTimeStamp() {
  let date = new Date();
  let hours = date.getHours();
  let minutes = date.getMinutes();
  let seconds = date.getSeconds();
  let a = hours < 10 ? `0${hours}` : hours.toString();
  a += `:${minutes < 10 ? `0${minutes}` : minutes.toString()}`;
  a += `:${seconds < 10 ? `0${seconds}` : seconds.toString()}`;
  return a;
}
__name(formatCurrentTimeStamp, "formatCurrentTimeStamp");
