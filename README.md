# 에스파워(S-Power) 가동 실적 및 주간 예측 대시보드 (GitHub Pages 풀패키지)

최근 2주간의 가동 실적 패턴을 기반으로 향후 1주일(요일별) 가동률(%)과 일일 열생산량(Gcal)을 시각화하고, 당사 실측 수열 실적을 함께 관리하는 정적 웹 대시보드입니다.

## 1. 설비 및 검산 기준
- **발전소 생산능력**: 배출구당 150 Gcal/h × 2기 = 최대 300 Gcal/h (일 최대 7,200 Gcal, 주간 50,400 Gcal)
- **당사 연계한도**: 안산도시개발 → 당사 최대 60 Gcal/h (일 최대 1,440 Gcal) — 발전소 총생산량과 분리 표기
- **자동 검산 산식**: `일일 예상 열량(Gcal) = 2기 환산 가동시간(h) × 300` / `가동률(%) = 일일 예상 열량 ÷ 7,200 × 100`

## 2. 패키지 폴더 구조
```text
spower-tms-pages/
├── index.html                        # GitHub Pages 메인 페이지
├── .nojekyll                         # GitHub Pages 정적 파일 즉시 서빙 설정
├── assets/
│   ├── style.css                     # 차트시각화형 다크 테마 스타일시트
│   └── app.js                        # 인터랙티브 차트·시뮬레이터·검산 로직
├── data/
│   ├── forecast.json                 # 대시보드 자동 로드 데이터 (자동 검산 결과)
│   ├── actual_receipts.csv           # 당사 실측 수열량 기록 파일
│   └── tms_recent_14d_template.csv   # 최근 2주 TMS 실측 가동시간 입력 양식
├── scripts/
│   └── build_data.py                 # CSV 기반 자동 산출·검산 및 JSON 생성 스크립트
├── .github/workflows/
│   └── update-pages.yml              # GitHub 자동 빌드·배포 워크플로우
└── README.md                         # 배포 및 운영 매뉴얼
```

## 3. GitHub Pages 3분 배포 방법
1. 압축 해제 후 `spower-tms-pages` **내부의 모든 파일과 폴더**를 GitHub 저장소(예: `shycrt-lgtm/TMS`) 최상위(root)에 업로드(또는 `git push`)합니다.
2. GitHub 저장소 상단 메뉴 **Settings → Pages**로 이동합니다.
3. **Build and deployment → Source**를 **GitHub Actions** (또는 **Deploy from a branch → `main` / `/ (root)`**)로 선택 후 저장합니다.
4. 약 1분 뒤 `https://<계정명>.github.io/<저장소명>/` 주소에서 PC·모바일로 바로 접속할 수 있습니다.

## 4. 실측 데이터 업데이트 방법 (PC에 파이썬 미설치 시에도 가능)
- **웹 화면에서 즉시 확인**: 대시보드 우측 상단 `[실적 CSV/JSON 불러오기]` 버튼으로 14일 TMS CSV 업로드 또는 표·실측 입력창에서 직접 수정
- **홈페이지 영구 반영**:
  1. `data/tms_recent_14d_template.csv`에 최근 14일 1·2호기 가동시간을 입력 후 파일명을 `data/tms_recent_14d.csv`로 저장해 GitHub에 업로드
  2. 당사 신규 수열 실적은 `data/actual_receipts.csv`에 한 줄 추가
  3. 커밋 시 GitHub Actions(`update-pages.yml`)가 `scripts/build_data.py`를 자동 실행해 검산 후 홈페이지를 최신화합니다.
