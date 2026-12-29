import React, { useState, useRef } from "react";
import styled from "styled-components";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkBreaks from "remark-breaks";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import {
  Copy,
  Check,
  RefreshCw,
  ExternalLink,
  ThumbsUp,
  ThumbsDown,
} from "lucide-react";
import LoadingAnimation from "../../assets/횃불이ai로딩애니메이션.gif";
import { COLORS } from "../../constants/colors";
import type { ChatButton as ChatButtonType } from "../../types/chat";
import TooltipMessage from "../Common/TooltipMessage";
import {
  splitContentByButtonPlaceholders,
  stripButtonPlaceholders,
} from "../../utils/chatButtons";

const MessageRow = styled.div<{ $isUser: boolean }>`
  width: 100%;
  max-width: 800px;
  min-width: 0;
  display: flex;
  justify-content: ${(props) => (props.$isUser ? "flex-end" : "flex-start")};
  margin-bottom: 24px;
  gap: 12px;
`;

const BubbleContainer = styled.div<{ $isUser: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: ${(props) => (props.$isUser ? "flex-end" : "flex-start")};
  max-width: ${(props) => (props.$isUser ? "80%" : "100%")};
  width: ${(props) => (props.$isUser ? "auto" : "100%")};
  min-width: 0;
`;

const MessageBubble = styled.div<{ $isUser: boolean; $isError?: boolean }>`
  padding: ${(props) => (props.$isUser ? "16px" : "8px 0px")};
  font-size: ${(props) => (props.$isUser ? "16px" : "15px")};
  line-height: ${(props) => (props.$isUser ? "22px" : "1.6")};
  font-weight: ${(props) => (props.$isUser ? "400" : "inherit")};
  min-width: 0;
  max-width: 100%;
  word-break: keep-all;
  overflow-wrap: anywhere;

  background-color: ${(props) => {
    if (props.$isError) return "var(--bg-error)";
    return props.$isUser ? "var(--accent-primary)" : "transparent";
  }};

  backdrop-filter: none;

  color: ${(props) => {
    if (props.$isError) return "var(--text-error)";
    return props.$isUser ? "#ffffff" : "var(--text-primary)";
  }};

  border: ${(props) => {
    if (props.$isError) return "1px solid var(--border-error)";
    return "none";
  }};

  box-shadow: none;

  border-radius: ${(props) => (props.$isUser ? "8px" : "0px")};

  /* Markdown Styles */
  p {
    margin: 0 0 8px 0;
  }
  p:last-child {
    margin: 0;
  }

  h1,
  h2,
  h3,
  h4,
  h5,
  h6 {
    margin: 14px 0 6px 0;
    font-weight: 700;
    line-height: 1.4;
    color: inherit;
    &:first-child {
      margin-top: 0;
    }
  }
  h1 {
    font-size: 1.25em;
  }
  h2 {
    font-size: 1.15em;
  }
  h3 {
    font-size: 1.05em;
  }
  h4,
  h5,
  h6 {
    font-size: 1em;
  }

  a {
    color: ${(props) =>
      props.$isUser ? "var(--accent-link-user)" : "var(--accent-inu)"};
    text-decoration: underline;
    font-weight: 500;
    word-break: break-all;
  }

  ul,
  ol {
    margin: 8px 0;
    padding-left: 22px;
  }
  li {
    margin-bottom: 4px;
  }
  li:last-child {
    margin-bottom: 0;
  }

  strong {
    font-weight: 700;
  }

  code {
    background-color: var(--bg-code);
    padding: 2px 6px;
    border-radius: 4px;
    font-family: monospace;
    font-size: 0.9em;
  }

  pre {
    background-color: var(--bg-pre);
    border: 1px solid var(--border-code);
    border-radius: 6px;
    padding: 10px 14px;
    max-width: 100%;
    overflow-x: auto;
    margin: 8px 0;

    code {
      background-color: transparent;
      padding: 0;
      border-radius: 0;
      font-size: 13px;
    }
  }

  blockquote {
    margin: 8px 0;
    padding: 6px 12px;
    border-left: 3.5px solid var(--accent-primary);
    background-color: var(--bg-blockquote);
    border-radius: 0 6px 6px 0;
    color: var(--text-secondary);

    p {
      margin: 0;
    }
  }

  hr {
    border: none;
    border-top: 1px solid var(--border-code);
    margin: 14px 0;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    margin: 10px 0;
    font-size: 13.5px;
    text-align: left;
  }

  th {
    background-color: var(--bg-table-head);
    color: var(--text-primary);
    font-weight: 600;
    padding: 8px 12px;
    border: 1px solid var(--border-code);
  }

  td {
    padding: 8px 12px;
    border: 1px solid var(--border-code);
  }

  tr:nth-child(even) td {
    background-color: var(--bg-table-stripe);
  }

  input[type="checkbox"] {
    margin-right: 6px;
    vertical-align: middle;
  }

  /* KaTeX Math Styles */
  .katex-display {
    max-width: 100%;
    overflow-x: auto;
    overflow-y: hidden;
    padding: 8px 0;
    margin: 8px 0;
  }

  .katex {
    display: inline-block;
    max-width: 100%;
    overflow-x: auto;
    overflow-y: hidden;
    vertical-align: middle;
    padding: 2px 0;
    font-size: 1.05em;
    text-rendering: auto;
  }
`;

const MessageFooter = styled.div<{ $isUser: boolean }>`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 6px;
  font-size: 11px;
  color: var(--text-muted);
  flex-direction: ${(props) => (props.$isUser ? "row-reverse" : "row")};
`;

const ActionButton = styled.button`
  background: none;
  border: none;
  padding: 4px 8px;
  min-width: 28px;
  min-height: 28px;
  cursor: pointer;
  color: var(--text-muted);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  border-radius: 4px;
  font-size: 11px;
  transition: color 0.2s ease, background-color 0.2s ease;

  &:hover {
    color: var(--text-primary);
    background-color: var(--bg-hover);
  }

  @media (max-width: 768px) {
    min-width: 36px;
    min-height: 36px;
  }
`;

const LoadingGif = styled.img`
  width: 48px;
  height: auto;
  display: block;
  margin-top: 4px;
`;

const ButtonContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 12px 0;
`;

const StyledButtonLink = styled.a<{ $primary?: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 20px;
  border-radius: 60px; /* Aligned to chip rounded design */
  font-size: 14px;
  font-weight: 600;
  text-decoration: none !important;
  transition: all 0.2s ease;
  cursor: pointer;

  background-color: ${(props) =>
    props.$primary ? "var(--accent-primary)" : "var(--bg-surface)"};
  color: ${(props) =>
    props.$primary ? "#ffffff" : "var(--accent-primary)"} !important;
  border: 1.5px solid var(--accent-primary);
  box-shadow: 0 2px 6px rgba(0, 122, 255, 0.08);

  &:hover {
    background-color: ${(props) =>
      props.$primary ? "var(--accent-primary-hover)" : "var(--bg-chip-hover)"};
    transform: translateY(-1.5px);
    box-shadow: 0 4px 12px rgba(0, 122, 255, 0.15);
  }

  &:active {
    transform: translateY(0);
  }

  svg {
    transition: transform 0.2s ease;
  }

  &:hover svg {
    transform: translateX(2px);
  }
`;

interface ChatMessageProps {
  role: "user" | "ai" | "assistant";
  content: string;
  timestamp?: number | Date;
  isError?: boolean;
  isComplete?: boolean;
  isLast?: boolean;
  onRetry?: () => void;
  onRegenerate?: () => void;
  buttons?: ChatButtonType[];
  isAuthenticated: boolean;
  onRequiredLogin: () => void;
  serverMsgId?: string;
  feedbackScore?: 1 | -1 | null;
  feedbackReason?: string | null;
  feedbackComment?: string | null;
  isTesterMode?: boolean;
  onFeedback?: (
    score: 1 | -1,
    reason?: string | null,
    comment?: string | null,
  ) => Promise<boolean> | void;
  showTooltip?: boolean;
  onCloseTooltip?: () => void;
}

const TESTER_FEEDBACK_REASONS = [
  "규정/사실 오류",
  "지난 학기(구버전) 정보",
  "핵심 내용 누락",
  "출처/링크 부적절",
  "표현 어색함",
] as const;

const InlineFeedbackPanel = styled.div`
  margin-top: 10px;
  padding: 14px 16px;
  border-radius: 14px;
  background-color: var(--bg-surface-subtle);
  border: 1px solid var(--border-default);
  width: 100%;
  box-sizing: border-box;
`;

const FeedbackPanelHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
`;

const ReasonChipGroup = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 10px;
`;

const ReasonChip = styled.button<{ $selected: boolean }>`
  padding: 5px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  border: 1px solid
    ${(props) => (props.$selected ? "var(--accent-inu)" : "var(--border-input)")};
  background-color: ${(props) =>
    props.$selected ? "var(--bg-badge)" : "var(--bg-surface)"};
  color: ${(props) =>
    props.$selected ? "var(--accent-inu)" : "var(--text-muted)"};
  transition: border-color 0.15s ease, background-color 0.15s ease;
`;

const FeedbackTextarea = styled.textarea`
  width: 100%;
  box-sizing: border-box;
  min-height: 64px;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid var(--border-input);
  background-color: var(--bg-surface);
  font-size: 13px;
  line-height: 1.45;
  color: var(--text-primary);
  resize: vertical;
  font-family: inherit;

  &:focus {
    border-color: var(--accent-inu);
  }
`;

const FeedbackPanelFooter = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 10px;
`;

const FeedbackStatusText = styled.span<{ $isError?: boolean }>`
  font-size: 12px;
  color: ${(props) => (props.$isError ? "var(--text-error)" : "#04b05c")};
`;

const FeedbackSubmitButton = styled.button`
  padding: 7px 14px;
  border-radius: 10px;
  border: none;
  background-color: var(--accent-inu);
  color: #ffffff;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;

  &:disabled {
    background-color: var(--bg-disabled);
    color: var(--text-disabled);
    cursor: not-allowed;
  }
`;

const SavedFeedbackSummary = styled.div`
  margin-top: 8px;
  padding: 8px 12px;
  border-radius: 10px;
  background-color: var(--bg-saved-feedback);
  font-size: 12px;
  color: var(--text-muted);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  word-break: keep-all;
  overflow-wrap: anywhere;
`;

/**
 * URL 끝에 붙은 문장 부호와 괄호, 따옴표를 분리하여 정제하는 함수
 */
const cleanUrl = (url: string) => {
  let end = url.length;
  while (end > 0 && /[.,!?;:\])"']/.test(url[end - 1])) {
    end--;
  }
  return {
    cleaned: url.substring(0, end),
    rest: url.substring(end),
  };
};

/**
 * 프로토콜(http/https)이 누락된 도메인 URL에 https:// 스킴을 추가하는 함수
 */
const ensureHttpScheme = (url: string) => {
  if (/^https?:\/\//i.test(url)) {
    return url;
  }
  return `https://${url}`;
};

/**
 * 마크다운 링크([label](url)), 일반 HTTP(S) URL, 스킴 없는 도메인 주소(portal.inu.ac.kr 등)를 구분하여 처리하는 정규표현식
 * Group 1, 2: [label](url)
 * Group 3: naked scheme url (https://...)
 * Group 4: naked domain url (portal.inu.ac.kr, www.inu.ac.kr 등)
 */
const COMBINED_LINK_REGEX =
  /\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s가-힣\]()<>"]+)|(?<![a-zA-Z0-9@/])((?:www\.[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*(?:\/[^\s가-힣\]()<>"]*)?|[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?\.(?:inu\.ac\.kr|ac\.kr|co\.kr|go\.kr|or\.kr|re\.kr|kr|com|org|net|edu|gov|io|ai|app|me|info|biz|site|xyz|dev|page|gle|gl)(?:\/[^\s가-힣\]()<>"]*)?))/g;

/**
 * AI 응답에서 자주 나오는 LaTeX 수학/화살표 기호 매핑
 */
const LATEX_SYMBOLS: Record<string, string> = {
  rightarrow: "→",
  to: "→",
  leftarrow: "←",
  gets: "←",
  leftrightarrow: "↔",
  Rightarrow: "⇒",
  Leftarrow: "⇐",
  Leftrightarrow: "⇔",
  pm: "±",
  times: "×",
  div: "÷",
  neq: "≠",
  ne: "≠",
  leq: "≤",
  le: "≤",
  geq: "≥",
  ge: "≥",
  approx: "≈",
  cdot: "·",
  bullet: "•",
  dots: "…",
  cdots: "⋯",
  infty: "∞",
  deg: "°",
};

/**
 * AI 응답 텍스트를 마크다운 엔진이 잘 해석할 수 있도록 전처리하는 함수
 */
const preprocessMarkdown = (rawText: string): string => {
  if (!rawText) return rawText;

  let text = rawText;

  // 0. URL이 비어 있는 출처 마크다운 링크 항목 제거 ([제목](), - [제목]() 등)
  text = text.replace(
    /^[ \t]*(?:[-*+]|\d+\.)?[ \t]*\[[^\]]*\]\(\s*\)[ \t]*\r?\n?/gm,
    "",
  );
  text = text.replace(/\[[^\]]*\]\(\s*\)/g, "");

  // 0-1. 출처에 '없음'으로만 표기된 경우 (동일 라인 또는 다음 라인) 해당 내용 및 헤더 제거
  text = text.replace(
    /(?:\r?\n|^)[ \t]*(?:#{1,6}\s*)?(?:\*{1,2})?\[?(?:출처|참고자료|참고\s*자료)\]?(?:\*{1,2})?:?[ \t]*(?:\(?\s*(?:없음|해당\s*없음|조문\s*없음|none|n\/a)\s*\)?)[ \t]*(?=\r?\n|$)/gi,
    "",
  );
  text = text.replace(
    /((?:\r?\n|^)[ \t]*(?:#{1,6}\s*)?(?:\*{1,2})?\[?(?:출처|참고자료|참고\s*자료)\]?(?:\*{1,2})?:?[ \t]*\r?\n)[ \t]*(?:[-*+]|\d+\.)?[ \t]*(?:\(?\s*(?:없음|해당\s*없음|조문\s*없음|none|n\/a)\s*\)?)[ \t]*(?=\r?\n|$)/gi,
    "$1",
  );

  // 0-2. 출처 항목이 모두 제거되어 빈 [출처] 헤더만 남은 경우 헤더 제거
  text = text.replace(
    /(?:\r?\n|^)[ \t]*(?:#{1,6}\s*)?(?:\*{1,2})?\[?(?:출처|참고자료|참고\s*자료)\]?(?:\*{1,2})?:?[ \t]*(?=\r?\n\s*(?:#{1,6}\s*|\*{1,2}\[?|$)|$)/gi,
    "",
  );

  // 1. LaTeX 기호 치환 ($\rightarrow$, $\to$, \rightarrow 등)
  text = text.replace(
    /\$(?:\\?([a-zA-Z]+))\$/g,
    (match, symbol) => LATEX_SYMBOLS[symbol] || match,
  );
  text = text.replace(
    /\\(rightarrow|to|leftarrow|gets|leftrightarrow|Rightarrow|Leftarrow|Leftrightarrow|pm|times|div|neq|ne|leq|le|geq|ge|approx|cdot|bullet|dots|cdots|infty|deg)\b/g,
    (match, symbol) => LATEX_SYMBOLS[symbol] || match,
  );

  // 2. '=== 섹션 제목 ===' 형태를 Setext 헤딩으로 오인하지 않도록 안전하게 변환
  text = text.replace(
    /^[ \t]*={3,}[ \t]*(.*?)[ \t]*={3,}[ \t]*$/gm,
    (_, inner) => {
      const trimmed = inner.trim();
      return trimmed ? `\n> **${trimmed}**\n` : "\n---\n";
    },
  );

  // 3. 단독 '===' 구분선이 앞 문장과 합쳐져 H1으로 변환되는 것 방지
  text = text.replace(/(.)\n(={3,}|-{3,})(\n|$)/g, "$1\n\n$2$3");

  // 4. URL/링크 정제
  text = text.replace(
    COMBINED_LINK_REGEX,
    (match, label, link, nakedScheme, nakedDomain) => {
      if (link) {
        const { cleaned, rest } = cleanUrl(link);
        return `[${label}](${ensureHttpScheme(cleaned)})${rest}`;
      } else if (nakedScheme) {
        const { cleaned, rest } = cleanUrl(nakedScheme);
        return `<${cleaned}>${rest}`;
      } else if (nakedDomain) {
        const { cleaned, rest } = cleanUrl(nakedDomain);
        return `[${cleaned}](${ensureHttpScheme(cleaned)})${rest}`;
      }
      return match;
    },
  );

  // 5. HTML 태그가 아닌 한글/일반 텍스트가 담긴 <식별자> 형태 이스케이프 (<학적변동관리> 등)
  text = text.replace(/<([^>/\s]+)>/g, (match, tag) => {
    // URL autolink거나 기본 허용 HTML 태그인 경우 유지
    if (/^https?:\/\//i.test(tag) || /^(br|b|i|u|strong|em|code|pre|p|span|div|table|th|td|tr|tbody|thead|ul|ol|li|hr|img|a)$/i.test(tag)) {
      return match;
    }
    return `&lt;${tag}&gt;`;
  });

  // 6. LaTeX 수식 오타 및 문법 보정
  // 6-1. |text{...} -> \text{...} (파이프 오타 보정)
  text = text.replace(/\|text\s*\{/g, "\\text{");
  // 6-2. \text { -> \text{ (공백 제거)
  text = text.replace(/\\text\s+\{/g, "\\text{");

  // 7. 마크다운 볼드(**) 내부의 따옴표나 괄호가 CommonMark flanking 규칙을 깨뜨리지 않도록 보정
  // 7-1. **'텍스트'**, **"텍스트"**, **(텍스트)** 등 양끝이 구두점으로 감싸진 경우 바깥으로 이동
  text = text.replace(
    /\*\*([`'""‘’“”([{<])([^*]+?)([`'""‘’“”)\]}>])\*\*/g,
    "$1**$2**$3",
  );
  // 7-2. **텍스트(부연)**조사 처럼 닫는 볼드 앞이 구두점이고 뒤에 한글/영문이 바로 붙어 right-flanking이 실패하는 경우 보정
  text = text.replace(
    /\*\*([^*]+?)([`'""‘’“”)\]}]+)\*\*([가-힣a-zA-Z0-9])/g,
    "**$1**$2$3",
  );
  // 7-3. 단어**'텍스트'** 처럼 여는 볼드 뒤가 구두점이고 앞이 한글/영문이라 left-flanking이 실패하는 경우 보정
  text = text.replace(
    /([가-힣a-zA-Z0-9])\*\*([`'""‘’“”([{<]+)([^*]+?)\*\*/g,
    "$1$2**$3**",
  );

  return text;
};

/**
 * 링크 텍스트가 URL 날것인 경우 "바로가기"로 대체하는 헬퍼 함수
 */
const renderLinkText = (children: React.ReactNode, href?: string) => {
  if (typeof children === "string") {
    const trimmed = children.trim();
    if (
      trimmed.startsWith("http://") ||
      trimmed.startsWith("https://") ||
      trimmed === href
    ) {
      return "바로가기";
    }
  }
  if (Array.isArray(children) && children.length === 1) {
    const firstChild = children[0];
    if (typeof firstChild === "string") {
      const trimmed = firstChild.trim();
      if (
        trimmed.startsWith("http://") ||
        trimmed.startsWith("https://") ||
        trimmed === href
      ) {
        return "바로가기";
      }
    }
  }
  return children;
};

/**
 * 텍스트 노드를 단어 단위로 쪼개어 페이드인 효과(fade-in-word class)를 적용하는 헬퍼 함수
 */
const wrapTextWithSpans = (children: React.ReactNode): React.ReactNode => {
  if (typeof children === "string") {
    if (!children) return children;
    const words = children.split(/(\s+)/);
    return words.map((word, i) => {
      if (word.trim() === "") {
        return <React.Fragment key={i}>{word}</React.Fragment>;
      }
      return (
        <span key={i} className="fade-in-word">
          {word}
        </span>
      );
    });
  }

  if (Array.isArray(children)) {
    return children.map((child, index) => (
      <React.Fragment key={index}>{wrapTextWithSpans(child)}</React.Fragment>
    ));
  }

  return children;
};

const streamingMarkdownComponents: Components = {
  p: ({ children }) => <p>{wrapTextWithSpans(children)}</p>,
  li: ({ children }) => <li>{wrapTextWithSpans(children)}</li>,
  strong: ({ children }) => <strong>{wrapTextWithSpans(children)}</strong>,
  em: ({ children }) => <em>{wrapTextWithSpans(children)}</em>,
  h1: ({ children }) => <h1>{wrapTextWithSpans(children)}</h1>,
  h2: ({ children }) => <h2>{wrapTextWithSpans(children)}</h2>,
  h3: ({ children }) => <h3>{wrapTextWithSpans(children)}</h3>,
  h4: ({ children }) => <h4>{wrapTextWithSpans(children)}</h4>,
  h5: ({ children }) => <h5>{wrapTextWithSpans(children)}</h5>,
  h6: ({ children }) => <h6>{wrapTextWithSpans(children)}</h6>,
  blockquote: ({ children }) => (
    <blockquote>{wrapTextWithSpans(children)}</blockquote>
  ),
  table: ({ node, children, ...props }) => {
    void node;
    return (
      <div
        style={{
          width: "100%",
          maxWidth: "100%",
          overflowX: "auto",
          margin: "8px 0",
        }}
      >
        <table {...props}>{children}</table>
      </div>
    );
  },
  a: ({ node, children, href, ...props }) => {
    void node;
    if (!href || !href.trim()) {
      return null;
    }
    return (
      <a {...props} href={href} target="_blank" rel="noopener noreferrer">
        {wrapTextWithSpans(renderLinkText(children, href))}
      </a>
    );
  },
};

const staticMarkdownComponents: Components = {
  table: ({ node, children, ...props }) => {
    void node;
    return (
      <div
        style={{
          width: "100%",
          maxWidth: "100%",
          overflowX: "auto",
          margin: "8px 0",
        }}
      >
        <table {...props}>{children}</table>
      </div>
    );
  },
  a: ({ node, children, href, ...props }) => {
    void node;
    if (!href || !href.trim()) {
      return null;
    }
    return (
      <a {...props} href={href} target="_blank" rel="noopener noreferrer">
        {renderLinkText(children, href)}
      </a>
    );
  },
};

export const ChatMessage: React.FC<ChatMessageProps> = ({
  role,
  content,
  timestamp,
  isError,
  isComplete = true,
  isLast,
  onRetry,
  onRegenerate,
  buttons,
  isAuthenticated,
  onRequiredLogin,
  serverMsgId,
  feedbackScore,
  feedbackReason,
  feedbackComment,
  isTesterMode = false,
  onFeedback,
  showTooltip,
  onCloseTooltip,
}) => {
  const isUser = role === "user";
  const isLoading = !isUser && content === "";
  const [copied, setCopied] = useState(false);
  const [isFeedbackPanelOpen, setIsFeedbackPanelOpen] = useState(false);
  const [draftScore, setDraftScore] = useState<1 | -1>(feedbackScore ?? -1);
  const [selectedReasons, setSelectedReasons] = useState<string[]>(() =>
    feedbackReason
      ? feedbackReason
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)
      : [],
  );
  const [draftComment, setDraftComment] = useState(feedbackComment ?? "");
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
  const [feedbackSubmitError, setFeedbackSubmitError] = useState("");
  const feedbackAnchorRef = useRef<HTMLDivElement>(null);

  const toggleReason = (reason: string) => {
    setSelectedReasons((prev) =>
      prev.includes(reason)
        ? prev.filter((item) => item !== reason)
        : [...prev, reason],
    );
  };

  const openFeedbackPanelWithScore = (score: 1 | -1) => {
    onCloseTooltip?.();
    setDraftScore(score);
    setFeedbackSubmitError("");
    setIsFeedbackPanelOpen(true);
  };

  const handleFeedbackSave = async () => {
    if (!onFeedback || isSubmittingFeedback) return;
    setIsSubmittingFeedback(true);
    setFeedbackSubmitError("");
    const reasonValue =
      selectedReasons.length > 0 ? selectedReasons.join(", ") : null;
    const commentValue = draftComment.trim() || null;

    const result = await onFeedback(draftScore, reasonValue, commentValue);
    setIsSubmittingFeedback(false);
    if (result === false) {
      setFeedbackSubmitError("저장에 실패했어요. 다시 시도해 주세요.");
      return;
    }
    setIsFeedbackPanelOpen(false);
  };
  const copyableContent = isUser
    ? stripButtonPlaceholders(content)
    : preprocessMarkdown(stripButtonPlaceholders(content));

  const formatTime = (ts?: number | Date) => {
    if (!ts) return "";
    const date = new Date(ts);
    return date.toLocaleTimeString("ko-KR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(copyableContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy", err);
    }
  };

  const handleAuthAction = (action: () => void) => {
    if (!isAuthenticated) {
      if (
        window.confirm(
          "로그인이 필요한 서비스입니다. 로그인 페이지로 이동할까요?",
        )
      ) {
        onRequiredLogin();
      }
      return;
    }
    action();
  };

  const renderContent = () => {
    if (isUser) {
      // 사용자 메시지는 마크다운을 적용하지 않고 텍스트로 처리하되 링크만 수동 연결
      const parts: (string | React.JSX.Element)[] = [];
      let lastIndex = 0;
      let match;
      const regex = new RegExp(COMBINED_LINK_REGEX);

      while ((match = regex.exec(content)) !== null) {
        parts.push(content.substring(lastIndex, match.index));
        const [, , link, nakedScheme, nakedDomain] = match;
        const targetUrl = link || nakedScheme || nakedDomain;
        const { cleaned, rest } = cleanUrl(targetUrl);

        parts.push(
          <a
            key={match.index}
            href={ensureHttpScheme(cleaned)}
            target="_blank"
            rel="noopener noreferrer"
          >
            {cleaned}
          </a>,
        );
        parts.push(rest);
        lastIndex = regex.lastIndex;
      }
      parts.push(content.substring(lastIndex));
      return parts;
    }

    const processed = preprocessMarkdown(content);
    const activeMarkdownComponents = isComplete
      ? staticMarkdownComponents
      : streamingMarkdownComponents;

    return (
      <ReactMarkdown
        remarkPlugins={[
          [remarkGfm, { singleTilde: false }],
          remarkBreaks,
          remarkMath,
        ]}
        rehypePlugins={[rehypeKatex]}
        components={activeMarkdownComponents}
      >
        {processed}
      </ReactMarkdown>
    );
  };

  const renderRichContent = () => {
    if (isUser || !buttons || buttons.length === 0) {
      return renderContent();
    }

    const activeMarkdownComponents = isComplete
      ? staticMarkdownComponents
      : streamingMarkdownComponents;

    const renderMarkdown = (value: string, key: React.Key) => {
      if (!value.trim()) return null;

      const processed = preprocessMarkdown(value);

      return (
        <ReactMarkdown
          key={key}
          remarkPlugins={[
            [remarkGfm, { singleTilde: false }],
            remarkBreaks,
            remarkMath,
          ]}
          rehypePlugins={[rehypeKatex]}
          components={activeMarkdownComponents}
        >
          {processed}
        </ReactMarkdown>
      );
    };

    const segments = splitContentByButtonPlaceholders(content);

    if (segments.length === 0) {
      return renderMarkdown(content, "content");
    }

    return segments.map((segment, index) => {
      if (segment.type === "text") {
        return renderMarkdown(segment.value, `text-${index}`);
      }

      const button = buttons[segment.index];
      if (!button) return null;

      return (
        <ButtonContainer key={`button-${index}`}>
          <StyledButtonLink
            href={button.url}
            target="_top"
            rel="noopener noreferrer"
            $primary={button.primary}
          >
            {button.label}
            <ExternalLink size={14} />
          </StyledButtonLink>
        </ButtonContainer>
      );
    });
  };

  return (
    <MessageRow
      $isUser={isUser}
      className={isUser ? "chat-message-user" : "chat-message-ai"}
    >
      {/*{!isUser && (*/}
      {/*  <Avatar $isUser={isUser}>*/}
      {/*    <Bot size={20} />*/}
      {/*  </Avatar>*/}
      {/*)}*/}

      <BubbleContainer $isUser={isUser}>
        <MessageBubble $isUser={isUser} $isError={isError}>
          {isLoading ? (
            <LoadingGif src={LoadingAnimation} alt="답변 생성 중..." />
          ) : (
            <>{renderRichContent()}</>
          )}
        </MessageBubble>

        {!isLoading && (timestamp || !isUser) && (
          <MessageFooter $isUser={isUser}>
            {timestamp && <span>{formatTime(timestamp)}</span>}

            {!isUser && !isError && content && isComplete && (
              <>
                <ActionButton type="button" onClick={handleCopy} title="답변 복사">
                  {copied ? (
                    <Check size={12} color="#52c41a" />
                  ) : (
                    <Copy size={12} />
                  )}
                  {copied ? "복사됨" : "복사"}
                </ActionButton>

                {isLast && onRegenerate && (
                  <ActionButton
                    type="button"
                    onClick={() => handleAuthAction(onRegenerate)}
                    title="다시 생성"
                  >
                    <RefreshCw size={12} /> 다시 생성
                  </ActionButton>
                )}

                {onFeedback && serverMsgId && (
                  <div
                    ref={feedbackAnchorRef}
                    style={{
                      display: "inline-flex",
                      gap: "4px",
                      position: "relative",
                      alignItems: "center",
                    }}
                  >
                    <ActionButton
                      type="button"
                      aria-label="좋아요"
                      onClick={() =>
                        handleAuthAction(() => {
                          onFeedback(
                            1,
                            feedbackReason ?? null,
                            feedbackComment ?? null,
                          );
                          if (isTesterMode) {
                            setDraftScore(1);
                          }
                        })
                      }
                      title="좋아요"
                      style={
                        feedbackScore === 1
                          ? { color: "var(--accent-inu)", fontWeight: 600 }
                          : undefined
                      }
                    >
                      <ThumbsUp
                        size={14}
                        color={feedbackScore === 1 ? "var(--accent-inu)" : undefined}
                      />
                    </ActionButton>
                    <ActionButton
                      type="button"
                      aria-label="싫어요"
                      onClick={() =>
                        handleAuthAction(() => {
                          onFeedback(
                            -1,
                            feedbackReason ?? null,
                            feedbackComment ?? null,
                          );
                          if (isTesterMode) {
                            openFeedbackPanelWithScore(-1);
                          }
                        })
                      }
                      title="싫어요"
                      style={
                        feedbackScore === -1
                          ? { color: "var(--text-error)", fontWeight: 600 }
                          : undefined
                      }
                    >
                      <ThumbsDown
                        size={14}
                        color={feedbackScore === -1 ? "var(--text-error)" : undefined}
                      />
                    </ActionButton>

                    {isTesterMode && (
                      <ActionButton
                        onClick={() =>
                          handleAuthAction(() => {
                            if (isFeedbackPanelOpen) {
                              setIsFeedbackPanelOpen(false);
                            } else {
                              openFeedbackPanelWithScore(feedbackScore ?? -1);
                            }
                          })
                        }
                        style={
                          isFeedbackPanelOpen || feedbackReason || feedbackComment
                            ? { color: COLORS.inuBlue, fontWeight: 600 }
                            : undefined
                        }
                      >
                        {feedbackReason || feedbackComment
                          ? "피드백 수정"
                          : "상세 피드백"}
                      </ActionButton>
                    )}

                    {showTooltip && onCloseTooltip && !isFeedbackPanelOpen && (
                      <TooltipMessage
                        message="챗불이가 더 똑똑해지도록\n도와주세요!"
                        onClose={onCloseTooltip}
                        position="bottom"
                        align="left"
                        anchorRef={feedbackAnchorRef}
                      />
                    )}
                  </div>
                )}
              </>
            )}

            {isError && onRetry && (
              <ActionButton
                type="button"
                onClick={() => handleAuthAction(onRetry)}
                style={{ color: "var(--text-error)" }}
              >
                <RefreshCw size={12} /> 재시도
              </ActionButton>
            )}
          </MessageFooter>
        )}

        {isTesterMode &&
          !isLoading &&
          !isUser &&
          !isError &&
          serverMsgId &&
          isFeedbackPanelOpen && (
            <InlineFeedbackPanel>
              <FeedbackPanelHeader>
                <span>답변 품질 피드백</span>
                <div style={{ display: "flex", gap: "6px" }}>
                  <ReasonChip
                    type="button"
                    $selected={draftScore === 1}
                    onClick={() => setDraftScore(1)}
                  >
                    정확함
                  </ReasonChip>
                  <ReasonChip
                    type="button"
                    $selected={draftScore === -1}
                    onClick={() => setDraftScore(-1)}
                  >
                    보완 필요
                  </ReasonChip>
                </div>
              </FeedbackPanelHeader>

              <ReasonChipGroup>
                {TESTER_FEEDBACK_REASONS.map((reason) => (
                  <ReasonChip
                    key={reason}
                    type="button"
                    $selected={selectedReasons.includes(reason)}
                    onClick={() => toggleReason(reason)}
                  >
                    {reason}
                  </ReasonChip>
                ))}
              </ReasonChipGroup>

              <FeedbackTextarea
                maxLength={1000}
                value={draftComment}
                onChange={(e) => setDraftComment(e.target.value)}
                placeholder="틀린 내용이나 실제 규정상 맞는 안내를 간단히 적어 주세요 (선택)"
              />

              <FeedbackPanelFooter>
                <div>
                  {feedbackSubmitError && (
                    <FeedbackStatusText $isError>
                      {feedbackSubmitError}
                    </FeedbackStatusText>
                  )}
                </div>
                <div style={{ display: "flex", gap: "8px" }}>
                  <ActionButton
                    type="button"
                    onClick={() => setIsFeedbackPanelOpen(false)}
                  >
                    닫기
                  </ActionButton>
                  <FeedbackSubmitButton
                    type="button"
                    disabled={isSubmittingFeedback}
                    onClick={handleFeedbackSave}
                  >
                    {isSubmittingFeedback ? "저장 중..." : "피드백 저장"}
                  </FeedbackSubmitButton>
                </div>
              </FeedbackPanelFooter>
            </InlineFeedbackPanel>
          )}

        {isTesterMode &&
          !isFeedbackPanelOpen &&
          (feedbackReason || feedbackComment) && (
            <SavedFeedbackSummary>
              <span>
                피드백 저장됨
                {feedbackReason ? ` · ${feedbackReason}` : ""}
                {feedbackComment ? ` — ${feedbackComment}` : ""}
              </span>
              <ActionButton
                type="button"
                onClick={() => openFeedbackPanelWithScore(feedbackScore ?? -1)}
              >
                수정
              </ActionButton>
            </SavedFeedbackSummary>
          )}
      </BubbleContainer>
    </MessageRow>
  );
};
