// Permanent redirect from the bare domain to www, keeping the path and query string, always on https.
const CANONICAL_HOST = 'www.radgemsjewels.com';

export default {
  fetch(request) {
    const url = new URL(request.url);
    url.protocol = 'https:';
    url.host = CANONICAL_HOST;
    return Response.redirect(url.toString(), 301);
  },
};
