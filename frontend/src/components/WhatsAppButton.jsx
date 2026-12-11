import React from 'react';

const WHATSAPP_NUMBER = '917339448487';
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  'Hi Senchola Technology Solutions, I would like to connect with your team.'
)}`;

export default function WhatsAppButton() {
  return (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="sen-whatsapp-btn"
      aria-label="Chat on WhatsApp (+91 7339448487)"
      title="Chat on WhatsApp"
    >
      <svg
        className="sen-whatsapp-icon"
        viewBox="0 0 32 32"
        width="20"
        height="20"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M16.01 3.2C8.94 3.2 3.2 8.93 3.2 16c0 2.26.59 4.46 1.71 6.4L3 29l6.78-1.78A12.74 12.74 0 0 0 16.01 28.8C23.08 28.8 28.8 23.07 28.8 16S23.08 3.2 16.01 3.2zm0 23.28a10.45 10.45 0 0 1-5.34-1.46l-.38-.23-4.02 1.05 1.07-3.92-.25-.4a10.44 10.44 0 0 1-1.6-5.52c0-5.78 4.71-10.48 10.52-10.48 5.8 0 10.52 4.7 10.52 10.48 0 5.79-4.72 10.48-10.52 10.48zm5.77-7.85c-.32-.16-1.87-.92-2.16-1.03-.29-.11-.5-.16-.71.16-.21.32-.81 1.03-.99 1.24-.18.21-.37.24-.69.08-.32-.16-1.33-.49-2.54-1.57-.94-.84-1.57-1.87-1.76-2.19-.18-.32-.02-.49.14-.65.14-.14.32-.37.47-.55.16-.18.21-.32.32-.53.1-.21.05-.4-.03-.55-.08-.16-.71-1.72-.97-2.35-.26-.62-.52-.54-.71-.55h-.61c-.21 0-.55.08-.84.4-.29.32-1.1 1.08-1.1 2.63 0 1.55 1.13 3.05 1.29 3.26.16.21 2.22 3.39 5.38 4.75.75.32 1.34.52 1.8.66.76.24 1.44.21 1.98.13.6-.09 1.87-.76 2.13-1.5.26-.74.26-1.37.18-1.5-.08-.13-.29-.21-.6-.37z" />
      </svg>
      <span className="sen-whatsapp-label">Chat on WhatsApp</span>
    </a>
  );
}
