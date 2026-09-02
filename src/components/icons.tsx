import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement> & { size?: number };

function base({ size = 18, ...rest }: P) {
  return {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "square" as const,
    strokeLinejoin: "miter" as const,
    ...rest,
  };
}

export const IconBolt = (p: P) => (
  <svg {...base(p)}>
    <path d="M13 2 5 13h6l-1 9 9-12h-6l0-8Z" />
  </svg>
);

export const IconArrow = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 12h15M13 5.5 19.5 12 13 18.5" />
  </svg>
);

export const IconCopy = (p: P) => (
  <svg {...base(p)}>
    <rect x="8.5" y="8.5" width="12" height="12" />
    <path d="M15.5 8.5v-5h-12v12h5" />
  </svg>
);

export const IconCheck = (p: P) => (
  <svg {...base(p)}>
    <path d="m4 12.5 5.5 5.5L20 6.5" />
  </svg>
);

export const IconAndroid = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 16.5v-5a8 8 0 0 1 16 0v5H4Z" />
    <path d="M7.5 6.5 5.5 3.5M16.5 6.5l2-3M8.5 20.5v-4M15.5 20.5v-4" />
    <circle cx="9" cy="12.5" r="0.6" fill="currentColor" stroke="none" />
    <circle cx="15" cy="12.5" r="0.6" fill="currentColor" stroke="none" />
  </svg>
);

export const IconSignal = (p: P) => (
  <svg {...base(p)}>
    <path d="M3.5 20.5v-4M9 20.5v-8M14.5 20.5V7.5M20 20.5v-17" />
  </svg>
);

export const IconChat = (p: P) => (
  <svg {...base(p)}>
    <path d="M3.5 4.5h17v12h-10l-4.5 4v-4h-2.5v-12Z" />
    <path d="M7.5 9h9M7.5 12.5h5.5" />
  </svg>
);

export const IconFile = (p: P) => (
  <svg {...base(p)}>
    <path d="M5.5 3.5h9l4 4v13h-13v-17Z" />
    <path d="M14.5 3.5v4h4M8.5 13h7M8.5 16.5h5" />
  </svg>
);

export const IconClip = (p: P) => (
  <svg {...base(p)}>
    <rect x="5" y="5" width="14" height="16" />
    <path d="M9 5V3h6v2M9 10.5h6M9 14h6M9 17.5h3.5" />
  </svg>
);

export const IconPen = (p: P) => (
  <svg {...base(p)}>
    <path d="m14 4 6 6-9.5 9.5H5v-5.5L14 4Z" />
    <path d="m11.5 6.5 6 6" />
  </svg>
);

export const IconNodes = (p: P) => (
  <svg {...base(p)}>
    <rect x="2.5" y="8" width="8" height="8" />
    <rect x="13.5" y="8" width="8" height="8" />
    <path d="M10.5 12h3" strokeDasharray="2 2" />
  </svg>
);

export const IconX = (p: P) => (
  <svg {...base(p)}>
    <path d="m5 5 14 14M19 5 5 19" />
  </svg>
);

export const IconDownload = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 3.5v11M7 10l5 5 5-5M4.5 20.5h15" />
  </svg>
);

export const IconBuzz = (p: P) => (
  <svg {...base(p)}>
    <rect x="8.5" y="3.5" width="7" height="17" />
    <path d="M5 8c-1.2 2.6-1.2 5.4 0 8M19 8c1.2 2.6 1.2 5.4 0 8M2.5 9.5c-.8 1.6-.8 3.4 0 5M21.5 9.5c.8 1.6.8 3.4 0 5" />
  </svg>
);

export const IconRadar = (p: P) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="4.5" strokeDasharray="2 3" />
    <path d="M12 12 18 5.5" />
    <circle cx="12" cy="12" r="0.8" fill="currentColor" stroke="none" />
  </svg>
);

export const IconPlus = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 4.5v15M4.5 12h15" />
  </svg>
);

export const IconSend = (p: P) => (
  <svg {...base(p)}>
    <path d="M3.5 11 20.5 3.5 15 20.5l-3.5-7-8-2.5Z" />
    <path d="m11.5 13.5 4-4" />
  </svg>
);

export const IconTrash = (p: P) => (
  <svg {...base(p)}>
    <path d="M4.5 6.5h15M9.5 6.5v-2h5v2M6.5 6.5l1 14h9l1-14M10 10.5v6M14 10.5v6" />
  </svg>
);

export const IconGlobe = (p: P) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c-2.8 2.6-4 5.6-4 9s1.2 6.4 4 9c2.8-2.6 4-5.6 4-9s-1.2-6.4-4-9Z" />
  </svg>
);
