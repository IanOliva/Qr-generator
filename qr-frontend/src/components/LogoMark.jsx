import { useId } from "react";

const LogoMark = ({ className = "h-9 w-9" }) => {
  const gradientId = useId();

  return (
    <svg
      viewBox="0 0 40 40"
      className={className}
      role="img"
      aria-label="QR Manager"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#67e8f9" />
          <stop offset="0.55" stopColor="#818cf8" />
          <stop offset="1" stopColor="#e879f9" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="12" fill={`url(#${gradientId})`} />
      <g fill="#071023">
        <rect x="8" y="8" width="10" height="10" rx="2.5" />
        <rect x="22" y="8" width="10" height="10" rx="2.5" />
        <rect x="8" y="22" width="10" height="10" rx="2.5" />
        <rect x="22" y="22" width="4" height="4" rx="1" />
        <rect x="28" y="22" width="4" height="4" rx="1" />
        <rect x="22" y="28" width="4" height="4" rx="1" />
        <rect x="28" y="28" width="4" height="4" rx="1" />
      </g>
      <g fill="#e0f7ff">
        <rect x="11.5" y="11.5" width="3" height="3" rx="0.8" />
        <rect x="25.5" y="11.5" width="3" height="3" rx="0.8" />
        <rect x="11.5" y="25.5" width="3" height="3" rx="0.8" />
      </g>
    </svg>
  );
};

export default LogoMark;
