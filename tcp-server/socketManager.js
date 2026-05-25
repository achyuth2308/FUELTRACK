const sockets = new Set();

function add(socket) {
  sockets.add(socket);
}

function remove(socket) {
  sockets.delete(socket);
}

function count() {
  return sockets.size;
}

module.exports = {
  add,
  remove,
  count
};
