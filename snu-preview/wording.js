// ko = 한국어, en = English
// 백틱(`) 사이의 문구만 수정하세요. Enter로 줄을 바꿀 수 있습니다.
// Edit the text between backticks (`). Press Enter for a line break.
// Ctrl+S로 저장한 뒤 미리보기를 새로고침하세요. Save with Ctrl+S, then refresh the preview.

const wording = {

  // 01   소개 / Introduction
  campus: {
    ko: `서울대학교`,
    en: `Seoul National University`
  },
  introduction: {
    ko: `OpenAI Student Collective는 OpenAI가 공식 지원하는 학생 커뮤니티로, 전 세계 8개국에 분포하고 있습니다.`,
    en: `OpenAI Student Collective is a student community officially supported by OpenAI, with chapters in eight countries.`
  },
  campusCalendars: {
    ko: `캠퍼스별 일정`,
    en: `Campus calendars`
  },
  globalCalendar: {
    ko: `글로벌 일정`,
    en: `Global calendar`
  },
  globeHint: {
    ko: `드래그하거나 방향키를 누르면 지구가 회전합니다. 두 손가락 또는 +, − 키로 확대하거나 축소할 수 있습니다. 한국을 확대하면 학교별 Luma 일정이 표시됩니다.`,
    en: `Drag or use arrow keys to rotate. Pinch or use + and − to zoom. Zoom in on Korea for individual campus calendars on Luma.`
  },
  zoomKorea: {
    ko: `한국 확대`,
    en: `Zoom to Korea`
  },
  zoomWorld: {
    ko: `전체 보기`,
    en: `World view`
  },
  zoomIn: {
    ko: `확대`,
    en: `Zoom in`
  },
  zoomOut: {
    ko: `축소`,
    en: `Zoom out`
  },
  findSchool: {
    ko: `학교 또는 국가 검색`,
    en: `Search by school or country`
  },
  allSchools: {
    ko: `모든 캠퍼스 보기`,
    en: `View all campuses`
  },
  noSchools: {
    ko: `검색 결과가 없습니다. 다른 학교명이나 국가로 검색할 수 있습니다.`,
    en: `No matches. Try another school or country.`
  },
  recapLink: {
    ko: `지난 학기 활동`,
    en: `Last semester’s activities`
  },
  guideLink: {
    ko: `프로그램 안내`,
    en: `Program guide`
  },

  // 02   미션과 비전 / Mission and vision
  missionLabel: {
    ko: `Our Mission`,
    en: `Our Mission`
  },
  missionHeadline: {
    ko: `전공과 경험에 관계없이 누구나 AI를 자신 있게`,
    en: `Every student can build confidence with AI.`
  },
  missionText: {
    ko: `다양한 전공의 학생들이 함께 배우고 실험합니다. AI를 처음 접하는 학생부터 여러 AI 도구에 익숙한 학생까지, 누구나 ChatGPT와 Codex로 자신의 아이디어를 현실로 구현할 수 있도록 돕습니다.`,
    en: `Students from different fields learn and experiment together. Whether you’re new to AI or already use a range of AI tools, we’ll help you bring your ideas to life with ChatGPT and Codex.`
  },
  visionLabel: {
    ko: `Our Vision`,
    en: `Our Vision`
  },
  visionHeadline: {
    ko: `학생들이 발견한 AI의 가능성을 세계와 나눕니다`,
    en: `Students shape how we learn and create with AI.`
  },
  visionText: {
    ko: `학생들은 AI로 배우고, 창작하고, 문제를 해결하는 새로운 방법을 찾습니다. 그 과정과 결과를 전 세계 학생들과 나누며 더 많은 사람이 자신의 아이디어를 시도할 수 있는 길을 엽니다.`,
    en: `We see students leading the way in finding new uses for AI in learning, creativity and problem-solving. By sharing their work with peers around the world, they give others a place to start.`
  },

  // 03   프로그램 / Program
  programLabel: {
    ko: `Program`,
    en: `Program`
  },
  programHeading: {
    ko: `한 학기 간의 프로그램`,
    en: `Programs throughout the semester`
  },
  workshopName: {
    ko: `워크숍`,
    en: `Workshops`
  },
  workshopText: {
    ko: `학생들이 새로운 AI 활용법을 배우고, 직접 만들어 볼 수 있는 아이디어를 탐색한 뒤, 공동 작업 세션에서 계속 발전시켜 나갈 프로젝트를 선택하는 행사입니다.`,
    en: `Students learn new ways to use AI, explore ideas for things they could make and choose a project to develop further during Studio Hours.`
  },
  studioName: {
    ko: `공동 작업 세션`,
    en: `Studio Hours`
  },
  studioText: {
    ko: `학생들이 각자의 프로젝트에 집중하고, 다른 학생들과 교류하며, 필요할 때 도움을 받을 수 있는 주간 공동 작업 세션입니다.`,
    en: `Each week, students set aside time to work on their own projects alongside peers, meet other students and get support when they need it.`
  },
  showcaseName: {
    ko: `쇼케이스`,
    en: `Showcases`
  },
  showcaseText: {
    ko: `학생들이 AI로 만든 결과물을 캠퍼스 전체와 함께 공유하고 축하하는 행사입니다.`,
    en: `Students share what they’ve built with AI and celebrate their work with the whole campus.`
  },
  viewActivity: {
    ko: `활동 기록 보기`,
    en: `View activity`
  },

  // 04   캠퍼스 리드 / Campus leads
  leadBadge: {
    ko: `캠퍼스 리드`,
    en: `Campus Lead`
  },
  leadsHeading: {
    ko: `서울대학교 캠퍼스 리드`,
    en: `Seoul National University Campus Leads`
  },
  leadsText: {
    ko: `OpenAI가 선발한 두 명의 캠퍼스 리드가 서울대학교에서 함께 프로그램을 운영합니다. 워크숍을 열고, 학생들의 프로젝트를 돕고, 학기 말 쇼케이스를 준비합니다.`,
    en: `OpenAI selected Seolynn Park and Taehyun Kim as Campus Leads at SNU. Together, they run workshops, support student projects and host the semester showcase.`
  },
  officialLink: {
    ko: `OpenAI 공식 프로그램 소개`,
    en: `About the program at OpenAI`
  },

  // 박서린 / Seolynn Park
  seolynnName: {
    ko: `박서린`,
    en: `Seolynn Park`
  },
  seolynnMajor: {
    ko: `영어영문학과`,
    en: `English Language and Literature`
  },
  seolynnBio: {
    ko: ``,
    en: ``
  },

  // 김태현 / Taehyun Kim
  taehyunName: {
    ko: `김태현`,
    en: `Taehyun Kim`
  },
  taehyunMajor: {
    ko: `전기·정보공학부 · 물리학 복수전공`,
    en: `Electrical and Computer Engineering · Physics`
  },
  taehyunBio: {
    ko: ``,
    en: ``
  },

  // 05   지난 학기 활동 / Semester recap
  recapLabel: {
    ko: `Semester Recap`,
    en: `Semester Recap`
  },
  semester: {
    ko: `2026년 2학기`,
    en: `Fall 2026`
  },
  returnLink: {
    ko: `소개로 돌아가기`,
    en: `Back to intro`
  },
  previous: {
    ko: `이전`,
    en: `Previous`
  },
  next: {
    ko: `다음`,
    en: `Next`
  },

  // 10.26   첫 웹앱 만들기
  firstAppPicker: {
    ko: `첫 웹앱 만들기`,
    en: `First web apps`
  },
  firstAppCategory: {
    ko: `Workshop 1`,
    en: `Workshop 1`
  },
  firstAppTitle: {
    ko: `첫 웹앱 만들기`,
    en: `Building our first web apps`
  },
  firstAppText: {
    ko: `인문·사회·공학 등 다양한 전공의 학생들이 동아리와 스터디에 필요한 웹앱을 만들었습니다. 코딩을 처음 접한 학생들도 직접 만든 화면을 동료들에게 소개했습니다.`,
    en: `Students from the humanities, social sciences and engineering built web apps for their clubs and study groups. Even first-time coders shared working prototypes with their peers.`
  },
  firstAppAlt: {
    ko: `첫 워크숍에서 노트북으로 웹앱을 만드는 학생들`,
    en: `Students building web apps on their laptops at the first workshop`
  },

  // 10.31   AX 해커톤
  hackathonPicker: {
    ko: `AX 해커톤`,
    en: `AX Hackathon`
  },
  hackathonCategory: {
    ko: `AX 해커톤`,
    en: `AX Hackathon`
  },
  hackathonTitle: {
    ko: `크라이치즈버거 AX 해커톤`,
    en: `Cry Cheese Burger AX Hackathon`
  },
  hackathonText: {
    ko: `서울대학교와 연세대학교 OpenAI Student Collective가 공동 주최한 해커톤입니다. 서울대 DWNC, 연세대 YBIGTA, 고려대 ITS 학생들이 팀을 이뤄 크라이치즈버거 매장의 업무를 개선할 AI 시제품을 만들고 발표했습니다.`,
    en: `The SNU and Yonsei OpenAI Student Collectives co-hosted this hackathon. Students from SNU’s DWNC, Yonsei’s YBIGTA and Korea University’s ITS teamed up to build and present AI prototypes for Cry Cheese Burger restaurants.`
  },
  hackathonAlt: {
    ko: `행사 현장에서 기념사진을 찍는 해커톤 참가자들`,
    en: `Hackathon participants holding the event banner`
  },

  // 11.02   웹사이트 공개
  launchPicker: {
    ko: `웹사이트 공개`,
    en: `Publishing a site`
  },
  launchCategory: {
    ko: `Workshop 2`,
    en: `Workshop 2`
  },
  launchTitle: {
    ko: `내 컴퓨터에서 공개 주소로`,
    en: `Publishing a website`
  },
  launchText: {
    ko: `첫 워크숍에서 만든 웹사이트를 다른 사람도 열 수 있도록 공개했습니다. 처음 참가한 학생들은 캠퍼스 모임 사이트를 수정해 각자의 주소로 공개했습니다.`,
    en: `Students published the websites they had built in the first workshop. First-time participants customized a campus meetup site and published it at their own URL.`
  },

  // 12.20   대학전쟁: AI Game Build
  battleCategory: {
    ko: `Workshop 4`,
    en: `Workshop 4`
  },
  battleTitle: {
    ko: `대학전쟁: AI Game Build`,
    en: `대학전쟁: AI Game Build`
  },
  battleText: {
    ko: `서울대학교에서 열린 하루 동안의 게임 개발 해커톤에 세 대학 학생 91명이 55개 팀으로 참여했습니다. 이번 학기 가장 큰 해커톤으로, 결선에 오른 다섯 팀이 무대에서 게임을 직접 시연했습니다.`,
    en: `At SNU, 91 students from three universities formed 55 teams for our largest hackathon of the semester. By the end of the day, five finalists were on stage demonstrating playable games.`
  },
  battleDetail: {
    ko: `서울대·고려대·이화여대 학생들은 개인 또는 최대 4인 팀으로 참가했습니다. ChatGPT로 게임 규칙을 구상하고 Codex로 구현한 뒤, 직접 플레이하며 난이도와 조작 방식을 다듬었습니다. 게임·AI 업계 실무자 약 30명이 멘토와 심사위원으로 참여했습니다.`,
    en: `Students from SNU, Korea University and Ewha worked solo or in teams of up to four. They planned the rules with ChatGPT, built features with Codex and playtested the controls and difficulty. About 30 professionals from the games and AI industries mentored teams and judged entries.`
  },
  battleAlt: {
    ko: `노트북으로 게임을 개발하는 참가자들`,
    en: `Teams building games on their laptops at SNU`
  },

  // 12.22   프로젝트 쇼케이스
  exhibitionPicker: {
    ko: `프로젝트 쇼케이스`,
    en: `Project showcase`
  },
  exhibitionCategory: {
    ko: `Showcase`,
    en: `Showcase`
  },
  exhibitionTitle: {
    ko: `서울대학교 AI 프로젝트 쇼케이스`,
    en: `Seoul National University AI Project Showcase`
  },
  exhibitionText: {
    ko: `서울대학교 32-1동 4층 해동홀에서 열린 학기 말 쇼케이스에 학생 110명이 참석했습니다. 다섯 팀이 ChatGPT와 Codex로 만든 프로젝트를 발표하고 직접 시연한 뒤 관객의 질문에 답했습니다.`,
    en: `110 students attended the semester showcase in Haedong Hall on the fourth floor of SNU Building 32-1. Five teams presented projects built with ChatGPT and Codex, gave live demos and answered questions from the audience.`
  },
  exhibitionDetail: {
    ko: `OpenAI Korea와 삼성전자 연사들이 강연했습니다. 학생들은 전시 부스에서 프로젝트를 소개하고 네트워킹 시간에 연사 및 다른 참가자들과 대화를 나눴습니다.`,
    en: `Speakers from OpenAI Korea and Samsung Electronics gave talks. Students hosted project booths and met speakers and fellow attendees during the networking session.`
  },

  projectName: {
    ko: `BULKER SUCKER 플레이`,
    en: `Play BULKER SUCKER`
  },

  firstAppDetail: {
    ko: `참가자들은 노트북에서 예제 앱을 실행한 뒤 Codex로 화면 구성과 문구를 바꿨습니다. 이어 로그인, 지도, 날씨 중 각자의 서비스에 필요한 기능을 연결했습니다.`,
    en: `Participants ran a starter app locally, used Codex to change its layout and copy, then added sign-in, maps or weather to suit their idea.`
  },

  weatherDetail: {
    ko: `기상청 공공 API에서 실시간 날씨 정보를 받아 웹앱 화면에 표시하는 과정을 시연했습니다.`,
    en: `A live demo showed how to bring current weather conditions from the Korea Meteorological Administration’s public API into a web app.`
  },

  orders: {
    ko: `판매량과 현재 재고, 입고 예정량을 바탕으로 발주량을 추천하고 담당자가 검토해 승인할 수 있도록 설계하는 과제였습니다.`,
    en: `The first challenge was to recommend order quantities using sales, stock levels and scheduled deliveries, then let staff review and approve each order.`
  },

  operations: {
    ko: `수기로 작성해 사진으로 전달하던 점검표를 디지털화하고, 점장과 관리자가 매장별 특이 사항과 후속 조치를 확인할 수 있도록 하는 과제였습니다.`,
    en: `The second challenge was to replace photos of handwritten checklists with a digital record that helps managers track issues and follow-up actions across stores.`
  },

  launchDetail: {
    ko: `사이트 파일을 Cloudflare에 배포해 공개 주소를 만들고, GitHub에 원본과 수정 이력을 저장했습니다.`,
    en: `Participants deployed their files to Cloudflare to get a public URL and used GitHub to keep the source files and a history of each change.`
  },

  previewDetail: {
    ko: `미리보기 주소에서 변경 사항을 확인한 뒤 정식 사이트에 반영했습니다. 오류가 생겼을 때 이전 버전으로 복구하는 과정도 실습했습니다.`,
    en: `Students checked changes at a preview URL before merging them into the live site. They also practiced restoring an earlier version when an update went wrong.`
  },

  battleHosts: {
    ko: `서울대학교 OpenAI Student Collective와 Codex Ambassador 공준호가 공동 주최했습니다. 이화여자대학교 학생들, 고려대학교 캠퍼스 리드, 서울대학교 창업 동아리 SNAAC이 함께 준비했습니다.`,
    en: `The SNU OpenAI Student Collective co-hosted the event with Codex Ambassador Junho Kong, working with Ewha Womans University students, Korea University Campus Leads and SNU’s entrepreneurship club SNAAC.`
  },

  finals: {
    ko: `각 팀이 제출한 3분 분량의 플레이 영상을 심사해 결선 진출팀을 선정했습니다. 결선에서는 열차를 배경으로 한 추리 게임과 몸동작으로 조작하는 게임 등 서로 다른 방식의 게임을 선보였습니다.`,
    en: `Judges selected finalists from three-minute gameplay videos. Live demos ranged from a mystery set on a train to a game controlled by body movements.`
  },

  battleGroup: {
    ko: `대학전쟁 참가자와 운영진의 단체 사진`,
    en: `Participants and organizers at the game hackathon`
  },

  battleOpen: {
    ko: `대학전쟁 개회식에서 진행자가 행사 안내를 하는 모습`,
    en: `An organizer introduces the hackathon on stage`
  },

  campusProject: {
    ko: `학교 공지 메일에서 행사 일시와 장소, 식사·간식 제공 정보를 AI로 추출해 하나의 달력에 모으는 서비스입니다. 참석자는 원하는 일정을 개인 캘린더에 저장할 수 있습니다.`,
    en: `This campus calendar uses AI to extract event dates, locations and free meal or snack offers from university emails. Students can save events to their own calendars.`
  },

  gameProject: {
    ko: `이틀 전 대학전쟁에서 시작한 3D 브라우저 게임입니다. Jihoo Kim과 Jin Oh Jeong 두 학생은 운동으로 강해지는 보디빌더와 피를 빨아 성장하는 모기의 대결을 ChatGPT로 구상했습니다. Codex로 기능을 구현한 뒤 두 역할을 직접 플레이하며 게임 규칙을 다듬었습니다.`,
    en: `Jihoo Kim and Jin Oh Jeong started this 3D browser game at the hackathon two days earlier. A bodybuilder grows stronger by exercising while a mosquito grows by drawing blood. The team developed the concept with ChatGPT, built playable features with Codex and refined the rules by playing both roles.`
  },

  showPhoto1: {
    ko: `해동홀에서 화상 강연을 듣는 학생들`,
    en: `Students watching a remote talk in Haedong Hall`
  },

  showPhoto2: {
    ko: `발표 화면을 바라보는 참석자들`,
    en: `Attendees following a presentation`
  },

  showPhoto3: {
    ko: `게임을 시연하는 발표팀과 관객`,
    en: `A team demonstrating its game to the audience`
  },

  showPhoto4: {
    ko: `학생들 앞에서 발표하는 연사`,
    en: `A speaker addressing students`
  },

  showPhoto5: {
    ko: `쇼케이스 프로그램 안내 화면과 객석`,
    en: `The showcase schedule on screen in Haedong Hall`
  },

  showPhoto6: {
    ko: `강연 중인 해동홀 전경`,
    en: `A wide view of the audience during a talk`
  },

  // 06   메뉴 / Navigation
  navHome: {
    ko: `소개`,
    en: `Intro`
  },
  navPurpose: {
    ko: `미션과 비전`,
    en: `Mission & Vision`
  },
  navProgram: {
    ko: `프로그램`,
    en: `Program`
  },
  navLeads: {
    ko: `캠퍼스 리드`,
    en: `Campus Leads`
  },
  navRecap: {
    ko: `Recap`,
    en: `Recap`
  },
  buildTitle: {
    ko: `직접 만들기`,
    en: `Build your own`
  },
  buildApp: {
    ko: `예제 앱을 동아리 모임 앱으로 바꿔 봅니다. 지도에 모임 장소를 표시하고, 비가 오는 날에는 실내 장소를 추천하는 기능을 추가합니다.`,
    en: `Start with the web app files and make a meetup planner for your club. Pin the meeting spot on a map, then suggest an indoor alternative when it rains.`
  },
  buildSite: {
    ko: `예제 사이트에 다음 모임의 시간과 장소를 넣고 신청 버튼을 연결합니다. 공개한 주소를 친구에게 보내 휴대폰에서도 신청할 수 있는지 확인합니다.`,
    en: `Add your next meetup’s time, location and RSVP link to the starter site. Publish it and send the link to a friend to try on their phone.`
  },
  footerLink: {
    ko: `소개로`,
    en: `Back to intro`
  },
};
