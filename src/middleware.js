import { NextResponse } from 'next/server';

export function middleware(req) {
  const url = req.nextUrl;
  const referer = req.headers.get('referer') || '';

  // Only block the crypto script from s3embtaku.pro
  const blockedPaths = [
    's3embtaku.pro/js/crypto-js/crypto-js.js'
  ];

  // Whitelist these domains
  const allowedDomains = [
    'graphql.anilist.co',
    's3embtaku.pro'
  ];

  // First check if it's an allowed domain
  const isAllowedDomain = allowedDomains.some(domain => 
    url.href.includes(domain) || referer.includes(domain)
  );

  if (isAllowedDomain) {
    // Even for allowed domains, block specific paths
    if (blockedPaths.some((blockedPath) => 
      url.href.includes(blockedPath) || referer.includes(blockedPath)
    )) {
      console.warn(`Blocked specific resource: ${url.href}, Referer: ${referer}`);
      return NextResponse.json(
        { error: 'This specific resource has been blocked by middleware.' },
        { status: 403 }
      );
    }
    
    // Add enhanced CSP headers
    const response = NextResponse.next();
    response.headers.append('Content-Security-Policy', 
      `script-src 'self' 'unsafe-inline' 'unsafe-eval' * !s3embtaku.pro/js/crypto-js/crypto-js.js; 
       connect-src 'self' * !s3embtaku.pro/js/crypto-js/crypto-js.js;
       base-uri 'self';
       form-action 'self';
       frame-ancestors 'none';
       sandbox allow-scripts allow-same-origin allow-forms;
       window-open-policy same-origin`
    );

    // Add additional security headers
    response.headers.append('X-Frame-Options', 'DENY');
    response.headers.append('Cross-Origin-Opener-Policy', 'same-origin');
    
    return response;
  }

  // For all other domains, let the request pass through
  const response = NextResponse.next();
  
  // Apply security headers to all responses
  response.headers.append('Cross-Origin-Opener-Policy', 'same-origin');
  response.headers.append('X-Frame-Options', 'DENY');
  
  return response;
}

console.log('middleware.js loaded');

export const config = {
  matcher: '/watch/:number*',
};