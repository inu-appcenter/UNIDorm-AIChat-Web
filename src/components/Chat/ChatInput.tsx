import React, { useState, useRef, useEffect } from "react";
import styled from "styled-components";
import { ArrowRight, Square } from "lucide-react";
import { type ChatbotType } from "../../constants/api";

const InputWrapper = styled.div`
  position: absolute;
  bottom: max(20px, env(safe-area-inset-bottom));
  left: 50%;
  transform: translateX(-50%);
  width: calc(100% - 40px);
  max-width: 800px;
  z-index: 20;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const GlowContainer = styled.div<{ $isFocused: boolean; $isLoading: boolean }>`
  position: relative;
  border-radius: 24px;
  background: var(--bg-input);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  box-shadow: 0px 2px 10px 0px rgba(0, 0, 0, 0.1);
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
  border: 1px solid
    ${(props) =>
      props.$isFocused ? "var(--accent-primary)" : "var(--border-input-shell)"};
`;

const InputForm = styled.form`
  display: flex;
  align-items: center;
  background: transparent;
  border-radius: 24px;
  padding: 6px 8px 6px 20px;
  border: none;
  width: 100%;
  position: relative;
  z-index: 1;
  min-height: 53px;
  box-sizing: border-box;
`;

const TextInput = styled.textarea`
  flex: 1;
  border: none;
  background: transparent;
  padding: 0;
  font-size: 16px;
  font-weight: 500;
  resize: none;
  outline: none;
  max-height: 120px;
  font-family:
    "Pretendard Variable",
    "Pretendard",
    -apple-system,
    sans-serif;
  color: var(--text-heading);
  line-height: 1.4;
  margin-right: 10px;
  align-self: center;

  &::placeholder {
    color: var(--text-placeholder);
    font-weight: 500;
  }

  &::-webkit-scrollbar {
    width: 4px;
  }
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  &::-webkit-scrollbar-thumb {
    background-color: var(--scrollbar-thumb);
    border-radius: 9999px;
  }

  @supports not selector(::-webkit-scrollbar) {
    scrollbar-width: thin;
    scrollbar-color: var(--scrollbar-thumb) transparent;
  }
`;

const ActionButton = styled.button<{ $isActive: boolean; $isStop?: boolean }>`
  background-color: ${(props) => {
    if (props.$isStop) return "#ff4d4f";
    return props.$isActive ? "var(--accent-primary)" : "var(--bg-send-disabled)";
  }};
  color: #ffffff;
  border: none;
  border-radius: 60px;
  width: 42px;
  height: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: ${(props) =>
    props.$isActive || props.$isStop ? "pointer" : "default"};
  transition: all 0.2s ease;
  flex-shrink: 0;

  @media (max-width: 768px) {
    width: 44px;
    height: 44px;
  }

  box-shadow: ${(props) =>
    props.$isActive && !props.$isStop
      ? "0px 0px 10px 0px rgba(145, 206, 255, 0.6)"
      : "none"};

  &:hover {
    transform: ${(props) =>
      props.$isActive || props.$isStop ? "scale(1.04)" : "none"};
  }

  &:active {
    transform: scale(0.98);
  }
`;


interface ChatInputProps {
  onSendMessage: (text: string) => void;
  isLoading: boolean;
  onStopGeneration: () => void;
  selectedChatbotType: ChatbotType;
  onChatbotTypeChange: (type: ChatbotType) => void;
  isAuthenticated: boolean;
  onRequiredLogin: () => void;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  onSendMessage,
  isLoading,
  onStopGeneration,
  isAuthenticated,
  onRequiredLogin,
}) => {
  const [input, setInput] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // 입력창 높이 변화를 상위 컨테이너 CSS 변수에 반영해 ChatArea 하단 패딩과 동기화
  useEffect(() => {
    const wrapper = wrapperRef.current;
    const parent = wrapper?.parentElement;
    if (!wrapper || !parent) return;

    const syncHeight = () => {
      parent.style.setProperty("--chat-input-height", `${wrapper.offsetHeight}px`);
    };

    syncHeight();
    if (typeof ResizeObserver === "undefined") {
      return () => {
        parent.style.removeProperty("--chat-input-height");
      };
    }

    const observer = new ResizeObserver(syncHeight);
    observer.observe(wrapper);

    return () => {
      observer.disconnect();
      parent.style.removeProperty("--chat-input-height");
    };
  }, []);

  // 답변 생성 완료 또는 중단 시 포커스 해제
  useEffect(() => {
    if (!isLoading) {
      textareaRef.current?.blur();
    }
  }, [isLoading]);

  const handleInputResize = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!isAuthenticated) {
      onRequiredLogin();
      return;
    }
    if (isLoading) {
      onStopGeneration();
      return;
    }
    if (input.trim()) {
      onSendMessage(input);
      setInput("");
      setIsFocused(false);
      if (textareaRef.current) textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const placeholder = !isAuthenticated
    ? "여기를 눌러 로그인하세요"
    : isLoading
      ? "답변을 생성하고 있습니다..."
      : "궁금한 점을 물어보세요!";

  const actionLabel = !isAuthenticated
    ? "로그인"
    : isLoading
      ? "응답 중지"
      : "전송";

  return (
    <InputWrapper ref={wrapperRef}>
      <GlowContainer $isFocused={isFocused && !isLoading} $isLoading={isLoading}>
        <InputForm
          onSubmit={handleSubmit}
          onClick={!isAuthenticated ? onRequiredLogin : undefined}
          style={{ cursor: !isAuthenticated ? "pointer" : "default" }}
        >
          {!isAuthenticated ? (
            <div
              style={{
                flex: 1,
                padding: "10px 0",
                fontSize: "16px",
                fontWeight: 500,
                color: "var(--text-placeholder)",
                userSelect: "none",
              }}
            >
              {placeholder}
            </div>
          ) : (
            <TextInput
              ref={textareaRef}
              rows={1}
              value={input}
              aria-label="질문 입력"
              onChange={(e) => {
                setInput(e.target.value);
                handleInputResize();
              }}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              disabled={isLoading}
            />
          )}
          <ActionButton
            type="submit"
            $isActive={
              isAuthenticated && (input.trim().length > 0 || isLoading)
            }
            $isStop={isLoading}
            disabled={!isLoading && (!input.trim() || !isAuthenticated)}
            title={actionLabel}
            aria-label={actionLabel}
          >
            {isLoading ? (
              <Square size={16} fill="currentColor" />
            ) : (
              <ArrowRight size={20} strokeWidth={2.5} />
            )}
          </ActionButton>
        </InputForm>
      </GlowContainer>
    </InputWrapper>
  );
};

