import React, { useState, useRef, useEffect } from "react";
import styled from "styled-components";
import {
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
  PanelLeftClose,
} from "lucide-react";
import type { ChatRoom } from "../../types/chat";
import AppCenterLogo from "../../assets/텍스트O_블랙.png";
import AppCenterLogoWhite from "../../assets/텍스트O_화이트.png";
import ChatbotLogo from "../../assets/chatbot-logo.svg";

const SidebarContainer = styled.aside<{ $isOpen: boolean }>`
  width: 280px;
  flex-shrink: 0;
  background-color: var(--bg-sidebar);
  backdrop-filter: blur(15px);
  -webkit-backdrop-filter: blur(15px);
  border-right: 1px solid var(--border-sidebar);
  display: flex;
  flex-direction: column;
  padding: calc(16px + env(safe-area-inset-top, 0px)) 8px
    calc(16px + env(safe-area-inset-bottom, 0px)) 8px;
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  z-index: 50;

  /* PC에서 닫혔을 때: 마진만 음수로 조절하여 메인 영역이 자연스럽게 확장되게 함 */
  ${(props) =>
    !props.$isOpen &&
    `
    margin-left: -280px;
    opacity: 0;
    pointer-events: none;
  `}

  @media (max-width: 768px) {
    position: absolute;
    height: 100%;
    margin-left: 0;
    background-color: var(--bg-sidebar-mobile);
    opacity: 1;
    pointer-events: ${(props) => (props.$isOpen ? "auto" : "none")};
    transform: translateX(${(props) => (props.$isOpen ? "0" : "-100%")});
    box-shadow: 2px 0 12px rgba(0, 0, 0, 0.08);
  }
`;

const SidebarHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  margin-bottom: 20px;
  padding: 0 4px;
`;

const SidebarBrand = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const BrandLogo = styled.img`
  width: 32px;
  height: 32px;
  object-fit: contain;
`;

const BrandName = styled.span`
  font-size: 16px;
  font-weight: 700;
  color: var(--text-primary);
  font-family:
    "Pretendard Variable",
    "Pretendard",
    -apple-system,
    sans-serif;
`;

const CollapseButton = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  padding: 6px;
  min-width: 32px;
  min-height: 32px;
  color: var(--text-muted);
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  transition: background-color 0.2s ease, color 0.2s ease;

  &:hover {
    color: var(--text-primary);
    background-color: var(--bg-hover);
  }

  @media (max-width: 768px) {
    min-width: 44px;
    min-height: 44px;
  }
`;

const NewChatButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 10px 8px;
  background-color: var(--bg-surface);
  color: var(--text-primary);
  border: 1px solid var(--border-sidebar);
  border-radius: 20px;
  cursor: pointer;
  font-size: 15px;
  font-weight: 600;
  transition: background-color 0.2s ease;
  margin-bottom: 25px;
  &:hover {
    background-color: var(--bg-hover);
  }
`;

const RoomList = styled.div`
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
  overscroll-behavior-y: contain;

  &::-webkit-scrollbar {
    width: 6px;
  }
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  &::-webkit-scrollbar-thumb {
    background-color: var(--scrollbar-thumb);
    border-radius: 9999px;
  }
  &::-webkit-scrollbar-thumb:hover {
    background-color: var(--scrollbar-thumb-hover);
  }

  @supports not selector(::-webkit-scrollbar) {
    scrollbar-width: thin;
    scrollbar-color: var(--scrollbar-thumb) transparent;
  }
`;

const RoomItem = styled.div<{ $isActive: boolean }>`
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border-radius: 16px;
  font-size: 14px;
  font-weight: ${(props) => (props.$isActive ? "600" : "500")};
  color: ${(props) => (props.$isActive ? "var(--accent-inu)" : "var(--text-muted)")};
  background-color: ${(props) =>
    props.$isActive ? "var(--bg-active-room)" : "transparent"};
  transition: background-color 0.2s ease;

  &:hover,
  &:focus-within {
    background-color: var(--bg-active-room);
    .room-actions {
      opacity: 1;
    }
  }
`;

const RoomSelectButton = styled.button`
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  background: none;
  border: none;
  padding: 6px 4px;
  margin: 0;
  font: inherit;
  color: inherit;
  text-align: left;
  cursor: pointer;
  border-radius: 10px;
`;

const RoomTitle = styled.span`
  flex: 1;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const RoomInput = styled.input`
  flex: 1;
  min-width: 0;
  border: none;
  background: transparent;
  font-size: 14px;
  font-family: inherit;
  color: var(--text-primary);
  border-bottom: 1px solid var(--accent-inu);
  padding: 6px 4px;
`;

const ActionButtons = styled.div`
  display: flex;
  align-items: center;
  gap: 2px;
  opacity: 0;
  flex-shrink: 0;
  transition: opacity 0.2s ease;

  /* 모바일에서는 항상 보이도록 */
  @media (max-width: 768px) {
    opacity: 1;
  }
`;

const IconButton = styled.button`
  background: none;
  border: none;
  padding: 6px;
  min-width: 28px;
  min-height: 28px;
  cursor: pointer;
  color: var(--text-muted);
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;

  &:hover {
    color: var(--text-primary);
    background-color: var(--bg-hover);
  }

  @media (max-width: 768px) {
    min-width: 36px;
    min-height: 36px;
  }
`;

