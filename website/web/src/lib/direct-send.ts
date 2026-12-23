/** Only the live domain's Worker answers /api/enquiry; GitHub Pages has no server. */
export const DIRECT_SEND_HOST = 'www.radgemsjewels.com';
export const directSendOn = (site: URL | undefined): boolean => site?.hostname === DIRECT_SEND_HOST;
export const ENQUIRY_PATH = '/api/enquiry';

/** Pages without the live-only Private selection card (inquiry forms, policies, sizer). */
const NO_SELECTION = ['/contact', '/for-jewelers', '/custom-design', '/policies', '/404', '/learn/ring-size-guide/printable-sizer'];
export const selectionOn = (site: URL | undefined, pathname: string): boolean =>
  directSendOn(site) && !NO_SELECTION.some((p) => pathname.replace(/^\/+/, '/').startsWith(p));
