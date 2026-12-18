import React from "react";
import styled from "styled-components";
import { Menu, PanelLeftClose } from "lucide-react";
import { COLORS } from "../../constants/colors";

const HeaderContainer = styled.div`
  height: 60px;
  display: flex;
  align-items: center;
  padding: 0 20px;
  background-color: transparent;
  color: ${COLORS.textDark};
  z-index: 10;
  position: relative;
`;

const HeaderTitleContainer = styled.div`
  position: relative;
  display: flex;
  align-items: center;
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
`;

const BetaBadge = styled.span`
  background-color: #f0f5ff;
  color: ${COLORS.inuBlue};
  border: 1px solid #d0deff;
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 6px;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
`;

const MenuButton = styled.button<{ $isSidebarOpen: boolean }>`
  background: none;
  border: none;
  cursor: pointer;
  color: ${COLORS.textDark};
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  box-sizing: border-box;

  // 전환 효과 설정 (사이드바 0.3s 애니메이션과 동기화)
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);

  // PC에서 사이드바가 열려있을 때 서서히 크기와 여백을 0으로 만들어 튀는 현상 방지
  width: ${(props) => (props.$isSidebarOpen ? "0px" : "36px")};
  height: ${(props) => (props.$isSidebarOpen ? "0px" : "36px")};
  padding: ${(props) => (props.$isSidebarOpen ? "0px" : "6px")};
  margin-right: ${(props) => (props.$isSidebarOpen ? "0px" : "10px")};
  opacity: ${(props) => (props.$isSidebarOpen ? 0 : 1)};
  pointer-events: ${(props) => (props.$isSidebarOpen ? "none" : "auto")};

  &:hover {
    background-color: rgba(0, 0, 0, 0.05);
  }

  @media (max-width: 768px) {
    // 모바일에서는 항상 일반 노출
    width: 36px;
    height: 36px;
    padding: 6px;
    margin-right: 10px;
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
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid #d0deff;
  background-color: #f0f5ff;
  color: ${COLORS.inuBlue};
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  max-width: 220px;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: background-color 0.15s ease;

  &:hover {
    background-color: #e4edff;
  }
`;

export const ChatHeader: React.FC<ChatHeaderProps> = ({
  isSidebarOpen,
  onToggleSidebar,
  isTesterMode = false,
  testerName = "",
  onOpenTesterModal,
}) => {
  return (
    <HeaderContainer>
      <MenuButton onClick={onToggleSidebar} $isSidebarOpen={isSidebarOpen}>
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