const SidebarFooter = styled.div`
  margin-top: 12px;
`;

const ClearButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 12px;
  background: none;
  border: none;
  color: var(--text-danger);
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  border-radius: 12px;
  transition: background-color 0.2s ease;
  &:hover {
    background-color: var(--bg-danger-hover);
  }
`;

const LogoContainer = styled.a`
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 0 0 5px 0;
  opacity: 0.9;
  cursor: pointer;
  transition: opacity 0.2s ease;
  &:hover {
    opacity: 1;
  }
`;

const LogoImage = styled.img`
  width: 180px;
  height: auto;
  object-fit: contain;
`;

interface SidebarProps {
  isOpen: boolean;
  rooms: ChatRoom[];
  currentRoomId: string;
  onSelectRoom: (id: string) => void;
  onNewChat: () => void;
  onClearHistory: () => void;
  onDeleteRoom: (id: string) => void;
  onUpdateRoomTitle: (id: string, title: string) => void;
  onToggleSidebar: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  rooms,
  currentRoomId,
  onSelectRoom,
  onNewChat,
  onClearHistory,
  onDeleteRoom,
  onUpdateRoomTitle,
  onToggleSidebar,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingId && inputRef.current) {
      inputRef.current.focus();
    }
  }, [editingId]);

  const startEdit = (e: React.MouseEvent, id: string, currentTitle: string) => {
    e.stopPropagation();
    setEditingId(id);
    setEditTitle(currentTitle);
  };

  const saveEdit = (e: React.MouseEvent | React.KeyboardEvent, id: string) => {
    e.stopPropagation();
    if (editTitle.trim()) {
      onUpdateRoomTitle(id, editTitle);
    }
    setEditingId(null);
  };

  const cancelEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(null);
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (window.confirm("이 대화방을 삭제할까요?")) {
      onDeleteRoom(id);
    }
  };

  return (
    <SidebarContainer
      $isOpen={isOpen}
      aria-hidden={!isOpen}
      inert={!isOpen ? true : undefined}
    >
      <SidebarHeader>
        <SidebarBrand>
          <BrandLogo src={ChatbotLogo} alt="챗불이 로고" />
          <BrandName>챗불이</BrandName>
        </SidebarBrand>
        <CollapseButton
          type="button"
          onClick={onToggleSidebar}
          title="사이드바 닫기"
          aria-label="사이드바 닫기"
        >
          <PanelLeftClose size={20} />
        </CollapseButton>
      </SidebarHeader>

      <NewChatButton type="button" onClick={onNewChat}>
        <Plus size={18} />
        새로운 대화
      </NewChatButton>
      <RoomList>
        {rooms.map((room) => (
          <RoomItem key={room.id} $isActive={room.id === currentRoomId}>
            {editingId === room.id ? (
              <>
                <RoomInput
                  ref={inputRef}
                  value={editTitle}
                  aria-label="대화방 제목 수정"
                  onChange={(e) => setEditTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      saveEdit(e, room.id);
                    } else if (e.key === "Escape") {
                      e.stopPropagation();
                      setEditingId(null);
                    }
                  }}
                  onClick={(e) => e.stopPropagation()}
                />
                <IconButton
                  type="button"
                  onClick={(e) => saveEdit(e, room.id)}
                  aria-label="제목 저장"
                  title="제목 저장"
                >
                  <Check size={14} />
                </IconButton>
                <IconButton
                  type="button"
                  onClick={cancelEdit}
                  aria-label="수정 취소"
                  title="수정 취소"
                >
                  <X size={14} />
                </IconButton>
              </>
            ) : (
              <>
                <RoomSelectButton
                  type="button"
                  onClick={() => onSelectRoom(room.id)}
                  aria-current={room.id === currentRoomId ? "page" : undefined}
                >
                  <RoomTitle>{room.title}</RoomTitle>
                </RoomSelectButton>
                {room.messages.length > 0 && (
                  <ActionButtons className="room-actions">
                    <IconButton
                      type="button"
                      onClick={(e) => startEdit(e, room.id, room.title)}
                      aria-label="대화방 이름 수정"
                      title="대화방 이름 수정"
                    >
                      <Edit2 size={14} />
                    </IconButton>
                    <IconButton
                      type="button"
                      onClick={(e) => handleDelete(e, room.id)}
                      aria-label="대화방 삭제"
                      title="대화방 삭제"
                    >
                      <Trash2 size={14} color="var(--text-danger)" />
                    </IconButton>
                  </ActionButtons>
                )}
              </>
            )}
          </RoomItem>
        ))}
      </RoomList>
      <SidebarFooter>
        <ClearButton type="button" onClick={onClearHistory}>
          <Trash2 size={16} />
          모든 대화 내역 삭제
        </ClearButton>
        <LogoContainer
          href="https://home.inuappcenter.kr"
          target="_blank"
          rel="noopener noreferrer"
        >
          <picture>
            <source srcSet={AppCenterLogoWhite} media="(prefers-color-scheme: dark)" />
            <LogoImage src={AppCenterLogo} alt="App Center Logo" />
          </picture>
        </LogoContainer>
      </SidebarFooter>
    </SidebarContainer>
  );
};
