import { Fragment } from 'react';
import { CREDIT } from '../config/credits.js';

/** "LinkedIn  ·  Instagram  ·  GitHub", each opening in a new tab. */
export function CreditLinks() {
  return CREDIT.links.map((l, i) => (
    <Fragment key={l.k}>
      {i > 0 && '  ·  '}
      <a href={l.u} target="_blank" rel="noopener noreferrer">{l.k}</a>
    </Fragment>
  ));
}
