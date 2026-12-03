import { createElement } from 'react';
import { render } from '@react-email/render';

import {
  BackurdiSiteEmail,
  subject,
} from '../emails/backurdi-site';

export { subject };

export const renderBackurdiEmail = async () => {
  const html = await render(createElement(BackurdiSiteEmail));
  const text = await render(createElement(BackurdiSiteEmail), {
    plainText: true,
  });

  return { html, text };
};
