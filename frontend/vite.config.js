/* global process */

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { loadEnv } from 'vite'
import { handleTmdbRequest } from './api/tmdbProxy.js'
import { handleOmdbRequest } from './api/omdbProxy.js'
import { handleMdbListRequest } from './api/mdblistProxy.js'
import { WATCH_PROVIDERS } from './src/utils/watchProviders.js'
import dns from 'node:dns'
import { fileURLToPath } from 'node:url'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

dns.setDefaultResultOrder('ipv4first')

const syncEmbedServerDocs = () => {
  const path = new URL('./EMBED_SERVERS.md', import.meta.url);
  const rows = WATCH_PROVIDERS.map(({ id, name, rec, ads }, index) => {
    const label = name.replaceAll('|', '\\|');
    return `| ${index + 1} | ${label} | \`${id}\` | ${rec ? '✓' : ''} | ${ads ? '✓' : ''} |`;
  });
  const markdown = [
    '# EpicStream embed servers',
    '',
    'The Watch page lists these servers in dropdown order.',
    '',
    'Edit [the server list](src/utils/watchProviders.js) to add, remove, or reorder entries. Vite regenerates this file during development and on build.',
    '',
    '| # | Server | Provider ID | Star badge | Ads badge |',
    '| ---: | --- | --- | :---: | :---: |',
    ...rows,
    '',
  ].join('\n');

  if (!existsSync(path) || readFileSync(path, 'utf8').replaceAll('\r\n', '\n') !== markdown) {
    writeFileSync(path, markdown);
  }
};

const tmdbDevMiddleware = (apiKey) => ({
  name: 'tmdb-dev-middleware',
  configureServer(server) {
    server.middlewares.use(async (request, response, next) => {
      const requestUrl = new URL(request.url || '', 'http://localhost');

      if (requestUrl.pathname !== '/api/tmdb') {
        next();
        return;
      }

      try {
        const result = await handleTmdbRequest(requestUrl, apiKey);
        response.statusCode = result.status;
        response.setHeader('Content-Type', 'application/json');
        response.end(JSON.stringify(result.body));
      } catch (error) {
        console.error('TMDB dev proxy request failed:', error);
        response.statusCode = 502;
        response.setHeader('Content-Type', 'application/json');
        response.end(JSON.stringify({ message: 'Unable to reach TMDB.' }));
      }
    });
  },
})

const anilistDevMiddleware = () => ({
  name: 'anilist-dev-middleware',
  configureServer(server) {
    server.middlewares.use(async (request, response, next) => {
      const requestUrl = new URL(request.url || '', 'http://localhost');

      if (requestUrl.pathname !== '/api/anilist') {
        next();
        return;
      }

      if (request.method !== 'POST') {
        response.statusCode = 405;
        response.setHeader('Content-Type', 'application/json');
        response.end(JSON.stringify({ message: 'Method Not Allowed. Use POST.' }));
        return;
      }

      let body = '';
      request.on('data', (chunk) => {
        body += chunk;
      });

      request.on('end', async () => {
        try {
          const { query, variables } = JSON.parse(body || '{}');
          if (!query) {
            response.statusCode = 400;
            response.setHeader('Content-Type', 'application/json');
            response.end(JSON.stringify({ message: 'GraphQL query is required.' }));
            return;
          }

          const anilistResponse = await fetch('https://graphql.anilist.co', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json',
            },
            body: JSON.stringify({ query, variables }),
          });

          const result = await anilistResponse.json();
          response.statusCode = anilistResponse.status;
          response.setHeader('Content-Type', 'application/json');
          response.end(JSON.stringify(result));
        } catch (error) {
          console.error('AniList dev proxy request failed:', error);
          response.statusCode = 502;
          response.setHeader('Content-Type', 'application/json');
          response.end(JSON.stringify({ message: 'Unable to reach AniList.' }));
        }
      });
    });
  },
})

const omdbDevMiddleware = (apiKey) => ({
  name: 'omdb-dev-middleware',
  configureServer(server) {
    server.middlewares.use(async (request, response, next) => {
      const requestUrl = new URL(request.url || '', 'http://localhost');

      if (requestUrl.pathname !== '/api/omdb') {
        next();
        return;
      }

      try {
        const result = await handleOmdbRequest(requestUrl, apiKey);
        response.statusCode = result.status;
        response.setHeader('Content-Type', 'application/json');
        response.end(JSON.stringify(result.body));
      } catch (error) {
        console.error('OMDb dev proxy request failed:', error);
        response.statusCode = 502;
        response.setHeader('Content-Type', 'application/json');
        response.end(JSON.stringify({ Response: 'False', Error: 'Unable to reach OMDb.' }));
      }
    });
  },
})

const mdblistDevMiddleware = (apiKey) => ({
  name: 'mdblist-dev-middleware',
  configureServer(server) {
    server.middlewares.use(async (request, response, next) => {
      const requestUrl = new URL(request.url || '', 'http://localhost');

      if (requestUrl.pathname !== '/api/mdblist') {
        next();
        return;
      }

      try {
        const result = await handleMdbListRequest(requestUrl, apiKey);
        response.statusCode = result.status;
        response.setHeader('Content-Type', 'application/json');
        response.end(JSON.stringify(result.body));
      } catch (error) {
        console.error('MDBList dev proxy request failed:', error);
        response.statusCode = 502;
        response.setHeader('Content-Type', 'application/json');
        response.end(JSON.stringify({ response: false, error: 'Unable to reach MDBList.' }));
      }
    });
  },
})

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  syncEmbedServerDocs();

  return {
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    plugins: [
      react(),
      tailwindcss(),
      tmdbDevMiddleware(env.TMDB_API_KEY),
      anilistDevMiddleware(),
      omdbDevMiddleware(env.OMDB_API_KEY),
      mdblistDevMiddleware(env.MDBLIST_API_KEY)
    ],
  };
})
