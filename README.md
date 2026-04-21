# sample-rr7

React Router v7 + 클린 아키텍처로 만든 **SSR TODO 샘플 앱**. 도메인 주도 설계와 프론트엔드 레이어 분리, 그리고 React Router의 프레임워크 모드를 실전에서 어떻게 조합하는지 보여주는 학습용 프로젝트입니다.

## 기술 스택

- **React Router v7** (framework 모드, SSR)
- **TypeScript** strict / **Vite 6**
- **Tailwind v4** + **shadcn/ui** (컴포넌트는 `app/client/components/ui/`에 직접 복사)
- **@freshgum/typedi** — 명시적 의존성 주입 (reflect-metadata 불필요)
- **인메모리 저장소** (Map 기반, 학습용)

## 시작하기

```bash
npm install
npm run dev        # http://localhost:5173
```

| 명령 | 설명 |
|---|---|
| `npm run dev` | Vite 개발 서버 (SSR + HMR) |
| `npm run build` | 프로덕션 빌드 |
| `npm run start` | 빌드 결과 실행 |
| `npm run typecheck` | 타입 제너레이션 + tsc |

## 프로젝트 구조 (요약)

```
app/
├── client/                 브라우저 전용
│   ├── features/           feature-sliced (todos, tags)
│   │   ├── types.ts        프론트 타입 계약
│   │   ├── hooks/          질의(useTodos) / 명령(useTodoMutations)
│   │   ├── headless/       상태·핸들러만 (render props, UI 없음)
│   │   └── ui/             프레젠테이셔널 (shadcn 소비)
│   ├── components/ui/      shadcn 컴포넌트
│   ├── lib/                cn() 등
│   └── app.css             Tailwind v4 + 테마 토큰
│
├── server/                 서버 전용 (클린 아키텍처)
│   ├── domain/             엔티티 · 레포지토리 인터페이스 · 토큰
│   ├── application/        Use Case 클래스
│   ├── infrastructure/     InMemory 레포지토리
│   ├── interfaces/
│   │   ├── controllers/    transport-agnostic orchestration
│   │   └── http/           도메인별 HTTP 어댑터 ⭐
│   ├── shared/             Logger, IdGenerator (DI 유틸)
│   └── container.ts        컴포지션 루트
│
├── shared/                 양쪽이 실제 import (intent 문자열 상수)
│
└── routes/                 React Router 바인딩
    ├── todos/
    │   ├── route.tsx       4줄 배럴
    │   ├── loader.ts       데이터 질의
    │   ├── action.ts       intent 디스패처
    │   ├── meta.ts
    │   └── intents/        intent → http 핸들러 레지스트리
    └── api/
        └── tags.ts         리소스 라우트
```

## 주요 아키텍처 결정

### 1. 서버는 클린 아키텍처, 레이어 의존은 안쪽으로만

```
routes → interfaces/http → interfaces/controllers → application → domain
                                                          ↑
                                   infrastructure (레포 구현) ───┘
```

도메인은 어디에도 의존하지 않고, 인프라는 도메인이 정의한 인터페이스만 구현합니다.

### 2. HTTP 어댑터 레이어 (`server/interfaces/http/`)

라우트가 컨트롤러를 **직접** 부르지 않고, 도메인별 HTTP 어댑터를 경유합니다.

```
페이지 action  POST /?index    → todoIntentRegistry → todoHttp.create/toggle/...
리소스 라우트  POST /api/tags  → tagHttp.create/remove/...
loader        GET  /           → todoHttp.list + tagHttp.list
```

FormData 파싱 같은 HTTP 관심사가 한 곳에 모여 있어, 여러 라우트가 같은 연산을 공유할 수 있습니다.

### 3. 라우트는 "4줄 배럴 + 분리 파일"

React Router는 한 모듈에서 `loader`, `action`, `default`, `meta`를 **모두 export**하라고 강제합니다. 대신 각 본문은 별도 파일로 빼고 `route.tsx`는 배럴로 유지:

```tsx
// routes/todos/route.tsx
export { TodoPage as default } from "~/client/features/todos/ui/TodoPage";
export { loader } from "./loader";
export { action } from "./action";
export { meta } from "./meta";
```

