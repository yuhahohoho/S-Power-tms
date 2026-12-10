# 에스파워(S-Power) CleanSYS TMS API 자동 연동 대시보드 (GitHub Pages 풀패키지 v3)

공공데이터포털 **한국환경공단 굴뚝자동측정기기 측정결과 OpenAPI (15074658)**를 GitHub Actions로 30분마다 자동 수집·누적하고, 최근 2주간 실측 데이터만으로 일별·시간대별 히트맵과 요일별 가동 예측(동일 요일 산술평균)을 생성하는 정적 웹 대시보드입니다.

> **데이터 무결성 원칙**: 임의의 가상/샘플 수치를 포함하지 않습니다. API로 아직 수집되지 않은 구간은 `미수집(·)`으로 표시되며, 발전기 정지(`가동중지`·기준 미만)는 정확히 `정지(-, 0 Gcal)`로 판정합니다.

---

## 1. 연동 API 및 산출 기준
- **API 엔드포인트**: `https://apis.data.go.kr/B552584/cleansys/rltmMesureResult` (공공데이터포털 `15074658`, 한국환경공단_굴뚝자동측정기기 측정결과)
- **수집 주기**: GitHub Actions 크론 스케줄러 매시 **05분·35분** 자동 호출 (30분 측정값 누적 저장)
- **가동 판정**: 배출구별 `nox_mesure_value > 0.5 ppm` 또는 `co_mesure_value > 1.0 ppm` 시 가동(1기), `가동중지`·`미측정`·기준 미만 시 정지(0)
- **열량 산식**: 배출구당 150 Gcal/h × 2기 = 최대 300 Gcal/h (30분 1슬롯 1기 가동 = 75 Gcal, 일 최대 7,200 Gcal)
- **예측 산식**: 최근 14일 중 18시간 이상 수집 완료된 동일 요일 2기 환산 가동시간의 **산술평균**

---

## 2. 패키지 폴더 구조
```text
에스파워_깃허브페이지_풀패키지-v3-API연동/
├── index.html                                # GitHub Pages 메인 대시보드
├── .nojekyll                                 # GitHub Pages 정적 파일 서빙 설정
├── assets/
│   ├── style.css                             # 차트시각화형 다크 테마 스타일시트
│   └── app.js                                # SVG 차트·14일 일별 히트맵·API 상태 표시
├── data/
│   ├── tms_raw_history.json                  # CleanSYS API 30분 실측 누적 저장소 (자동 갱신)
│   ├── forecast.json                         # 대시보드 자동 로드 JSON (자동 생성)
│   └── actual_receipts.csv                   # 당사 실측 수열량 (요일 제외 일자 형식)
├── scripts/
│   ├── fetch_tms_api.py                      # CleanSYS OpenAPI 실시간 수집기
│   └── build_data.py                         # 실측 누적 기반 히트맵·동일 요일 산술평균 산출기
├── .github/workflows/
│   └── tms-sync-and-deploy.yml               # 30분 자동 수집·커밋·Pages 배포 워크플로우
└── README.md                                 # 설치 및 API 키 등록 가이드
```

---

## 3. GitHub Pages 배포 및 API 키 등록 절차 (5분 완료)
1. **공공데이터포털 인증키 발급**: [공공데이터포털 15074658](https://www.data.go.kr/data/15074658/openapi.do)에서 활용신청(자동승인) 후 일반 인증키(Encoding 또는 Decoding 모두 자동 호환) 복사
2. **저장소 파일 업로드**: ZIP 압축 해제 후 내부 파일·폴더 전체를 GitHub 저장소(예: `shycrt-lgtm/TMS`) 최상위(`root`)에 업로드·커밋
3. **GitHub Secrets에 API 키 등록 (보안 필수)**:
   - 저장소 상단 **Settings → Secrets and variables → Actions → New repository secret**
   - Name: `TMS_API_KEY`
   - Secret: 복사한 공공데이터포털 인증키 붙여넣기 → **Add secret**
4. **GitHub Pages 활성화**:
   - 저장소 상단 **Settings → Pages → Build and deployment → Source** → **GitHub Actions** 선택
5. **최초 수동 테스트 실행**:
   - 저장소 상단 **Actions → Sync CleanSYS TMS API and Deploy GitHub Pages → Run workflow** 클릭
   - 실행 로그에서 `에스파워` 배출구 코드와 NOx/CO 실측값이 정상 수신되는지 즉시 확인 가능

> **참고**: CleanSYS 실시간 API는 현재 시점의 30분 측정값만 제공하므로 과거 14일을 한 번에 소급 조회할 수 없습니다. 워크플로우 활성화 시점부터 30분 단위로 실측값이 자동 누적되며, 날짜가 쌓일수록 최근 2주 히트맵과 요일별 산술평균 예측이 자동으로 완성됩니다.
