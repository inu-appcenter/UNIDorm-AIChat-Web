import React, { useState } from "react";
import styled from "styled-components";
import { GlobalStyle } from "./styles/GlobalStyle";
import { useChat } from "./hooks/useChat";
import { Sidebar } from "./components/Sidebar/Sidebar";
import {
  AppContainer,
  Overlay,
  MainArea,
  AmbientOrb,
} from "./components/Layout/AppLayout";
import LoadingSpinner from "./components/Common/LoadingSpinner";
import { ChatHeader } from "./components/Chat/ChatHeader";
import { ChatArea } from "./components/Chat/ChatArea";
import { ChatMessage } from "./components/Chat/ChatMessage";
import { ChatInput } from "./components/Chat/ChatInput";
import { GuideScreen } from "./components/Chat/GuideScreen";
import { TesterNameModal } from "./components/Chat/TesterNameModal";
import { COLORS } from "./constants/colors";
import ellipse2 from "./assets/ellipse2.svg";

export default function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 768);
  const {
    activeService,
    isTesterMode,
    testerProfile,
    isTesterNameModalOpen,
    setIsTesterNameModalOpen,
    updateTesterName,
    rooms,
    currentRoom,
    currentRoomId,
    setCurrentRoomId,
    isLoading,
    isAuthenticated,
    loginStatus,
    handleRequiredLogin,
    createNewRoom,
    deleteRoom,
    updateRoomTitle,
    clearHistory,
    sendMessage,
    regenerateResponse,
    stopGeneration,
    chatAreaRef,
    selectedChatbotType,
    setSelectedChatbotType,
    sendFeedback,
    isFeedbackTooltipClosed,
    closeFeedbackTooltip,
  } = useChat();

  const handleSelectRoom = (id: string) => {
    setCurrentRoomId(id);
    if (window.innerWidth <= 768) setIsSidebarOpen(false);
  };

  const handleNewChat = () => {
    createNewRoom();
    if (window.innerWidth <= 768) setIsSidebarOpen(false);
  };

  const handleToggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const formatSeparatorDate = (timestamp?: number | Date) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    return date.toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      weekday: "long",
    });
  };

  const isDifferentDay = (idx: number) => {
    if (idx === 0) return true;
    const prev = currentRoom.messages[idx - 1].timestamp;
    const curr = currentRoom.messages[idx].timestamp;
    if (!prev || !curr) return false;

    const prevDate = new Date(prev).toDateString();
    const currDate = new Date(curr).toDateString();
    return prevDate !== currDate;
  };

  return (
    <>
      <GlobalStyle />
      <AppContainer>
        {loginStatus !== "idle" && (
          <LoadingSpinner
            overlay
            status={loginStatus as "loading" | "success"}
            message={
              loginStatus === "loading" ? "로그인 중입니다..." : "로그인 성공!"
            }
          />
        )}
        <Overlay
          $isOpen={isSidebarOpen}
          onClick={() => setIsSidebarOpen(false)}
        />

        <Sidebar
          isOpen={isSidebarOpen}
          rooms={rooms}
          currentRoomId={currentRoomId}
          onSelectRoom={handleSelectRoom}
          onNewChat={handleNewChat}
          onClearHistory={clearHistory}
          onDeleteRoom={deleteRoom}
          onUpdateRoomTitle={updateRoomTitle}
          onToggleSidebar={handleToggleSidebar}
        />

        <MainArea>
          <AmbientOrb src={ellipse2} alt="" />

          <ChatHeader
            isSidebarOpen={isSidebarOpen}
            onToggleSidebar={handleToggleSidebar}
            activeService={activeService}
            isTesterMode={isTesterMode}
            testerName={testerProfile?.name}
            onOpenTesterModal={() => setIsTesterNameModalOpen(true)}
          />

          <ChatArea ref={chatAreaRef}>
            {currentRoom.messages.length === 0 ? (
              <GuideScreen
                onSelectGuide={(msg) => sendMessage(msg)}
                isAuthenticated={isAuthenticated}
                onRequiredLogin={handleRequiredLogin}
                activeService={currentRoom.service || activeService}
              />
            ) : (
              <>
                {(() => {
                  const lastAiIndex = [...currentRoom.messages]
                    .map((m, i) => ({ role: m.role, i }))
                    .filter((m) => m.role === "ai" || m.role === "assistant")
                    .pop()?.i;

                  return currentRoom.messages.map((msg, index) => (
                    <React.Fragment key={index}>
                      {isDifferentDay(index) && (
                        <DateSeparatorContainer>
                          <DateLine />
                          <DateText>
                            {formatSeparatorDate(msg.timestamp)}
                          </DateText>
                          <DateLine />
                        </DateSeparatorContainer>
                      )}
                      <ChatMessage
                        role={msg.role}
                        content={msg.content}
                        timestamp={msg.timestamp}
                        isError={msg.isError}
                        buttons={msg.buttons}
                        isLast={index === currentRoom.messages.length - 1}
                        serverMsgId={msg.messageId}
                        feedbackScore={msg.feedbackScore}
                        feedbackReason={msg.feedbackReason}
                        feedbackComment={msg.feedbackComment}
                        isTesterMode={isTesterMode}
                        onFeedback={async (score, reason, comment) => {
                          if (msg.messageId) {
                            const ok = await sendFeedback(
                              msg.id,
                              msg.messageId,
                              score,
                              reason,
                              comment,
                            );
                            closeFeedbackTooltip();
                            return ok;
                          }
                          return false;
                        }}
                        showTooltip={
                          !isFeedbackTooltipClosed &&
                          index === lastAiIndex &&
                          Boolean(msg.messageId) &&
                          !isLoading
                        }
                        onCloseTooltip={closeFeedbackTooltip}
                        onRetry={() =>
                          sendMessage(
                            currentRoom.messages[index - 1]?.content || "",
                            true,
                          )
                        }
                        onRegenerate={regenerateResponse}
                        isAuthenticated={isAuthenticated}
                        onRequiredLogin={handleRequiredLogin}
                      />
                    </React.Fragment>
                  ));
                })()}
                <Disclaimer>
                  챗불이는 AI이며, 인천대학교의 공식 답변이 아니에요.
                  <br />
                  실수할 수 있으니, 중요한 정보는 직접 확인하세요.
                </Disclaimer>
                <ScrollSpacer id="scroll-spacer" />
              </>
            )}
          </ChatArea>

          <ChatInput
            onSendMessage={(msg) => sendMessage(msg)}
            isLoading={isLoading}
            onStopGeneration={stopGeneration}
            selectedChatbotType={selectedChatbotType}
            onChatbotTypeChange={setSelectedChatbotType}
            isAuthenticated={isAuthenticated}
            onRequiredLogin={handleRequiredLogin}
          />
        </MainArea>
      </AppContainer>

      <TesterNameModal
        isOpen={isTesterMode && isTesterNameModalOpen}
        initialName={testerProfile?.name || ""}
        canDismiss={Boolean(testerProfile?.name?.trim())}
        onSubmit={updateTesterName}
        onClose={() => setIsTesterNameModalOpen(false)}
      />
    </>
  );
}

const Disclaimer = styled.div`
  font-size: 11px;
  color: ${COLORS.textMuted};
  //text-align: center;
  padding: 10px 0px;
  opacity: 0.7;
  line-height: 1.4;
  width: 100%;
  max-width: 800px;
  margin-top: -12px;
  margin-bottom: 24px;
  word-break: keep-all;
  overflow-wrap: anywhere;
`;

const ScrollSpacer = styled.div`
  height: 0px;
  width: 100%;
  pointer-events: none;
  flex-shrink: 0;
`;

const DateSeparatorContainer = styled.div`
  display: flex;
  align-items: center;
  width: 100%;
  max-width: 800px;
  margin: 12px 0;
`;

const DateLine = styled.div`
  flex: 1;
  height: 1px;
  background-color: #eeeeee;
`;

const DateText = styled.div`
  padding: 0 16px;
  font-size: 12px;
  font-weight: 600;
  color: #999999;
  background-color: transparent;
`;
