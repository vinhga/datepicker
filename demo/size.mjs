import { gzipSync } from 'node:zlib';
import { build } from 'vite';

for (const name of ['useDatePicker', 'DatePicker', 'DateRangePicker', 'DatePicker, DateRangePicker']) {
  const out = await build({
    configFile: false,
    logLevel: 'error',
    plugins: [
      {
        name: 'measure',
        resolveId(id) {
          if (id === 'measure') return id;
        },
        load(id) {
          if (id === 'measure')
            return `export { ${name} } from './dist/index.js'; ${name.startsWith('use') ? '' : "import './dist/style.css';"}`;
        },
      },
    ],
    build: {
      write: false,
      minify: true,
      cssMinify: true,
      rolldownOptions: {
        input: 'measure',
        external: ['react', 'react/jsx-runtime'],
        preserveEntrySignatures: 'strict',
      },
    },
  });
  const files = out.output.map((f) => {
    const data = f.type === 'chunk' ? f.code : f.source;
    return (f.type === 'chunk' ? 'JS' : 'CSS') + ' ' + gzipSync(data).length + ' bytes gzip';
  });
  console.log(name, files.join(', '));
}
