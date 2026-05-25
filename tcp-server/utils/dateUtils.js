function toIso(input = new Date()) {
  return new Date(input).toISOString();
}

module.exports = {
  toIso
};
