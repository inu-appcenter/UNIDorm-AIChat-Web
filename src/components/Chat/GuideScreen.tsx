import React, { useState, useEffect, useMemo } from "react";
import styled from "styled-components";
import { COLORS } from "../../constants/colors";
import ChatbotLogo from "../../assets/chatbot-logo.svg";

const GuideScreenContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  width: 100%;
  max-width: 800px;
  padding: 20px 0 40px;
  box-sizing: border-box;
  margin: 0;
  gap: 16px;
  z-index: 1;

  @media (max-height: 680px) {
    gap: 10px;
    padding: 10px 0 20px;
  }
`;

const LogoContainer = styled.div`
  width: 72px;
  height: 60.5px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-bottom: 4px;

  @media (max-height: 680px) {
    width: 56px;
    height: 47px;
    margin-bottom: 0px;
  }
`;

const LogoImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: contain;
  pointer-events: none;
`;

const TextBlock = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  font-family:
    "Pretendard",
    -apple-system,
    BlinkMacSystemFont,
    system-ui,
    Roboto,
    sans-serif;
  word-break: keep-all;
`;

const TitleText = styled.p`
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.5;
  color: #1c1e1e;
  text-align: center;
  white-space: pre-line;
`;

const SubtitleText = styled.p`
  margin: 12px 0 0 0;
  font-size: 14px;
  font-weight: 400;
  line-height: 1.5;
  color: #6f6f6f;
  text-align: center;
  white-space: pre-line;

  @media (max-height: 680px) {
    margin-top: 6px;
  }
`;

const ChipsContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: flex-start;
  gap: 10px;
  width: 100%;
  max-width: 520px;
  margin-top: 4px;
  box-sizing: border-box;

  @media (max-height: 680px) {
    gap: 8px;
    margin-top: 2px;
  }
`;

const GuideChip = styled.button`
  width: fit-content;
  max-width: 100%;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  text-align: left;
  background: rgba(225, 236, 255, 0.25);
  border: 1px solid ${COLORS.blue200};
  border-radius: 60px;
  padding: 11px 20px;
  color: ${COLORS.figmaBlue};
  font-family:
    "Pretendard",
    -apple-system,
    sans-serif;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.4;
  cursor: pointer;
  transition: all 0.2s ease;
  word-break: keep-all;
  box-sizing: border-box;

  @media (max-height: 680px) {
    padding: 9px 16px;
    font-size: 13.5px;
  }

  &:hover {
    background: rgba(225, 236, 255, 0.5);
    border-color: ${COLORS.figmaBlue};
    transform: translateY(-1px);
  }

  &:active {
    transform: translateY(0);
  }
`;

interface GuideScreenProps {
  onSelectGuide: (message: string) => void;
  isAuthenticated: boolean;
  onRequiredLogin: () => void;
  activeService: "unidorm" | "intip";
}

// 기숙사 전용 모드: 이관 FAQ 및 기숙사 공지 기반으로 검증된 15개 질문
const DORM_MESSAGES = [
  "기숙사 와이파이 비밀번호랑 공유기 위치 알려줘",
  "기숙사 벌점 상쇄 방법 알려줘",
  "기숙사 택배 받는 도로명 주소 뭐야?",
  "1기숙사 분리수거장 어디에 있어?",
  "기숙사 야간 출입 통제 시간 언제야?",
  "내 벌점 점수 어디서 확인해?",
  "배정받은 호실이랑 침대번호 어디서 확인해?",
  "기숙사 룸메이트 신청은 어떻게 해?",
  "입사 후 룸메이트나 호실 변경 가능해?",
  "기숙사 시설 고장 수리 신청 어떻게 해?",
  "기숙사 생활원 행정실·관리실 전화번호 알려줘",
  "기숙사 세미나실 예약 어떻게 해?",
  "중도 퇴사하면 잔여 기숙사비 환불 얼마나 걸려?",
  "기숙사 최신 공지사항 뭐 있어?",
  "기숙사 입사 오리엔테이션(OT) 안내 알려줘",
];

