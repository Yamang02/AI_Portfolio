# Public Markdown Renderer

Public Renderer는 CommonMark와 GFM을 기본으로 한다. 임의 HTML과 사용자 정의 CSS는 해석하지 않는다. 링크는 안전한 프로토콜만 허용한다.

- Mermaid: `mermaid` 언어의 코드 펜스를 사용한다. 브라우저에서 strict 보안 설정으로 그리며 실패하면 원문 코드로 보인다.
- Callout: GitHub alert 문법 `> [!NOTE]`, `TIP`, `IMPORTANT`, `WARNING`, `CAUTION`을 사용한다.
- Collapsible: directive 문법을 사용한다. 호환을 위해 속성 없는 `<details><summary>제목</summary>내용</details>`만 구조화된 Markdown으로 변환한다. 그 외 원문 HTML과 속성은 렌더링하지 않는다.

```text
:::details[제목]
접힌 내용
:::
```

기존 원문과의 호환 대조는 실제 데이터가 준비되는 P08에서 수행한다. 표현 요구와 소유권은 [Behavior](../../product/behavior.md)와 [Renderer 계약](../../contracts/README.md)을 따른다.
