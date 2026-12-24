import { BRANDS } from './data/brand-icons';
// The real mark of WhatsApp, Instagram or Google. In colour by default, in the text colour on coloured buttons.
export const Brand = ({ n }: { n: string }) => <svg className={`ic brand b-${n}`} viewBox="0 0 24 24" width="20" height="20" fill={BRANDS[n][0]} aria-hidden="true"><path d={BRANDS[n][1]} /></svg>;
