import { Link } from 'react-router-dom';

/**
 * Ichki sahifa ('/yangiliklar', '/#faq') bo'lsa React Router <Link>,
 * tashqi havola (https://oak.uz/...) bo'lsa oddiy <a>.
 */
export default function SmartLink({ href = '#', children, ...rest }) {
  const internal = href.startsWith('/') && !href.startsWith('//');
  if (internal) {
    return (
      <Link to={href} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} {...rest}>
      {children}
    </a>
  );
}
