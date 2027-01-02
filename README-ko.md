# dsh-lawcite-adapter

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 호환) · Node `^24.22.3 || >=26.13.1` · 오프라인 읽기 전용 로컬 플러그인
<!-- /automd:compat -->

## 개요

`dsh-lawcite-adapter`는 변호사, 사내 법무 및 법률 문서 작성자를 위한 오프라인 읽기 전용 DeepSeek Harness(DSH) 플러그인입니다. JSON 또는 YAML 형식의 법령 인용 목록(문서 헤더 + 인용별 행)을 읽어 번들 규칙 팩 `rules/lawcite-adapter.yaml`(`LC-001`–`LC-008`)에 따라 법령명과 조문 번호, 표준 중국어 조문 형식, 직접 인용 원문 기재, 기관별 효력 상태 어휘, 인용 위치·논증 역할, 문서 헤더, 인용 번호 고유성 및 템플릿 플레이스홀더 잔존 여부를 행과 열 단위로 점검합니다.

![dsh-lawcite-adapter 도구 카드 스크린샷](docs/assets/dsh-lawcite-adapter-tool-card-2026-12-13.png)

## 빠른 시작

1. 플러그인 설치:

```sh
dsh plugin --profile <name> add dsh-lawcite-adapter
```

2. profile patch에 활성화(기본 `rules/lawcite-adapter.yaml`로 바로 실행 가능):

```yaml
- insert:
    - id: dsh-lawcite-adapter
      name: dsh-lawcite-adapter
```

3. 등록 확인 및 샘플 실행(`lib/` 생성을 위해 먼저 `pnpm run build` 실행):

```sh
# macOS / Linux
dsh --profile <name> --dump-config | grep 'dsh-lawcite-adapter'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-lawcite-adapter'
node samples/quickstart/run.mjs --check
```

제거: `dsh plugin --profile <name> remove dsh-lawcite-adapter`

## 핵심 기능

- **인용 검증 가능성 8개 규칙**: 법령명·조문 번호(`LC-001`), 표준 중국어 조문 패턴(`LC-002`), 직접 인용 원문(`LC-003`), 기관 효력 상태 어휘(`LC-004`), 인용 위치·역할(`LC-005`), 문서 제목·유형(`LC-006`), 인용 번호 고유성(`LC-007`), 플레이스홀더 잔존(`LC-008`)을 점검합니다.
- **투명한 심각도와 명시적 건너뜀**: 8개 규칙 모두 `institutional-configuration`(`info`)이며, `LC-004`는 `values` 미설정 시 조용히 통과하지 않고 `skipped`로 보고합니다.
- **생략 인용 보호**: `LC-008`은 의도적으로 `略`을 제외해 `……（略）` 같은 적법한 생략 인용을 오탐하지 않습니다.
- **로컬 읽기 전용 실행**: 원본 수정, 네트워크 요청, 모델 호출이 없으며 `native`와 `ptc` 모드를 모두 지원합니다.

## 작동 방식

문서 헤더와 인용 행의 7개 핵심 필드를 버전 관리되는 YAML 규칙(`LC-001`–`LC-008`)과 결정론적으로 대조해 `issues[]`와 `skipped[]`를 출력하며, 법령의 실존 여부·현행 효력·사안 적용성은 판단하지 않는 경계를 유지합니다.

![dsh-lawcite-adapter 필드 및 규칙 검증 흐름](docs/assets/dsh-lawcite-adapter-flow-v5-light.svg)

## 명령, 도구 및 UI

- **도구**: `lawcite_adapter`(`file` 또는 인라인 `material` JSON/YAML 지원, `native`/`ptc` 호환; 전체 스키마는 [docs/configuration.md](docs/configuration.md)).
- **UI**: 별도의 클라이언트 슬롯이나 슬래시 명령 없이 DSH 호스트 도구 카드로 결과를 표시합니다.

## 구성

플러그인 수준 키로 `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`를 지원하며, 규칙 수준에서 `LC-002` `pattern`, `LC-004` `values`, `LC-008` `terms`를 조정할 수 있습니다. 자세한 내용은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

```yaml
- insert:
    - id: dsh-lawcite-adapter
      name: dsh-lawcite-adapter
      config:
        onlyRules: [LC-001, LC-002, LC-008]
        skipNotes: Firm style guide 2026
```

## 보안 경계, 권한 및 알려진 제한

- **실행 권한**: 완전 로컬 읽기 전용 ESM 플러그인(`network: false`, `writes: []`).
- **법령 데이터베이스 미포함**: 법령·조문의 실존 여부, 현행 효력, 개정·폐지 또는 사건 적용 가능성은 검증하지 않으므로 공식 법령 데이터베이스로 확인해야 합니다.
- **조문 단위 기준**: 기본 `LC-002` 정규식은 `第X条`(선택적 `之X` 포함)에 일치합니다. 항·호는 별도 열에 두거나 `pattern`을 조정하세요.

## 호환성

- **호스트 및 런타임**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 호환), Node.js `^24.22.3 || >=26.13.1`, `pnpm@11.28.5`.
- **변경 이력**: [CHANGELOG.md](CHANGELOG.md) 참고.

## 확장 및 고급 사용

- **로펌·법무팀 기준 맞춤화**: `rules/lawcite-adapter.yaml`을 복사해 `LC-004` `values`나 `LC-002` `pattern`을 수정하고 `rulesFile`로 지정하세요.
- **배치 점검**: 다수 문서를 연속 감사할 때는 `ptc` 모드를 권장합니다.

## FAQ

**인용한 법조문이 현행 유효한지 확인해 주나요?**  
아니요. 완전 오프라인으로 동작하며 법령 DB를 포함하지 않으므로 사람이 검증하는 데 필요한 요소의 구비 여부만 점검합니다.

**보고서에서 `LC-004`가 `skipped`로 표시되는 이유는?**  
기본 `values`가 비어 있어 기관 효력 상태 어휘를 설정하기 전에는 조용히 통과하지 않고 `skipped`로 표시됩니다.

**긴 인용문의 `……（略）`가 `LC-008`에 오탐되나요?**  
아니요. `略`은 `LC-008` `terms`에서 의도적으로 제외되어 있습니다.

## 생태계 및 상호 운용성

PerryLink DSH 플러그인 제품군으로 `dsh-evidence-check`, `dsh-pleading-draft`, `dsh-contract-stance`와 함께 법률 문서 점검 워크플로를 구성할 수 있습니다. 전체 카탈로그는 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check`는 타입 체크, 단위 테스트, `check:citations`, README 동기화 검사, 자립성 검증, 잠금 파일 검사를 실행합니다. [Apache-2.0](LICENSE) 라이선스로 배포됩니다.
