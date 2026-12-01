# Packets

Every message between the client and the hotel, both ways, from the moment the client starts.

- **Log**: filter by name or id, show incoming, outgoing or both, hide the frequent messages with Spam, pause, and
  inspect a message as fields, structure, hex or an expression.
- **Send**: send a message to the hotel or inject one into the client, written as an expression like
  `{out:Chat}{s:"hi"}{i:0}{i:-1}`.
- **Repeater**: send messages again and again, several at once, each with its own interval and count.

Open it with Ctrl+Shift+P, `:packets` in a room, or from the settings menu.
