<div align="center">

<img src="public/chatbot-logo.svg" width="72" alt="챗불이 로고" />

# 챗불이 웹

인천대학교 기숙사 규정과 공지사항을 근거로 답하는 AI 챗봇의 채팅 화면입니다.<br />
유니돔(UNIDorm) 앱과 INTIP 앱 안에서 웹뷰로 열립니다.

![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite_7-646CFF?style=flat-square&logo=vite&logoColor=white)
![styled-components](https://img.shields.io/badge/styled--components-DB7093?style=flat-square&logo=styledcomponents&logoColor=white)

</div>

<br />

<table>
  <tr>
    <td align="center" width="33%"><img src="docs/images/guide-mobile.png" alt="첫 화면" /></td>
    <td align="center" width="33%"><img src="docs/images/answer-mobile.png" alt="답변 화면" /></td>
    <td align="center" width="33%"><img src="docs/images/sources-mobile.png" alt="출처와 피드백" /></td>
  </tr>
  <tr>
    <td align="center">추천 질문이 있는 첫 화면</td>
    <td align="center">규정을 정리해 답변</td>
    <td align="center">출처 링크 · 복사 · 다시 생성 · 피드백</td>
  </tr>
</table>

<img src="docs/images/guide-desktop.png" alt="PC 화면" />

## 소개

기숙사에 처음 들어온 학생은 벌점 기준, 룸메이트 신청, 택배 주소처럼 자잘한 것을 공지 게시판에서 일일이 찾아야 합니다. 챗불이는 이런 질문을 대화로 받아, 기숙사 규정집과 공지사항에서 찾은 내용으로 답하고 참고한 공지 링크를 함께 붙여 줍니다.

이 저장소는 그중 사용자가 보는 채팅 화면입니다. 답변 생성은 [AppCenter-AI-Server](https://github.com/inu-appcenter/AppCenter-AI-Server)가 맡습니다.

| 서비스 | 질문 범위 | 진입 경로 |
|---|---|---|
| 챗불이 in UNIDorm | 기숙사 생활, 입·퇴사, 벌점, 시설 | `?service=unidorm` |
| 챗불이 | 학사, 장학, 학과 연락처 | `?service=intip` (기본값) |

## 주요 기능

**답변 스트리밍**<br />
서버 응답을 `fetch` 스트림으로 받아 글자가 생성되는 대로 화면에 붙입니다. 마크다운 표·목록, 수식(KaTeX)까지 렌더링합니다.

**질문을 화면 위쪽에 고정**<br />
질문을 보내면 그 질문이 화면 맨 위로 올라가고, 아래 공간에 답변이 채워집니다. 답변이 길어져도 내가 무엇을 물었는지 보이도록, 스크롤 영역 끝에 높이를 계산한 여백을 넣어 맞춥니다.

**답변 속 바로가기 버튼**<br />
AI가 답변에 `[버튼: 기숙사 홈페이지]` 같은 토큰을 넣으면, 이를 기숙사 홈페이지·세미나실 예약·인천대 포털 같은 링크 버튼으로 바꿔 보여 줍니다.

**대화 관리**<br />
대화방은 브라우저에 저장되어 앱을 다시 열어도 남습니다. 서버에는 직전 3턴(메시지 6개)만 문맥으로 보냅니다. 답변 중지, 다시 생성, 복사, 좋아요/싫어요 피드백을 지원합니다.

**서버 지연 대응**<br />
502·503·504 응답이나 네트워크 오류는 한 번 자동으로 재시도합니다. 그래도 실패하면 상황에 맞는 안내 문구를 보여 줍니다.

## 동작 구조

```mermaid
flowchart LR
    A["유니돔 앱 / INTIP 앱<br/>(웹뷰)"] --> B["챗불이 웹<br/>React"]
    B -- "POST /{service}/chat<br/>질문 + 직전 3턴" --> C["AppCenter-AI-Server"]
    C -- "텍스트 스트림" --> B
    B -- "POST /{service}/feedback" --> C
    C --> D[("기숙사 규정 ·<br/>공지사항 색인")]
```

## 프로젝트 구조

```
src
├── components
│   ├── Chat        # 헤더, 메시지 목록, 입력창, 첫 화면(GuideScreen)
│   ├── Sidebar     # 대화방 목록
│   ├── Layout
│   └── Common      # 로딩, 툴팁
├── hooks/useChat.ts      # 대화방 상태, 스트리밍, 재시도, 피드백
├── utils/chatButtons.ts  # [버튼: ...] 토큰을 링크 버튼으로 변환
└── constants/api.ts      # 서비스별 API 경로
```

## 시작하기

Node.js 20 이상이 필요합니다.

```bash
npm install
npm run dev
```

`http://localhost:5173/?service=unidorm`으로 접속하면 기숙사 챗봇이 열립니다.

API 서버 주소는 기본으로 `https://ai-server.inuappcenter.kr`를 씁니다. 다른 서버에 붙이려면 `.env`에 지정합니다.

```bash
VITE_API_BASE_URL=http://localhost:18080
```

| 명령어 | 설명 |
|---|---|
| `npm run dev` | 개발 서버 |
| `npm run build` | 타입 검사 후 프로덕션 빌드 |
| `npm run lint` | ESLint |

## 관련 저장소

| 저장소 | 역할 |
|---|---|
| [AppCenter-AI-Server](https://github.com/inu-appcenter/AppCenter-AI-Server) | 검색, 답변 생성, 피드백 저장 |
| [UNIDorm-AIChat-Admin-Console](https://github.com/inu-appcenter/UNIDorm-AIChat-Admin-Console) | 지식 문서, 프롬프트, 답변 품질 평가를 관리하는 운영 콘솔 |

<br />

<div align="center">
  <sub>인천대학교 앱센터 · <a href="https://github.com/inu-appcenter">inu-appcenter</a></sub>
</div>
