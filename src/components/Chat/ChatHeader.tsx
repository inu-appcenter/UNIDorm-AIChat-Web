import React from "react";
import styled from "styled-components";
import { Menu, PanelLeftClose } from "lucide-react";

const HeaderContainer = styled.header`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  min-height: calc(60px + env(safe-area-inset-top, 0px));
  display: flex;
  align-items: center;
  gap: 8px;
  padding: calc(8px + env(safe-area-inset-top, 0px)) 16px 8px 16px;
  background-color: transparent;
  color: var(--text-primary);
  z-index: 10;
  pointer-events: none;
`;

const HeaderPill = styled.div<{ $hasMenu: boolean }>`
  display: inline-flex;
  align-items: center;
  height: 44px;
  padding: ${(props) => (props.$hasMenu ? "0 14px 0 6px" : "0 16px")};
  border-radius: 999px;
  background-color: var(--bg-header-pill);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1px solid var(--border-header-pill);
  box-shadow: var(--shadow-header-pill);
  flex-shrink: 0;
  pointer-events: auto;
  transition: padding 0.3s cubic-bezier(0.16, 1, 0.3, 1);

  @media (max-width: 768px) {
    padding: 0 14px 0 6px;
  }
`;

const HeaderTitle = styled.div`
  font-size: 16px;
  font-weight: 700;
  letter-spacing: -0.4px;
  display: flex;
  align-items: center;
  gap: 7px;
  user-select: none;
  padding: 0 2px;
  white-space: nowrap;
  flex-shrink: 0;
`;

const BetaBadge = styled.span`
  background-color: var(--bg-badge);
  color: var(--accent-inu);
  border: 1px solid var(--border-badge);
  font-size: 10.5px;
  font-weight: 600;
  padding: 2px 7px;
  border-radius: 999px;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

const MenuButton = styled.button<{ $isSidebarOpen: boolean }>`
  background: none;
  border: none;
  cursor: pointer;
  color: var(--text-primary);
  border-radius: 999px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  box-sizing: border-box;
  flex-shrink: 0;

  // 전환 효과 설정 (사이드바 0.3s 애니메이션과 동기화)
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);

  // PC에서 사이드바가 열려있을 때 서서히 크기와 여백을 0으로 만들어 튀는 현상 방지
  width: ${(props) => (props.$isSidebarOpen ? "0px" : "34px")};
  height: ${(props) => (props.$isSidebarOpen ? "0px" : "34px")};
  padding: ${(props) => (props.$isSidebarOpen ? "0px" : "6px")};
  margin-right: ${(props) => (props.$isSidebarOpen ? "0px" : "4px")};
  opacity: ${(props) => (props.$isSidebarOpen ? 0 : 1)};
  pointer-events: ${(props) => (props.$isSidebarOpen ? "none" : "auto")};

  &:hover {
    background-color: var(--bg-hover);
  }

  @media (max-width: 768px) {
    // 모바일에서는 44px 필 내부에 정렬
    width: 36px;
    height: 36px;
    padding: 6px;
    margin-right: 4px;
    opacity: 1;
    pointer-events: auto;
  }
`;

interface ChatHeaderProps {
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
  isTesterMode?: boolean;
  testerName?: string;
  onOpenTesterModal?: () => void;
}

const TesterBadgeButton = styled.button`
  margin-left: auto;
  min-width: 0;
  height: 40px;
  padding: 0 14px;
  border-radius: 999px;
  border: 1px solid var(--border-badge);
  background-color: var(--bg-badge);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  box-shadow: var(--shadow-header-pill);
  color: var(--accent-inu);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  pointer-events: auto;
  white-space: nowrap;
  max-width: 220px;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: background-color 0.15s ease;

  &:hover {
    background-color: var(--bg-badge-hover);
  }

  @media (max-width: 768px) {
    max-width: min(164px, calc(100vw - 205px));
    padding: 0 12px;
  }
`;

export const ChatHeader: React.FC<ChatHeaderProps> = ({
  isSidebarOpen,
  onToggleSidebar,
  isTesterMode = false,
  testerName = "",
  onOpenTesterModal,
}) => {
  const sidebarActionLabel = isSidebarOpen ? "사이드바 닫기" : "사이드바 열기";

  return (
    <HeaderContainer>
      <HeaderPill $hasMenu={!isSidebarOpen}>
        <MenuButton
          type="button"
          onClick={onToggleSidebar}
          $isSidebarOpen={isSidebarOpen}
          aria-label={sidebarActionLabel}
          title={sidebarActionLabel}
        >
          {isSidebarOpen ? <PanelLeftClose size={20} /> : <Menu size={20} />}
        </MenuButton>

        <HeaderTitle>
          챗불이
          <BetaBadge>BETA</BetaBadge>
        </HeaderTitle>
      </HeaderPill>

      {isTesterMode && (
        <TesterBadgeButton
          type="button"
          onClick={onOpenTesterModal}
          title="테스터 이름 변경"
        >
          학사과 테스트 · {testerName || "이름 입력"}
        </TesterBadgeButton>
      )}
    </HeaderContainer>
  );
};
