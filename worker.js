/*
 * Cloudflare Worker entry for alkags.me.
 * Static files in site/ are served by Workers Static Assets; only /api/* and the homepage reach this code.
 * The homepage passes through here so each visit gets a fresh pick of videos (see videos.js).
 */
import { onRequestPost, onRequest } from './functions/api/book.js';
import { homepage, speaking } from './videos.js';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/api/book') {
      return request.method === 'POST' ? onRequestPost({ request, env, ctx }) : onRequest({ request, env, ctx });
    }
    if ((url.pathname === '/' || url.pathname === '/index.html') && request.method === 'GET') return homepage(request, env, ctx);
    if ((url.pathname === '/speaking/' || url.pathname === '/speaking/index.html') && request.method === 'GET') return speaking(request, env, ctx);
    return env.ASSETS.fetch(request);
  },
};
