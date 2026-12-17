const unique = (text) => `${text} [qa-${Date.now()}]`;
const repeated = ({ text, repeat }) => text.repeat(repeat);

module.exports = { unique, repeated };
