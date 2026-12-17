// The input has already been parsed successfully; comments are replaced with spaces.
export function findJsonLine(json: string, field: string): number {
  const locations = new Map<string, number>();
  let index = 0;

  function whitespace(): void {
    while (/\s/.test(json[index] ?? '')) index += 1;
  }

  function string(): string {
    const start = index;
    index += 1;
    while (index < json.length) {
      if (json[index] === '\\') {
        index += 2;
        continue;
      }
      if (json[index] === '"') {
        index += 1;
        break;
      }
      index += 1;
    }
    return JSON.parse(json.slice(start, index)) as string;
  }

  function value(key: string): void {
    whitespace();
    locations.set(key, index);
    if (json[index] === '{') {
      index += 1;
      whitespace();
      while (json[index] !== '}') {
        const name = string();
        whitespace();
        index += 1;
        let child = name;
        if (key.length > 0) child = `${key}.${name}`;
        for (const previous of locations.keys()) {
          if (previous === child) locations.delete(previous);
          if (previous.startsWith(`${child}.`)) locations.delete(previous);
          if (previous.startsWith(`${child}[`)) locations.delete(previous);
        }
        value(child);
        whitespace();
        if (json[index] !== ',') break;
        index += 1;
        whitespace();
      }
      index += 1;
    } else if (json[index] === '[') {
      index += 1;
      whitespace();
      let item = 0;
      while (json[index] !== ']') {
        value(`${key}[${item}]`);
        item += 1;
        whitespace();
        if (json[index] !== ',') break;
        index += 1;
      }
      index += 1;
    } else if (json[index] === '"') {
      string();
    } else {
      while (index < json.length) {
        if (/[\s,}\]]/.test(json[index] ?? '')) break;
        index += 1;
      }
    }
  }

  value('');
  let current = field;
  while (!locations.has(current)) {
    const parent = current.replace(/(?:\.[^.\[\]]+|\[\d+\])$/, '');
    if (parent === current) {
      current = '';
      break;
    }
    current = parent;
  }
  return json.slice(0, locations.get(current) ?? 0).split('\n').length;
}

// Locate the first character that cannot continue a JSON value.
export function findJsonSyntaxLine(json: string): number {
  let index = 0;
  function space(): void {
    while (/\s/.test(json[index] ?? '')) index += 1;
  }
  function expect(char: string): void {
    if (json[index] !== char) throw index;
    index += 1;
  }
  function string(): void {
    expect('"');
    while (index < json.length) {
      const char = json[index];
      if (char === '"') { index += 1; return; }
      if (char === '\\') {
        index += 1;
        const escape = json[index];
        if (escape === 'u') {
          index += 1;
          for (let digit = 0; digit < 4; digit += 1) {
            if (!/[0-9a-fA-F]/.test(json[index] ?? '')) throw index;
            index += 1;
          }
          continue;
        }
        if (!'"\\/bfnrt'.includes(escape ?? '\0')) throw index;
      } else if ((char?.charCodeAt(0) ?? 0) < 32) {
        throw index;
      }
      index += 1;
    }
    throw index;
  }
  function value(): void {
    space();
    const char = json[index];
    if (char === '"') { string(); return; }
    if (char === '{') {
      index += 1;
      space();
      if (json[index] === '}') { index += 1; return; }
      while (true) {
        space(); string(); space(); expect(':'); value(); space();
        if (json[index] === '}') { index += 1; return; }
        expect(',');
      }
    }
    if (char === '[') {
      index += 1;
      space();
      if (json[index] === ']') { index += 1; return; }
      while (true) {
        value(); space();
        if (json[index] === ']') { index += 1; return; }
        expect(',');
      }
    }
    for (const literal of ['true', 'false', 'null']) {
      if (char === literal[0]) {
        for (const expected of literal) expect(expected);
        return;
      }
    }
    const match = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(json.slice(index));
    if (match === null) throw index;
    index += match[0].length;
  }
  try {
    value(); space();
    if (index < json.length) throw index;
  } catch (offset) {
    if (typeof offset === 'number') return json.slice(0, offset).split('\n').length;
    throw offset;
  }
  return json.slice(0, index).split('\n').length;
}
