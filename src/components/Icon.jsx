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
  // Korrupsiya haqida xabar portali
  lock: ['M7 11V7.5a5 5 0 0 1 10 0V11', 'M5.5 11h13a1.5 1.5 0 0 1 1.5 1.5v7a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19.5v-7A1.5 1.5 0 0 1 5.5 11Z', 'M12 15v2.5'],
  key: ['M2.6 17.4A2 2 0 0 0 2 18.8V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.2a2 2 0 0 0 1.4-.6l.8-.8a6.5 6.5 0 1 0-4-4Z', 'M16.5 7.5h.01'],
  upload: ['M12 13v8', 'M4 14.9A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 2.5 8.2', 'M8 17l4-4 4 4'],
  copy: ['M10 8h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Z', 'M4 16a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2'],
  userCheck: ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z', 'M16 11l2 2 4-4'],
  incognito: ['M3 11h18', 'M5 11l1.6-5.2A2 2 0 0 1 8.5 4.4h7a2 2 0 0 1 1.9 1.4L19 11', 'M7 20a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z', 'M17 20a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z', 'M10 17a2.5 2.5 0 0 1 4 0'],
  hourglass: ['M5 22h14', 'M5 2h14', 'M17 22v-4.2a2 2 0 0 0-.6-1.4L12 12l-4.4 4.4a2 2 0 0 0-.6 1.4V22', 'M7 2v4.2a2 2 0 0 0 .6 1.4L12 12l4.4-4.4a2 2 0 0 0 .6-1.4V2'],
  stamp: ['M5 22h14', 'M19.3 13.7a2.5 2.5 0 0 0-1.8-.7h-11A2.5 2.5 0 0 0 4 15.5V17a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1.5c0-.7-.3-1.3-.7-1.8Z', 'M14 13V8.5C14 7 15 7 15 5a3 3 0 0 0-6 0c0 2 1 2 1 3.5V13'],
  gavel: ['M14 13l-8.4 8.4a1 1 0 0 1-3-3L11 10', 'M16 16l6-6', 'M21.5 10.5l-8-8', 'M8 8l6-6', 'M8.5 7.5l8 8'],
  handshake: ['M11 17l2 2a1 1 0 1 0 3-3', 'M14 14l2.5 2.5a1 1 0 1 0 3-3l-3.9-3.9a3 3 0 0 0-4.2 0l-.9.9a1 1 0 1 1-3-3l2.8-2.8a5.8 5.8 0 0 1 7.1-.9l.5.3a2 2 0 0 0 1.5.2L21 4', 'M21 3l1 11h-2', 'M3 3L2 14l6.5 6.5a1 1 0 1 0 3-3', 'M3 4h8'],
  banknote: ['M4 6h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z', 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z', 'M6 12h.01', 'M18 12h.01'],
  fileCheck: ['M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z', 'M14 2v4a2 2 0 0 0 2 2h4', 'M9 15l2 2 4-4'],
  trash: ['M3 6h18', 'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6', 'M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2', 'M10 11v6', 'M14 11v6'],
  arrowL: ['M19 12H5', 'M12 19l-7-7 7-7'],
  arrowR: ['M5 12h14', 'M12 5l7 7-7 7'],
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
