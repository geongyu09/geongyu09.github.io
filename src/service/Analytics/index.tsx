import Script from 'next/script';
import PostHog from './components/PostHog';

const GA_MEASUREMENT_ID = 'G-QL9PGT4MZ5';

export default function Analytics() {
  if (process.env.NEXT_PUBLIC_ENVIRONMENT !== 'PRODUCTION') {
    return null;
  }

  return (
    <>
      <Script
        async
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
      />
      <Script
        id="google-analytics"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}');
          `,
        }}
      />
      <PostHog />
    </>
  );
}
