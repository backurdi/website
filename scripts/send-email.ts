import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { Resend } from 'resend';

import {
  renderBackurdiEmail,
  subject,
} from './render-backurdi-email';

const rootDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..'
);

const loadEnvFile = () => {
  const file = path.join(rootDir, '.env');

  if (!existsSync(file)) return;

  for (const line of readFileSync(file, 'utf8').split('\n')) {
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith('#')) continue;

    const separator = trimmed.indexOf('=');

    if (separator === -1) continue;

    const key = trimmed.slice(0, separator).trim();
    let value = trimmed.slice(separator + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
};

const required = (name: string) => {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(
      `Missing ${name}. Set RESEND_API_KEY, FROM, and TO. See the README.`
    );
  }

  return value;
};

const main = async () => {
  loadEnvFile();

  const apiKey = required('RESEND_API_KEY');
  const from = required('FROM');
  const to = required('TO')
    .split(',')
    .map((address) => address.trim())
    .filter((address) => address.length > 0);

  if (to.length === 0) {
    throw new Error('TO did not include an email address.');
  }

  const { html, text } = await renderBackurdiEmail();
  const resend = new Resend(apiKey);
  const { data, error } = await resend.emails.send({
    from,
    to,
    subject,
    html,
    text,
  });

  if (error) {
    throw new Error(error.message);
  }

  console.log(`Sent ${data?.id ?? ''} to ${to.join(', ')}`);
};

main().catch((error: unknown) => {
  const message =
    error instanceof Error ? error.message : String(error);
  console.error(message);
  process.exit(1);
});
