// Font Awesome ikonkalari (Regular — mavjud bo'lsa, aks holda Solid / Brands), yumshoq shakllar
import {
  faEye, faCalendarDays, faPaperPlane, faFileLines, faClipboard, faRectangleList,
  faCircleQuestion, faComments, faCommentDots, faBuilding, faImage, faEyeSlash, faKeyboard, faHandPointer,
} from '@fortawesome/free-regular-svg-icons';
import {
  faLink, faArrowUpRightFromSquare, faEnvelope, faPhone, faMobileScreenButton, faShareNodes,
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
  share: faShareNodes,
  eye: faEye,
  volume: faVolumeHigh,
  clock: faClock,
  chevron: faAngleDown,
  chevronR: faAngleRight,
  menu: faBars,
  close: faXmark,
  search: faMagnifyingGlass,
  chat: faCommentDots,
  calendar: faCalendarDays,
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

// Ikonka kvadrat ichida markazlanadi; chetidagi bo'sh joy oldingi chiziqli ikonkalar o'lchamiga moslaydi
const PAD = 0.1;

export default function Icon({ name, size, className = '' }) {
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
