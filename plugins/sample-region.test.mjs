import assert from 'node:assert/strict';
import { test } from 'node:test';
import { extractRegion } from './sample-region.mjs';

const source = `import x

  // #region outer
  a {
    // #region inner
    b
    // #endregion
  }
  // #endregion
  // #region next
  c
  // #endregion
`;

test('cuts a region and removes its indentation', () => {
	assert.equal(extractRegion(source, 'next'), 'c');
	assert.equal(extractRegion(source, 'inner'), 'b');
});

test('nested markers are left out', () => {
	assert.equal(extractRegion(source, 'outer'), 'a {\n  b\n}');
});

test('no name returns the file without markers', () => {
	assert.equal(extractRegion(source), 'import x\n\n  a {\n    b\n  }\n  c');
});

test('mistakes fail with the file name', () => {
	assert.throws(() => extractRegion(source, 'nope', 'a.kt'), /a\.kt: no region named "nope"/);
	assert.throws(() => extractRegion('// #region a\nx', 'a', 'a.kt'), /never closed/);
	assert.throws(() => extractRegion('// #endregion', undefined, 'a.kt'), /without a #region/);
	assert.throws(() => extractRegion('#region a\n#endregion\n#region a\n#endregion', 'a', 'a.kt'), /twice/);
});
