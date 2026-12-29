import React from "react";
import styled from "styled-components";
import { Menu, PanelLeftClose } from "lucide-react";

const HeaderContainer = styled.header`
  min-height: calc(60px + env(safe-area-inset-top, 0px));
  display: flex;
  align-items: center;
  gap: 8px;
  padding: env(safe-area-inset-top, 0px) 16px 0 16px;
  background-color: var(--bg-header);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  color: var(--text-primary);
  z-index: 10;
  position: relative;
  flex-shrink: 0;
`;

const HeaderTitleContainer = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  flex-shrink: 0;
`;

const HeaderTitle = styled.div`
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -0.5px;
  display: flex;
  align-items: center;
  gap: 8px;
  user-select: none;
  padding: 6px 4px;
  white-space: nowrap;
  flex-shrink: 0;
`;

const BetaBadge = styled.span`
  background-color: var(--bg-badge);
  color: var(--accent-inu);
  border: 1px solid var(--border-badge);
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 6px;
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
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  box-sizing: border-box;
  flex-shrink: 0;

  // 전환 효과 설정 (사이드바 0.3s 애니메이션과 동기화)
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);

  // PC에서 사이드바가 열려있을 때 서서히 크기와 여백을 0으로 만들어 튀는 현상 방지
  width: ${(props) => (props.$isSidebarOpen ? "0px" : "40px")};
  height: ${(props) => (props.$isSidebarOpen ? "0px" : "40px")};
  padding: ${(props) => (props.$isSidebarOpen ? "0px" : "8px")};
  margin-right: ${(props) => (props.$isSidebarOpen ? "0px" : "2px")};
  opacity: ${(props) => (props.$isSidebarOpen ? 0 : 1)};
  pointer-events: ${(props) => (props.$isSidebarOpen ? "none" : "auto")};

  &:hover {
    background-color: var(--bg-hover);
  }

  @media (max-width: 768px) {
    // 모바일에서는 항상 일반 노출 및 최소 터치 영역 44px 확보
    width: 44px;
    height: 44px;
    padding: 10px;
    margin-right: 0px;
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
  min-height: 36px;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid var(--border-badge);
  background-color: var(--bg-badge);
  color: var(--accent-inu);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  max-width: 220px;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: background-color 0.15s ease;

  &:hover {
    background-color: var(--bg-badge-hover);
  }

  @media (max-width: 768px) {
    max-width: min(170px, calc(100vw - 195px));
    padding: 6px 10px;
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
      <MenuButton
        type="button"
        onClick={onToggleSidebar}
        $isSidebarOpen={isSidebarOpen}
        aria-label={sidebarActionLabel}
        title={sidebarActionLabel}
      >
        {isSidebarOpen ? <PanelLeftClose size={24} /> : <Menu size={24} />}
      </MenuButton>

      <HeaderTitleContainer>
        <HeaderTitle>
          챗불이
          <BetaBadge>BETA</BetaBadge>
        </HeaderTitle>
      </HeaderTitleContainer>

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
