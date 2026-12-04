/*
 * Cloudflare Worker entry for alkags.me.
 * Static files in site/ are served by Workers Static Assets; only /api/* reaches this code.
 */
import { onRequestPost, onRequest } from './functions/api/book.js';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/api/book') {
      return request.method === 'POST' ? onRequestPost({ request, env, ctx }) : onRequest({ request, env, ctx });
    }
    return env.ASSETS.fetch(request);
  },
};
