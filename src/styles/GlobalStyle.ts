import { createGlobalStyle } from "styled-components";

export const GlobalStyle = createGlobalStyle`
    :root {
        color-scheme: light;
        --bg-body: #f7f9fc;
        --bg-app-gradient: linear-gradient(163.11deg, rgb(240, 240, 255) 10.193%, rgb(253, 253, 255) 111.84%);
        --bg-header-pill: rgba(255, 255, 255, 0.72);
        --border-header-pill: rgba(0, 0, 0, 0.06);
        --shadow-header-pill: 0 2px 10px rgba(0, 0, 0, 0.05);
        --bg-surface: #ffffff;
        --bg-surface-subtle: #f9fafb;
        --bg-sidebar: rgba(255, 255, 255, 0.9);
        --bg-sidebar-mobile: #ffffff;
        --bg-hover: rgba(0, 0, 0, 0.05);
        --bg-active-room: #f0f4fa;
        --bg-input: linear-gradient(0deg, rgba(255, 255, 255, 0.85) 0%, rgba(253, 253, 253, 0.85) 81.73%, rgba(240, 242, 245, 0.85) 100%);
        --bg-badge: #f0f5ff;
        --bg-badge-hover: #e4edff;
        --bg-chip: rgba(225, 236, 255, 0.25);
        --bg-chip-hover: rgba(225, 236, 255, 0.5);
        --bg-code: rgba(0, 0, 0, 0.05);
        --bg-pre: #f8fafc;
        --bg-blockquote: rgba(0, 122, 255, 0.04);
        --bg-table-head: rgba(0, 122, 255, 0.08);
        --bg-table-stripe: rgba(0, 0, 0, 0.015);
        --bg-saved-feedback: #f2f4f6;
        --bg-error: #fff1f0;
        --bg-danger-hover: #fff1f0;
        --bg-disabled: #e5e8eb;
        --bg-send-disabled: #c4c4c6;
        --border-default: #e5e8eb;
        --border-input: #d9dee5;
        --border-sidebar: rgba(0, 0, 0, 0.08);
        --border-input-shell: rgba(255, 255, 255, 0.85);
        --border-badge: #d0deff;
        --border-code: #e2e8f0;
        --border-divider: #eeeeee;
        --border-error: #ffa39e;
        --text-primary: #111111;
        --text-heading: #1c1e1e;
        --text-secondary: #4a5568;
        --text-muted: #595959;
        --text-placeholder: #6b7280;
        --text-disabled: #8b95a1;
        --text-error: #cf1322;
        --text-danger: #d9363e;
        --accent-inu: #003e93;
        --accent-primary: #0958d9;
        --accent-primary-hover: #0056b3;
        --accent-link-user: #ffd700;
        --overlay-scrim: rgba(0, 0, 0, 0.45);
        --scrollbar-thumb: rgba(0, 0, 0, 0.2);
        --scrollbar-thumb-hover: rgba(0, 0, 0, 0.38);
    }

    @media (prefers-color-scheme: dark) {
        :root {
            color-scheme: dark;
            --bg-body: #0f1419;
            --bg-app-gradient: linear-gradient(163.11deg, #101622 10.193%, #0f1419 111.84%);
            --bg-header-pill: rgba(28, 35, 45, 0.72);
            --border-header-pill: rgba(255, 255, 255, 0.1);
            --shadow-header-pill: 0 2px 12px rgba(0, 0, 0, 0.28);
            --bg-surface: #161c24;
            --bg-surface-subtle: #1c232d;
            --bg-sidebar: rgba(22, 28, 36, 0.95);
            --bg-sidebar-mobile: #161c24;
            --bg-hover: rgba(255, 255, 255, 0.08);
            --bg-active-room: #1e2a3a;
            --bg-input: linear-gradient(0deg, rgba(28, 35, 45, 0.92) 0%, rgba(24, 30, 39, 0.92) 100%);
            --bg-badge: #1b2a44;
            --bg-badge-hover: #243757;
            --bg-chip: rgba(59, 130, 246, 0.14);
            --bg-chip-hover: rgba(59, 130, 246, 0.24);
            --bg-code: rgba(255, 255, 255, 0.09);
            --bg-pre: #131922;
            --bg-blockquote: rgba(96, 165, 250, 0.1);
            --bg-table-head: rgba(96, 165, 250, 0.14);
            --bg-table-stripe: rgba(255, 255, 255, 0.03);
            --bg-saved-feedback: #1f2833;
            --bg-error: #2c1518;
            --bg-danger-hover: rgba(248, 113, 113, 0.14);
            --bg-disabled: #2d3748;
            --bg-send-disabled: #3f4854;
            --border-default: #2d3748;
            --border-input: #374151;
            --border-sidebar: rgba(255, 255, 255, 0.1);
            --border-input-shell: rgba(255, 255, 255, 0.14);
            --border-badge: #2c4775;
            --border-code: #2d3748;
            --border-divider: #27303c;
            --border-error: #7f1d1d;
            --text-primary: #f3f4f6;
            --text-heading: #f9fafb;
            --text-secondary: #d1d5db;
            --text-muted: #b0b8c4;
            --text-placeholder: #9ca3af;
            --text-disabled: #6b7280;
            --text-error: #fca5a5;
            --text-danger: #f87171;
            --accent-inu: #60a5fa;
            --accent-primary: #3b82f6;
            --accent-primary-hover: #2563eb;
            --accent-link-user: #fde047;
            --overlay-scrim: rgba(0, 0, 0, 0.65);
            --scrollbar-thumb: rgba(255, 255, 255, 0.24);
            --scrollbar-thumb-hover: rgba(255, 255, 255, 0.42);
        }
    }

    html, body {
        margin: 0;
        padding: 0;
        width: 100%;
        height: 100%;
        background-color: var(--bg-body);
        color: var(--text-primary);
        /* overscroll-behavior-y: none; 를 제거하여 새로고침 제스처 허용 */
    }
    * {
        box-sizing: border-box;
        -webkit-tap-highlight-color: transparent;
    }
    body {
        font-family:
            "Pretendard Variable",
            "Pretendard",
            -apple-system,
            BlinkMacSystemFont,
            system-ui,
            Roboto,
            sans-serif;
    }
    input:focus,
    textarea:focus,
    input:focus-visible,
    textarea:focus-visible {
        outline: none;
    }
    button:focus:not(:focus-visible),
    a:focus:not(:focus-visible) {
        outline: none;
    }
    button:focus-visible,
    a:focus-visible {
        outline: 2px solid var(--accent-primary);
        outline-offset: 2px;
    }
    @keyframes fadeInWord {
        from {
            opacity: 0;
        }
        to {
            opacity: 1;
        }
    }

    .fade-in-word {
        display: inline;
        animation: fadeInWord 0.2s ease-out forwards;
    }

    @media (prefers-reduced-motion: reduce) {
        *,
        *::before,
        *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
            scroll-behavior: auto !important;
        }
    }
`;
