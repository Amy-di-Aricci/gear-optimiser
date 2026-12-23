// Adds the `/api/*` proxy rule to the site's API, signed by Netlify.
//
// Why a plugin: signed proxy rules must live in netlify.toml, which can't
// read environment variables, and every site (staging/production, public/
// admin) proxies to a different API. So the rule is built here at build time
// from the site's API_ORIGIN. Netlify signs each proxied request with the
// secret in the site's API_SIGNATURE_TOKEN variable (Runtime scope) and sends
// it as the `x-nf-sign` header; the API checks it (API repo docs/security.md,
// trusted proxy).
//
// It goes first in the list: the first matching rule wins, and the SPA
// fallback (`/*` in netlify.toml) would otherwise catch /api/ requests.
export const onPreBuild = ({ netlifyConfig, utils }) => {
  const apiOrigin = process.env.API_ORIGIN;
  if (!apiOrigin) {
    console.log('api-proxy: API_ORIGIN is not set, so no /api/* rule is added.');
    return;
  }

  let base;
  try {
    base = new URL(apiOrigin);
  } catch {
    return utils.build.failBuild('api-proxy: API_ORIGIN is not a valid URL.');
  }
  if (base.protocol !== 'https:') {
    return utils.build.failBuild('api-proxy: API_ORIGIN must use https.');
  }

  // Keep a base path if there is one (the spike points at an echo service).
  const target = `${base.origin}${base.pathname.replace(/\/$/, '')}/api/:splat`;
  netlifyConfig.redirects.unshift({
    from: '/api/*',
    to: target,
    status: 200,
    force: true,
    signed: 'API_SIGNATURE_TOKEN',
  });
  console.log(`api-proxy: /api/* -> ${target} (signed with API_SIGNATURE_TOKEN)`);
};
