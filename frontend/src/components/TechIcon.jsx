import React from 'react';

const TECH_SPECS = {
  '/page/android': { bg: '#e8f8ed', fg: '#16a34a', shape: 'android' },
  '/page/angular': { bg: '#fde8ea', fg: '#dc2626', shape: 'shield', text: 'A' },
  '/page/drupal': { bg: '#e0f2fe', fg: '#0284c7', shape: 'droplet' },
  '/page/flutter': { bg: '#e0f2fe', fg: '#0284c7', shape: 'wing' },
  '/page/ios-development': { bg: '#f1f5f9', fg: '#0f172a', shape: 'phone' },
  '/page/java': { bg: '#fff3e6', fg: '#d97706', shape: 'cup' },
  '/page/laravel': { bg: '#fee2e2', fg: '#e11d48', shape: 'cube' },
  '/page/net-maui': { bg: '#ede9fe', fg: '#7c3aed', shape: 'layers' },
  '/page/net': { bg: '#ede9fe', fg: '#6d28d9', shape: 'code', text: '.N' },
  '/page/node': { bg: '#dcfce7', fg: '#15803d', shape: 'hex', text: 'JS' },
  '/page/php': { bg: '#e0e7ff', fg: '#4338ca', shape: 'code', text: 'PHP' },
  '/page/python': { bg: '#fef9c3', fg: '#0369a1', shape: 'orbit' },
  '/page/react': { bg: '#e0f2fe', fg: '#0891b2', shape: 'atom' },
  '/page/react-native': { bg: '#cffafe', fg: '#0e7490', shape: 'atom' },
  '/page/wordpress': { bg: '#e0f2fe', fg: '#1d4ed8', shape: 'globe' },
  '/page/strapi': { bg: '#e0e7ff', fg: '#4f46e5', shape: 'layers' },
  '/page/internet-of-things': { bg: '#e6f6f2', fg: '#0b8f77', shape: 'nodes' },
  '/page/big-data-solutions': { bg: '#e0e7ff', fg: '#3730a3', shape: 'db' },
  '/page/data-science-consulting': { bg: '#f3e8ff', fg: '#7e22ce', shape: 'atom' },
  '/page/data-analytics-consulting': { bg: '#e6f6f2', fg: '#0b8f77', shape: 'bars' },
  '/page/artificial-intelligence': { bg: '#f3e8ff', fg: '#9333ea', shape: 'spark' },
  '/page/blockchain': { bg: '#fef3c7', fg: '#b45309', shape: 'cube' },
  '/page/ar-vr': { bg: '#ffe4e6', fg: '#be123c', shape: 'visor' },
  '/page/computer-vision-solutions': { bg: '#e0f2fe', fg: '#0369a1', shape: 'eye' },
  '/page/ott-app-development': { bg: '#fce7f3', fg: '#be185d', shape: 'play' },
  '/page/rpa-services': { bg: '#e6f6f2', fg: '#0f766e', shape: 'bot' },
  '/page/serverless': { bg: '#fef3c7', fg: '#d97706', shape: 'bolt' },
  '/page/ai-chatbot-development': { bg: '#e6f6f2', fg: '#0b8f77', shape: 'chat' },
  '/page/microsoft-power-bi': { bg: '#fef9c3', fg: '#ca8a04', shape: 'bars' },
  '/page/salesforce': { bg: '#e0f2fe', fg: '#0284c7', shape: 'cloud' },
  '/page/share-point': { bg: '#ccfbf1', fg: '#0f766e', shape: 'nodes' },
  '/page/microsoft-dynamics': { bg: '#e0e7ff', fg: '#1d4ed8', shape: 'layers' },
  '/page/microsoft-power-platforms': { bg: '#f3e8ff', fg: '#7c3aed', shape: 'bolt' },
  '/page/power-apps': { bg: '#fae8ff', fg: '#a21caf', shape: 'bolt' },
  '/page/azure': { bg: '#dbeafe', fg: '#2563eb', shape: 'cloud' },
  '/page/odoo': { bg: '#f3e8ff', fg: '#6b21a8', shape: 'orbit' },
  '/page/amazon-web-services': { bg: '#ffedd5', fg: '#ea580c', shape: 'cloud' },
  '/page/google-cloud': { bg: '#e0f2fe', fg: '#2563eb', shape: 'cloud' },
  '/page/shopify-2': { bg: '#dcfce7', fg: '#15803d', shape: 'bag' },
  '/page/magento-2': { bg: '#ffedd5', fg: '#c2410c', shape: 'hex', text: 'M' },
  '/page/woocommerce-2': { bg: '#f3e8ff', fg: '#7e22ce', shape: 'bag' },
};

