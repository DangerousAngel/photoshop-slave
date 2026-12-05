import React from 'react';
import type { QuickRecipeDef } from './constants';

export const PsLogoMark: React.FC<{ size?: number }> = ({ size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" rx="6" fill="#0f172a" />
    <path
      d="M7 17V7h4c1.8 0 3 1.1 3 2.8s-1.2 2.9-3 2.9H9V17H7zm2-6h1.7c.8 0 1.3-.4 1.3-1.1s-.5-1.1-1.3-1.1H9V11z"
      fill="#38bdf8"
    />
    <path
      d="M14 17c1.5 0 2.8-.8 2.8-2.3 0-1.6-1.5-2-2.8-2.3-.9-.2-1.3-.4-1.3-.8 0-.4.4-.7 1.1-.7.7 0 1.4.3 1.8.6l.7-1.3c-.7-.5-1.6-.7-2.5-.7-1.6 0-2.7.9-2.7 2.3 0 1.5 1.4 1.9 2.7 2.2.9.2 1.4.5 1.4.9 0 .5-.5.8-1.3.8-.8 0-1.6-.3-2.1-.7l-.7 1.3c.7.5 1.7.7 2.6.7z"
      fill="#38bdf8"
    />
  </svg>
);

export const SettingsIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 0 1 0 4h-.09c-.66 0-1.25.4-1.51 1z" />
  </svg>
);

export const RefreshIcon: React.FC = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M13 8a5 5 0 1 1-1.4-3.4" />
    <path d="M13 2.8v2.8h-2.8" />
  </svg>
);

export const PlusIcon: React.FC = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
    <path d="M8 3v10M3 8h10" />
  </svg>
);

export const AttachIcon: React.FC = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M16.7 9.2l-6.8 6.8c-1.9 1.9-5 1.9-6.9 0s-1.9-5 0-6.9l6.8-6.8c1.3-1.3 3.3-1.3 4.6 0s1.3 3.3 0 4.6l-6.4 6.4c-.6.6-1.7.6-2.3 0s-.6-1.7 0-2.3l5.6-5.6" />
  </svg>
);

export const SendIcon: React.FC = () => (
  <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
    <path d="M1 9l16-8-4 16-4-6-8-2z" />
  </svg>
);

export const UndoIcon: React.FC = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 8a5 5 0 1 1 1.5 3.5" />
    <path d="M3 4v4h4" />
  </svg>
);

export const RedoIcon: React.FC = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M13 8a5 5 0 1 0-1.5 3.5" />
    <path d="M13 4v4h-4" />
  </svg>
);

export const TrashIcon: React.FC = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2.5 4.5h11M6 4.5V3h4v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5" />
  </svg>
);

export const EyeIcon: React.FC<{ off?: boolean }> = ({ off }) =>
  off ? (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );

export const UserIcon: React.FC = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
    <circle cx="8" cy="5" r="3" />
    <path d="M2.5 14c0-2.8 2.5-4.5 5.5-4.5s5.5 1.7 5.5 4.5" />
  </svg>
);

export const PlayIcon: React.FC = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
    <polygon points="4,3 13,8 4,13" />
  </svg>
);

export const SparkIcon: React.FC = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M8 1.5l1.6 4.2L14 7.3l-4.4 1.6L8 13.5l-1.6-4.6L2 7.3l4.4-1.6L8 1.5z" />
  </svg>
);

export const RecipeIcon: React.FC<{ kind: QuickRecipeDef['icon'] | 'text' }> = ({ kind }) => {
  switch (kind) {
    case 'scissors':
      return (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
          <circle cx="4" cy="4" r="2.3" />
          <circle cx="4" cy="12" r="2.3" />
          <path d="M6 5.5l8 7M6 10.5l8-7" />
        </svg>
      );
    case 'portrait':
      return (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
          <circle cx="8" cy="5" r="3" />
          <path d="M2.5 14c0-2.8 2.5-4.5 5.5-4.5s5.5 1.7 5.5 4.5" />
        </svg>
      );
    case 'layers':
      return (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M8 2L2 5.5L8 9L14 5.5L8 2Z" />
          <path d="M2 8.5L8 12L14 8.5" />
          <path d="M2 11.5L8 15L14 11.5" />
        </svg>
      );
    case 'globe':
      return (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
          <circle cx="8" cy="8" r="6" />
          <path d="M2 8h12M8 2c2 2 3 4 3 6s-1 4-3 6c-2-2-3-4-3-6s1-4 3-6z" />
        </svg>
      );
    case 'carousel':
      return (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
          <rect x="1.5" y="3" width="5.5" height="10" rx="1" />
          <rect x="9" y="3" width="5.5" height="10" rx="1" />
        </svg>
      );
    case 'dodge':
      return (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
          <circle cx="8" cy="8" r="4.5" />
          <path d="M8 1v2M8 13v2M1 8h2M13 8h2" />
        </svg>
      );
    case 'freq':
      return (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
          <path d="M2 5h12M2 11h12M5 2v6M11 8v6" />
        </svg>
      );
    case 'cinema':
      return (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
          <circle cx="8" cy="8" r="6" />
          <path d="M8 2a6 6 0 0 1 0 12V2z" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'teal':
      return (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
          <circle cx="6" cy="8" r="4" />
          <circle cx="10" cy="8" r="4" />
        </svg>
      );
    case 'bw':
      return (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
          <rect x="2" y="2" width="12" height="12" rx="3" />
          <path d="M2 14L14 2" />
        </svg>
      );
    case 'vintage':
      return (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
          <rect x="2" y="3" width="12" height="10" rx="2" />
          <circle cx="8" cy="8" r="2.2" />
        </svg>
      );
    case 'fade':
      return (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
          <rect x="2" y="2" width="12" height="12" rx="2" />
          <path d="M4 11h8M4 8h8" opacity="0.55" />
        </svg>
      );
    case 'watermark':
      return (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
          <circle cx="8" cy="8" r="6" />
          <path d="M6.5 6.8a2 2 0 1 1 0 2.4" />
        </svg>
      );
    case 'social':
      return (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
          <rect x="2" y="2" width="12" height="12" rx="3" />
          <circle cx="8" cy="8" r="3" />
        </svg>
      );
    case 'text':
      return (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
          <path d="M2 3h12M8 3v10M5 13h6" />
        </svg>
      );
  }
};
