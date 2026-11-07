// Font Awesome ikonkalari (Regular — mavjud bo'lsa, aks holda Solid / Brands), yumshoq shakllar
import {
  faPaperPlane, faFileLines, faClipboard, faRectangleList,
  faCircleQuestion, faComments, faCommentDots, faBuilding, faImage, faEyeSlash, faKeyboard, faHandPointer,
} from '@fortawesome/free-regular-svg-icons';
import {
  faLink, faArrowUpRightFromSquare, faEnvelope, faPhone, faMobileScreenButton,
  faVolumeHigh, faClock, faAngleDown, faAngleRight, faAngleUp, faBars, faXmark, faMagnifyingGlass,
  faDownload, faGraduationCap, faBookOpen, faAward, faShieldHalved, faUsers, faLaptop, faBullhorn,
  faDatabase, faTriangleExclamation, faLocationDot, faFlask, faAtom, faLeaf, faGear, faHeartPulse,
  faScaleBalanced, faChartLine, faGlobe, faPalette, faBrain, faPaw, faPills, faFeather, faHouse, faCheck,
  faCircleHalfStroke, faPlay, faPause, faStop, faRotateLeft, faSliders, faVolumeXmark, faFont, faUniversalAccess,
} from '@fortawesome/free-solid-svg-icons';
import { faFacebookF, faTelegram, faYoutube, faInstagram, faLinkedinIn } from '@fortawesome/free-brands-svg-icons';

const I = {
  link: faLink,
  external: faArrowUpRightFromSquare,
  mail: faEnvelope,
  phone: faPhone,
  mobile: faMobileScreenButton,
  volume: faVolumeHigh,
  clock: faClock,
  chevron: faAngleDown,
  chevronR: faAngleRight,
  menu: faBars,
  close: faXmark,
  search: faMagnifyingGlass,
  chat: faCommentDots,
  send: faPaperPlane,
  file: faFileLines,
  download: faDownload,
  cap: faGraduationCap,
  book: faBookOpen,
  award: faAward,
  shield: faShieldHalved,
  users: faUsers,
  laptop: faLaptop,
  megaphone: faBullhorn,
  clipboard: faClipboard,
  database: faDatabase,
  list: faRectangleList,
  help: faCircleQuestion,
  alert: faTriangleExclamation,
  forum: faComments,
  map: faLocationDot,
  arrowUp: faAngleUp,
  flask: faFlask,
  atom: faAtom,
  leaf: faLeaf,
  gear: faGear,
  heart: faHeartPulse,
  scale: faScaleBalanced,
  chart: faChartLine,
  globe: faGlobe,
  palette: faPalette,
  building: faBuilding,
  brain: faBrain,
  paw: faPaw,
  pill: faPills,
  feather: faFeather,
  home: faHouse,
  check: faCheck,
  // Maxsus imkoniyatlar paneli
  image: faImage,
  imageOff: faEyeSlash,
  contrast: faCircleHalfStroke,
  play: faPlay,
  pause: faPause,
  stop: faStop,
  reset: faRotateLeft,
  sliders: faSliders,
  keyboard: faKeyboard,
  volumeOff: faVolumeXmark,
  cursor: faHandPointer,
  text: faFont,
  access: faUniversalAccess,
  facebook: faFacebookF,
  telegram: faTelegram,
  youtube: faYoutube,
  instagram: faInstagram,
  linkedin: faLinkedinIn,
};

// Yumaloq uchli chiziqli ikonkalar (24×24): burchaksiz, silliq ko'rinish uchun
const LINE = {
  eye: ['M2.6 12c1.9-3.9 5.2-6.5 9.4-6.5s7.5 2.6 9.4 6.5c-1.9 3.9-5.2 6.5-9.4 6.5S4.5 15.9 2.6 12Z', 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z'],
  like: ['M12 20.3c-.3 0-.6-.1-.8-.3C8.6 18 3 13.8 3 9.2 3 6.3 5.2 4.2 7.8 4.2c1.7 0 3.2.9 4.2 2.4 1-1.5 2.5-2.4 4.2-2.4 2.6 0 4.8 2.1 4.8 5 0 4.6-5.6 8.8-8.2 10.8-.2.2-.5.3-.8.3Z'],
  calendar: ['M6.5 5h11a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3Z', 'M3.5 10h17', 'M8 3v4', 'M16 3v4'],
  share: ['M18 8.2a2.7 2.7 0 1 0 0-5.4 2.7 2.7 0 0 0 0 5.4Z', 'M6 14.7a2.7 2.7 0 1 0 0-5.4 2.7 2.7 0 0 0 0 5.4Z', 'M18 21.2a2.7 2.7 0 1 0 0-5.4 2.7 2.7 0 0 0 0 5.4Z', 'M8.4 10.7l7.2-4.1', 'M8.4 13.3l7.2 4.1'],
};

// Ikonka kvadrat ichida markazlanadi; chetidagi bo'sh joy oldingi chiziqli ikonkalar o'lchamiga moslaydi
const PAD = 0.1;

export default function Icon({ name, size, className = '' }) {
  if (LINE[name]) {
    return (
      <svg
        className={`ic ${size === 'sm' ? 'ic--sm' : ''} ${className}`}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {LINE[name].map((p) => <path key={p} d={p} />)}
      </svg>
    );
  }
  const def = I[name];
  if (!def) return null;
  const [w, h, , , d] = def.icon;
  const box = Math.max(w, h) * (1 + PAD * 2);
  const x = (w - box) / 2;
  const y = (h - box) / 2;
  return (
    <svg
      className={`ic ${size === 'sm' ? 'ic--sm' : ''} ${className}`}
      viewBox={`${x} ${y} ${box} ${box}`}
      fill="currentColor"
      aria-hidden="true"
    >
      {(Array.isArray(d) ? d : [d]).map((p) => <path key={p} d={p} />)}
    </svg>
  );
}
