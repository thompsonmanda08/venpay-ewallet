import logoIcon from '../assets/images/adaptive-icon.png';
import dstv from '../assets/images/dstv.png';
import empty from '../assets/images/empty.png';
import icon from '../assets/images/icon.png';
import mnos from '../assets/images/mnos.png';
import payboss from '../assets/images/payboss.png';
import splashIcon from '../assets/images/splash-icon.png';
import waterBills from '../assets/images/water-bills.png';
import welcome from '../assets/images/welcome.png';
import wordmark from '../assets/images/wordmark.png';
import fullWordmark from '../assets/images/wordmark-full.png';
import wordmarkWhite from '../assets/images/wordmark-white.png';
import zesco from '../assets/images/zesco.png';

export default {
  logoIcon,
  wordmark,
  fullWordmark,
  wordmarkWhite,
  splashIcon,
  icon,
  // Legacy alias.
  boxedLogoIcon: icon,
  empty,
  payboss,
  welcome,
  dstv,
  zesco,
  waterBills,
  mnos,
};

/**
 * Maps biller identifiers (lowercased name/id token) to local logo assets.
 * Falls back to the biller's remote `logo` URL when no local match exists.
 */
export const BILLER_LOGO_MAP: Record<string, number> = {
  zesco,
  dstv,
  water: waterBills,
  'water-board': waterBills,
  waterboard: waterBills,
  mtn: mnos,
  airtel: mnos,
  zamtel: mnos,
  mobile: mnos,
};

export const resolveBillerLogo = (...keys: (string | undefined)[]) => {
  for (const key of keys) {
    if (!key) continue;
    const normalised = key.toLowerCase().replace(/[^a-z]/g, '');
    if (BILLER_LOGO_MAP[normalised]) return BILLER_LOGO_MAP[normalised];
    for (const mapKey of Object.keys(BILLER_LOGO_MAP)) {
      if (normalised.includes(mapKey.replace(/-/g, ''))) {
        return BILLER_LOGO_MAP[mapKey];
      }
    }
  }
  return null;
};
