import styled from "styled-components";

export const ChatArea = styled.div`
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  overflow-anchor: none;
  padding: calc(64px + env(safe-area-inset-top, 0px)) 20px
    calc(var(--chat-input-height, 64px) + 44px + env(safe-area-inset-bottom, 0px))
    20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  z-index: 1;
  overscroll-behavior-y: contain;

  &::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  &::-webkit-scrollbar-thumb {
    background-color: var(--scrollbar-thumb);
    border-radius: 9999px;
    border: 2px solid transparent;
    background-clip: content-box;
  }
  &::-webkit-scrollbar-thumb:hover {
    background-color: var(--scrollbar-thumb-hover);
  }

  @supports not selector(::-webkit-scrollbar) {
    scrollbar-width: thin;
    scrollbar-color: var(--scrollbar-thumb) transparent;
  }
`;
