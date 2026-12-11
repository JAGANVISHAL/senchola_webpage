import { useEffect } from 'react';
import { OFFICE_LOCATIONS } from '../data/homeData';

export default function SeoHead({
  title,
  description,
  canonicalPath = '/',
  ogType = 'website',
  schemaData = null,
}) {
  useEffect(() => {
    const fullTitle = title || 'Senchola Technology Solutions | Software Engineering, Consulting & Outsourcing';
    const fullDesc =
      description ||
      'Senchola Technology Solutions delivers software product engineering, dedicated software teams, cloud, AI/ML, QA & testing, and enterprise digital transformation.';

    document.title = fullTitle;

    const setMeta = (attr, key, content) => {
      let el = document.querySelector(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMeta('name', 'description', fullDesc);
    setMeta('property', 'og:title', fullTitle);
    setMeta('property', 'og:description', fullDesc);
    setMeta('property', 'og:type', ogType);
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', fullTitle);
    setMeta('name', 'twitter:description', fullDesc);

    const origin = window.location.origin;
    const canonicalUrl = `${origin}${canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`}`;
    setMeta('property', 'og:url', canonicalUrl);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);

    const scriptId = 'senchola-jsonld-schema';
    const existingScript = document.getElementById(scriptId);
    if (existingScript) existingScript.remove();

    const baseOrg = {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'Senchola Technology Solutions',
      url: origin,
      logo: `${origin}/media/2023/03/senchola-logo.png`,
      email: 'Sales@senchola.com',
      telephone: '+91-431-358-7395',
      hasMap: OFFICE_LOCATIONS.find((o) => o.mapUrl)?.mapUrl || undefined,
      address: OFFICE_LOCATIONS.map((o) => {
        const addr = {
          '@type': 'PostalAddress',
          streetAddress: o.streetAddress,
          addressLocality: o.city,
          addressCountry: 'IN',
        };
        if (o.postalCode) addr.postalCode = o.postalCode;
        return addr;
      }),
    };

    const payload = schemaData ? [baseOrg, ...(Array.isArray(schemaData) ? schemaData : [schemaData])] : baseOrg;
    const script = document.createElement('script');
    script.id = scriptId;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(payload);
    document.head.appendChild(script);
  }, [title, description, canonicalPath, ogType, schemaData]);

  return null;
}