각 파일이 **단 하나의 책임**만 집니다.

### 4. Intent 레지스트리 패턴

한 페이지에서 여러 mutation이 필요할 때, action 함수에 switch를 쌓지 않고 **intent 문자열 → 핸들러** 맵을 씁니다.

```ts
// routes/todos/intents/index.ts
export const todoIntentRegistry = {
  [TODO_INTENTS.CREATE]:      todoHttp.create,
  [TODO_INTENTS.TOGGLE]:      todoHttp.toggle,
  [TODO_INTENTS.DELETE]:      todoHttp.remove,
  [TODO_INTENTS.ATTACH_TAG]:  todoHttp.attachTag,
  [TODO_INTENTS.DETACH_TAG]:  todoHttp.detachTag,
};
```

Intent 문자열은 `app/shared/intents/todo-intents.ts`에 **단일 선언**되어 클라이언트 훅과 서버 레지스트리가 같은 상수를 import합니다.

### 5. 프론트엔드는 headless + UI 분리

```ts
<TodoForm>
  {({ title, setTitle, submit, canSubmit }) => (
    /* 렌더링은 원하는 대로 */
  )}
</TodoForm>
```

로직(상태, 유효성, mutation 호출)은 `headless/`에, 마크업은 `ui/`에. 같은 로직으로 다른 UI를 언제든 갈아끼울 수 있습니다.

### 6. DI는 `@freshgum/typedi` (명시적 의존성)

원본 `typedi`는 `reflect-metadata`에 의존하는데 Vite/esbuild가 decorator metadata를 안정적으로 emit하지 못해 런타임 오류가 났습니다. fork 버전은 **deps 배열을 명시**해서 해결:

```ts
@Service([TODO_REPOSITORY, IdGenerator, Logger])  // ← 생성자 순서와 일치
export class CreateTodoUseCase {
  constructor(
    private readonly todoRepository: ITodoRepository,
    private readonly ids: IdGenerator,
    private readonly logger: Logger,
  ) {}
}
```

## 주요 기능

- **TODO**: 생성 / 완료 토글 / 삭제
- **태그**: 생성 / 색상 선택 / 삭제 (삭제 시 모든 TODO에서 자동으로 분리 — 참조 무결성)
- **TODO ↔ 태그 연결**: 드롭다운으로 붙이기, 칩 클릭으로 떼기
- **SSR**: 초기 HTML에 데이터가 포함되어 JS 없이도 페이지가 보임
- **Progressive enhancement**: `<Form>` + `useFetcher` 병행으로 JS 비활성화 시에도 일부 동작

## 학습 포인트

이 레포를 읽으며 얻을 수 있는 것:

- React Router v7 framework 모드에서 **loader/action/meta**가 어떻게 라우트 모듈에 묶이는지
- Next.js Page Router의 `getServerSideProps` + `pages/api` 감각을 **loader + action + 리소스 라우트**로 어떻게 옮기는지
- 페이지 전용 / 공용 / 부분 공용 API를 **어떤 기준으로 어디에 둘지**
- **클린 아키텍처**를 실제 SSR 웹앱에 적용할 때 생기는 경계(HTTP 어댑터 레이어)의 필요성
- **헤드리스 컴포넌트**로 로직·마크업을 쪼개는 render-props 패턴
- TypeScript DI 라이브러리 선택 시 **Vite/esbuild 호환성** 이슈와 해결 방법

## 향후 확장 시 손댈 곳

- **저장소 교체 (예: PostgreSQL)**: `app/server/infrastructure/repositories/`에 새 구현 추가 + `container.ts`의 토큰 바인딩 한 줄만 변경
- **새 도메인 추가 (예: User)**: 서버 레이어 6개 (entity/repo/useCase/controller/http/container) + 프론트 feature 1개 + intent 상수
- **새 mutation 추가**: http 핸들러 함수 1개 + intent 상수 1줄 + 레지스트리 1줄 + 프론트 훅 메서드 1개

`app/CLAUDE.md`에 AI 코드 어시스턴트용 상세 가이드도 별도로 정리되어 있습니다.
