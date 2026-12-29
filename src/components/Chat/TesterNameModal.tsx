import React, { useEffect, useRef, useState } from "react";
import styled from "styled-components";

interface TesterNameModalProps {
  isOpen: boolean;
  initialName: string;
  canDismiss: boolean;
  onSubmit: (name: string) => void;
  onClose: () => void;
}

const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  background-color: var(--overlay-scrim);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: calc(20px + env(safe-area-inset-top, 0px)) 20px
    calc(20px + env(safe-area-inset-bottom, 0px)) 20px;
  z-index: 1200;
`;

const ModalCard = styled.div`
  width: 100%;
  max-width: 400px;
  background-color: var(--bg-surface);
  color: var(--text-primary);
  border: 1px solid var(--border-default);
  border-radius: 20px;
  padding: 24px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.16);
`;

const Title = styled.h2`
  margin: 0 0 8px 0;
  font-size: 20px;
  font-weight: 700;
  color: var(--text-primary);
`;

const Description = styled.p`
  margin: 0 0 16px 0;
  font-size: 14px;
  line-height: 1.5;
  color: var(--text-muted);
  word-break: keep-all;
`;

const NameInput = styled.input`
  width: 100%;
  box-sizing: border-box;
  padding: 12px 14px;
  font-size: 15px;
  border-radius: 12px;
  border: 1px solid var(--border-input);
  background-color: var(--bg-surface-subtle);
  color: var(--text-primary);
  transition: border-color 0.15s ease, background-color 0.15s ease;

  &:focus {
    border-color: var(--accent-inu);
    background-color: var(--bg-surface);
  }
`;

const ErrorText = styled.div`
  margin-top: 8px;
  font-size: 13px;
  color: var(--text-error);
`;

const ButtonRow = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 20px;
`;

const SecondaryButton = styled.button`
  padding: 10px 16px;
  border-radius: 12px;
  border: 1px solid var(--border-default);
  background-color: var(--bg-surface);
  color: var(--text-muted);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    background-color: var(--bg-hover);
  }
`;

const PrimaryButton = styled.button`
  padding: 10px 18px;
  border-radius: 12px;
  border: none;
  background-color: var(--accent-inu);
  color: #ffffff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.15s ease, transform 0.1s ease;

  &:active {
    transform: scale(0.98);
  }

  &:disabled {
    background-color: var(--bg-disabled);
    color: var(--text-disabled);
    cursor: not-allowed;
  }
`;

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';

const TesterNameModalContent: React.FC<Omit<TesterNameModalProps, "isOpen">> = ({
  initialName,
  canDismiss,
  onSubmit,
  onClose,
}) => {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const modalCardRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    inputRef.current?.focus();
    const frameId = requestAnimationFrame(() => inputRef.current?.focus());

    return () => {
      cancelAnimationFrame(frameId);
      const prev = previousFocusRef.current;
      if (prev && typeof prev.focus === "function" && prev.isConnected) {
        requestAnimationFrame(() => prev.focus());
      }
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && canDismiss) {
        onClose();
        return;
      }

      if (e.key === "Tab" && modalCardRef.current) {
        const focusable = Array.from(
          modalCardRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).filter((el) => el.offsetParent !== null);

        if (focusable.length === 0) {
          e.preventDefault();
          return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (!active || !modalCardRef.current.contains(active)) {
          e.preventDefault();
          first.focus();
          return;
        }

        if (e.shiftKey && active === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [canDismiss, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("성함이나 별칭을 입력해 주세요.");
      return;
    }
    onSubmit(trimmed);
  };

  return (
    <Backdrop
      onClick={() => {
        if (canDismiss) onClose();
      }}
    >
      <ModalCard
        ref={modalCardRef}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tester-modal-title"
      >
        <Title id="tester-modal-title">학사과 테스트 모드</Title>
        <Description>
          대화 이력을 선생님별로 구분해 확인할 수 있도록 성함이나 별칭을 입력해 주세요.
        </Description>
        <form onSubmit={handleSubmit}>
          <NameInput
            ref={inputRef}
            type="text"
            maxLength={30}
            value={name}
            aria-label="테스터 성함 또는 별칭"
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError("");
            }}
            placeholder="예: 김OO 선생님, 학사과 홍길동"
          />
          {error && <ErrorText>{error}</ErrorText>}
          <ButtonRow>
            {canDismiss && (
              <SecondaryButton type="button" onClick={onClose}>
                취소
              </SecondaryButton>
            )}
            <PrimaryButton type="submit" disabled={!name.trim()}>
              {canDismiss ? "변경하기" : "테스트 시작하기"}
            </PrimaryButton>
          </ButtonRow>
        </form>
      </ModalCard>
    </Backdrop>
  );
};

export const TesterNameModal: React.FC<TesterNameModalProps> = (props) => {
  if (!props.isOpen) return null;
  return <TesterNameModalContent key={props.initialName} {...props} />;
};
