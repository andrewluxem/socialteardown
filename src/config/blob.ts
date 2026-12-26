/**
 * Host of the site's own public Vercel Blob store (socialteardown-shots), the
 * only place thumbnails load from. vercel.json's CSP img-src allows the same
 * host; tests/csp.test.ts checks they match.
 */
export const BLOB_HOST = 'wozteyc4rsk1b6pk.public.blob.vercel-storage.com';
