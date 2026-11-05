import SmartLink from './SmartLink';
import { useA11y } from '../a11y/A11yProvider';

// dark — oq fonda (ichki sahifalar headeri) to'q matnli logo
export default function Brand({ className = '', dark = false }) {
  // Maxsus imkoniyatlar rang rejimida fon har doim och yoki qora — logo shunga moslanadi
  const color = useA11y()?.settings.color;
  if (color === 'contrast' || color === 'sepia') dark = true;
  else if (color === 'dark') dark = false;
  return (
    <SmartLink href="/" className={`brand ${className}`}>
      <img src={dark ? '/logo-full.png' : '/logo-full-light.png'} alt="OAK — Oliy attestatsiya komissiyasi" className="brand__logo" />
    </SmartLink>
  );
}
