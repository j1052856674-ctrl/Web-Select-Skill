#!/usr/bin/env node
/**
 * Build script: Embed src/bookmarklet.js into bookmarklet.min.js
 * Usage: node tools/embed_bookmarklet.js
 */

const fs = require('fs');
const path = require('path');
const { minify } = require('terser');

const SRC_FILE = path.join(__dirname, '..', 'src', 'bookmarklet.js');
const OUT_FILE = path.join(__dirname, '..', 'bookmarklet.min.js');

async function build() {
  console.log('🔧 Building bookmarklet...');
  
  // Read source
  let code = fs.readFileSync(SRC_FILE, 'utf-8');
  
  // Remove ES6 exports if any (for bookmarklet compatibility)
  code = code
    .replace(/export\s+/g, '')
    .replace(/import\s+.*?from\s+['"].*?['"];?\n?/g, '');
  
  // Minify
  const result = await minify(code, {
    compress: {
      drop_console: false,
      drop_debugger: true,
      passes: 2
    },
    mangle: {
      properties: false
    },
    format: {
      comments: false
    }
  });
  
  if (result.error) {
    console.error('❌ Minification failed:', result.error);
    process.exit(1);
  }
  
  // Wrap in javascript: protocol for bookmarklet use
  const bookmarklet = 'javascript:' + result.code;
  
  // Write output
  fs.writeFileSync(OUT_FILE, bookmarklet);
  
  const originalSize = fs.statSync(SRC_FILE).size;
  const minifiedSize = Buffer.byteLength(bookmarklet, 'utf8');
  const ratio = ((minifiedSize / originalSize) * 100).toFixed(1);
  
  console.log(`✅ Build complete!`);
  console.log(`   Original: ${originalSize} bytes`);
  console.log(`   Minified: ${minifiedSize} bytes (${ratio}%)`);
  console.log(`   Output: ${OUT_FILE}`);
}

build().catch(err => {
  console.error('❌ Build error:', err);
  process.exit(1);
});
