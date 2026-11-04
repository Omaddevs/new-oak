import { ORG } from '../data/content';
import SmartLink from './SmartLink';

export default function Brand({ className = '' }) {
  return (
    <SmartLink href="/" className={`brand ${className}`}>
      <img src="/logo.gif" alt="OAK gerbi" className="brand__logo" />
      <span className="brand__text">
        {ORG.line1}<br />{ORG.line2}<br />{ORG.line3}<br />{ORG.line4}
      </span>
    </SmartLink>
  );
}
