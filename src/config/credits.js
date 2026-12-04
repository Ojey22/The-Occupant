export const CREDIT = {
  name: 'Ojas Srivastava',
  links: [
    { k: 'LinkedIn', t: 'ojas-srivastava', u: 'https://www.linkedin.com/in/ojas-srivastava-246b24385' },
    { k: 'Instagram', t: '@sojaojass', u: 'https://www.instagram.com/sojaojass' },
    { k: 'GitHub', t: 'Ojey22', u: 'https://github.com/Ojey22' },
  ],
};

/** "LinkedIn  ojas-srivastava   ·   Instagram  @sojaojass ..." (rendered with white-space: pre-wrap). */
export const CREDIT_HANDLES = CREDIT.links.map((l) => l.k + '  ' + l.t).join('   ·   ');
