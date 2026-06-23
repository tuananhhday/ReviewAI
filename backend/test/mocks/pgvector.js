module.exports = {
  fromSql(value) {
    if (typeof value !== 'string') return value;
    return value
      .replace(/^\[/, '')
      .replace(/\]$/, '')
      .split(',')
      .map((item) => Number(item.trim()))
      .filter((item) => Number.isFinite(item));
  },
  toSql(value) {
    return Array.isArray(value) ? `[${value.join(',')}]` : value;
  },
};
