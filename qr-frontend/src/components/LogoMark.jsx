const LogoMark = ({ className = "h-9 w-9" }) => {
  return (
    <svg
      viewBox="0 0 40 40"
      className={className}
      role="img"
      aria-label="QR Manager"
    >
      <rect width="40" height="40" fill="#070b09" />
      <rect x="1.5" y="1.5" width="37" height="37" fill="none" stroke="#7dff72" strokeWidth="2" />
      <g fill="#7dff72">
        <rect x="7" y="7" width="10" height="10" />
        <rect x="23" y="7" width="10" height="10" />
        <rect x="7" y="23" width="10" height="10" />
        <rect x="23" y="23" width="4" height="4" />
        <rect x="29" y="23" width="4" height="4" />
        <rect x="23" y="29" width="4" height="4" />
        <rect x="29" y="29" width="4" height="4" />
      </g>
      <g fill="#070b09">
        <rect x="11" y="11" width="3" height="3" />
        <rect x="27" y="11" width="3" height="3" />
        <rect x="11" y="27" width="3" height="3" />
      </g>
    </svg>
  );
};

export default LogoMark;
