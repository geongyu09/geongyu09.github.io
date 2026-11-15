import { ProjectItem } from '@/types/log';

/** 시작일 내림차순으로 둡니다. 종료일이 '현재'인 항목은 진행 중인 프로젝트입니다. */
const PROJECT_DATA: ProjectItem[] = [
  {
    id: 'paseo-agent-dashboard',
    title: 'paseo-agent-dashboard',
    startDate: '2026-11-10',
    endDate: '2026-11-14',
    category: 'npm 패키지',
    org: '개인',
    role: '단독',
    stack: [
      'TypeScript',
      'React Native',
      'Node.js',
      'Paseo Plugin API',
      'TanStack Query',
      'Zod',
      'Claude Code CLI',
    ],
    description:
      'Agent board라는 이름으로 Paseo 에이전트를 상태, 모델, 컨텍스트 사용량과 함께 라이브 트리 카드로 보여 주고 부모 에이전트가 보낸 지시를 화살표에서 펼쳐 보게 만든 Paseo 플러그인입니다.',
    details: [
      {
        phase: '상황',
        text: 'Paseo에서는 한 프로젝트의 에이전트가 여러 워크스페이스에서 실행되며, 에이전트가 다른 Paseo 에이전트를 띄울 때는 첫 지시로 일을 맡기고 자기 세션 안에서는 Claude의 Agent 도구 같은 서브 에이전트를 띄우기도 합니다.',
      },
      {
        phase: '문제 정의',
        text: 'Paseo가 저장한 에이전트 제목은 첫 프롬프트 앞부분을 잘라 둔 값이라 현재 작업을 알려 주지 못했고, 에이전트 정보에는 부모 필드가 없었습니다. 부모가 보낸 지시는 agent_message라는 이름의 tool_call로 자식 에이전트의 타임라인에 섞여 기록됐습니다. Paseo 에이전트가 자기 세션 안에서 띄운 서브 에이전트는 Paseo 에이전트에 포함되지 않고 부모 타임라인에 tool_call로 기록됐습니다. 서브 에이전트를 백그라운드로 실행하면 시작하자마자 completed로 표시되고 끝나도 기록이 추가되지 않아 실제 상태를 알 수 없었습니다. Paseo 플러그인 API도 서브 에이전트 목록을 제공하지 않았습니다.',
      },
      {
        phase: '목표 설정',
        text: '여러 워크스페이스에서 실행되는 Paseo 에이전트의 현재 작업과 부모 관계를 살펴볼 수 있도록, 에이전트마다 상태와 모델, 컨텍스트 사용량을 표시한 카드를 트리로 배치하고 부모가 보낸 지시를 화살표에서 펼쳐 보는 플러그인을 만들기로 했습니다. Paseo 0.15.3 이상에서 플러그인 전용 계정이나 별도 설정 없이 쓸 수 있게 하면서, 카드 제목과 현재 작업을 정리하는 Claude Haiku 요약은 끌 수 있는 선택 기능으로 두기로 했습니다.',
      },
      {
        phase: '액션',
        text: 'Agent board를 워크스페이스 패널로 만들어 카드마다 상태와 모델, 권한 모드 태그와 컨텍스트 사용량 막대를 붙였습니다. 다른 에이전트가 띄운 에이전트는 paseo.parent-agent-id 라벨로 부모를 찾아 화살표로 이었으며, 화살표를 누르면 부모의 지시가 펼쳐집니다. 카드 제목과 현재 작업은 Claude Code CLI로 Haiku를 불러 요약합니다. 임시 폴더에서 도구와 설정, MCP 서버를 끈 채로 CLI를 실행해 프로젝트의 CLAUDE.md가 요약에 섞이지 않게 했고, 헤더의 스위치로 요약을 끌 수도 있게 했습니다. 1.1.0에서는 서브 에이전트의 실제 상태 표시를 목표로 더해, 플러그인 서버가 같은 기기의 데몬에 직접 연결해 읽은 상태를 부모 카드 아래 작은 카드로 보여 주게 했습니다.',
        image: {
          src: '/assets/log/project/paseo-agent-dashboard/instructions.webp',
          alt: '화살표를 눌러 부모 에이전트가 보낸 지시 목록을 펼친 화면',
          caption: '화살표에서 펼친 지시 목록',
        },
        links: [
          {
            href: 'https://github.com/geongyu09/paseo-agent-dashboard/blob/main/server/summary.ts',
            label: '요약을 부르는 코드',
          },
          {
            href: 'https://github.com/geongyu09/paseo-agent-dashboard/blob/main/server/subagents.ts',
            label: '서브 에이전트를 읽는 코드',
          },
          {
            href: 'https://github.com/geongyu09/paseo-agent-dashboard/blob/main/OVERVIEW.md',
            label: '기능과 데이터 흐름 문서',
          },
        ],
        code: {
          lang: 'ts',
          caption: 'Haiku를 부르는 Claude Code 실행 옵션',
          code: `
            const child = spawn("claude", [
              "-p", "--model", "haiku",
              "--tools", "",
              "--no-session-persistence",
              "--strict-mcp-config",
              "--disable-slash-commands",
              "--setting-sources", "",
              "--output-format", "json",
              "--json-schema", schema,
            ], {
              // 프로젝트의 CLAUDE.md를 읽지 않게 합니다.
              cwd: tmpdir(),
              timeout: 60_000,
            });
          `,
        },
      },
      {
        phase: '결과',
        text: '제 기기의 데몬에는 레포 폴더 경로로 설치해 사용하고 있으며, npm에는 2026년 11월 10일에 1.0.0을, 11월 14일에 1.1.2를 배포해 npm 패키지 이름을 붙인 paseo plugin add 명령으로 설치할 수 있게 했습니다. 새 버전을 npm에 올리면 Paseo 플러그인 레지스트리에 해당 버전을 반영하는 PR이 자동으로 만들어지도록 했습니다. 보드는 앱 언어가 영어와 한국어, 중국어 간체일 때 해당 언어로 표시되며 나머지 언어에서는 영어로 보이지만, Haiku 요약은 보드가 지원하지 않는 언어에서도 앱 언어로 작성됩니다.',
        image: {
          src: '/assets/log/project/paseo-agent-dashboard/board-dark.webp',
          alt: '워크스페이스별로 묶인 에이전트 카드가 화살표로 이어진 Agent board 화면',
          caption: '완성한 Agent board 화면',
        },
      },
      {
        phase: '결론',
        text: 'Paseo가 에이전트를 띄운 프로필을 기록하지 않아 카드에는 프로바이더와 모델, 권한, effort가 현재 설정과 모두 일치하는 프로필을 추정해 표시하고 있으며, 비밀번호가 필요하거나 소켓으로 요청을 받는 데몬에서는 서브 에이전트 카드를 표시하지 못합니다. macOS 외의 운영체제에서는 테스트하지 않았지만, Claude Code 호출이 실패하면 카드에 요약 대신 Paseo 제목과 마지막 활동을 표시하도록 했습니다.',
      },
    ],
    links: [
      {
        type: 'repo',
        href: 'https://github.com/geongyu09/paseo-agent-dashboard',
      },
      {
        type: 'npm',
        href: 'https://www.npmjs.com/package/@geongyu09/paseo-agent-dashboard',
      },
    ],
  },
  {
    id: 'prplay',
    title: 'prplay',
    startDate: '2026-09-27',
    endDate: '2026-10-10',
    category: '개발 도구',
    org: '개인',
    role: '단독',
    stack: [
      'TypeScript',
      'React',
      '@mswjs/interceptors',
      'CodeMirror',
      'Vite',
      'vite-plugin-singlefile',
      'Claude Code Plugin',
    ],
    description:
      'PR 설명과 바뀐 컴포넌트, 페이지의 플레이그라운드를 HTML 한 장으로 만들어 Claude 아티팩트로 공유하는 리뷰 페이지 스킬입니다.',
    details: [
      {
        phase: '상황',
        text: 'Knot 프런트엔드는 요청을 axios로 보내되 SSE에는 fetch를 쓰고 있었습니다. 처음 리뷰 페이지를 만들어 볼 대상으로는 문서 화면 상단에 경로를 표시하는 Breadcrumb과 문서를 넘기는 Stepper를 공용 컴포넌트로 추가한 PR #366을 골랐습니다.',
      },
      {
        phase: '문제 정의',
        text: 'HTML 파일은 GitHub PR에 첨부해도 렌더링되지 않아 리뷰 페이지를 Claude 아티팩트로 공유하려 했습니다. 하지만 아티팩트에는 16MB 이하의 HTML 파일 하나만 올릴 수 있었고 Service Worker 등록과 외부 URL의 fetch 요청도 막혀 있었습니다. Storybook은 빌드 결과가 여러 파일이라 올릴 수 없었으며, React Cosmos와 Ladle은 파일 하나로 합칠 수는 있었지만 둘 다 쿼리 문자열과 History API로 스토리를 골랐습니다. 그래서 저는 두 도구가 단일 HTML 제약에 맞지 않는 데다 아티팩트가 쿼리를 넘기지 않아 특정 스토리로 바로 접근하는 링크도 쓸 수 없다고 판단했습니다.',
        links: [
          {
            href: 'https://github.com/geongyu09/prplay/blob/main/plan.md',
            label: '설계와 결정 근거 문서',
          },
        ],
      },
      {
        phase: '목표 설정',
        text: '기존 도구에 단일 파일 빌드를 붙이는 대신 fixture 형식과 Controls, actions를 참고해 PR 하나를 HTML 파일 하나로 만드는 방식을 직접 구현하기로 했으며, PR을 처음 보는 리뷰어도 개요 탭만 읽으면 변경 내용과 이유, 검토할 순서와 위험을 알 수 있게 하려 했습니다. 화면에는 AI가 PR 설명을 일곱 항목으로 정리한 개요 탭을 맨 위에 두는 한편, 리뷰 대상별 탭에 실제 컴포넌트를 렌더링한 미리보기와 타입에서 만든 props 컨트롤, 엣지 케이스 프리셋, 소스와 PR diff를 보여 주는 코드 패널을 함께 표시하도록 설계했습니다.',
        links: [
          {
            href: 'https://github.com/geongyu09/prplay/blob/main/README.md',
            label: 'README',
          },
        ],
      },
      {
        phase: '액션',
        text: '스킬이 PR 본문과 커밋, diff를 읽어 개요를 담은 pr.ts와 바뀐 컴포넌트나 페이지마다 하나씩 두는 케이스 파일을 쓴 뒤, 검사를 통과할 때까지 PR 폴더 안의 파일만 고치도록 했습니다. 아티팩트에서는 Service Worker를 쓸 수 없어 @mswjs/interceptors로 fetch와 함께 axios가 브라우저에서 쓰는 XHR까지 가로챘고, 쿼리와 hash 값도 넘어오지 않아 리뷰어가 편집한 props와 네트워크 목 시나리오는 localStorage에 저장했습니다. 처음에는 폰트도 파일 안에 넣었습니다. 10월 4일 폰트 때문에 공개 공유가 막히는 것을 보고 빌드에서 제외했습니다. 마지막에는 스킬을 Claude Code 플러그인 prplay로 묶어 마켓플레이스로 설치하게 했습니다.',
        links: [
          {
            href: 'https://github.com/geongyu09/prplay/blob/main/plugins/prplay/skills/review-page/SKILL.md',
            label: '스킬 문서',
          },
          {
            href: 'https://github.com/geongyu09/prplay/blob/main/plugins/prplay/skills/review-page/src/runtime/mock/startMocking.ts',
            label: '요청을 가로채는 코드',
          },
        ],
        code: {
          lang: 'ts',
          caption: 'fetch와 XHR을 함께 가로채는 부분',
          code: `
            const interceptor = new BatchInterceptor({
              name: "review-kit",
              interceptors: [
                new FetchInterceptor(),
                new XMLHttpRequestInterceptor(),
              ],
            });

            interceptor.on(
              "request",
              async ({ request, controller }) => {
                let response = await getResponse(
                  toHandlers(getRoutes()),
                  request,
                );
                if (!response) {
                  response = HttpResponse.json(
                    { message: \`목 없음: \${request.url}\` },
                    { status: 501 },
                  );
                }
                controller.respondWith(response);
              },
            );
          `,
        },
      },
      {
        phase: '결과',
        text: '아티팩트에서 Stepper의 이전/다음 버튼과 Breadcrumb이 콘솔 오류 없이 동작했고, Knot 워크스페이스 홈 페이지에서는 네트워크 목을 묶은 정상, 빈 상태, 로딩, 500 에러 시나리오를 전환할 때마다 화면이 바뀌었습니다. 처음 보는 Knot PR 세 개에서 에이전트가 SKILL.md만 읽고 스킬을 실행했을 때도 세 PR 모두 첫 시도에 tsc와 빌드와 스모크 테스트를 통과했으며, 프로젝트의 src는 바뀌지 않았습니다.',
      },
      {
        phase: '결론',
        text: '2026년 10월 5일 기준으로 스킬이 생성한 케이스를 사람이 검토해 규칙에 반영하는 작업은 마치지 못했으며, 로그아웃 상태에서 공개 링크로 리뷰 페이지에 접속할 수 있는지도 아직 확인해야 했습니다. Anthropic 디렉터리에도 플러그인을 제출하지 않았습니다. 제출 요구 사항과 심사 기간은 제출 직전에 확인하기로 했습니다.',
      },
    ],
    links: [{ type: 'repo', href: 'https://github.com/geongyu09/prplay' }],
  },
  {
    id: 'knot',
    title: 'Knot',
    startDate: '2026-08-01',
    endDate: '현재',
    category: '팀 프로젝트',
    org: '우아한테크코스',
    role: 'FE',
    stack: [
      'TypeScript',
      'React',
      'TanStack Query',
      'Zustand',
      'Web Audio API',
      'Emotion',
      'Playwright',
    ],
    description:
      '팀 프로젝트에서 흩어진 문서를 뒤져 과거 결정을 다시 찾는 비용을 줄여 주는 문서 탐색 서비스입니다.',
    details: [
      {
        tag: 'Product',
        title: '녹음 버튼이 음성 입력처럼 보이던 상황을 버튼 모양을 바꿔 첫 방문 녹음 시도율 21%p 개선',
        summary: '첫 방문 녹음 버튼 클릭 47% → 68%',
        images: [
          {
            src: '/assets/log/project/knot/record-button.webp',
            alt: '마이크 모양 녹음 버튼을 고리 안 붉은 원으로 바꾸고 첫 사용 안내를 두 칸으로 나눈 전후 화면',
            caption: '녹음 버튼과 첫 사용 안내의 전후',
          },
          {
            src: '/assets/log/project/knot/sub-a2.webp',
            alt: '옛 버튼과 새 버튼의 첫 방문 녹음 버튼 클릭 비율 47%와 68%를 비교한 그래프',
            caption: '녹음 버튼을 바꾼 뒤 혼자 사용하는 워크스페이스의 행동',
          },
          {
            src: '/assets/log/project/knot/funnel-weeks.webp',
            alt: '10월 19일 주와 10월 26일 주에 생긴 혼자 사용하는 워크스페이스의 처음 24시간 퍼널',
            caption: '녹음 버튼 개선 전후의 주간 퍼널',
          },
        ],
        text: '혼자 사용하는 워크스페이스 45개 중 27개(60%)만 녹음을 시도해 기준 70%에 못 미쳤고, 시도하지 않은 18개의 화면 녹화에서는 사용자가 홈을 둘러보고 떠난 워크스페이스가 12개, 헤맨 워크스페이스가 3개였으며 사용자 피드백에서는 녹음 버튼이 음성 입력처럼 보이고 기본 상태가 희미하다는 말이 나왔습니다.\n\n저희 팀은 원인을 녹음 버튼이 음성 입력처럼 보여 녹음 기능인지 알아보지 못하는 경우와 녹음할 회의가 없어 둘러보고 떠나는 경우로 나눴고, 팀원이 녹음 버튼을 고리 안 붉은 원으로 바꾸고 첫 사용 안내를 채팅과 회의 녹음 두 칸으로 나눈 v0.4.0을 배포한 뒤 배포 전후에 처음 쓰인 혼자 사용하는 워크스페이스를 첫 방문 기준으로 비교했습니다.\n\n첫 방문에서 녹음 버튼을 누른 비율은 47%(32개 중 15개)에서 68%(19개 중 13개)로, 지금까지 시도한 비율은 56%에서 74%로 올라 기준 70%를 넘었고 녹음을 시도하지 않은 워크스페이스 가운데 사용자가 헤맨 워크스페이스는 3개에서 0개가 됐습니다.',
      },
      {
        tag: 'Product',
        title: '녹음 실패가 정리 화면에서만 보이던 상황을 홈에서 다시 시도하게 해 문서 생성률 10%p 개선',
        summary: '30초 넘는 녹음의 문서 생성 85% → 95%',
        images: [
          {
            src: '/assets/log/project/knot/c-outcome3.webp',
            alt: '끝난 녹음 79건의 정리 결과를 버전과 녹음 길이로 나눈 막대그래프',
            caption: '버전별로 본 끝난 녹음의 정리 결과',
          },
          {
            src: '/assets/log/project/knot/failure.webp',
            alt: '정리 화면에만 보이던 실패를 v0.6.0 홈 카드와 v0.7.0 녹음 기록 카드로 옮긴 전후 화면',
            caption: '홈에서 보이는 녹음 실패와 다시 시도',
          },
        ],
        text: '녹음을 끝낸 혼자 사용하는 워크스페이스 16개 중 7개(44%)만 문서가 만들어졌고 함께 사용하는 워크스페이스는 100%였기 때문에, 저희 팀은 전사와 문서 만들기가 실패하거나 사용자가 결과를 기다리지 못하고 떠난다는 가설을 세웠습니다.\n\n문서까지 못 간 워크스페이스 9개의 녹음 길이와 정리 결과를 서비스 DB로 확인하니 9개 모두 2초에서 1분짜리 시험 녹음이었고 실제 회의를 녹음하고도 정리에 실패한 워크스페이스는 없어서 가설은 틀린 것으로 판정했으며, 들어오자마자 녹음을 시작한 워크스페이스라도 12분에서 56분짜리 실제 회의를 녹음했다면 모두 문서까지 갔습니다.\n\n같은 시기에 백엔드 팀원들이 전사를 안정화했고, 저는 정리 화면에서만 보이던 실패를 홈에서도 알 수 있도록 v0.7.0에서 녹음마다 처리 상태와 「다시 시도」 버튼을 보여 주는 홈 녹음 기록 카드를 만들었습니다.\n\n30초 넘는 녹음 중 주제별 문서까지 만들어진 비율은 v0.6.0 전 85%(39건 중 33건)에서 v0.7.0 뒤 95%(20건 중 19건)로 올랐고, 다시 시도한 녹음 10건 중 7건이 문서까지 갔으며 살리지 못한 3건은 8초에서 14초짜리 시험 녹음이었습니다.',
        links: [
          {
            href: 'https://github.com/woowacourse-teams/2026-Knot/pull/1038',
            label: 'PR: 홈 녹음 기록 카드',
          },
        ],
      },
      {
        tag: 'Product',
        title: '녹음 하나가 문서 여러 개로 쪼개지던 상황을 회의 단위 한 화면으로 모아 사용자가 30초 넘게 읽은 문서 비율 14%p 개선',
        summary: '30초 넘게 읽은 문서 27% → 41%',
        images: [
          {
            src: '/assets/log/project/knot/d-docs.webp',
            alt: '만들어진 문서 289개 중 열린 문서와 사용자가 30초 넘게 열어 둔 문서, 한 번 열 때마다 문서를 열어 둔 시간의 분포',
            caption: '만들어진 문서를 사용자가 읽은 정도',
          },
          {
            src: '/assets/log/project/knot/recording-document.webp',
            alt: '주제별 문서를 하나씩 넘기던 화면과 회의 요약, 녹음 다시 듣기, 문서를 한 화면에 모은 녹음 문서',
            caption: '회의 하나를 한 화면에서 보는 녹음 문서',
          },
          {
            src: '/assets/log/project/knot/document-tab.webp',
            alt: '폴더별 문서 목록을 녹음별과 주제별 탭으로 나눈 전후 화면',
            caption: '문서 탭을 녹음별과 주제별로 나눈 전후',
          },
          {
            src: '/assets/log/project/knot/sub-c4.webp',
            alt: '배포 전후에 사용자가 30초 넘게 읽은 회의 비율과 주제별 문서 비율을 비교한 그래프',
            caption: '녹음 문서 배포 전후에 사용자가 읽은 비율',
          },
        ],
        text: 'MVP를 배포하고 11일 동안 만들어진 문서 289개 중 사용자가 연 문서는 139개(48%), 사용자가 30초 넘게 열어 둔 문서는 37개(13%)였습니다. 녹음 하나에서 주제별 문서가 가운데값 6개씩 생기다 보니, 10초 안에 닫은 260번 중 63번은 같은 녹음의 다른 문서로 넘어갔습니다. 세 팀의 사용자 네 명도 「회의 단위로 보고 싶다」, 「같은 녹음인지 모르겠다」는 피드백을 줬습니다.\n\n저희 팀은 화면 녹화와 클릭 기록, 피드백에서 이유 후보마다 신호를 세어 본 뒤, 녹음 하나가 여러 문서로 쪼개져 회의를 한번에 볼 수 없다는 원인과 어느 회의에서 나온 문서인지 모른다는 원인부터 고치기로 했습니다. 팀 회의에서 저도 함께 홈과 문서 탭의 개편 방향을 정했고, 홈의 「최근 추가된 문서」 카드를 녹음 기록 카드로 바꾸고 회의 요약과 녹음 다시 듣기, 해당 회의의 문서를 한 화면에 모았습니다.\n\n판정 기준을 결과를 보기 전에 정해 두었습니다. 사용자가 연 주제별 문서 중 30초 넘게 읽은 문서의 비율이 배포 전 27%에서 41%로 올랐고 배포 뒤 이틀 동안 문서를 연 워크스페이스 14개 중 13개가 녹음 문서를 열었습니다.',
      },
      {
        tag: 'Product',
        title: '온라인 회의 상대방 목소리까지 함께 녹음하게 해 연결 성공률 50%p 개선',
        summary: '회의 소리 연결 성공률 0% → 50%',
        images: [
          {
            src: '/assets/log/project/knot/meeting-audio.webp',
            alt: '녹음 바 아래의 화상 회의 상대방 목소리 칸과 공유 창 설정을 안내하는 연결 모달',
            caption: '화상 회의 상대방 목소리를 함께 녹음하는 화면',
          },
        ],
        text: '기존 녹음은 독의 마이크로 시작해 마이크 소리만 받았습니다. 그래서 사용자 인터뷰에서 온라인 회의를 녹음했지만 상대방 목소리가 녹음에서 빠진 줄 몰랐다는 사용자를 만났습니다.\n\n저는 팀 노션의 인터뷰와 회의록, 피드백 접수함 89건과 경쟁 도구 자료를 모아 온라인 녹음 기획 근거를 정리해 팀 회의에서 발표했습니다.\n\nChrome 계열 브라우저는 화면 공유 API(getDisplayMedia)로 탭이나 화면을 공유하면 해당 화면의 소리도 함께 넘겨줍니다. 이를 이용해 녹음 중에 사용자가 회의 탭이나 회의 앱 화면을 공유하면, 그 소리를 받아 Web Audio API로 마이크 소리와 섞었습니다. 녹음기(MediaRecorder)와 실시간 전사에 쓰는 PCM 수집기는 마이크 대신 섞은 소리를 받게 바꿔, 상대방 목소리까지 녹음하고 전사했습니다. 사용자가 소리 없이 공유하거나 중간에 공유를 멈추면 마이크 소리만으로 녹음을 이어 가게 했습니다.\n\n녹음 화면에는 마이크 줄과 온라인 회의 줄을 보여 주는 「녹음하는 소리」 패널과 회의 위치 선택, 녹음 고지, 이어폰 권장을 담은 연결 안내 모달을 넣었고, 회의 소리를 받을 수 없는 Safari와 Firefox, 휴대폰에서는 지원하지 않는다는 안내를 보여 줬습니다.\n\n배포 후 이틀 동안 함께 녹음을 누른 사용자의 50%가 연결에 성공해, 상대방 목소리를 녹음할 수 없던 기존 0%에서 50%p 올랐습니다.',
        links: [
          {
            href: 'https://github.com/woowacourse-teams/2026-Knot/pull/1029',
            label: 'PR: 온라인 회의 녹음',
          },
        ],
      },
    ],
    links: [
      { type: 'repo', href: 'https://github.com/woowacourse-teams/2026-Knot' },
      { type: 'site', href: 'https://knoted.kr/' },
    ],
    preview: 'https://knoted.kr/',
  },
  {
    id: 'suspensive-contribution',
    title: 'toss/suspensive 기여',
    startDate: '2026-08-01',
    endDate: '현재',
    category: '오픈소스 기여',
    org: '오픈소스',
    role: '외부 기여자',
    stack: ['TypeScript', 'React', '@suspensive/react', 'Vitest', 'Changesets'],
    description:
      '산결에서 실제로 쓰는 라이브러리에 낸 첫 외부 기여입니다. @suspensive/react의 with로 만든 컴포넌트가 key 속성을 받도록 고치는 PR을 올렸습니다.',
    details: [
      {
        title:
          'with()로 감싼 컴포넌트에 key를 넣으면 타입 에러가 나던 버그 수정',
        summary:
          '다섯 컴포넌트 타입 수정 · 메인테이너 승인 · React 18, 19 실행 비교',
        images: [
          {
            src: '/assets/blog/keyOpenSource/bottom-sheet-carousel-compare.png',
            alt: '왼쪽은 기상 정보와 산행 복장 섹션을 캐로셀로 보여 주는 2025년 산결 앱의 바텀시트, 오른쪽은 코스 사진을 캐로셀로 보여 주는 현재 산결 앱의 바텀시트',
            caption: '섹션을 넘겨 보던 산결 바텀시트 캐로셀(왼쪽)',
          },
          {
            src: '/assets/log/project/suspensive-contribution/maintainer-approve-comment.webp',
            alt: '메인테이너가 PR에 승인을 권장하며 「Good catch, thanks!」라고 남긴 리뷰 댓글',
            caption: '메인테이너의 승인 리뷰',
          },
          {
            src: '/assets/blog/keyOpenSource/suspensive-react-peer-dependencies.png',
            alt: '@suspensive/react의 package.json에서 peerDependencies에 "react": "^18 || ^19"가 강조된 화면',
            caption: 'React 18과 19를 지원한다고 밝힌 peerDependencies',
          },
        ],
        text: '산결 리뉴얼 앱의 바텀시트에 섹션 컴포넌트 배열을 받아 차례로 넘겨 보는 캐로셀을 만들면서 섹션마다 Suspense.with()로 로딩 처리를 묶어 배열에 넣었습니다. 배열 요소를 구별하려고 key를 넣자 문자열을 never 타입에 할당할 수 없다는 타입 에러가 나서 suspensive 코드를 직접 찾아보니 with의 타입 매개변수 TProps에 기본값으로 지정된 Record<string, never>가 모든 문자열 키의 값을 never로 막고 있었기 때문에 props가 없는 컴포넌트를 감싸면 React가 쓰는 key에도 문자열을 넣을 수 없었습니다.\n\nSuspense를 비롯한 다섯 컴포넌트의 기본값을 Record<never, never>로 바꾸고 타입 테스트를 더한 PR을 올려 메인테이너에게 「Good catch, thanks!」라는 승인 리뷰를 받았습니다. Copilot 리뷰에서는 JSX 밖에서 직접 호출하면 임의의 속성도 통과한다는 지적이 나왔고, 메인테이너가 참고하자고 한 react-error-boundary처럼 forwardRef를 쓰는 구현과 기존 구현을 React 18과 19에서 실행해 비교하니 기존 구현은 React 18에서 넘긴 ref를 연결하지 못했습니다. 변경 범위를 고려해 이번 PR에서는 기본값을 Attributes로 바꾸고 비-JSX 사용을 막는 테스트를 더하며, forwardRef 전환과 ref 전달 테스트는 후속 PR로 나누자고 제안했습니다.\n\n제가 쓰는 버전에서 타입 에러가 사라진 것만 보고 수정을 끝낼 것이 아니라, 라이브러리가 peerDependencies에 ^18 || ^19로 밝힌 지원 범위의 버전마다 직접 실행해 같은 결과가 나오는지 확인해야 한다는 것을 배웠고, 다음에는 React 19 기준으로만 돌던 테스트가 React 18에서도 돌도록 기여해 보려 합니다. 오픈소스 기여 경험이 있는 지인과 이야기한 뒤로는 메인테이너가 댓글에 쓴 「We」를 코드에 관여하는 모두를 주인으로 놓고 함께 결정하자는 제안으로 읽게 되어, 답글에도 실행 결과와 함께 제 의견과 판단 근거를 적었습니다.',
        links: [
          {
            href: 'https://github.com/toss/suspensive/pull/1981',
            label: 'PR #1981: with로 만든 컴포넌트의 key 허용',
          },
          { href: '/post/keyOpenSource/', label: '기여 과정을 적어 둔 글' },
        ],
        openPr: 'https://github.com/toss/suspensive/pull/1981',
      },
    ],
    links: [{ type: 'repo', href: 'https://github.com/toss/suspensive' }],
    preview: 'https://suspensive.org/ko',
  },
  {
    id: 'stack-link',
    title: 'stack-link',
    startDate: '2026-07-01',
    endDate: '2026-07-31',
    category: 'npm 패키지',
    org: '개인',
    role: '단독',
    stack: [
      'TypeScript',
      'React',
      'Next.js',
      'View Transitions API',
      'Jest',
      'tsup',
      'Yarn Berry',
    ],
    description:
      'View Transitions 기반 전환 엔진과 뒤로가기 인터랙티브 스크럽 제스처를 제공하는 React 스택 네비게이션 라이브러리입니다.',
    details: [
      {
        phase: '상황',
        text: '앱은 버튼을 누르면 전환 애니메이션과 함께 이미 그려진 다음 화면이 들어옵니다. 웹뷰로 띄운 웹은 이전 화면이 잠깐 보이다가 흰 화면을 거쳐 콘텐츠가 하나씩 나타났고 뒤로가기 버튼이 없는 iOS에서는 화면을 쓸어 되돌아갈 방법조차 없었습니다.',
        image: {
          src: '/assets/blog/appLikeWeb/webAppComp.gif',
          alt: '웹과 앱의 화면 전환을 함께 띄워 비교한 영상',
          caption: '웹과 앱의 화면 전환 비교',
        },
      },
      {
        phase: '문제 정의',
        text: '라우트와 웹 주소를 짝지어 브리지 요청마다 앱이 새 웹뷰를 띄우니 전환은 앱과 같았지만, 화면마다 브리지 로직이 필요했고 웹은 앱의 주소와 전환 효과를, 앱은 웹의 주소를 알아야 해서 화면을 늘릴 때마다 웹과 앱을 함께 고쳐야 했습니다. 웹뷰끼리 토큰과 스토리지, 서버 상태 캐시를 공유하지 못했고 전환할 때마다 리소스를 처음부터 다시 받느라 흰 화면은 사라지지 않고 메모리 사용량만 늘어서 웹 안에서 전환을 처리하기로 방향을 바꿨습니다. 당근에서 만든 stackflow를 먼저 적용하려 했지만 Next.js 환경에서 동작하지 않는다는 이슈가 있어 사용할 수 없었습니다.',
        image: {
          src: '/assets/blog/appLikeWeb/routeTable.png',
          alt: '스프린트 2까지 정리한 웹과 앱의 라우트 매핑 표',
          caption: '스프린트 2까지 쌓인 라우트 테이블',
        },
      },
      {
        phase: '목표 설정',
        text: 'stackflow를 쓸 수 없어 앱과 같은 전환 효과를 주는 웹 라이브러리를 직접 만들기로 했으며, expo에서 자주 쓰던 오른쪽에서 밀려오는 slide와 투명도가 바뀌는 fade처럼 다음 화면이 미리 그려진 채로 움직이도록 목표를 잡았습니다. 뒤로가기 버튼과 제스처가 있는 안드로이드와 달리 iOS에서는 별도 버튼 UI 없이는 돌아갈 수 없었으므로 화면을 쓸면 현재 화면이 손가락을 따라 오른쪽으로 밀리고 준비된 이전 화면이 약간 왼쪽에서 따라 나오는 제스처도 구현하기로 했습니다.',
        image: {
          src: '/assets/blog/appLikeWeb/useOften.gif',
          alt: '앱에서 자주 쓰는 slide 전환과 fade 전환 시연',
          caption: '목표로 삼은 slide 전환과 fade 전환',
        },
      },
      {
        phase: '액션',
        text: 'Next.js Link의 이름과 props에 맞춘 사용 코드를 먼저 적고 Provider로 현재 화면과 iframe에 미리 그린 다음 화면을 분리해 slide와 fade를 구현했으며, 애니메이션이 끝나면 주소를 바꿨습니다. 뒤로가기는 왼쪽 끝 터치를 따라 화면을 밀어 임계점을 넘기면 돌아가고 못 넘기면 복귀하며 history에 쌓은 이전 주소로 화면을 미리 띄웠습니다. iframe이 queryClient와 스토리지를 공유하지 못해 화면 교체 뒤 로딩과 인증 오류가 나타나자 내부 요청을 보류해 fallback을 보여 주는 유틸로 임시 대응했으며, iframe 안의 StackLink는 렌더링하지 않아 중첩을 막았습니다.',
        image: {
          src: '/assets/blog/appLikeWeb/back.gif',
          alt: '왼쪽 가장자리를 끌어 이전 화면으로 돌아가는 뒤로가기 제스처 시연',
          caption: 'iframe으로 이전 화면을 준비한 뒤로가기 제스처',
        },
        links: [
          {
            href: 'https://github.com/JNU-econovation/Sangyeol-FE/tree/develop/packages/stack-link',
            label: '당시 소스',
          },
        ],
        code: {
          lang: 'tsx',
          caption: 'slide 전환을 만드는 부분',
          code: `
            const slideScreen = useCallback(() => {
              const main = document.getElementById('stack-main');

              // 보고 있던 화면을 왼쪽으로 20%만큼 밀어 둡니다.
              main.style.transition = \`transform \${animDuration}ms ease-in-out\`;
              main.style.transform = 'translateX(-20%)';

              // 오른쪽 밖에 세워 둔 다음 화면을 화면 안으로 끌어옵니다.
              preloadFrameRef.current.style.transition = \`transform \${animDuration}ms ease-in-out\`;
              preloadFrameRef.current.style.transform = 'translateX(-100%)';

              // 애니메이션이 끝나는 시점에 실제 주소로 이동합니다.
              timerRef.current = setTimeout(() => {
                main.style.transition = '';
                main.style.transform = 'translateX(0)';
                main.style.zIndex = '-999';
                router.push(href);
              }, animDuration);
            }, [animation, href, router]);
          `,
        },
      },
      {
        phase: '결과',
        text: '산결 워크스페이스에서 slide와 fade 전환에 iOS 뒤로가기 제스처까지 구현했지만 iframe은 queryClient와 스토리지를 공유하지 못해 서비스에 쓰기 어렵다고 봤으며, 이후 독립 레포로 분리하면서 iframe 대신 View Transitions로 전환 엔진을 다시 썼고 1.0.0을 거쳐 제스처 레이스와 플링 판정을 고친 프리릴리스까지 냈습니다.',
        image: {
          src: '/assets/blog/appLikeWeb/slide.gif',
          alt: 'iframe으로 미리 그린 다음 화면이 오른쪽에서 밀려 들어오는 slide 전환 시연',
          caption: '산결 워크스페이스에서 구현했던 iframe 방식의 slide 전환',
        },
        links: [
          { href: '/post/appLikeWeb', label: '글 전문' },
          {
            href: 'https://github.com/JNU-econovation/Soop-WEB/pull/60',
            label: 'PR: 라이브러리 구현',
          },
          {
            href: 'https://github.com/JNU-econovation/Sangyeol-FE/pull/30',
            label: 'PR: stack-link 개선',
          },
        ],
      },
      {
        phase: '결론',
        text: '웹뷰에서도 앱과 같은 사용 경험을 제공하려고 문제를 정의한 뒤 여러 방법을 시도하며 라이브러리를 직접 개발해 결과물을 냈으며, iframe을 쓰던 당시에는 iOS에 맞춰 개발하느라 안드로이드 뒤로가기 전환 모션을 다음 과제로 두었습니다.',
      },
    ],
    links: [
      { type: 'repo', href: 'https://github.com/geongyu09/stack-link' },
      { type: 'npm', href: 'https://www.npmjs.com/package/stack-link' },
    ],
  },
  {
    id: 'geongyu-bridge',
    title: '@geongyu/react-native-bridge',
    startDate: '2026-02-01',
    endDate: '현재',
    category: 'npm 패키지',
    org: '개인',
    role: '단독',
    stack: [
      'TypeScript',
      'React',
      'React Native',
      'React Native WebView',
      'postMessage',
      'tsup',
      'Yarn Berry',
    ],
    description:
      '웹뷰와 앱 사이의 메시지가 유실되고 응답을 확인할 수 없던 문제를 풀려고 TCP 3-way handshake로 연결 시점을 맞추고 요청과 응답을 짝지어 주고받게 만든 React Native 웹뷰 브리지입니다.',
    details: [
      {
        phase: '상황',
        text: '산결 앱을 React Native로 만들면서 사용자 테스트를 빠르게 하려고 화면 대부분을 웹뷰로 띄웠으며, 웹과 앱이 하나의 서비스처럼 보이도록 서로 필요한 정보를 postMessage에 JSON 문자열로 담아 주고받아야 했습니다.',
        image: {
          src: '/assets/blog/webviewThreeWayHandshake/웹뷰란.png',
          alt: 'WebView 컴포넌트 코드와 웹뷰로 띄운 산결 앱 화면',
          caption: '화면 대부분을 웹뷰로 올린 산결',
        },
      },
      {
        phase: '문제 정의',
        text: '메시지 형식을 정해 둘 곳이 없어 보낼 때마다 다르게 작성했고, 리스너를 붙이고 떼는 코드는 리액트 생명주기와 맞지 않는 사이드 이펙트로 화면마다 흩어졌습니다. 웹이 준비되기 전에 보낸 메시지는 유실됐으며, 응답 처리도 없어 전달 여부와 에러를 확인할 수 없었습니다. WebView의 onLoad는 문서 로드만 알려 줘 자바스크립트 실행과 리스너 등록을 보장하지 못했고, injectedJavaScript로 연결 메시지를 보내도 리스너보다 먼저 실행돼 통신 시작 시점을 맞추지 못했습니다.',
      },
      {
        phase: '목표 설정',
        text: '메시지 형식부터 통신 가능 시점까지 함께 관리할 도구가 필요했고 FEConf에서 발표된 gronxb의 webview-bridge도 있었지만, 앱 개발이 처음이라 새 라이브러리를 익히기보다 필요한 기능을 직접 구현하는 편이 비용이 적다고 봤습니다. 메시지 타입 정의와 리액트 훅 형태의 API, 응답 처리, 에러 처리, 통신 가능 시점 관리를 지원하는 가벼운 코드를 직접 만들기로 했습니다.',
        links: [
          {
            href: 'https://github.com/gronxb/webview-bridge',
            label: '먼저 살펴본 webview-bridge',
          },
        ],
      },
      {
        phase: '액션',
        text: 'TCP 3-way handshake 방식을 참고해 웹이 연결을 시작하고 앱은 마지막 ACK를 받으면 준비 완료를 알리게 했으며, 연결 전에 보낸 메시지는 보관했다가 연결 뒤에 보냈습니다. 요청과 응답은 _id와 ack로 짝지어 응답이 오면 버퍼에 예약해 둔 콜백을 실행하게 했습니다. 송수신 계층과 콜백 예약 계층을 나눠 훅과 수신 컴포넌트로 제공했고, 요청과 응답 타입은 쓰는 곳에서 제네릭으로 정의하게 했습니다. /native와 /web 진입점을 나눠 npm에 배포한 뒤에는 v0.2.1에서 핸드셰이크 재시도와 onHandshakeError, 메시지와 왕복 시간과 미응답 요청을 확인하는 Inspector를 더했습니다.',
        image: {
          src: '/assets/blog/webviewThreeWayHandshake/improve-handshake.png',
          alt: '핸드셰이크와 요청 응답이 모두 담긴 전체 통신 순서도',
          caption: '연결을 맺고 요청과 응답이 오가는 전체 흐름',
        },
        code: {
          lang: 'typescript',
          caption: '응답의 ack로 예약한 콜백을 찾아 실행합니다.',
          code: `
            class WebViewBridge {
              private R_WND = new RWindow();

              public createMessage = <Body>(ref, opts) =>
                new Message<Body>(ref, this.R_WND, opts);

              // 응답에 실려 온 ack으로 예약해 둔 콜백을 찾습니다
              public renderCallback = (
                ack: string,
                body: unknown,
              ) =>
                this.R_WND
                  .popCallbacksById(ack)
                  .forEach((callback) => callback(body));
            }

            const Bridge = new WebViewBridge();

            Bridge.createMessage(webViewRef, {
              body: { type: 'getLocation' },
            }).send((response) => setPosition(response.body));
          `,
        },
        links: [
          {
            href: 'https://github.com/JNU-econovation/Soop-WEB/pull/11',
            label: '핸드셰이크를 붙인 PR',
          },
          {
            href: 'https://github.com/JNU-econovation/Soop-APP/pull/33',
            label: '요청과 응답을 나눈 PR',
          },
          {
            href: 'https://www.npmjs.com/package/@geongyu/react-native-bridge',
            label: 'npm 패키지',
          },
        ],
      },
      {
        phase: '결과',
        text: '산결에 핸드셰이크를 적용한 뒤에는 로그인 웹뷰를 띄우자마자 소셜 로그인 종류를 알려 주던 메시지가 더는 유실되지 않았으며, 기본 화면 전환이 끊기던 웹이 사용자의 화면 이동 요청을 브리지 메시지로 전달하면서 앱이 모든 화면 전환을 맡을 수 있었습니다. 산결에 이어 EEOS v4.0의 Expo 앱과 who-tech 웹뷰 앱에서도 같은 패키지를 들여와 쓰면서 메시지 유실과 응답 확인 문제를 프로젝트마다 다시 풀지 않게 됐습니다.',
        image: {
          src: '/assets/blog/webviewThreeWayHandshake/웹뷰시연.gif',
          alt: '웹에서 누른 버튼에 따라 앱이 화면을 전환하는 시연',
          caption: '앱이 화면 전환을 맡고 웹은 메시지로 요청합니다',
        },
        links: [
          {
            href: '/post/webviewThreeWayHandshake/',
            label: '개발 과정을 적어 둔 글',
          },
        ],
      },
      {
        phase: '결론',
        text: '웹뷰와 앱 사이에서 메시지가 유실되고 응답을 확인할 수 없던 문제를 스스로 정리한 뒤, TCP의 연결 방식과 HTTP의 메시지 형식을 참고해 양방향 통신을 지원하는 라이브러리의 기본 구조를 완성한 데 보람을 느꼈습니다. 아직 개선할 부분이 많아 앞으로도 라이브러리를 계속 다듬으려고 합니다.',
      },
    ],
    links: [
      {
        type: 'repo',
        href: 'https://github.com/geongyu09/react-native-bridge',
      },
      {
        type: 'npm',
        href: 'https://www.npmjs.com/package/@geongyu/react-native-bridge',
      },
    ],
  },
  // {
  //   id: 'auth-econovation',
  //   title: 'Auth-Econovation',
  //   startDate: '2026-03-01',
  //   endDate: '2026-06-30',
  //   category: '팀 프로젝트',
  //   org: '에코노베이션',
  //   role: 'FE 단독',
  //   description:
  //     '에코노베이션 동아리 내부 서비스들에 회원 통합 로그인을 제공하는 인증 서비스입니다.',
  //   thumbnail: '/assets/log/project/auth-econovation/login.webp',
  //   details: [
  //     '기존에는 서비스마다 JWT를 따로 발급하고 검증했습니다. EEOS는 액세스 토큰을 localStorage에 저장해 다른 도메인이나 서브도메인에서 공유가 안 됐고 웹뷰 앱에서는 Slack 로그인 페이지가 인증되지 않은 브라우저로 막혀 앱 전환의 선행 조건이 되기도 했습니다.',
  //     '크래프톤 재직 선배에게 와일드카드 도메인 쿠키 조언을 받아 One Cookie Domain SSO로 방향을 정했고 SSO 웹과 어드민 개발자 콘솔, 공식 문서 사이트는 Bun workspaces 하나로 묶어 각각 별도 Vercel 프로젝트로 배포합니다.',
  //     '회원가입 검증은 vitest를 처음 붙이면서 TDD로 만들었습니다. 이름과 아이디, 비밀번호, 비밀번호 확인, 기수 검증을 순수 함수 다섯 개로 나눈 뒤 경계값 분석 단위 테스트를 먼저 썼고 비밀번호가 바뀌면 확인 필드도 즉시 다시 검증해 stale closure를 막았습니다.',
  //     'v2에서는 vitest를 unit(node)과 integration(jsdom과 MSW) 두 프로젝트로 나눴고 회원과 클라이언트 seed에 무효화된 refreshToken 집합까지 단일 인메모리 스토어에 담아 MSW를 stateful하게 모킹했습니다.',
  //     'SPA의 fetch가 cross-origin 302를 따라가며 CORS 오류를 내는 바람에 BE는 200과 바디의 redirectUrl로 응답하고 프론트가 window.location.assign으로 이동하도록 리다이렉트 책임을 넘겼습니다. URL 조립은 단위 테스트가 가능한 순수 함수로, 이동은 부수효과로 분리했습니다.',
  //     '레포를 열자마자 .claude 하네스(TDD 워크플로우, 에이전트, 규칙)를 먼저 세우고 개발을 시작한 첫 프로젝트이기도 합니다.',
  //   ],
  // },
  {
    id: 'unified-debugger',
    title: 'Unified Debugger',
    startDate: '2025-11-01',
    endDate: '2025-11-30',
    category: '개발 도구',
    org: '개인',
    role: '단독',
    stack: [
      'JavaScript',
      'Rust',
      'Tauri',
      'Node.js',
      'Express',
      'WebSocket',
      'Chrome DevTools Protocol',
    ],
    description:
      'React Native 앱과 앱 안의 WebView를 한 화면에서 동시에 디버깅하는 Tauri 데스크탑 도구입니다.',
    details: [
      {
        phase: '상황',
        text: '산결 앱 출시 전 QA에서 네이티브 화면은 Expo DevTools로, iOS 웹뷰는 Safari로, Android 웹뷰는 Chrome 개발자 도구로 열어야 했습니다. 웹뷰는 렌더링이 시작된 뒤에야 디버깅을 연결할 수 있어 첫 화면의 요청을 확인하지 못했고, 네이티브 화면으로 전환하면 연결이 끊겨 화면을 바꿀 때마다 도구를 다시 열어야 했으며 함께 QA를 하던 PM에게 여러 도구를 오가는 절차를 설명하기도 어려웠습니다.',
        links: [
          { href: '/post/debuggingTool/', label: '만드는 과정을 적어 둔 글' },
        ],
      },
      {
        phase: '문제 정의',
        text: 'Flipper는 유지보수가 멈췄고 Reactotron은 웹뷰 확인과 커스텀을 지원하지 않았으며 Expo DevTools는 개발 모드에서만 동작해 QA에 쓰기 어려워 CDP 메시지를 조사했습니다. DevTools Frontend를 빌드해 페이지를 연결하고 패널도 수정했지만 내부 모듈 의존성과 배포 문제로 접었습니다. 다음으로 Expo DevTools Client Plugin으로 콘솔 메시지를 보내 봤지만 웹 로그는 브리지를 한 번 거쳐야 해서 기존 브리지와 통신이 겹칠 수 있었습니다. 게다가 XMLHttpRequest를 이미 감싼 axios와 오버라이딩이 충돌했고 axios 인터셉터로 우회하면 도구가 특정 라이브러리에 매이게 되어 플러그인 방식도 접었습니다.',
        image: {
          src: '/assets/blog/debuggingTool/image%208.png',
          alt: '콘솔 탭 이름이 바뀐 채로 열린 개발자 도구 화면',
          caption: '직접 빌드해 패널을 수정한 DevTools Frontend',
        },
        links: [
          {
            href: 'https://chromedevtools.github.io/devtools-protocol/',
            label: 'CDP 명세 문서',
          },
          {
            href: 'https://github.com/ChromeDevTools/devtools-frontend',
            label: 'devtools-frontend 소스',
          },
          {
            href: 'https://github.com/geongyu09/devtool-client',
            label: 'devtool-client 레포',
          },
        ],
      },
      {
        phase: '목표 설정',
        text: '개발자 도구도 주소가 있는 페이지로 실행할 수 있었으므로, 도구 하나를 고쳐 앱과 웹뷰를 모두 지원하는 대신 서로 다른 주소의 앱 개발자 도구와 웹뷰 개발자 도구를 iframe으로 한 화면에 띄우고 Node.js로 서빙하기로 했습니다. 앱과 웹뷰 양쪽에서 콘솔 로그와 네트워크 요청을 확인하는 기능을 우선 구현하되, 네트워크는 최소 기능부터 지원하기로 했습니다.',
      },
      {
        phase: '액션',
        text: 'Metro가 제공한 주소로 앱 디버거를 연결했으나 Android 웹뷰는 포트 포워딩 뒤에도 연결되지 않아, 페이지에 주입한 스크립트와 개발자 도구 사이에서 CDP 메시지를 중계하는 WebSocket 프록시를 만들고 목록에서 고른 페이지에 개발자 도구가 연결되게 했습니다. 주입한 스크립트가 콘솔과 fetch, XMLHttpRequest를 오버라이딩해 로그와 요청 상태를 보내고, 개발자 도구가 요청하면 복제해 둔 응답 본문을 돌려주게 했습니다. 두 도구를 iframe으로 나란히 띄운 뒤 프록시와 서빙 서버를 통합하고 가용 포트 선택과 Metro 대상 조회를 붙여 Tauri 앱으로 묶었습니다.',
        code: {
          lang: 'javascript',
          caption: '콘솔을 CDP 메시지로 바꿔 보내는 부분',
          code: `
            // 오버라이드 전에 원본 콘솔 메서드를 저장해 둡니다
            const originalConsole = {
              log: console.log.bind(console),
              error: console.error.bind(console),
              warn: console.warn.bind(console),
              info: console.info.bind(console),
              debug: console.debug.bind(console),
            };

            ["log", "error", "warn", "info", "debug"].forEach((method) => {
              const original = originalConsole[method];

              console[method] = function (...args) {
                // 도구가 찍는 로그까지 보내면 메시지가 계속 돕니다
                const firstArg = args[0];
                if (typeof firstArg === "string" && firstArg.startsWith("[RemoteDevTools]")) {
                  original.apply(console, args);
                  return;
                }

                original.apply(console, args);

                sendMessage({
                  method: "Runtime.consoleAPICalled",
                  params: {
                    type: method,
                    args: args.map((arg) => ({
                      type: typeof arg,
                      value: arg,
                      description: String(arg),
                    })),
                    timestamp: Date.now() / 1000,
                    stackTrace: { callFrames: [] },
                  },
                });
              };
            });
          `,
        },
        image: {
          src: '/assets/blog/debuggingTool/image%2024.png',
          alt: '웹페이지와 프록시 서버와 개발자 도구 서빙 서버를 잇는 구조도',
          caption: '웹페이지와 개발자 도구를 연결한 CDP 중계 구성',
        },
        links: [
          {
            href: 'https://github.com/geongyu09/multi-devtool/blob/main/public/devtools-client.js',
            label: '주입하는 devtools-client.js',
          },
          {
            href: 'https://github.com/geongyu09/multi-devtool/blob/main/server.js',
            label: '하나로 합친 server.js',
          },
          {
            href: 'https://github.com/geongyu09/multi-devtool/blob/main/docs/how-it-works.md',
            label: '작동 방식 문서',
          },
        ],
      },
      {
        phase: '결과',
        text: '앱과 웹뷰의 디버깅 정보를 확인하려고 Expo DevTools와 Safari, Chrome을 오가던 방식에서 벗어나 앱 개발자 도구와 웹뷰 개발자 도구를 한 화면에 띄워 앱의 콘솔 로그와 웹뷰의 네트워크 요청을 함께 볼 수 있게 됐습니다. 프록시와 서빙 서버를 통합한 Tauri 데스크탑 앱을 v0.1.0으로 릴리스해 소스를 내려받아 터미널 명령을 순서대로 실행하던 준비 절차를 없애고, 앱을 내려받아 바로 실행할 수 있게 했습니다.',
        image: {
          src: '/assets/blog/debuggingTool/Feb-10-2026_14-09-26.gif',
          alt: '앱과 웹뷰의 개발자 도구가 한 화면에 나란히 뜬 시연',
          caption: '한 화면에 나란히 띄운 두 도구',
        },
        links: [
          {
            href: 'https://github.com/geongyu09/multi-devtool',
            label: 'multi-devtool 레포',
          },
          {
            href: 'https://github.com/geongyu09/multi-devtool/releases/tag/v0.1.0',
            label: 'v0.1.0 릴리스',
          },
        ],
      },
      {
        phase: '결론',
        text: '명확한 레퍼런스가 거의 없어 예상하지 못한 문제마다 방향을 고쳤지만, DevTools Frontend가 소켓 반대편과 CDP 메시지를 주고받으면 동작하며 주소가 있는 페이지로도 실행된다는 사실을 앞선 실험에서 배워 iframe 구성을 정할 수 있었습니다. 쉽지 않았어도 만들고 싶었던 도구를 직접 구현했다는 점이 가장 좋았으며, 웹뷰에서 콘솔과 네트워크를 확인하는 기능에 이어 Elements와 Storage, Performance도 차례로 추가할 예정입니다.',
      },
    ],
    links: [
      { type: 'repo', href: 'https://github.com/geongyu09/multi-devtool' },
      {
        type: 'docs',
        href: 'https://github.com/geongyu09/multi-devtool/blob/main/docs/how-it-works.md',
        label: '작동 방식 문서',
      },
      {
        type: 'repo',
        href: 'https://github.com/geongyu09/multi-devtool/releases/tag/v0.1.0',
        label: 'v0.1.0 릴리스',
      },
    ],
  },
  {
    id: 'sangyeol',
    title: '산결 (Sangyeol)',
    startDate: '2025-04-01',
    endDate: '2026-08-01',
    category: '팀 프로젝트',
    org: '에코노베이션',
    role: '앱 + 웹 FE 전담',
    stack: [
      'TypeScript',
      'React Native',
      'Expo',
      'Next.js',
      'TanStack Query',
      'Tailwind CSS',
      'Yarn Berry',
    ],
    description:
      '등산 코스 검색과 실시간 위치 추적, 긴급 신고를 제공하는 크로스 플랫폼 등산 앱입니다.',
    quote: '“20대에게 산행을 재미있게, 그리고 안전하게 만들어줄 수 없을까?”',
    intro: [
      '2~30대는 등산하는 비율이 높지 않은데도 산행 중 사고 비율은 다른 연령대보다 가장 높습니다.',
      '저희 팀은 산행 사고 문제에 주목해 등산을 즐겁게 할 수 있게 하면서 산행 중에 생길 수 있는 사고를 예방하고 감지해 구조 요청까지 돕는 앱 산결을 개발하고 있습니다.',
    ],
    thumbnail: '/assets/log/project/sangyeol/cover.webp',
    details: [
      {
        tag: 'Platform',
        title: '웹뷰 기반 하이브리드 아키텍처 구축',
        summary: '스토어 심사 없이 배포 → 수정 반영 평균 1일 이내',
        images: [
          {
            src: '/assets/log/project/sangyeol/hybrid-release.svg',
            alt: '네이티브 화면은 스토어 심사를 거쳐야 하지만 웹뷰 화면은 웹 배포만으로 평균 1일 이내에 반영되는 배포 경로와 코스 탐색은 SSG, 마이페이지는 SSR로 나눈 렌더링',
            caption: '스토어 심사 없이 평균 1일 이내에 반영',
          },
          {
            src: '/assets/blog/webviewThreeWayHandshake/웹뷰시연.gif',
            alt: '웹뷰로 띄운 산결 앱의 마이페이지와 탭 화면을 넘겨 보는 시연',
            caption: '웹뷰로 띄운 산결 앱 화면',
          },
        ],
        text: '네이티브 앱으로 개발할 때보다 배포 주기를 줄이고 피드백 사이클을 빠르게 돌리려고 웹뷰 기반 개발 방식을 골랐고 변경 사항이 생기면 앱 스토어 심사 없이 즉시 업데이트를 배포할 수 있어서 버그 수정과 기능 개선을 평균 1일 이내에 반영할 수 있었습니다.\n\n초기 페이지 로딩 속도(FCP)를 높이려고 Next.js의 SSG와 SSR을 나눠 썼습니다. 자주 바뀌지 않는 코스 탐색 페이지는 SSG로 빌드 타임에 만들고 마이페이지처럼 동적 데이터가 필요한 페이지에는 SSR을 적용했습니다.',
        links: [
          {
            href: '/post/remind2025/',
            label: '웹뷰를 고른 배경을 적어 둔 회고',
          },
        ],
      },
      {
        tag: 'Platform',
        title: '웹-네이티브 양방향 통신 프로토콜 설계 및 구현',
        summary: '브리지 런타임 에러 90% 이상 감소',
        images: [
          {
            src: '/assets/log/project/sangyeol/bridge-errors.svg',
            alt: '도입 전을 100으로 둘 때 브리지 실수로 생기던 런타임 에러가 10 이하로 줄어든 막대그래프와 id와 ACK로 응답을 확인하는 요청-응답 흐름',
            caption: '브리지 런타임 에러 90% 이상 감소',
          },
          {
            src: '/assets/blog/webviewThreeWayHandshake/improve-handshake.png',
            alt: '네이티브와 웹이 syn, syn/ack, ack로 연결을 맺은 뒤 id를 붙인 요청과 응답 메시지를 주고받는 순서도',
            caption: '연결을 맺은 뒤 요청과 응답을 주고받는 흐름',
          },
        ],
        text: '웹뷰와 네이티브 앱 간 통신에 일반적으로 쓰이는 이벤트 기반 단방향 브리지는 응답을 확인할 수 없고 에러 처리가 어려워 디버깅 시간이 늘어나는 문제가 있었습니다.\n\nTCP의 핸드셰이크와 흐름 제어 개념을 가져와 요청-응답 기반 양방향 통신 프로토콜을 설계했고 각 메시지에 고유 ID를 붙이고 ACK 메커니즘을 구현해서 메시지 전달 보장과 재시도 로직을 합친 전이중 통신 레이어를 만들었습니다.\n\n웹에서 네이티브 기능을 호출할 때의 요청과 응답 타입은 TypeScript 제네릭으로 정의해 타입 안정성을 높였고 Promise 기반 인터페이스로 비동기 통신을 간소화하는 Custom Hook을 만들어서 브리지 관련 휴먼 에러로 생기던 런타임 에러를 90% 이상 줄였습니다.',
        links: [
          {
            href: '/post/webviewThreeWayHandshake/',
            label: '설계 과정을 적어 둔 글',
          },
        ],
      },
      {
        tag: 'Product',
        title: '네이티브 수준의 페이지 전환 UX 구현',
        summary: '"앱처럼 부드럽다" 응답 45% → 89%',
        images: [
          {
            src: '/assets/log/project/sangyeol/transition-ux.svg',
            alt: '사용성 테스트에서 「앱처럼 부드럽다」고 답한 비율이 45%에서 89%로 오른 막대그래프와 iframe 프리렌더링 순서, 가장자리 2.5rem과 너비 40% 기준의 스와이프 뒤로가기',
            caption: '「앱처럼 부드럽다」 응답 45% → 89%',
          },
          {
            src: '/assets/blog/appLikeWeb/back.gif',
            alt: '코스 목록 화면에서 왼쪽 가장자리를 밀어 이전 화면으로 돌아가는 뒤로가기 전환 시연',
            caption: '구현한 뒤로가기 전환',
          },
          {
            src: '/assets/blog/appLikeWeb/slide.gif',
            alt: '다음 화면이 옆에서 밀려 들어오는 슬라이드 전환 시연',
            caption: '구현한 슬라이드 전환',
          },
        ],
        text: '기존 웹 기반 페이지 전환은 로딩 지연과 깨짐 현상 때문에 네이티브 앱보다 사용성이 떨어졌습니다. 모든 라우팅을 네이티브에서 처리하면 화면마다 새로운 웹뷰를 생성해야 해서 초기 로딩 시간이 늘고 웹의 캐싱 이점을 활용할 수 없었으며 하나의 웹뷰 컴포넌트에서 여러 페이지를 관리하면 iOS의 스와이프 뒤로가기 제스처가 동작하지 않았습니다.\n\nNext.js의 Link 프리페칭 개념을 가져와 iframe 기반 프리렌더링 시스템을 만들었습니다. 사용자가 다음 페이지로 이동할 가능성이 높은 시점(링크 호버 또는 버튼 근처 스크롤)에 숨겨진 iframe에 해당 페이지를 미리 렌더링해 두고 실제로 전환할 때는 CSS Transform과 Transition으로 슬라이드 애니메이션을 보여 주어서 사용성 테스트에서 "앱처럼 부드럽다"는 응답 비율을 45%에서 89%로 높였습니다.\n\niOS Safari의 뒤로가기 스와이프 제스처를 웹뷰 환경에서 재현하려고 커스텀 제스처 인식 기능도 만들어서 화면 왼쪽 가장자리(2.5rem 이내)에서 시작하는 스와이프를 감지하고 드래그 거리에 비례해 이전 페이지를 실시간으로 밀어 보여 주다가 화면 너비의 40% 이상 드래그하면 뒤로가기를 실행하도록 했습니다.',
        links: [{ href: '/post/appLikeWeb/', label: '구현 과정을 적어 둔 글' }],
      },
      {
        tag: 'Platform',
        title: '앱과 웹뷰를 동시에 디버깅할 수 있는 환경 구축',
        summary: '개발자 도구 3개 → 한 화면 · 준비 시간 33% 단축',
        images: [
          {
            src: '/assets/log/project/sangyeol/debug-time.svg',
            alt: '기존 방식을 100으로 둘 때 디버깅 환경을 갖추는 시간이 67로 줄어든 막대그래프와 도구 세 개를 오가던 방식, 앱과 웹뷰의 DevTools를 한 화면에 띄운 통합 도구',
            caption: '디버깅 환경을 갖추는 시간 33% 감소',
          },
          {
            src: '/assets/blog/debuggingTool/Feb-10-2026_14-09-26.gif',
            alt: 'iOS 시뮬레이터 옆에 앱 DevTools와 웹뷰 DevTools를 한 화면에 띄워 검색 요청을 함께 확인하는 시연',
            caption: '앱과 웹뷰를 한 화면에서 보는 디버거',
          },
        ],
        text: '웹뷰 기반 앱의 QA를 하는 동안 디버깅 환경이 흩어져 있어서 네이티브는 Expo DevTools, iOS 웹뷰는 Safari, Android 웹뷰는 Chrome 개발자 도구를 각각 열어야 했습니다. 웹뷰는 렌더링이 시작된 뒤에야 디버깅 연결이 가능해서 앱 첫 화면에서 발생하는 요청은 확인조차 못 했고 네이티브 화면으로 전환되면 연결이 자동으로 끊겨 화면이 바뀔 때마다 도구를 다시 열어야 했습니다.\n\n앱 쪽은 Express 서버가 Metro Bundler의 /json에서 devtoolsFrontendUrl을 조회해 해당 주소로 리다이렉트하도록 구현했습니다. 웹 쪽은 주입한 스크립트가 프록시 서버와 WebSocket으로 연결되고 console과 fetch와 XMLHttpRequest를 기존 동작을 유지한 채 오버라이딩해서 특정 행동을 할 때마다 프록시에 요청을 보내면 메시지를 전달받은 프록시가 DevTools Frontend에 CDP 메시지를 보내 개발자 도구에 반영하도록 했습니다.\n\n앱과 웹의 개발자 도구를 iframe으로 한 화면에 함께 띄워 앱과 웹뷰의 디버깅 정보를 하나의 DevTools 화면에서 동시에 확인하는 도구를 완성했고 Safari와 Chrome과 Expo DevTools를 오가던 기존 방식보다 디버깅 환경을 갖추는 시간을 33% 줄였습니다.',
        links: [
          { href: '/post/debuggingTool/', label: '만드는 과정을 적어 둔 글' },
        ],
      },
    ],
    links: [
      {
        type: 'repo',
        href: 'https://github.com/san-gyeol/Sangyeol-FE',
        label: '모노레포',
      },
      {
        type: 'repo',
        href: 'https://github.com/JNU-econovation/Soop-APP',
        label: '이전 앱 레포',
      },
      {
        type: 'repo',
        href: 'https://github.com/JNU-econovation/Soop-WEB',
        label: '이전 웹 레포',
      },
    ],
  },
  // {
  //   id: 'csi-fall-detection',
  //   title: '캡스톤 · CSI 기반 낙상 감지',
  //   startDate: '2025-03-01',
  //   endDate: '2025-06-30',
  //   category: '인턴 · 학교',
  //   org: '전남대 소프트웨어공학과',
  //   role: '팀원',
  //   description:
  //     '박태준 교수님 지도로 멘토링을 받으며 중간 발표와 최종 발표를 마쳤습니다.',
  //   details: [
  //     '전남대 소프트웨어공학과 캡스톤 디자인 과제로 진행했고 박태준 교수님이 지도하셨습니다.',
  //     '"데이터셋 및 전처리" 발표자료를 만들어 맡았고 코드는 capstone 레포에 남아 있습니다.',
  //   ],
  //   links: [{ type: 'repo', href: 'https://github.com/geongyu09/capstone' }],
  // },
  // {
  //   id: 'abas-fe',
  //   title: 'ABAS-FE',
  //   startDate: '2025-01-01',
  //   endDate: '2025-05-31',
  //   category: '인턴 · 학교',
  //   org: 'bigdata-insight',
  //   role: '인턴 FE',
  //   description:
  //     '농업 빅데이터 연구실 인턴으로 데이터 처리와 업로드 페이지의 요구사항 대응을 맡았습니다.',
  //   details: [
  //     '매주 인턴 미팅에 참석하면서 데이터 처리 페이지와 업로드 페이지의 요구사항 대응을 담당했습니다.',
  //     '파일 종류 선택 에러 수정, 옵셔널 체이닝 누락, 비밀번호 정책 regex 변경, 데이터 처리 페이지 요구사항 반영, 업로드와 병합 변경사항 반영을 작업했습니다.',
  //   ],
  // },
  {
    id: 'eeos',
    title: 'EEOS',
    startDate: '2024-02-01',
    endDate: '2026-02-28',
    category: '팀 프로젝트',
    org: '에코노베이션 Black-company',
    role: 'FE 전담',
    stack: [
      'TypeScript',
      'Next.js',
      'React Native',
      'Expo',
      'TanStack Query',
      'Jotai',
      'Tailwind CSS',
      'Turborepo',
    ],
    description:
      '동아리 행사의 등록과 출석, 수요조사를 관리하는 서비스로, Next.js 웹과 Expo 앱을 하나의 모노레포에서 함께 운영했습니다.',
    quote: '“동아리 내에서 일어나는 모든 행사를 아카이빙하고 관리하자!”',
    details: [
      {
        tag: 'Soft Skill',
        title: '애자일 개발 프로세스 구축 및 빠른 기능 개선',
        text: '실사용자가 있는 프로젝트라 주 평균 3~5건의 UI/UX 개선과 신규 기능 요청이 들어와서 사용자 피드백을 빠르게 반영해야 했지만 초기에는 요구사항 정리부터 배포까지 평균 3~4주가 걸렸습니다. Padlet과 정기 인터뷰로 모은 피드백을 백로그로 정리하고 2주 단위로 스프린트를 돌려서 기능 요청부터 배포까지의 개발 사이클을 평균 2주 이내로 줄였습니다. Google Analytics로 사용자 행동 패턴을 분석하다가 "행사 당일에만 접속"하는 사용 패턴을 발견했고 평소에도 쓸 수 있는 커뮤니티 기능(게시판, 캘린더)을 만들고 서비스 접근성을 높이려고 플랫폼을 웹에서 앱으로 전환한 결과 월 활성 사용자가 40명에서 150명으로 3배 가까이 늘었습니다.',
      },
      {
        tag: 'Platform',
        title: '변경에 유연한 아키텍처 설계 및 개발',
        text: '동아리 서비스 특성상 주 평균 3~5건의 UI/UX 개선과 신규 기능 요청이 들어와 사용자 피드백을 빠르게 반영해야 했지만 초기에는 요구사항 정리부터 배포까지 평균 3~4주가 걸렸습니다. Headless Component 패턴으로 UI와 비즈니스 로직을 완전히 분리했습니다. 페이지마다 UI 요구사항이 다른 탭 컴포넌트를 Headless 컴포넌트로 추상화해 5개 이상의 화면에서 재사용했고 신규 기능 개발 시간을 평균 40% 줄였습니다. 비즈니스 로직은 프레젠테이션 레이어에서 떼어 내 독립적인 도메인 모듈로 관리했습니다. 행사 관리와 사용자 관리와 알림 시스템을 도메인별로 나누고 각 도메인의 주요 로직을 순수 함수로 작성해서 테스트와 유지보수를 편하게 했습니다.',
      },
      {
        tag: '배운 점',
        title: '예상하지 못한 요구사항에 대응하는 코드',
        text: '주간발표 중심 개편과 앱 전환을 거치며 실사용자가 있는 앱에는 예상하지 못한 방향의 요구사항이 계속 들어온다는 것을 체감했고 요구사항이 들어올 때마다 개발자가 할 수 있는 일로 새로운 요구사항에 유연하게 대응할 수 있는 코드 작성을 꼽게 됐습니다.',
      },
      {
        tag: '배운 점',
        title: '도메인을 나눠 변경의 범위 줄이기',
        text: '한 훅에 몰려 있던 페이지 로직을 관심사별 훅으로 나누면서 변경에 유연하고 재사용성이 높은 코드를 만들려면 먼저 도메인을 분리해야 하고 컴포넌트와 훅이 각자의 책임과 역할에 맞춰 자율적으로 동작하도록 작성해야 변경의 범위를 줄일 수 있다는 것을 깨달았습니다.',
      },
      {
        tag: '배운 점',
        title: '사용자에게 현재 상태 알려 주기',
        text: '토큰이 만료되면 사용자가 이유도 모른 채 서비스에 갇히는 문제를 겪으면서 사용자에게 현재 상태를 알려 주는 일이 생각보다 필요하다는 것을 깨달았습니다. 서비스상의 문제나 업데이트 같은 상황도 공지나 대체 경로 안내 같은 방식으로 사용자에게 잘 안내해야 한다고 봅니다.',
      },
      {
        tag: '배운 점',
        title: '사용자를 가까이에서 자주 만나기',
        text: 'GA로는 보이지 않던 접속하지 않는 이유를 커피챗과 인터뷰에서 듣고 나서 사용자의 데이터를 모으는 일이 매우 중요하다는 것을 깨달았고 데이터를 빠르게 모으려면 사용자를 가까이하고 자주 만날 필요가 있다는 것도 알게 됐습니다.',
      },
      {
        tag: '배운 점',
        title: '가장 위험한 가정부터 테스트하기',
        text: '프로덕트 엔지니어에게는 무엇이 틀리면 서비스 전체가 흔들릴 수 있는 위험한 부분인지를 명확히 인지하는 능력이 필요하다는 것을 깨달았습니다. 현실적으로 모든 코드에 테스트를 붙일 수는 없으므로 로그인처럼 가장 위험한 가정이 들어 있는 부분의 안정성을 보장하는 방식으로 테스트해야 합니다.',
      },
    ],
    links: [
      { type: 'repo', href: 'https://github.com/JNU-econovation/EEOS-FE' },
    ],
  },
  {
    id: 'econovation-recruit',
    title: 'Econovation-recruit',
    startDate: '2024-02-01',
    endDate: '2025-03-31',
    category: '팀 프로젝트',
    org: '에코노베이션',
    role: 'FE',
    stack: [
      'TypeScript',
      'Next.js',
      'TanStack Query',
      'Jotai',
      'Tailwind CSS',
      'Cypress',
      'pnpm',
    ],
    description:
      '동아리 신입모집 플랫폼으로 지원서 작성과 제출, 면접관용 칸반보드, 관리자용 TF 선정과 합불 상태 관리를 제공합니다.',
    details: [
      '서비스 이전에는 TF가 구글폼에서 트렐로와 Zapier, Slack 알림으로 이어지는 자동화를 손으로 돌리고 있었습니다. 합류 당시 코드는 한 달 만에 만들어져 복잡했던 터라 요구사항은 최대한 빨리 만들면서 시간이 나는 대로 리팩토링하는 방향으로 일했습니다.',
      '합류 직후 classnames 대신 tailwind-merge와 clsx를 합친 cn 유틸을 만들어 className을 받는 컴포넌트 전반에 적용했고 이후 팀 표준이 됐습니다.',
      '토큰을 localStorage 대신 쿠키에 저장하도록 바꾸고 리다이렉트만 하던 page 파일들은 middleware로 모았습니다. 프론트가 헤더의 토큰을 직접 쿠키에 넣는 방식이 XSS에 취약하다는 리뷰를 받아 BE가 HttpOnly 쿠키로 내려주는 쪽으로 바뀌었습니다.',
      '28기에는 Cypress로 희망분야 페이지와 지원 동기 페이지 시나리오를 썼습니다. beforeEach에서 쿠키와 스토리지를 비워 테스트를 고립시키고 alert 문구와 localStorage 값을 검증하는 커스텀 커맨드도 만들었지만 뒤 페이지일수록 beforeEach가 앞 페이지들을 실제 입력으로 통과해야 해서 실행 시간이 빌드보다 길어질 수 있다는 한계가 있었습니다.',
      '28기 실모집의 합불 상태관리 페이지에서 useQuery와 useMutation이 같은 키를 공유해야 했던 경험을 계기로 react-query를 전부 커스텀 훅으로 감싸자고 Discussion에서 제안해 팀 동의를 얻었습니다.',
      '백엔드와 논의하던 수정을 개발용 대신 운영용에 배포해 실사용 중인 서비스가 잠시 멈춘 사고를 겪었고 롤백한 뒤 main 머지와 배포를 분리하는 운영 배포 프로세스를 만들었습니다.',
      '29기 지원서 네비게이션 개편에서는 useEffect로 질문을 상태에 넣는 구조 때문에 서버와 클라이언트 렌더가 달라지는 hydration 버그가 생겨 navbar css가 틀어졌습니다. Navbar와 Question을 dynamic import의 ssr false 옵션과 스켈레톤으로 바꿔 해결했습니다.',
    ],
    links: [
      {
        type: 'repo',
        href: 'https://github.com/JNU-econovation/econo-recruit-fe',
      },
    ],
  },
  {
    id: 'neowagreen',
    title: '너와그린기린그림',
    startDate: '2023-11-01',
    endDate: '2024-06-30',
    category: '팀 프로젝트',
    org: '에코노베이션 *23#',
    role: 'FE 단독',
    stack: [
      'TypeScript',
      'Next.js',
      'TanStack Query',
      'Recoil',
      'Axios',
      'Tailwind CSS',
      'AWS S3',
    ],
    description:
      '학생 같은 비전문인도 펀딩을 열고 후원받을 수 있는 대학생 펀딩 중계 서비스입니다.',
    details: [
      '기존 펀딩 사이트는 상업적이고 이미 완성형인 프로젝트가 대부분이라 동아리 활동처럼 소소한 프로젝트를 시작하는 대학생은 인지도와 완성도에 밀려 투자를 받지 못하고 접는 경우가 많았습니다. 그래서 비전문인이 펀딩을 열고 후원받을 수 있는 플랫폼을 만들기로 했습니다.',
      'Next 환경 설정과 회원가입, 로그인, 레이아웃, 홈을 먼저 만들어 두고 winter-dev 3주 동안 펀딩 상세와 옵션, 결제 흐름, 홈 필터와 페이지네이션, 검색 디바운스, 서버 연결까지 구현했습니다.',
      '로그인 유지는 처음에 토큰을 localStorage에 두었다가 로그인한 사용자가 로그인 페이지에 접근하지 못하게 막는 제어를 Next.js 미들웨어로 붙이려 하니 서버에서 도는 미들웨어가 localStorage를 읽을 수 없어서 저장 위치를 쿠키로 바꿨습니다.',
      'S3 업로드 결과 URL을 상태에 넣은 직후 회원가입을 요청하면 리액트의 비동기 업데이트 때문에 이전 값이 실렸습니다. 업로드 응답 URL을 상태를 거치지 않고 제출용 객체에 바로 담는 방식으로 풀었고 비동기 업데이트 문제와 디바운스 작업은 winter-dev 기술 발표 소재가 됐습니다.',
      '헤더의 대학 검색은 입력할 때마다 목록 요청이 나가서 useDebounce 커스텀 훅(500ms)을 만들어 붙였고 TanStack Query의 staleTime을 하루로 두어 같은 검색어의 재요청을 막았습니다.',
      '이슈를 먼저 발행하고 PR을 올려 팀원 approve를 받은 뒤 머지하는 흐름을 여기서 처음 익혔습니다. 기획이 방대해지며 회의마다 같은 논의를 반복한 경험에서 "개발을 잘하는 것만으로는 좋은 개발자가 될 수 없다"는 인식이 생겼습니다.',
    ],
    links: [
      { type: 'repo', href: 'https://github.com/JNU-econovation/girin-grim' },
    ],
  },
  {
    id: 'cache-brain',
    title: 'Cache-Brain',
    startDate: '2023-09-01',
    endDate: '2023-11-30',
    category: '개인 프로젝트',
    org: '개인',
    role: '단독',
    stack: [
      'TypeScript',
      'Next.js',
      'NextAuth.js',
      'SWR',
      'Sanity',
      'Tailwind CSS',
    ],
    description: '암기 과목 공부를 돕는 커뮤니티형 학습 플랫폼입니다.',
    details: [
      'DB 대신 Headless CMS(Sanity)를 쓰고 프론트엔드와 서버를 Next.js 하나로 통합했으며 인증에는 NextAuth를, 데이터 페칭에는 SWR 컨텍스트를 붙였습니다.',
      '유저와 카드 상세, 학습 페이지, 캐러셀, 진행도 구조로 뼈대를 먼저 만든 뒤 디렉토리 구조와 url 모듈을 리팩터링했습니다.',
      '마지막으로 검색 모달과 search API, useDebounce를 직접 구현했습니다.',
    ],
    links: [{ type: 'repo', href: 'https://github.com/geongyu09/Cache-Brain' }],
  },
];

export default PROJECT_DATA;
