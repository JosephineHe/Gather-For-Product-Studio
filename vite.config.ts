import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';
import venueDataPlugin from './scripts/venue-data-plugin.mjs';

// Keep Atomix's classic-script prototype usable in the standalone file preview.
function standaloneAtomixScoring(): Plugin {
  return {
    name: 'standalone-atomix-scoring',
    async transformIndexHtml(html: string, { path }: { path: string }) {
      if (!path.endsWith('/Gather_Atomix_Restaurant_Twins.html')) return html;
      const source = await readFile(new URL('./src/twin-score.ts', import.meta.url), 'utf8');
      const { outputText } = ts.transpileModule(source, {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
      });
      return html.replace('/* ATOMIX_SHARED_SCORING */', () =>
        'const twinScoring = (() => { const exports = {};\n' + outputText + '\nreturn exports; })();',
      );
    },
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        const page = bundle['Gather_Atomix_Restaurant_Twins.html'];
        if (page?.type === 'asset' && typeof page.source === 'string') {
          page.source = page.source.replace(
            /<link rel="stylesheet" crossorigin href="\/(assets\/[^"]+\.css)">/g,
            (tag, filename: string) => {
              const stylesheet = bundle[filename];
              return stylesheet?.type === 'asset' && typeof stylesheet.source === 'string'
                ? '<style>' + stylesheet.source + '</style>'
                : tag;
            },
          );
        }
      },
    },
  };
}

export default defineConfig(({ mode }) => ({
  build: {
    rollupOptions: mode === 'snapshot'
      ? { input: 'index.html', output: { codeSplitting: false } }
      : { input: ['index.html', 'Gather_Atomix_Restaurant_Twins.html'] },
  },
  plugins: [venueDataPlugin(), standaloneAtomixScoring(), react(), tailwindcss()],
}));
