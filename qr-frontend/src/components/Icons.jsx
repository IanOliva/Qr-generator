const baseProps = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": "true",
};

export const SparklesIcon = ({ className = "h-4 w-4" }) => (
  <svg viewBox="0 0 24 24" className={className} {...baseProps}>
    <path d="M12 3l1.6 4.6L18 9.2l-4.4 1.6L12 15.4l-1.6-4.6L6 9.2l4.4-1.6L12 3z" />
    <path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z" />
    <path d="M5 14l.6 1.7L7.3 16.3l-1.7.6L5 18.6l-.6-1.7-1.7-.6 1.7-.6L5 14z" />
  </svg>
);

export const ArrowRightIcon = ({ className = "h-4 w-4" }) => (
  <svg viewBox="0 0 24 24" className={className} {...baseProps}>
    <path d="M5 12h14" />
    <path d="M13 6l6 6-6 6" />
  </svg>
);

export const CheckIcon = ({ className = "h-4 w-4" }) => (
  <svg viewBox="0 0 24 24" className={className} {...baseProps}>
    <path d="M5 12.5l4.2 4.2L19 7" />
  </svg>
);

export const ShieldCheckIcon = ({ className = "h-4 w-4" }) => (
  <svg viewBox="0 0 24 24" className={className} {...baseProps}>
    <path d="M12 3l7 3v5.2c0 4.4-2.9 8.2-7 9.8-4.1-1.6-7-5.4-7-9.8V6l7-3z" />
    <path d="M9 12.2l2.1 2.1L15.3 10" />
  </svg>
);

export const DownloadIcon = ({ className = "h-4 w-4" }) => (
  <svg viewBox="0 0 24 24" className={className} {...baseProps}>
    <path d="M12 4v11" />
    <path d="M7.5 10.5L12 15l4.5-4.5" />
    <path d="M5 19h14" />
  </svg>
);

export const SaveIcon = ({ className = "h-4 w-4" }) => (
  <svg viewBox="0 0 24 24" className={className} {...baseProps}>
    <path d="M6 4h12a1 1 0 011 1v15l-7-4-7 4V5a1 1 0 011-1z" />
  </svg>
);

export const CopyIcon = ({ className = "h-4 w-4" }) => (
  <svg viewBox="0 0 24 24" className={className} {...baseProps}>
    <rect x="8" y="8" width="11" height="11" rx="2" />
    <path d="M16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h2" />
  </svg>
);

export const MailIcon = ({ className = "h-4 w-4" }) => (
  <svg viewBox="0 0 24 24" className={className} {...baseProps}>
    <rect x="3" y="5" width="18" height="14" rx="3" />
    <path d="M4 7l8 6 8-6" />
  </svg>
);

export const LockIcon = ({ className = "h-4 w-4" }) => (
  <svg viewBox="0 0 24 24" className={className} {...baseProps}>
    <rect x="5" y="10" width="14" height="10" rx="2.5" />
    <path d="M8 10V7.5a4 4 0 018 0V10" />
    <path d="M12 14v2.5" />
  </svg>
);

export const UserIcon = ({ className = "h-4 w-4" }) => (
  <svg viewBox="0 0 24 24" className={className} {...baseProps}>
    <circle cx="12" cy="8" r="3.5" />
    <path d="M5 20c.7-3.4 3.4-5.3 7-5.3s6.3 1.9 7 5.3" />
  </svg>
);

export const EyeIcon = ({ className = "h-4 w-4" }) => (
  <svg viewBox="0 0 24 24" className={className} {...baseProps}>
    <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z" />
    <circle cx="12" cy="12" r="2.5" />
  </svg>
);

export const EyeOffIcon = ({ className = "h-4 w-4" }) => (
  <svg viewBox="0 0 24 24" className={className} {...baseProps}>
    <path d="M4 4l16 16" />
    <path d="M9.9 5.4A9.7 9.7 0 0112 5c6 0 9.5 7 9.5 7a16 16 0 01-3 3.8" />
    <path d="M6.3 7.1C3.9 8.8 2.5 12 2.5 12s3.5 7 9.5 7c1.5 0 2.8-.4 4-1" />
    <path d="M9.9 9.9a3 3 0 004.2 4.2" />
  </svg>
);

export const QrIcon = ({ className = "h-5 w-5" }) => (
  <svg viewBox="0 0 24 24" className={className} {...baseProps}>
    <rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.5" />
    <rect x="14" y="3.5" width="6.5" height="6.5" rx="1.5" />
    <rect x="3.5" y="14" width="6.5" height="6.5" rx="1.5" />
    <rect x="14" y="14" width="2.6" height="2.6" rx="0.6" />
    <rect x="18.4" y="14" width="2.6" height="2.6" rx="0.6" />
    <rect x="14" y="18.4" width="2.6" height="2.6" rx="0.6" />
    <rect x="18.4" y="18.4" width="2.6" height="2.6" rx="0.6" />
  </svg>
);

export const LinkIcon = ({ className = "h-5 w-5" }) => (
  <svg viewBox="0 0 24 24" className={className} {...baseProps}>
    <path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1.4 1.4" />
    <path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1.4-1.4" />
  </svg>
);

export const AlertIcon = ({ className = "h-4 w-4" }) => (
  <svg viewBox="0 0 24 24" className={className} {...baseProps}>
    <path d="M12 4l9 15.5H3L12 4z" />
    <path d="M12 9.5v4.2" />
    <path d="M12 16.6h.01" />
  </svg>
);

export const MenuIcon = ({ className = "h-5 w-5" }) => (
  <svg viewBox="0 0 24 24" className={className} {...baseProps}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
);

export const CloseIcon = ({ className = "h-5 w-5" }) => (
  <svg viewBox="0 0 24 24" className={className} {...baseProps}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

export const PlusIcon = ({ className = "h-4 w-4" }) => (
  <svg viewBox="0 0 24 24" className={className} {...baseProps}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);
