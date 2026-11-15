---
title: 'key 하나로 시작한 첫 오픈소스 기여, suspensive'
date: '2026년 09월 08일'
description: 'suspensive의 Suspense.with()로 감싼 컴포넌트에 key를 넣을 수 없던 타입 버그를 고치며 첫 오픈소스 PR을 올리고, 메인테이너와 Copilot 리뷰를 거쳐 비-JSX 사용 방법과 React 18, 19의 ref 전달 차이까지 검증한 과정을 회고하였습니다.'
thumbnail: '/assets/blog/keyOpenSource/thumbnail.webp'
tags: 'opensource suspensive react typescript 회고'
timeStamps: 1788825600000
---

# key 하나로 시작한 첫 오픈소스 기여, suspensive

## 로딩과 에러 처리를 모듈 안에 묶으려고 suspensive를 사용했다

suspensive는 토스가 만든 React 라이브러리로, Suspense와 ErrorBoundary를 선언적으로 사용할 수 있게 도와준다. `<Suspense>`와 `<ErrorBoundary>` 컴포넌트를 제공하며, 컴포넌트를 인자로 받아 로딩과 에러 처리가 붙은 새 컴포넌트를 반환하는 고차 컴포넌트(Higher-Order Component, HOC) 방식의 `Suspense.with()`와 `ErrorBoundary.with()`도 제공한다.

Suspense를 사용하는 컴포넌트는 데이터를 기다리는 동안 Promise를 던지고 조회에 실패하면 에러를 던지기 때문에, 부모가 `Suspense`와 `ErrorBoundary`로 감싸야 로딩 화면과 에러 화면을 표시할 수 있다. 모듈을 재사용할 때마다 로딩과 에러 처리를 부모에게 넘기는 방식이 불편했는데, 매번 Suspense로 감싸야 한다면 모듈이 내부에서 Promise나 에러를 던진다는 동작을 사용하는 쪽이 알고 있어야 한다고 생각했기 때문이다. 그래서 `Suspense.with()`로 모듈 단위에 로딩과 에러 처리를 묶어 컴포넌트 본문의 로직과 분리하는 방향으로 suspensive를 사용했다.

## key를 넣다가 버그를 발견했다

산결 리뉴얼 앱에서 화면 아래에 펼쳐지는 바텀시트를 만들고 있었다. 섹션 단위의 큰 컴포넌트들을 차례로 넘겨 볼 수 있도록 캐로셀을 직접 구현했고, 컴포넌트 배열을 인자로 받아 순서대로 렌더하도록 했다.

![왼쪽은 기상 정보와 산행 복장 섹션을 캐로셀로 보여 주는 2025년 산결 앱의 바텀시트, 오른쪽은 코스 사진을 캐로셀로 보여 주는 현재 산결 앱의 바텀시트](/assets/blog/keyOpenSource/bottom-sheet-carousel-compare.png)

각 섹션에서는 화면에 필요한 데이터를 조회했다. 데이터 조회가 끝나기 전까지 대체 화면을 표시하는 React의 Suspense를 함께 사용했는데, 당시에는 조회 결과를 렌더하는 `SuspenseQuery`와 컴포넌트를 Suspense로 감싸는 suspensive의 `Suspense.with()`를 사용했다. 섹션마다 `Suspense.with()`를 호출해 반환받은 컴포넌트를 배열에 넣었다. 섹션을 배열에 넣는 코드는 다음과 같이 작성했다.

```tsx
// 섹션마다 Suspense.with()로 대체 화면을 지정하고, 안에서 SuspenseQuery로 조회 결과를 렌더한다.
const WeatherSection = Suspense.with({ fallback: <WeatherSkeleton /> }, () => (
  <SuspenseQuery {...weatherQueryOptions()}>
    {({ data }) => <Weather data={data} />}
  </SuspenseQuery>
))

const GearSection = Suspense.with({ fallback: <GearSkeleton /> }, () => (
  <SuspenseQuery {...gearQueryOptions()}>
    {({ data }) => <Gear data={data} />}
  </SuspenseQuery>
))

// 캐로셀은 컴포넌트 배열을 받아 순서대로 렌더한다.
<Carousel items={[<WeatherSection />, <GearSection />]} />
```