// 통합 챗불이(intip): 학생 수요 상위 5개 카테고리에서 1개씩 균형 노출 (총 25개)
const INTIP_MESSAGE_GROUPS: readonly (readonly string[])[] = [
  // 1. 장학·등록 (수요 1위)
  [
    "학점 2.50이면 국가장학금 받을 수 있어?",
    "휴학 후 등록금 환불은 어디서 신청해?",
    "등록금 분할납부 신청 가능해?",
    "포털에 환불·장학금 계좌 등록 어떻게 해?",
    "마일리지 장학금 신청 조건 알려줘",
  ],
  // 2. 수강·성적·휴복학 (수요 2·5·8위)
  [
    "동계 계절학기 일정이랑 신청 방법 알려줘",
    "결석 몇 번이면 자동으로 F 처리돼?",
    "군휴학 최대 인정 기간이 얼마나 돼?",
    "예비수강신청(장바구니) 제도가 뭐야?",
    "수강포기 조건이랑 신청 방법 알려줘",
  ],
  // 3. 졸업·전과·다전공 (수요 4·7위)
  [
    "수료와 졸업유예의 차이점을 알려줘",
    "영어 졸업인증 자격은 어떻게 취득해?",
    "전과 신청 자격 조건이 뭐야?",
    "부전공 다 못 채워도 주전공으로 졸업 돼?",
    "조기졸업 조건이랑 신청 시기 알려줘",
  ],
  // 4. 최신 공지·캠퍼스 생활
  [
    "최근 공지사항 뭐 있어?",
    "교내 분실물 어디서 보관해?",
    "강의실 냉난방 고장 어디에 문의해?",
    "학식 메뉴 어디서 확인해?",
    "교내외 봉사활동 실적 등록 어떻게 해?",
  ],
  // 5. 기숙사 생활 (UniDorm 통합 영역)
  [
    "기숙사 와이파이 비밀번호랑 공유기 위치 알려줘",
    "기숙사 벌점 상쇄 방법 알려줘",
    "기숙사 택배 받는 도로명 주소 뭐야?",
    "기숙사 야간 출입 통제 시간 언제야?",
    "기숙사 시설 고장 수리 신청 어떻게 해?",
  ],
];

function pickGuideMessages(service: "unidorm" | "intip"): string[] {
  if (service === "intip") {
    return INTIP_MESSAGE_GROUPS.map(
      (group) => group[Math.floor(Math.random() * group.length)],
    );
  }
  const pool = [...DORM_MESSAGES];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 5);
}

export const GuideScreen: React.FC<GuideScreenProps> = ({
  onSelectGuide,
  isAuthenticated,
  onRequiredLogin,
  activeService,
}) => {
  const [windowHeight, setWindowHeight] = useState(() =>
    typeof window !== "undefined" ? window.innerHeight : 800,
  );
  const [guideByService] = useState(() => ({
    intip: pickGuideMessages("intip"),
    unidorm: pickGuideMessages("unidorm"),
  }));

  useEffect(() => {
    const handleResize = () => setWindowHeight(window.innerHeight);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const visibleCount = useMemo(() => {
    if (windowHeight < 440) return 2;
    if (windowHeight < 530) return 3;
    if (windowHeight < 620) return 4;
    return 5;
  }, [windowHeight]);

  const visibleMessages = useMemo(() => {
    return guideByService[activeService].slice(0, visibleCount);
  }, [guideByService, activeService, visibleCount]);

  const handleClick = (message: string) => {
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
    onSelectGuide(message);
  };

  const getTitleText = () => {
    if (activeService === "intip") {
      return `안녕하세요!\n인천대학교 학사 AI 챗봇, 챗불이에요!`;
    } else if (activeService === "unidorm") {
      return `안녕하세요! 기숙사 생활을 더 편하게\n만들어줄 챗불이에요!`;
    }
    return `안녕하세요!\n인천대학교 학사 AI 챗봇, 챗불이에요!`;
  };

  const getSubtitleText = () => {
    if (activeService === "intip") {
      return `학사·장학·졸업 규정부터 최신 공지,\n기숙사 생활 정보까지 물어보세요.`;
    } else if (activeService === "unidorm") {
      return `기숙사 규정과 공지사항을\n바탕으로 안내해 드려요.`;
    }

    return `대학 규정과 공지사항을\n바탕으로 안내해 드려요.`;
  };

  return (
    <GuideScreenContainer>
      <LogoContainer>
        <LogoImage src={ChatbotLogo} alt="챗불이 로고" />
      </LogoContainer>
      <TextBlock>
        <TitleText>{getTitleText()}</TitleText>
        <SubtitleText>{getSubtitleText()}</SubtitleText>
      </TextBlock>
      <ChipsContainer>
        {visibleMessages.map((message, index) => (
          <GuideChip key={index} onClick={() => handleClick(message)}>
            {message}
          </GuideChip>
        ))}
      </ChipsContainer>
    </GuideScreenContainer>
  );
};
