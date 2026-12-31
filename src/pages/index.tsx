import Head from 'next/head';

import { Seo } from '@/components/seo';
import { apps } from '@/data/apps';
import { still } from '@/planet/scroll';
import { PlanetHome } from '@/ui/planet-home';

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      name: 'Bachir Kurdi',
      url: 'https://www.backurdi.com/',
    },
    {
      '@type': 'Person',
      name: 'Bachir Kurdi',
      url: 'https://www.backurdi.com/',
      sameAs: [
        'https://github.com/backurdi',
        'https://www.linkedin.com/in/bachir-kurdi-0399a161/',
      ],
    },
    {
      '@type': 'ItemList',
      name: 'Apps by Bachir Kurdi',
      itemListElement: apps.map(({ name, url }, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name,
        url,
      })),
    },
  ],
};

const Home = () => (
  <>
    <Seo />
    <Head>
      <meta
        name="viewport"
        content="width=device-width, initial-scale=1, viewport-fit=cover"
      />
      <link rel="preload" as="image" href={still.src} />
      {/* the planet sticks to the screen, and a body that floats on a phone would move it */}
      <style key="page-body">
        {`html body{position:static}`}
      </style>
      <script
        key="structured-data"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData),
        }}
      />
    </Head>
    <PlanetHome />
  </>
);

export default Home;