배열에 넣자 각 요소를 구별하는 `key`가 필요하다는 린트 에러가 떴는데 `key`를 추가했더니 이번에는 문자열을 `never` 타입에 할당할 수 없다는 타입 에러가 떴다. 배열에서 요구하는 `key`를 넣을 수 없는 상황을 줄이면 다음과 같다.

```tsx
// props가 없는 컴포넌트를 Suspense로 감싼다.
const Wrapped = Suspense.with({ fallback: null }, () => <></>)

// 배열 요소를 구별할 key를 넣으면 타입 에러가 발생한다.
const list = [<Wrapped key="a" />, <Wrapped key="b" />]
// Type 'string' is not assignable to type 'never'.
```

에러를 보자마자 suspensive의 타입 선언을 살펴봐야겠다고 느꼈다. React에서 사용하는 `key`를 추가한 코드라서 우선 `Suspense.with()`로 반환받은 컴포넌트의 타입을 확인하기로 했다.

## 생각보다 어렵지 않아 보이는데?

suspensive 코드를 직접 찾아보니 `with`의 타입 매개변수 `TProps`에 기본값으로 지정된 `Record<string, never>`가 원인이었다. `Record`는 키와 값의 타입을 지정하는 TypeScript 유틸리티 타입으로, `Record<string, never>`를 사용하면 문자열 키의 값에 어떤 값도 할당할 수 없게 된다. 따라서 문자열 키에 포함되는 `key`에도 문자열을 넣을 수 없었다.

컴포넌트를 받아 새로운 컴포넌트를 반환하는 고차 컴포넌트(Higher-Order Component, HOC)의 타입 기본값을 수정하면 해결할 수 있겠다고 생각했다. 수정할 내용이 적어 보여서 이번 기회에 한번 오픈소스에 기여해 보고 싶었다. 처음 적용한 변경은 다음과 같다.

```tsx
// 변경 전에는 모든 문자열 키의 값을 never로 제한했다.
Record<string, never>
// 변경 후에는 선언할 키를 never로 지정했다.
Record<never, never>
```

`Suspense`, `ErrorBoundary`, `ErrorBoundaryGroup`, `Delay`, `ClientOnly` 다섯 컴포넌트에서 기본값을 수정했다. 각 컴포넌트의 `*.test-d.tsx` 파일에 타입 검사 결과를 확인하는 테스트도 추가했고 다음 배포에서 수정 버전을 올리도록 `@suspensive/react`의 patch changeset도 작성했다.
오픈소스 기여가 처음이라 익숙하지 않아서 AI의 도움을 많이 받았다. 본문은 어떻게 작성해야 하는지, 기여 절차는 어떻게 되는지 같은 것을 AI에게 물어보면서 2026-08-24에 PR #1981을 올렸고 답변을 받기까지 2주에서 3주 정도 기다렸다. 당시에는 HOC 타입의 `string`을 `never`로 바꾼 정도여도 필요한 코드를 고쳤으니 나쁘지 않게 했다고 생각했다.

## "Good catch, thanks!"

![메인테이너가 PR에 승인을 권장하며 “Good catch, thanks!”라고 남긴 리뷰 댓글](/assets/blog/keyOpenSource/maintainer-approve-comment.png)

