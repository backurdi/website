import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { renderBackurdiEmail } from './render-backurdi-email';

const rootDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..'
);

const requiredInHtml = [
  'Creating value for over 9 years',
  'bachir.kurdi@gmail.com',
  'https://github.com/backurdi',
  'https://www.linkedin.com/in/bachir-kurdi-0399a161/',
  'https://www.backurdi.com/cv.pdf',
  'https://www.backurdi.com/images/profile.jpeg',
  'https://www.backurdi.com/email',
  'JP/Politikens Hus',
  'Padel tennis',
  'Technical University of Denmark',
  'December 21th',
];

const requiredInText = [
  'Creating value for over 9 years',
  'bachir.kurdi@gmail.com',
  'https://github.com/backurdi',
  'https://www.linkedin.com/in/bachir-kurdi-0399a161/',
  'JP/Politikens Hus',
  'Padel tennis',
];

const assertIncludes = (
  source: string,
  snippets: string[],
  label: string
) => {
  for (const snippet of snippets) {
    if (!source.includes(snippet)) {
      throw new Error(
        `${label} is missing "${snippet}"`
      );
    }
  }
};

const main = async () => {
  const { html, text } = await renderBackurdiEmail();

  if (/<script[\s>]/i.test(html)) {
    throw new Error('Rendered email contains a script tag');
  }

  assertIncludes(html, requiredInHtml, 'HTML');
  assertIncludes(text, requiredInText, 'Plain text');

  if (text.trim().length < 800) {
    throw new Error('Plain text render is unexpectedly short');
  }

  const htmlBytes = Buffer.byteLength(html);

  if (htmlBytes > 100 * 1024) {
    throw new Error(
      `HTML is ${htmlBytes} bytes. Keep it under 100KB so Gmail does not clip it.`
    );
  }

  const htmlPath = path.join(rootDir, 'public', 'email.html');
  const textPath = path.join(rootDir, 'public', 'email.txt');

  writeFileSync(htmlPath, html);
  writeFileSync(textPath, text.endsWith('\n') ? text : `${text}\n`);

  const htmlKb = (Buffer.byteLength(html) / 1024).toFixed(1);
  const textKb = (Buffer.byteLength(text) / 1024).toFixed(1);

  console.log(
    `Wrote ${htmlPath} (${htmlKb} KB) and ${textPath} (${textKb} KB)`
  );
};

main().catch((error: unknown) => {
  const message =
    error instanceof Error ? error.message : String(error);
  console.error(message);
  process.exit(1);
});
