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
    ko: `OpenAI가 공식 지원하는 글로벌 대학생 커뮤니티로, 전 세계 8개국에서 활동합니다. 서울대학교에서는 다양한 전공의 학생들이 ChatGPT와 Codex로 웹앱과 게임을 만들고 서로의 작업을 공유합니다.`,
    en: `We’re a student community supported by OpenAI across eight countries. At SNU, students from every field use ChatGPT and Codex to build web apps and games together.`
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
    en: `Semester recap`
  },

  // 02   미션과 비전 / Mission and vision
  getInvolved: {ko: "참여하기", en: "Get involved"},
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
    ko: `프로그램`,
    en: `Programs`
  },
  workshopName: {
    ko: `워크숍`,
    en: `Workshops`
  },
  workshopText: {
    ko: `웹앱 개발, 게임 제작, 창작 활동을 주제로 AI 활용법을 익힙니다. 워크숍과 해커톤에서 아이디어를 시험하고 한 학기 동안 발전시킬 프로젝트를 정합니다.`,
    en: `Try new ways to use AI in a hands-on workshop or hackathon. Explore web apps, games and creative work, then choose a project to keep building.`
  },
  studioName: {
    ko: `스튜디오 아워`,
    en: `Studio Hours`
  },
  studioText: {
    ko: `각자의 프로젝트에 집중하는 공동 작업 시간입니다. 동료에게 작업 중인 화면을 보여 주고, 막힌 부분을 함께 풀며 다음에 시도할 일을 정합니다.`,
    en: `Bring work in progress to a weekly coworking session. Set aside time to build, compare approaches with peers and get help when you’re stuck.`
  },
  showcaseName: {
    ko: `쇼케이스`,
    en: `Showcase`
  },
  showcaseText: {
    ko: `학생들이 완성한 프로젝트를 직접 시연하고 제작 과정을 공유합니다. 체험 부스와 업계 연사의 강연, 네트워킹을 통해 새로운 협업 기회를 찾습니다.`,
    en: `Present a working project, explain how you made it and let others try it. Meet potential collaborators at demo booths, industry talks and networking sessions.`
  },

  // Community and footer share this destination.
  communityUrl: `https://open.kakao.com/o/pqDgx8Pi`,
  communityName: {
    ko: `커뮤니티`,
    en: `Community`
  },
  communityText: {
    ko: `현재 서울대 학생들은 카카오톡 오픈채팅에서 프로젝트에 관해 질문하고 행사 소식을 나눕니다.`,
    en: `SNU students can ask questions about their projects and get event updates in our KakaoTalk Open Chat.`
  },
  communityAction: {
    ko: `커뮤니티 참여하기`,
    en: `Join our community`
  },
  joinChat: {
    ko: `카카오톡 오픈채팅 참여`,
    en: `Join the KakaoTalk chat`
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
    ko: `OpenAI가 선발한 두 캠퍼스 리드가 서울대학교 프로그램을 운영합니다. 행사 참여나 프로젝트에 관한 질문은 두 리드에게 직접 문의하실 수 있습니다.`,
    en: `Two Campus Leads selected by OpenAI run the program at SNU. Contact either lead about participating in an event or developing a project.`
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
    ko: `전기·정보공학부 · 물리천문학부 복수전공`,
    en: `Electrical and Computer Engineering · Department of Physics and Astronomy`
  },
  taehyunBio: {
    ko: ``,
    en: ``
  },

  // 05   지난 학기 활동 / Semester recap
  recapLabel: {
    ko: `서울대학교 활동 기록`,
    en: `SNU event archive`
  },
  semester: {
    ko: `2026년 2학기`,
    en: `Fall 2026`
  },
  returnLink: {
    ko: `소개로 돌아가기`,
    en: `Back to home`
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
  firstAppCategory: {
    ko: `워크숍`,
    en: `Workshop`
  },
  firstAppTitle: {
    ko: `Idea to Reality | 첫 웹앱 만들기`,
    en: `Idea to Reality | Building a first web app`
  },
  firstAppText: {
    ko: `인문·사회·공학 등 다양한 전공에서 학생 55명이 신청했습니다. 참가자들은 동아리와 스터디, 개인 프로젝트에 필요한 웹앱을 만들고 첫 시제품을 서로에게 소개했습니다.`,
    en: `The workshop drew 55 student applicants from fields including the humanities, social sciences and engineering. Participants built web apps for clubs, study groups and personal projects, then shared their first prototypes.`
  },
  firstAppAlt: {
    ko: `첫 워크숍에서 노트북으로 웹앱을 만드는 학생들`,
    en: `Students building web apps on their laptops at the first workshop`
  },

  // 10.31   AX 해커톤
  hackathonCategory: {
    ko: `AX 해커톤`,
    en: `AX Hackathon`
  },
  hackathonTitle: {
    ko: `대학 연합 AX 해커톤`,
    en: `Inter-University AX Hackathon`
  },
  hackathonText: {
    ko: `서울대학교와 연세대학교 OpenAI Student Collective가 공동 주최했습니다. 서울대 DWNC, 연세대 YBIGTA, 고려대 ITS 소속 학생을 포함해 83명이 신청했습니다.`,
    en: `The SNU and Yonsei OpenAI Student Collectives co-hosted the hackathon. It drew 83 applicants, including students from SNU’s DWNC, Yonsei’s YBIGTA and Korea University’s ITS.`
  },
  hackathonTracks: {
    ko: `크라이치즈버거 매장의 실제 업무를 식자재 발주와 매장 운영 두 트랙으로 나눴습니다. 각 팀은 ChatGPT와 Codex로 발주량 추천 도구와 디지털 점검표 등 시제품을 만들고 직접 시연했습니다.`,
    en: `Teams tackled two challenges from Cry Cheese Burger restaurants. They used ChatGPT and Codex to build and demo prototypes for ordering ingredients and managing daily store inspections.`
  },
  hackathonAlt: {
    ko: `행사 현장에서 기념사진을 찍는 해커톤 참가자들`,
    en: `Hackathon participants holding the event banner`
  },

  // 11.02   웹사이트 공개
  launchCategory: {
    ko: `워크숍`,
    en: `Workshop`
  },
  launchAlt: {
    ko: `웹사이트 배포 과정을 설명하는 진행자와 노트북으로 실습하는 서울대 학생들`,
    en: `SNU students follow along on their laptops as the presenter explains how to publish a website.`
  },
  launchTitle: {
    ko: `Possibility to Creation | 웹사이트 공개`,
    en: `Possibility to Creation | Publishing a website`
  },
  launchText: {
    ko: `학생 53명이 신청한 두 번째 워크숍에서 참가자들은 첫 워크숍에서 만든 웹사이트를 공개했습니다. 처음 참여한 학생들도 캠퍼스 모임 예제를 수정해 자신의 사이트를 배포했습니다.`,
    en: `The second workshop drew 53 student applicants. Returning participants published the sites they had built in October. Newcomers customized a campus meetup site and published their own versions.`
  },

  // 12.20   대학전쟁: AI Game Build
  battleCategory: {
    ko: `게임 해커톤`,
    en: `Game hackathon`
  },
  battleTitle: {
    ko: `대학전쟁: AI Game Build`,
    en: `Campus War: AI Game Build`
  },
  battleText: {
    ko: `서울대학교·고려대학교·이화여자대학교 학생 91명이 55개 팀으로 참여한 하루 동안의 게임 해커톤입니다. 44개 팀이 게임 데모를 제출했고, 결선에 오른 다섯 팀이 무대에서 게임을 시연했습니다.`,
    en: `91 students from SNU, Korea University and Ewha Womans University entered the one-day hackathon in 55 teams. Of those, 44 teams submitted game demos and five finalists took the stage.`
  },
  battleDetail: {
    ko: `대회에서는 OpenAI 도구만 사용할 수 있었습니다. 참가자들은 개인 또는 최대 4인 팀으로 참여해 ChatGPT로 게임 규칙을 구상하고 Codex로 구현했습니다. 게임·AI 업계 실무자 약 30명이 멘토와 심사위원으로 참여했고, 학생들은 피드백을 반영해 조작법과 난이도를 다듬었습니다.`,
    en: `Only OpenAI tools were allowed. Students worked solo or in teams of up to four. They planned game mechanics with ChatGPT, implemented them with Codex and refined the controls and difficulty through playtesting. About 30 game and AI professionals joined as mentors and judges.`
  },
  battleAlt: {
    ko: `노트북으로 게임을 개발하는 참가자들`,
    en: `Teams building games on their laptops at SNU`
  },

  // 12.22   프로젝트 쇼케이스
  exhibitionCategory: {
    ko: `쇼케이스`,
    en: `Showcase`
  },
  exhibitionTitle: {
    ko: `서울대학교 AI 프로젝트 쇼케이스`,
    en: `SNU AI Project Showcase`
  },
  exhibitionText: {
    ko: `서울대학교 해동홀에 학생 약 100명이 모였습니다. 다섯 팀이 ChatGPT와 Codex로 만든 프로젝트를 직접 시연하고, 제작 과정에 관한 관객의 질문에 답했습니다.`,
    en: `About 100 students gathered in Haedong Hall at SNU. Five teams presented and demonstrated projects built with ChatGPT and Codex, then took questions from the audience.`
  },
  exhibitionDetail: {
    ko: `OpenAI Korea와 삼성전자 연사들이 강연했습니다. 학생들은 전시 부스에서 프로젝트를 소개하고 네트워킹 시간에 연사 및 다른 참가자들과 대화를 나눴습니다.`,
    en: `Speakers from OpenAI Korea and Samsung Electronics gave talks. Students hosted project booths and met speakers and fellow attendees during the networking session.`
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
    ko: `판매량과 남은 재고, 입고 예정량을 바탕으로 다음 발주량을 추천하는 도구를 설계했습니다. 담당자는 추천 수량을 검토한 뒤 발주를 승인할 수 있습니다.`,
    en: `Teams designed tools that suggest how much to order based on sales, stock on hand and incoming deliveries. Staff can review the quantities before approving an order.`
  },

  operations: {
    ko: `직원이 점검표를 손으로 작성해 사진으로 보내는 대신, 현장에서 바로 기록하는 방식을 제안했습니다. 점장과 관리자는 매장별 문제와 후속 조치를 한눈에 확인할 수 있습니다.`,
    en: `Teams prototyped digital inspection reports to replace photos of handwritten checklists. Managers can see which issues each store flagged and what staff did to resolve them.`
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

  circuitProject: {
    ko: `학생들은 스위치를 켜는 순서가 신호 세기에 미치는 영향을 연구했습니다. Codex로 시뮬레이션한 결과를 실제 64칸 회로의 측정값과 비교했습니다.`,
    en: `Students researched how switch order affects signal strength. They compared their Codex simulations with measurements from a 64-cell circuit.`
  },

  spaceProject: {
    ko: `플레이어가 우주선으로 광석을 운반하고 시세에 따라 새 항로를 찾는 무역 게임입니다. 학생들은 AI로 코드와 3D 소품을 만들고, 직접 플레이하며 이륙 동작의 오류를 찾아 테스트를 개선했습니다.`,
    en: `Players trade ore across space as prices shift. The team used AI to write code and build 3D props. Playtesting uncovered a launch bug, so they rewrote the test to follow a player’s actual steps.`
  },

  gameProject: {
    ko: `학생들이 대학전쟁에서 만든 3D 브라우저 게임입니다. 운동하는 보디빌더와 피를 빨아 성장하는 모기의 대결을 ChatGPT로 구상하고, Codex로 구현한 뒤 두 역할을 번갈아 플레이하며 규칙을 다듬었습니다.`,
    en: `The students started this 3D browser game at Campus War. A bodybuilder gains strength by training and a mosquito by feeding. They designed the concept with ChatGPT, built it with Codex and refined the rules by playing both roles.`
  },

  versProject: {
    ko: `VERS는 강의 자료와 필기, 녹음을 과목별로 모아 한곳에서 공부할 수 있는 앱입니다. 강의 슬라이드의 문장이나 그림을 선택해 AI에 질문하고, 답변의 출처를 눌러 원본 슬라이드로 돌아갈 수 있습니다. 수업 자료로 만든 모의고사는 손글씨로 풀 수 있습니다.`,
    en: `VERS brings lecture slides, notes and recordings together for each course. Students can ask AI about a passage or diagram and follow the citation back to the slide. They can also turn course materials into practice exams and write answers by hand.`
  },

  shapeProject: {
    ko: `서울대 휴머노이드 로봇 동아리 SHAPE는 스마트폰 세 대로 G1 로봇의 상체를 원격 조종하는 피지컬 AI 실험을 선보였습니다. 학생들은 Codex로 앱을 개발해 양손과 허리의 움직임을 측정했습니다. SONIC은 이 데이터를 바탕으로 로봇이 따라 할 자세를 계산했습니다.`,
    en: `In a physical AI experiment, SNU’s robotics club SHAPE used three smartphones to control a G1 humanoid robot’s upper body. One phone in each hand and one at the waist tracked the operator’s movements. The team used Codex to build the phone app and connect it to SONIC, which translated those movements into target poses for the robot.`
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
    ko: `활동 기록`,
    en: `Events`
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

  // 07   홈, 학기 기록과 협업 / Homepage, semester archive and collaboration
  calendar: {
    ko: `서울대 행사 일정`,
    en: `SNU calendar`
  },
  contactNav: {
    ko: `협업 문의`,
    en: `Contact`
  },
  featured: {
    ko: `지난 학기 하이라이트`,
    en: `Semester highlights`
  },
  allEvents: {
    ko: `전체 활동 보기`,
    en: `All events`
  },
  inNumbers: {
    ko: `누적 행사 신청 인원`,
    en: `Total event registrations`
  },
  hostedEvents: {
    ko: `개최 행사`,
    en: `Events hosted and co-hosted`
  },
  // One count per event. A joint total replaces any campus-specific count.
  recapCounts: {
    '10-26': {count: 55},
    '10-31': {count: 83}, // https://luma.com/n2lrizy1
    '11-02': {count: 53},
    '12-20': {count: 91}, // Organizer-confirmed total across all three campuses
    '12-22': {count: 111}
  },
  // Six additional SNU events, included only in the semester total.
  otherRegistrations: {events: 6, count: 89},
  workshopRate: {
    ko: `학기당 4회`,
    en: `Four per semester`
  },
  studioRate: {
    ko: `매주`,
    en: `Weekly`
  },
  showcaseRate: {
    ko: `학기 말 1회`,
    en: `Once each semester`
  },
  spring: {
    ko: `2027년 1학기`,
    en: `Spring 2027`
  },
  upcoming: {
    ko: `다음 학기를 준비하고 있습니다`,
    en: `What’s in the works`
  },
  follow: {
    ko: `Luma에서 일정 확인`,
    en: `View SNU on Luma`
  },
  partnerTitle: {
    ko: `함께 만들고 싶으신가요?`,
    en: `Let’s build together`
  },
  partnerText: {
    ko: `기업의 현장 과제를 다루는 해커톤부터 대학 간 공동 행사, 강연과 멘토링, 행사 후원까지 다양한 제안을 환영합니다.`,
    en: `Bring us a real business problem for a hackathon, co-host an event with another university, join as a speaker or mentor, or sponsor a student event.`
  },
  partnerAction: {
    ko: `협업 제안하기`,
    en: `Email the leads`
  },
  openMail: {
    ko: `기본 메일 앱에서 작성`,
    en: `Open email app`
  },
  openGmail: {
    ko: `Gmail에서 작성`,
    en: `Compose in Gmail`
  },
  closeInquiry: {
    ko: `협업 문의 창 닫기`,
    en: `Close collaboration options`
  },
  subject: {
    ko: `서울대학교 OpenAI Student Collective 협업 제안`,
    en: `Collaboration with OpenAI Student Collective at SNU`
  },
  campusRoom: {
    ko: `서울대학교 56동 105호`,
    en: `SNU Building 56, Room 105`
  },
  gameRoom: {
    ko: `서울대학교 관악캠퍼스 39동`,
    en: `Building 39, SNU Gwanak Campus`
  },
  showRoom: {
    ko: `서울대학교 32-1동 4층 해동홀`,
    en: `Haedong Hall, 4F, SNU Building 32-1`
  },
  firstSummary: {
    ko: `코딩이 처음인 학생들도 동아리와 스터디를 위한 웹앱을 만들었습니다.`,
    en: `First-time coders built web apps for clubs and study groups.`
  },
  axSummary: {
    ko: `크라이치즈버거 매장의 발주와 점검 업무를 개선할 시제품을 만들었습니다.`,
    en: `Teams built ordering tools and digital checklists for Cry Cheese Burger restaurants.`
  },
  siteSummary: {
    ko: `노트북에서만 열리던 웹사이트를 배포하고 다른 사람과 주소를 공유했습니다.`,
    en: `Students took their first websites online and shared a public link.`
  },
  gameSummary: {
    ko: `세 대학 학생들이 하루 동안 만든 게임 데모 44개를 제출했습니다. 결선에 오른 다섯 팀은 무대에서 직접 게임을 선보였습니다.`,
    en: `In a single day, students from three universities submitted 44 game demos. Five teams played their games live on stage.`
  },
  showSummary: {
    ko: `회로 실험부터 우주 무역 게임까지, 다섯 팀이 프로젝트를 시연했습니다.`,
    en: `Five teams presented their work, from a circuit experiment to a space trading game.`
  },
  selected: {
    ko: `학생들이 만든 프로젝트`,
    en: `Selected student builds`
  },
  photoLabel: {
    ko: `현장 사진`,
    en: `Event photos`
  },
  openPhoto: {
    ko: `사진 크게 보기`,
    en: `Enlarge photo`
  },
  closePhoto: {
    ko: `사진 닫기`,
    en: `Close photo`
  },
};