PR을 올리고 2주 뒤에 프로젝트를 관리하는 메인테이너가 변경을 승인하며 “Good catch, thanks! 👀🦅”라고 적어 주었다. [승인 리뷰](https://github.com/toss/suspensive/pull/1981#pullrequestreview-5138843797)를 받은 당일에는 너무나도 신이 났던 기억이 있다. 메인테이너의 리뷰와 함께 확인한 Copilot 리뷰에는 다섯 컴포넌트에 공통으로 적용되는 지적이 있었다.

React 엘리먼트를 태그 형태로 작성하는 JSX(JavaScript XML)에서는 임의의 속성을 넣으면 타입 에러가 발생했지만 컴포넌트를 함수로 직접 호출하거나 컴포넌트의 속성 타입을 추출해 값을 할당하면 같은 속성도 허용됐다. 내가 추가한 타입 테스트는 JSX만 다뤘기 때문에 JSX 밖의 사용 방법을 놓쳤다. [Copilot 댓글](https://github.com/toss/suspensive/pull/1981#discussion_r3955489458)에서는 선택적인 `key` 속성을 포함하는 React의 `Attributes` 타입을 검토하고 직접 호출 및 속성 타입 할당에 대한 테스트를 추가하자고 제안했다.

메인테이너는 이어서 [react-error-boundary의 구현을 참고할지 제안하는 댓글](https://github.com/toss/suspensive/pull/1981#discussion_r3955555224)에 나를 언급했다. `key` 에러를 고치려던 수정에서 다른 호출 방법까지 검토하는 모습을 보며 정말 실력자라는 생각이 들었다. 나는 아직 멀었다고 느꼈고 비슷한 통찰력을 갖추려면 오랜 시간 코드를 읽고 검증해야겠다고 생각했다.

## 오픈 소스에서 주체성 갖기

![메인테이너가 react-error-boundary 구현을 참고할지 “Do we should refer”라고 제안하며 나를 언급한 PR 댓글](/assets/blog/keyOpenSource/maintainer-we-comment.png)

구현을 참고하자는 댓글에서 처음 눈에 들어온 단어는 “We”였다. 처음 이 리뷰를 보았을 때에는 이어지는 말로 미루어 “We”가 가리키는 사람들이 코드를 수정할 수 있는 사람들이어야 한다고 생각했다. 그래서 메인테이너들끼리 방향을 결정하는 말로 받아들였고 프로젝트를 관리하는 사람들만의 결정에 내가 불린 듯한 권위적인 뉘앙스를 느꼈었다.

하지만 오픈소스 기여 경험이 있는 지인과 이야기를 나누면서 댓글을 다르게 읽게 됐다. "We"가 가리키는 말은 나와 메인테이너를 포함해 코드에 관여하는 모두를 주인으로 놓고 우리 함께 결정하자는 제안으로 받아들일 수 있었다. 메인테이너의 의도를 직접 물어본 적은 없지만 같은 위치에서 의견과 조언을 건네는 표현으로 읽으니 너무나 감격스러웠다. 오픈소스에서는 모두가 코드의 주인이며, 주인으로서 주체성을 가지고 더 나은 코드를 작성하기 위해서 함께 논의하자는 스탠스로 대화할 수 있구나 싶었다.

답변할 때도 내 의견과 판단의 근거를 함께 적기로 했고 제안한 구현을 직접 확인해 보고 변경 범위를 어떻게 나누면 좋을지 의견을 썼다. 나도 다른 사람의 코드를 리뷰할 때 “우리가 이렇게 바꾸는 게 맞을까?”처럼 상대를 함께 결정할 사람으로 대하고 싶다.

## 정말 forwardRef로 바꿔야 할까?

리뷰어가 지적한 것은 JSX에서는 임의의 속성이 타입 에러가 되지만 컴포넌트를 직접 호출하거나 속성 타입을 할당하면 같은 속성이 허용되는데, 내가 추가한 타입 테스트는 JSX만 다뤘다는 점이다. 이런 지적을 이해하려면 처음 변경한 `Record<never, never>`부터 다시 살펴봐야 했다. 키가 `never`이면 선언할 속성이 없어서 TypeScript의 빈 객체 타입인 `{}`로 줄어든다. `{}`를 속성을 전혀 허용하지 않는 타입으로 생각했지만, 처음 시도한 구현에서는 JSX와 직접 호출의 타입 검사 결과가 달랐다. 놓친 사용 방법을 확인하기 위해 JSX와 비-JSX 코드를 함께 살펴봤다.

```tsx
import type { ComponentProps } from 'react'

// Record<never, never>로 기본값을 수정한 구현을 사용한다.
const Wrapped = Suspense.with({ fallback: null }, () => <></>)

// JSX에서는 임의의 속성이 거부된다.
const element = <Wrapped foo="bar" />

// 직접 호출과 props 타입 할당에서는 같은 속성이 허용된다.
Wrapped({ foo: 'bar' })
const props: ComponentProps<typeof Wrapped> = { foo: 'bar' }
```

`ComponentProps<typeof Wrapped>`를 사용하면 `Wrapped`에 전달할 속성의 타입을 추출할 수 있다. 나는 태그 형태의 코드만 테스트했기 때문에 함수 호출과 타입 할당에서도 임의의 속성을 거부하는지 확인하지 못했다. `Attributes`처럼 알려진 선택적 속성이 있는 타입을 기본값으로 사용하면서 허용되지 않아야 하는 사용 방법까지 테스트할 필요가 있었다.

메인테이너가 참고하자고 제안한 `withErrorBoundary()`에서는 내부 컴포넌트로 `ref`를 전달하도록 구현돼 있었다. `ref`를 사용하면 부모 컴포넌트에서 내부의 화면 요소 등에 접근할 수 있고 연결된 값은 `ref.current`에서 확인할 수 있다. `forwardRef()`를 호출하면 `props`와 `ref`를 인자로 받는 렌더 함수를 바탕으로 컴포넌트가 반환된다. React 18에서도 감싼 컴포넌트 안으로 `ref`를 전달하려면 이런 처리가 필요했다.

그래서 `forwardRef<ComponentRef<TComponent>, ComponentProps<TComponent>>()`를 사용하는 구현을 시험했다. `ComponentRef`로 내부 컴포넌트에서 받을 참조의 타입을 지정했고 `ComponentProps`로 속성 타입을 지정했다. 렌더 함수에서는 `createElement(Component, { ...props, ref })`를 호출해 내부 컴포넌트에 속성과 `ref`를 전달했다. [withErrorBoundary 구현](https://github.com/bvaughn/react-error-boundary/blob/main/lib/utils/withErrorBoundary.ts)도 이런 전달 방법을 사용하는 참고 자료였다.

타입 선언뿐 아니라 렌더한 뒤의 결과도 확인하려고 React 렌더러인 `react-dom`의 18.3.1과 19.2.6을 직접 설치했다. [PR 답글](https://github.com/toss/suspensive/pull/1981#discussion_r3958255128)에 적은 비교 결과는 다음과 같다.

| | 현재 구현 | forwardRef 구현 |
|---|---|---|
| React 18 | `ref.current === null` + 경고 | 정상 연결 |
| React 19 | 정상 연결 | 정상 연결 |

기존 구현에서는 감싼 컴포넌트의 속성에서 `ref` 타입을 추론하므로 `ref`를 넣어도 타입 에러가 발생하지 않았지만 React 18에서 렌더하면 `ref.current`가 `null`이고 함수 컴포넌트에는 ref를 줄 수 없다는 경고가 발생했다. 타입 검사는 통과하지만 실행 결과가 달랐던 예제도 답글에 적었다.

```tsx
import { createRef, forwardRef } from 'react'

// 내부 div에 ref를 연결할 수 있는 컴포넌트를 만든다.
const Inner = forwardRef<HTMLDivElement, { text: string }>(({ text }, ref) => <div ref={ref}>{text}</div>)
const WrappedInner = Suspense.with({ fallback: null }, Inner)
const ref = createRef<HTMLDivElement>()

// 타입 에러는 없지만 React 18에서 렌더하면 ref.current가 null이다.
const el = <WrappedInner ref={ref} text="t" />
```

React 19에서는 `ref`를 일반 속성으로 전달할 수 있어서 기존 구현으로도 정상 연결됐고 `forwardRef()`를 사용한 구현에서는 React 18과 19 모두 연결됐다. 나는 두 버전의 실행 결과를 답글에 적고 변경 방향을 제안했다.

라이브러리의 설계 결정을 깊이 알지 못해서 React 18의 ref 미전달을 버그라고 확정하기는 어려웠다. 다만 `^18 || ^19`를 지원한다고 명시한 라이브러리에서 버전에 따라 연결 여부가 달라지면 사용자가 혼란스러울 수 있다고 판단했다. 시험한 `forwardRef` 구현으로 변경하면 ref 전달뿐 아니라 `key` 문제와 비-JSX 호출의 속성 제한도 함께 해결할 수 있었다.

한꺼번에 수정하기에는 기존 PR보다 변경 범위가 커져서 이번 PR에서는 기본값을 `Attributes`로 수정하고 비-JSX 코드의 잘못된 사용을 거부하는 테스트를 추가하자고 제안했다. 후속 PR에서는 다섯 컴포넌트의 `with`를 `forwardRef` 기반으로 변경하고 React 18과 19 양쪽에 ref 전달 테스트를 추가하는 방향으로 의견을 썼다. 한 PR에서 모두 수정하는 편이 낫다면 그렇게 진행할 수 있다는 말도 덧붙였다.

## 18에서는 안 되고 19에서는 되는 라이브러리

`@suspensive/react`의 `package.json`을 보면 `peerDependencies`에 `"react": "^18 || ^19"`가 적혀 있어서 React 18부터 19까지 지원한다는 것을 알 수 있다.

![GitHub에서 본 @suspensive/react의 package.json으로, peerDependencies에 "react": "^18 || ^19"가 강조되어 있는 화면](/assets/blog/keyOpenSource/suspensive-react-peer-dependencies.png)

하지만 `ref`를 전달하는 방법은 버전에 따라 달랐다. [React 공식 문서](https://react.dev/reference/react/forwardRef)에서는 React 19부터 `ref`를 속성으로 전달할 수 있어서 `forwardRef()`가 필요하지 않다고 안내한다.

![React 공식 문서의 forwardRef 페이지 상단에 “In React 19, forwardRef is no longer necessary. Pass ref as a prop instead.”라는 Deprecated 안내가 표시된 화면](/assets/blog/keyOpenSource/react-docs-forwardref-deprecated.png)

그래서 React 19의 작성 방법만 보고 구현을 검토하면 React 18의 실행 결과를 놓칠 수 있었다.

내가 사용하는 버전에서 타입 에러가 사라졌다는 사실만으로 수정이 끝났다고 판단해서는 안 됐다. 라이브러리에서 지원한다고 명시한 버전이라면 사용자가 같은 기능을 기대할 수 있어야 한다고 생각했고 버전에 따라 ref가 전달됐다가 전달되지 않는 상태는 개선할 필요가 있다고 느꼈다.

라이브러리를 사용할 프로젝트에서 함께 설치해야 하는 패키지의 지원 버전 범위는 `package.json`의 `peerDependencies`에 적혀 있다. 앞으로 라이브러리의 PR을 작성하기 전에는 지원 범위부터 확인하려 하며 지원 범위를 확인한 뒤에는 각 버전에서 코드를 실행해 같은 결과가 나오는지 검사해야 한다. 사용자가 선택한 지원 버전에서도 같은 동작을 제공해야 한다는 책임을 이번 검증에서 배웠다. 또 현재 테스트 코드가 React 19 기준으로만 작성돼 있어서 React 18에서의 동작은 테스트로 확인되지 않는다는 것도 발견했고, 다음에는 React 18에서도 테스트가 실행되도록 기여해 보려 한다.

## 오픈소스에서 어떤 마음과 시각을 가져야 하는지 배운 첫 기여

이번 오픈소스 기여가 내게는 정말 좋은 성장의 기회였다. 코드를 고치는 일보다 메인테이너와 의견을 주고받으며 배운 것이 더 많았고, 오픈소스에서 내가 어떤 마음으로 임해야 하고 어떤 시각으로 코드를 바라봐야 하는지를 처음으로 깨달았다.

내 환경에서 동작한다는 사실만 보고 안심할 수 없었다. 라이브러리가 지원하겠다고 밝힌 모든 버전의 사용자를 떠올리며 직접 실행해 확인하고, 확인한 결과와 내 의견을 근거와 함께 말해야 했다. 상대의 판단을 존중하면서도 모르는 설계는 묻고 배우는 태도 역시 오픈소스에서 함께 일하는 방법이었다.

이번 기여를 계기로 앞으로도 많은 기여를 이어가려 한다. 먼저 React 18에서도 테스트가 실행되도록 테스트 코드를 보완하는 기여에 도전하고, 내가 쓰지 않는 버전의 사용자까지 생각하며 코드를 검토하는 개발자로 성장하고 싶다.

## 참고 자료

- [toss/suspensive PR #1981](https://github.com/toss/suspensive/pull/1981)
- [react-error-boundary의 withErrorBoundary 구현](https://github.com/bvaughn/react-error-boundary/blob/main/lib/utils/withErrorBoundary.ts)
- [React 공식 문서의 forwardRef](https://react.dev/reference/react/forwardRef)
- [React 19의 ref as a prop 안내](https://react.dev/blog/2024/04/25/react-19#ref-as-a-prop)
