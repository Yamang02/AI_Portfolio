# Migration Feasibility Report

## 기준선과 구분 원칙

- 실측 baseline: GCP 최근 30일 총액 58,669.198 KRW, 크레딧 -7,011.791 KRW, 순 51,657.407 KRW; AWS 30일 0.575 USD. 기간·출처는 [Billing Report](./02-billing-report.md).
- Production workload 실측: 30일 2,320 요청, Cloud Run min-instance가 거의 1개 상시 실행; CPU hourly P95 평균 1%, memory hourly P95 평균 45.7%, startup latency P95 최고 약 64초. DB CPU 평균 7.9%, memory utilization 100% 신호.
- 비용은 현재 실측, provider 가격 기반 계산, 향후 예상치를 구분한다. 현재 환율을 적용한 KRW/USD 직접 비교는 하지 않았고, 데이터 크기·서비스 용량·고가용성 요구가 UNKNOWN인 항목은 숫자로 확정하지 않는다.
- A/B/C 모두 사용자의 조건대로 AWS static hosting/CDN/DNS를 유지하는 비교다. AWS 비용은 세 시나리오에 공통으로 남는다.

## 시나리오 비교

| 항목 | A. GCP 유지·최적화 | B. Railway + Spring Boot | C. Railway + 경량 framework |
|---|---|---|---|
| 현재 근거 | GCP 30일 순 51,657 KRW. Cloud SQL 31,566 KRW, Cloud Run 순 17,497 KRW, Artifact Registry 2,594 KRW | 현재 Railway PostgreSQL project usage는 9월 $0.254, 10월 $0.276, 11월 MTD $0.184. 이 작은 usage는 production DB 용량/HA 보장이 아님 | target framework/runtime 미선정, benchmark 없음 |
| 비용 전망 | Cloud Run min instance=1을 없애는 극단 가정에서 현재 min-instance CPU+memory 순비용 최대 약 17,375 KRW/30일이 회피 가능할 수 있음. 크레딧/다른 request cost가 바뀌므로 **추정치**. Cloud SQL 비용이 남음 | 24/7 1 vCPU + 1 GiB app 사용량은 Railway 공개 단가로 약 **$30/month 계산값**(CPU $20 + RAM $10); plan 포함액은 별도 추가하지 않음. PostgreSQL compute/volume, egress($0.05/GB)는 별도이며 정확한 DB 비용은 **UNKNOWN** | 예시로 24/7 0.5 vCPU + 0.5 GiB app은 단순 단가 계산 약 **$15/month**. DB, volume, egress 별도. 이 shape는 실측치가 아닌 sizing 가정이며 현재와의 절감액은 **UNKNOWN** |
| 성능/리전 | Run+SQL이 동일한 서울 리전. Redis는 Tokyo로 추정 | Railway 공식 리전 목록의 아시아 옵션은 Singapore이며 Seoul은 없다. App+DB가 둘 다 해당 region이면 DB hop은 co-locate 가능하지만 한국 사용자·Tokyo Redis와의 왕복시간 차이는 **미측정** | B와 같은 리전 tradeoff; 프레임워크 변경으로 개선되는 startup/footprint/latency는 실측 전 **UNKNOWN** |
| 변경 범위 | min instance 검증, DB connection/memory/Network 비용 원인분석, staging 분리 청구, registry 보존정책 및 Terraform drift 정리 | Cloud SQL JDBC connector/auth 교체, DB dump/restore·migration·rollback, Railway deploy/secret/healthcheck/observability, GCP IAM/BigQuery cost adapter 유지 또는 교체 | B의 변경 전부 + application framework/runtime, validation/HTTP/session/security/ORM/migration/OpenAPI/metrics adapter 이식 및 회귀 검증 |
| 운영 복잡도 | 현재의 멀티클라우드와 drift를 정리하면 증가 없음; GCP 관리 역량 유지 필요 | 플랫폼 수는 GCP+AWS+Railway를 계속 유지할 수 있어 실제 감소가 제한적. 리전/DB vendor 책임 전환 | B보다 app build/runtime/diagnostic 소유 영역이 커지고 팀 표준과 도구 체인 추가 필요 |
| 주요 위험 | min scale 0 전환의 cold start; Cloud SQL memory 100%; SQL public IPv4/IP 비용; staging과 prod 귀속 불가 | 서울 region 부재, 데이터/backup 복원 검증 미완료, 실제 DB 가격/HA 미상, egress와 startup latency, DB 연결·session migration | 수치화된 resource bottleneck이 약함(CPU 낮음), Spring 생태계 기능 재구현, 인증/세션·ORM·GCP adapter regression, 최적화가 고정 DB 비용을 줄이지 못할 위험 |

Railway 단가는 [공식 가격](https://docs.railway.com/pricing), 아시아 region은 [공식 region 목록](https://docs.railway.com/deployments/regions)을 기준으로 한 이론값이다. 1vCPU/1Gi 및 0.5vCPU/0.5Gi 사례는 continuous 24/7 계산이며 실제 Railway usage/API 측정값이 아니다. 기존 Railway Postgres의 $0.24–$0.28/month는 낮은 현재 사용량일 뿐 production-ready PostgreSQL quote로 쓰지 않는다.

## 판단에 필요한 핵심 해석

1. **비용 절감 가능성은 아직 입증되지 않음.** GCP 비용의 현재 확정 큰 항목은 Cloud SQL과 min-instance Cloud Run이다. Railway에서 app만 1vCPU/1Gi로 연속 실행하면 약 $30/month이며 DB와 egress가 추가된다. 환율을 고정하지 않고는 KRW와 직접 비교하지 않으며, Railway database의 실제 크기/plan quote 전에는 net saving을 계산할 수 없다.
2. **우선 비교 대상은 framework보다 실행 정책/DB 구성.** Cloud Run CPU는 낮지만 min instance가 대부분의 Cloud Run cost를 만든다. Cloud SQL memory utilization은 100%라 자원 축소 근거가 없고, SQL 비용에는 IP/storage가 포함된다. framework만 바꿔도 DB/IP 고정비는 제거되지 않는다.
3. **리전 이동 성능은 실측 불가 상태.** 현재 Run/SQL은 Seoul co-located, Railway의 Singapore 선택은 Korea에서 cross-region이다. Singapore의 backend+DB co-location 이득과 한국 client/Redis Tokyo 호출의 비용을 endpoint별로 실제 측정해야 한다. 정확한 ms 추정은 이 audit에서 하지 않았다.
4. **Admin은 일부만 이미 분리됨.** Admin UI는 별도 호스트지만 main frontend MPA/package·deployment workflow와 backend process를 공유한다. API/process 분리는 보안/운영 경계 선택이지 현재 요청량에서 확인된 비용 최적화가 아니다.
5. **불필요 인프라 제거는 귀속과 참조 확인 후.** Staging DB STOPPED, state drift, profile staging hosting, Cloud SQL public IP, old artifacts는 각각 보존·배포·복구 의존성을 먼저 조사한다. 감사 동안 아무 리소스도 제거하지 않았다.

## 결론 대신 남기는 조건

세 시나리오 중 하나를 확정하지 않는다. Railway 검토를 진행하려면 DB 용량·복원 테스트·HA/RPO/backup 요구·region 및 비용 견적을 확보하고, staging에서 현재 baseline과 동일한 API/세션/이미지/비용조회 경로를 측정해야 한다. Framework 변경은 Railway 선택과 별개로 resource target을 측정한 뒤 평가한다.
