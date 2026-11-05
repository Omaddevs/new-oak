import { Link } from 'react-router-dom';
import { isRoute, localHref } from '../lib/oakLinks';

/**
 * Ichki sahifa ('/yangiliklar', '/#faq', oak.uz/pages/N) bo'lsa React Router <Link>,
 * fayl yoki tashqi havola bo'lsa oddiy <a>.
 */
export default function SmartLink({ href = '#', children, ...rest }) {
  const to = localHref(href);
  if (isRoute(to)) {
    return (
      <Link to={to} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <a href={to} {...rest}>
      {children}
    </a>
  );
}
