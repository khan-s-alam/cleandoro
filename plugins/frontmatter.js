/**
 * Tiny, dependency-free front-matter parser for Markdown content files.
 * Supports: strings (quoted or not), numbers, booleans, inline arrays [a, b]
 * and block lists ("- item"). Enough for blog/legal content without pulling
 * in a YAML library.
 */
function parseValue(raw) {
  const value = raw.trim();
  if (value === '') return '';
  if (/^\[.*\]$/.test(value)) {
    return value
      .slice(1, -1)
      .split(',')
      .map((v) => parseValue(v))
      .filter((v) => v !== '');
  }
  if (/^(['"]).*\1$/.test(value)) return value.slice(1, -1);
  if (value === 'true') return true;
  if (value === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(value)) return Number(value);
  return value;
}

export function parseFrontmatter(source) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(source);
  if (!match) return { data: {}, body: source };

  const data = {};
  let currentListKey = null;
  for (const line of match[1].split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const listItem = /^\s+-\s+(.*)$/.exec(line) || /^-\s+(.*)$/.exec(line);
    if (listItem && currentListKey) {
      data[currentListKey].push(parseValue(listItem[1]));
      continue;
    }
    const pair = /^([A-Za-z0-9_-]+)\s*:\s*(.*)$/.exec(line);
    if (!pair) continue;
    const [, key, rawValue] = pair;
    if (rawValue.trim() === '') {
      data[key] = [];
      currentListKey = key;
    } else {
      data[key] = parseValue(rawValue);
      currentListKey = null;
    }
  }
  return { data, body: match[2] };
}