export function isTechnologyPath(path) {
  return Boolean(path && TECH_SPECS[path]);
}

function renderGlyph(shape, color, text) {
  switch (shape) {
    case 'atom':
      return (
        <>
          <circle cx="12" cy="12" r="2.2" fill={color} />
          <ellipse cx="12" cy="12" rx="9" ry="3.8" stroke={color} strokeWidth="1.5" />
          <ellipse cx="12" cy="12" rx="9" ry="3.8" stroke={color} strokeWidth="1.5" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="9" ry="3.8" stroke={color} strokeWidth="1.5" transform="rotate(120 12 12)" />
        </>
      );
    case 'cloud':
      return (
        <path
          d="M7.5 17.5h9.2a3.3 3.3 0 0 0 .4-6.57A4.8 4.8 0 0 0 7.7 9.8 3.6 3.6 0 0 0 7.5 17.5z"
          stroke={color}
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
      );
    case 'db':
      return (
        <>
          <ellipse cx="12" cy="6.5" rx="6.5" ry="2.5" stroke={color} strokeWidth="1.6" />
          <path d="M5.5 6.5v11c0 1.38 2.9 2.5 6.5 2.5s6.5-1.12 6.5-2.5v-11" stroke={color} strokeWidth="1.6" />
          <path d="M5.5 12c0 1.38 2.9 2.5 6.5 2.5s6.5-1.12 6.5-2.5" stroke={color} strokeWidth="1.5" />
        </>
      );
    case 'bars':
      return (
        <>
          <rect x="4.5" y="13" width="3" height="6" rx="1" fill={color} />
          <rect x="10.5" y="8.5" width="3" height="10.5" rx="1" fill={color} />
          <rect x="16.5" y="5" width="3" height="14" rx="1" fill={color} />
        </>
      );
    case 'cube':
      return (
        <>
          <path d="M12 3.5 19 7.5v9l-7 4-7-4v-9l7-4z" stroke={color} strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M5 7.5 12 11.5 19 7.5M12 11.5v9" stroke={color} strokeWidth="1.5" />
        </>
      );
    case 'layers':
      return (
        <>
          <path d="M12 4.5 19.5 8.5 12 12.5 4.5 8.5 12 4.5z" stroke={color} strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M4.5 12.2 12 16.2l7.5-4" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M4.5 15.8 12 19.8l7.5-4" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </>
      );
    case 'spark':
      return (
        <path
          d="M12 3.5l2.1 5.9 5.9 2.1-5.9 2.1L12 19.5l-2.1-5.9L4 11.5l5.9-2.1L12 3.5z"
          stroke={color}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      );
    case 'nodes':
      return (
        <>
          <circle cx="12" cy="5.5" r="2.1" stroke={color} strokeWidth="1.5" />
          <circle cx="6.2" cy="16.5" r="2.1" stroke={color} strokeWidth="1.5" />
          <circle cx="17.8" cy="16.5" r="2.1" stroke={color} strokeWidth="1.5" />
          <path d="M10.8 7.3 7.3 14.7M13.2 7.3l3.5 7.4M8.3 16.5h7.4" stroke={color} strokeWidth="1.5" />
        </>
      );
    case 'bolt':
      return (
        <path
          d="M13 3.5 6.5 13h5l-1 7.5L17.5 11h-5l.5-7.5z"
          stroke={color}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      );
    case 'eye':
      return (
        <>
          <path d="M3.5 12s3.3-5.5 8.5-5.5 8.5 5.5 8.5 5.5-3.3 5.5-8.5 5.5S3.5 12 3.5 12z" stroke={color} strokeWidth="1.6" />
          <circle cx="12" cy="12" r="2.5" fill={color} />
        </>
      );
    case 'play':
      return (
        <>
          <rect x="4" y="5.5" width="16" height="13" rx="3" stroke={color} strokeWidth="1.6" />
          <path d="M10.2 9.2 15.2 12l-5 2.8V9.2z" fill={color} />
        </>
      );
    case 'chat':
      return (
        <path
          d="M5 6.5h14a2 2 0 0 1 2 2v6.5a2 2 0 0 1-2 2h-7l-4.2 3v-3H5a2 2 0 0 1-2-2V8.5a2 2 0 0 1 2-2z"
          stroke={color}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      );
    case 'bot':
      return (
        <>
          <rect x="5.5" y="7.5" width="13" height="10" rx="2.8" stroke={color} strokeWidth="1.6" />
          <path d="M12 4.5v3M9.2 12h.1M14.8 12h.1M9.5 15h5" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
        </>
      );
    case 'visor':
      return (
        <path
          d="M4.5 9.5a2.5 2.5 0 0 1 2.5-2.5h10a2.5 2.5 0 0 1 2.5 2.5v4a2 2 0 0 1-2 2h-2.8l-1.8-2.2a1.2 1.2 0 0 0-1.8 0L9.3 15.5H6.5a2 2 0 0 1-2-2v-4z"
          stroke={color}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      );
    case 'bag':
      return (
        <>
          <path d="M6.5 8.5h11l1 10.5H5.5l1-10.5z" stroke={color} strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M9.5 8.5a2.5 2.5 0 0 1 5 0" stroke={color} strokeWidth="1.6" />
        </>
      );
    case 'cup':
      return (
        <>
          <path d="M6 10h9.5v4.5a4.5 4.5 0 0 1-9.5 0V10z" stroke={color} strokeWidth="1.6" />
          <path d="M15.5 11h1.8a2 2 0 0 1 0 4h-1.8M7 20h8" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M9.5 5c-.7 1.2.7 1.8 0 3M12.5 5c-.7 1.2.7 1.8 0 3" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
        </>
      );
    case 'phone':
      return (
        <>
          <rect x="7.5" y="3.8" width="9" height="16.4" rx="2.2" stroke={color} strokeWidth="1.6" />
          <path d="M11 17.3h2" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
        </>
      );
    case 'android':
      return (
        <>
          <path d="M7 13.5a5 5 0 0 1 10 0v3.5H7v-3.5z" stroke={color} strokeWidth="1.6" />
          <path d="M8.5 7.5 7 5.2M15.5 7.5 17 5.2M10 12h.2M14 12h.2" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
        </>
      );
    case 'droplet':
      return (
        <path
          d="M12 4.2s5.2 6 5.2 9.8a5.2 5.2 0 1 1-10.4 0c0-3.8 5.2-9.8 5.2-9.8z"
          stroke={color}
          strokeWidth="1.6"
        />
      );
    case 'wing':
      return (
        <>
          <path d="M13 4.5 5.5 12l2.3 2.3L17.5 4.5H13z" fill={color} />
          <path d="M13 11.5 9 15.5l4 4h4.5l-4-4 4-4H13z" fill={color} opacity="0.75" />
        </>
      );
    case 'shield':
      return (
        <>
          <path d="M12 4 18.5 6.5v5.5c0 4.2-2.7 7-6.5 8.5C8.2 19 5.5 16.2 5.5 12V6.5L12 4z" stroke={color} strokeWidth="1.6" />
          {text && (
            <text x="12" y="15" textAnchor="middle" fontSize="8.5" fontWeight="800" fill={color}>
              {text}
            </text>
          )}
        </>
      );
    case 'hex':
      return (
        <>
          <path d="M12 4 18.5 7.8v8.4L12 20 5.5 16.2V7.8L12 4z" stroke={color} strokeWidth="1.6" />
          {text && (
            <text x="12" y="14.5" textAnchor="middle" fontSize="7" fontWeight="800" fill={color}>
              {text}
            </text>
          )}
        </>
      );
    case 'globe':
      return (
        <>
          <circle cx="12" cy="12" r="7.5" stroke={color} strokeWidth="1.6" />
          <path d="M4.8 12h14.4M12 4.5c2.2 2.2 2.2 12.8 0 15M12 4.5c-2.2 2.2-2.2 12.8 0 15" stroke={color} strokeWidth="1.4" />
        </>
      );
    case 'orbit':
      return (
        <>
          <circle cx="12" cy="12" r="2.6" fill={color} />
          <circle cx="12" cy="12" r="7" stroke={color} strokeWidth="1.6" strokeDasharray="3.5 2.5" />
        </>
      );
    case 'code':
    default:
      return text ? (
        <text x="12" y="15" textAnchor="middle" fontSize="7.6" fontWeight="800" fill={color}>
          {text}
        </text>
      ) : (
        <path
          d="M8.5 8.5 5 12l3.5 3.5M15.5 8.5 19 12l-3.5 3.5M13 7l-2 10"
          stroke={color}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
  }
}

export default function TechIcon({ path, label = '', className = 'sen-tech-icon-badge' }) {
  const spec = TECH_SPECS[path] || { bg: '#e6f6f2', fg: '#0b8f77', shape: 'code' };

  return (
    <span
      className={className}
      style={{ backgroundColor: spec.bg, color: spec.fg }}
      aria-hidden="true"
      title={label}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        {renderGlyph(spec.shape, spec.fg, spec.text)}
      </svg>
    </span>
  );
}
