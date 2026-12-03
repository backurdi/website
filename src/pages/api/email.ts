import type { NextApiRequest, NextApiResponse } from 'next';

import { renderBackurdiEmail } from '../../../scripts/render-backurdi-email';

const handler = async (
  request: NextApiRequest,
  response: NextApiResponse
) => {
  const format = Array.isArray(request.query.format)
    ? request.query.format[0]
    : request.query.format;
  const { html, text } = await renderBackurdiEmail();
  const plain = format === 'txt';

  response.setHeader(
    'Content-Type',
    plain
      ? 'text/plain; charset=utf-8'
      : 'text/html; charset=utf-8'
  );
  response.setHeader(
    'Cache-Control',
    'public, max-age=0, s-maxage=86400'
  );
  response.status(200).send(plain ? text : html);
};

export default handler;
