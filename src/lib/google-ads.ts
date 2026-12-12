declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

/** Record a lead only after a new account has been successfully created. */
export function trackGoogleAdsLeadConversion() {
  if (typeof window === 'undefined') return;
  window.gtag?.('event', 'conversion', {
    send_to: 'AW-18430311742/KDjeCJmFg8sdEL76oNRE',
    value: 1.0,
    currency: 'INR',
  });
}
