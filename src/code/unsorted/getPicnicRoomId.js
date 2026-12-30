function getPicnicRoomId(hotelId) {
  return picnicRoomIds.get(getHotelKey(hotelId));
}
__name(getPicnicRoomId, "getPicnicRoomId");
