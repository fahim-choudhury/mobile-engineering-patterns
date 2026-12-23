// Cuts a `#region name` ... `#endregion` block out of a sample file and removes its indentation.
// Regions can be nested or sit side by side. Marker lines never appear in the output.
const start = /#region\s+([\w-]+)/;
const end = /#endregion\b/;

export function extractRegion(source, name, file = 'source') {
	const lines = source.replace(/\r\n/g, '\n').split('\n');
	const open = [];
	const picked = [];
	let found = false;
	let closed = false;

	for (const line of lines) {
		const opening = line.match(start);
		if (opening) {
			if (opening[1] === name) {
				if (found) throw new Error(`${file}: region "${name}" is defined twice`);
				found = true;
			}
			open.push(opening[1]);
		} else if (end.test(line)) {
			if (open.length === 0) throw new Error(`${file}: #endregion without a #region`);
			if (open.pop() === name) closed = true;
		} else if (name === undefined || open.includes(name)) {
			picked.push(line);
		}
	}

	if (name !== undefined && !found) throw new Error(`${file}: no region named "${name}"`);
	if (name !== undefined && !closed) throw new Error(`${file}: region "${name}" is never closed`);
	return dedent(picked);
}

function dedent(lines) {
	const filled = lines.filter((line) => line.trim() !== '');
	const indent = Math.min(...filled.map((line) => line.match(/^\s*/)[0].length));
	return lines.map((line) => line.slice(indent)).join('\n').replace(/^\n+|\s+$/g, '');
}
