// All scenarios are original exercises. Past-paper drills retain references to their source rounds.
const studioRounds = [
  ["2023.06.17", "https://cbtbank.kr/exam/cey20230617"],
  ["2022.10.08", "https://cbtbank.kr/exam/cey20221008"],
  ["2022.06.25", "https://cbtbank.kr/exam/cey20220625"],
  ["2022.03.12", "https://cbtbank.kr/exam/cey20220312"],
];
const studioPapers = [
  [
    0,
    1,
    "디지털 전송",
    "한 심벌에 4개의 상태가 있고 심벌 간격은 1 ms다. 초당 전송하는 비트 수는?",
    ["1,000 bps", "2,000 bps", "4,000 bps", "8,000 bps"],
    1,
    "1 ms에 한 심벌이므로 초당 1,000심벌이다. 4개 상태를 구분하는 데 2비트가 필요하므로 2,000 bps다.",
  ],
  [
    0,
    2,
    "표본화",
    "음성 대역을 표본화하기 전, 대역 밖 잡음의 접힘을 억제하는 조치는?",
    [
      "검출 뒤에 증폭기를 둔다",
      "입력의 고주파 성분을 미리 제한한다",
      "낮은 주파수만 감쇠시킨다",
      "양자화 폭만 줄인다",
    ],
    1,
    "표본화 전 아날로그 저역통과 필터로 보호 대역을 둔다. 일단 겹친 스펙트럼은 표본만으로 원래 성분과 구분하기 어렵다.",
  ],
  [
    0,
    9,
    "무선 전파",
    "같은 발진 주파수로 송신하는 위성이 수신기 쪽으로 접근한다. 관측 주파수가 높아지는 이유는?",
    ["열잡음", "양자화 잡음", "도플러 편이", "복사 손실"],
    2,
    "두 지점 사이 거리가 줄어들면서 연속된 파면의 도착 간격이 짧아져 주파수가 높아진다.",
  ],
  [
    0,
    10,
    "링크 예산",
    "송신기 10 W, 양쪽 안테나 이득 각각 25 dBi, 수신 전력 −20 dBm이다. 다른 손실을 무시한 경로 손실은?",
    ["60 dB", "90 dB", "100 dB", "110 dB"],
    3,
    "10 W는 10,000 mW, 즉 40 dBm이다. 손실 L = 40 + 25 + 25 − (−20) = 110 dB.",
  ],
  [
    0,
    24,
    "다중화",
    "각각 1.2 kbps인 입력 네 개를 동시에 운반한다. 오버헤드를 제외한 최소 출력률은?",
    ["0.3 kbps", "4.8 kbps", "1.2 kbps", "9.6 kbps"],
    1,
    "한 초에 들어오는 모든 비트를 운반하려면 입력률을 더해야 한다. 1.2 × 4 = 4.8 kbps.",
  ],
  [
    0,
    25,
    "트래픽",
    "중계선 20개가 평균 5 Erl의 트래픽을 운반한다. 평균 점유율은?",
    ["4%", "20%", "25%", "40%"],
    2,
    "1 Erl은 회선 한 개를 계속 점유하는 양이다. 20개 중 평균 5개가 사용되므로 5/20 = 25%다.",
  ],
  [
    1,
    2,
    "레벨 환산",
    "1 mV를 0 dBmV로 정의한다. 측정값 100 mV를 같은 단위로 바꾸면?",
    ["10 dBmV", "20 dBmV", "40 dBmV", "100 dBmV"],
    2,
    "전압 레벨에는 20 log₁₀을 사용한다. 기준 전압의 100배이므로 20 × 2 = 40 dBmV.",
  ],
  [
    1,
    3,
    "페이딩",
    "같은 정보를 충분히 떨어진 여러 반송 주파수로 전송한 뒤 수신 신호를 선택하거나 결합해 선택성 페이딩에 대응하는 기법은?",
    ["공간 다이버시티", "AGC", "주파수 다이버시티", "편파 변조"],
    2,
    "모든 주파수에서 동시에 깊은 감쇠가 생길 가능성이 작다는 점을 이용해 안정적인 신호를 얻는다.",
  ],
  [
    2,
    8,
    "신호 스펙트럼",
    "일정 주기로 반복되는 파형에서 주파수 성분은 어떤 위치에 나타나는가?",
    [
      "모든 주파수에 연속 분포",
      "기본 주파수의 정수배",
      "직류에만 분포",
      "매 주기 무작위로 이동",
    ],
    1,
    "반복 파형의 푸리에 급수는 기본 주파수와 그 고조파의 합이다. 계수가 0인 성분은 나타나지 않는다.",
  ],
  [
    2,
    9,
    "채널 용량",
    "대역폭 1 kHz, 선형 신호 대 잡음 전력비 3인 가산 백색 가우스 잡음 채널의 이론적 용량은?",
    ["1 kbps", "2 kbps", "3 kbps", "4 kbps"],
    1,
    "C = B log₂(1 + S/N). 1,000 × log₂ 4 = 2,000 bps다.",
  ],
  [
    2,
    21,
    "경로 손실",
    "1 GHz 신호가 자유공간에서 2 km 진행한다. L = 32.45 + 20 log₁₀(d/km) + 20 log₁₀(f/MHz)로 구한 손실은?",
    ["약 38.5 dB", "약 68.5 dB", "약 98.5 dB", "약 128.5 dB"],
    2,
    "주파수를 1,000 MHz로 넣고 거리는 2 km로 둔다. 32.45 + 6.02 + 60 ≈ 98.47 dB.",
  ],
  [
    2,
    26,
    "표본화",
    "cos(8000πt)의 진동수를 기준으로 나이퀴스트 표본화율을 계산하면?",
    ["4 kHz", "8 kHz", "16 kHz", "32 kHz"],
    1,
    "2πf = 8000π이므로 f = 4 kHz. 이론적 나이퀴스트율은 그 두 배인 8 kHz다.",
  ],
  [
    3,
    2,
    "양자화",
    "동일한 입력 전압 범위를 더 많은 균일 양자화 레벨로 나눴다. 포화되지 않은 신호의 최대 반올림 오차는?",
    ["커진다", "그대로다", "줄어든다", "항상 0이 된다"],
    2,
    "레벨 간격 Δ가 줄면 최대 오차 Δ/2도 줄어든다. 임의의 전압을 정확히 표현할 수 있는 것은 아니다.",
  ],
  [
    3,
    3,
    "동기식 전송",
    "문자마다 시작·정지 비트를 붙이는 방식과 달리, 동기식 링크가 전송 효율을 높이는 방법은?",
    [
      "프레임 단위로 동기를 유지한다",
      "항상 심벌을 두 번 보낸다",
      "프레임 길이를 1비트로 고정한다",
      "문자마다 긴 유휴 시간을 둔다",
    ],
    0,
    "여러 문자를 하나의 프레임으로 묶어 문자별 시작·정지 오버헤드를 줄인다.",
  ],
  [
    3,
    4,
    "오류 제어",
    "역방향 재전송이 곤란한 환경에서 수신측이 단일 비트 오류를 바로잡도록 설계하려면?",
    [
      "검출 전용 CRC만 추가",
      "패리티 한 비트만 추가",
      "ARQ로만 운용",
      "단일 오류 정정 해밍 부호 사용",
    ],
    3,
    "오류 위치를 판별할 검사용 비트를 보내는 FEC를 사용한다. 단순 패리티만으로는 잘못된 비트 위치를 알 수 없다.",
  ],
];
const studioCalcs = [
  [
    "광 링크 전력",
    "광전송",
    "dBm",
    (n) => [
      `송신 출력은 +2 dBm이다. ${
        n * 5
      } km 광케이블의 감쇠가 0.4 dB/km, 접속 손실 합계가 3 dB라면 수신 전력을 구하시오.`,
      2 - n * 2 - 3,
      `선로 손실은 ${n * 5} × 0.4 = ${n * 2} dB. 수신 전력은 2 − ${
        n * 2
      } − 3 dBm이다.`,
    ],
  ],
  [
    "수신 여유",
    "광전송",
    "dB",
    (n) => [
      `수신기 감도는 −28 dBm, 측정 수신 레벨은 −${
        28 - n * 2
      } dBm이다. 감도 대비 여유를 구하시오.`,
      n * 2,
      `수신 레벨에서 감도를 뺀다. −${
        28 - n * 2
      } − (−28)이다. 감도와 같으면 여유는 0 dB이며, 감도보다 높으면 양수다.`,
    ],
  ],
  [
    "호스트 용량",
    "IP 설계",
    "개",
    (n) => [
      `/24 주소 블록을 동일 크기의 ${
        2 ** n
      }개 서브넷으로 나눈다. 일반 LAN 서브넷당 배정 가능한 호스트 수는?`,
      256 / 2 ** n - 2,
      `프리픽스는 /${24 + n}이다. 2^${
        8 - n
      }개 주소에서 네트워크와 브로드캐스트 주소 두 개를 뺀다.`,
    ],
  ],
  [
    "회선 점유 시간",
    "전송",
    "ms",
    (n) => [
      `크기 ${
        n * 500
      }바이트인 프레임 전체를 2 Mbps 링크에 싣는 데 몇 ms가 필요한가? 전파 지연은 제외한다.`,
      n * 2,
      `${n * 500} × 8비트를 2,000,000 bit/s로 나누고 1,000을 곱해 ms로 바꾼다.`,
    ],
  ],
  [
    "PCM 다중화",
    "전송",
    "kbps",
    (n) => [
      `음성 ${
        n * 4
      }개 채널을 각 8 kHz로 표본화하고 8비트로 양자화한다. 제어 비트를 제외한 합산 전송률은?`,
      n * 256,
      `채널당 8,000 × 8 = 64,000 bps이므로 64 × ${n * 4} kbps다.`,
    ],
  ],
  [
    "케이블 왕복 지연",
    "선로",
    "μs",
    (n) => [
      `편도 길이 ${n} km의 선로에서 신호가 2 × 10⁸ m/s로 이동한다. 반사파가 출발점까지 돌아오는 시간을 구하시오.`,
      n * 10,
      `왕복 거리 ${n * 2000} m를 전파 속도로 나눈 뒤 초를 μs로 환산한다.`,
    ],
  ],
  [
    "신뢰도 지표",
    "운용",
    "%",
    (n) => [
      `총 1,000시간의 관측 구간에서 서비스가 ${n * 2}시간 중단됐다. 가용도는?`,
      100 - n * 0.2,
      `가용도 = (${1000 - n * 2}/1,000) × 100%. 계획 중단 제외 조건은 없다.`,
    ],
  ],
  [
    "디지털 변조",
    "무선",
    "kbps",
    (n) => [
      `16-QAM 변조기의 심벌률이 ${
        n * 3
      } kbaud다. 오류 정정 오버헤드를 제외한 비트율은?`,
      n * 12,
      `16가지 심벌은 각각 4비트를 나타낸다. ${n * 3} × 4 kbps다.`,
    ],
  ],
  [
    "샤논 용량",
    "전송",
    "kbps",
    (n) => [
      `대역폭 ${
        n * 50
      } kHz, 선형 전력비 S/N = 15인 가산 백색 가우스 잡음 채널이 있다. 이론적 전송 용량을 계산하시오.`,
      n * 200,
      `log₂(1 + 15) = 4. 따라서 ${n * 50} kHz × 4 bit/s/Hz다.`,
    ],
  ],
  [
    "UPS 운전 시간",
    "설비",
    "분",
    (n) => [
      `${
        n * 100
      } Wh를 공급할 수 있는 배터리에 200 W 부하를 접속한다. 변환 효율 80%를 적용한 예상 운전 시간은?`,
      n * 24,
      `사용 가능 에너지는 ${n * 80} Wh다. 전력 200 W로 나누고 60을 곱한다.`,
    ],
  ],
  [
    "트래픽 부하",
    "교환",
    "Erl",
    (n) => [
      `한 시간에 ${
        n * 60
      }건의 통화를 시도한다. 시도당 평균 요구 점유 시간은 120초다. 제공 호량을 구하시오.`,
      n * 2,
      `시도율 ${n * 60}건/시간에 요구 점유 시간 120/3,600시간을 곱한다.`,
    ],
  ],
  [
    "용량 산정",
    "운용",
    "GB",
    (n) => [
      `${n}대 카메라가 각각 평균 4 Mbps로 10시간 연속 기록한다. 오버헤드와 여유를 제외한 십진 GB는?`,
      n * 18,
      `4 × 10⁶ bit/s × 36,000초 × ${n} ÷ 8 ÷ 10⁹로 계산한다.`,
    ],
  ],
];
const studioCases = [
  [
    "광선로 인수시험",
    "선로 측정",
    "신설 광 구간의 실제 삽입손실이 설계 예산을 넘었다. 재측정과 결함 위치 확인 순서를 작성하시오.",
    [
      [
        "측정 조건",
        "파장과 기준광 설정, 기준 패치 코드 상태를 확인하고 커넥터 단면을 검사·청소한다.",
      ],
      [
        "총손실 확인",
        "안정화 광원과 광파워미터로 종단 간 삽입손실을 측정해 설계 예산과 대조한다.",
      ],
      [
        "위치 특정",
        "OTDR 이벤트 거리와 접속함 위치를 대조해 이상 접속점을 찾고 조치 후 같은 조건으로 다시 측정한다.",
      ],
    ],
  ],
  [
    "VLAN 개통 검증",
    "네트워크",
    "사무실 한 층에서만 신규 업무 VLAN 단말들이 주소를 받지 못한다. 원인을 좁히는 절차를 작성하시오.",
    [
      [
        "단말 포트",
        "물리 링크와 포트 설정을 확인하고 단말 포트의 액세스 VLAN이 설계값인지 비교한다.",
      ],
      [
        "상향 구간",
        "스위치 간 트렁크의 해당 VLAN 허용 여부와 게이트웨이 인터페이스 상태를 확인한다.",
      ],
      [
        "주소 할당",
        "DHCP 서버 또는 릴레이, 주소 풀을 확인하고 단말 주소 갱신과 게이트웨이 통신으로 복구를 검증한다.",
      ],
    ],
  ],
  [
    "재해복구 시나리오",
    "시스템 운용",
    "업무 서비스가 요구하는 RPO는 15분, RTO는 2시간이다. 운영 설계와 검증 방법을 제시하시오.",
    [
      [
        "데이터 시점",
        "백업 또는 복제 주기, 실패 감시를 설계해 복구 지점이 장애 발생 전 15분 안에 존재하도록 한다.",
      ],
      [
        "서비스 시간",
        "대체 환경 기동, 데이터 복원, 경로 전환, 업무 확인까지 2시간 안에 마치도록 절차를 설계한다.",
      ],
      [
        "검증",
        "복구 훈련에서 장애 시각을 기록한다. 일관되게 복원할 수 있는 마지막 데이터 시점부터 장애까지는 15분 이내, 장애부터 서비스 재개까지는 2시간 이내인지 확인한다.",
      ],
    ],
  ],
  [
    "구내 배선 인계",
    "선로 측정",
    "좌석 A-17과 층 배선반 F2-17 사이의 설치 구간을 시험했다. 도통은 합격이고, 근단 누화(NEXT)는 최소 35 dB 기준에서 최초 31 dB였다. 종단을 보완한 뒤 같은 조건에서 38 dB가 나왔다. 인수자가 회선을 추적하고 품질을 확인할 수 있도록 인수 판정과 인계할 기록을 작성하시오.",
    [
      [
        "식별 체계",
        "패치패널 포트와 단말 측 아웃렛에 대응되는 고유 회선 번호를 표기한다.",
      ],
      [
        "준공도면",
        "실제 배선 경로, 단자 번호와 회선 번호를 반영한 도면·포트 대장을 작성한다.",
      ],
      [
        "측정 결과",
        "최초 시험은 NEXT 기준 4 dB 미달로 부적합이었다. 재시험은 3 dB 여유로 판정 기준을 충족했다. 회선 ID별로 결선·길이·시험 조건과 최초 및 재시험 기록을 연결해 인계한다.",
      ],
    ],
  ],
  [
    "음성 품질 저하",
    "네트워크",
    "혼잡 시간대에만 IP 전화 음성이 끊긴다. 무엇을 측정하고 어떤 원칙으로 개선할지 작성하시오.",
    [
      ["정량 관찰", "시간대별 지연, 지터, 손실률과 링크·큐 사용량을 비교한다."],
      [
        "혼잡 관리",
        "병목을 찾고 음성 트래픽 분류와 제한된 우선순위 큐, 필요한 회선 용량을 검토한다.",
      ],
      [
        "효과 확인",
        "동일 부하에서 음성 품질 지표와 다른 트래픽의 서비스 수준을 다시 측정한다.",
      ],
    ],
  ],
  [
    "무선 음영 개선",
    "무선",
    "복도에서는 무선 접속이 정상이나 회의실에서는 반복적으로 끊긴다. 현장 조사와 조치 계획을 쓰시오.",
    [
      [
        "전파 조사",
        "같은 단말로 위치별 수신 신호 세기, 잡음과 채널 점유율을 기록한다.",
      ],
      [
        "설계 변경",
        "차폐물과 동채널 간섭을 구분해 AP 위치, 채널 또는 출력을 조정한다.",
      ],
      [
        "검증",
        "실제 회의 인원과 이동 경로에서 처리량, 손실 및 로밍 성공 여부를 재측정한다.",
      ],
    ],
  ],
  [
    "이중화 전환 시험",
    "시스템 운용",
    "이중화한 상향 회선 중 하나의 장애를 가정한 인수시험 절차를 쓰시오.",
    [
      [
        "기준값",
        "두 경로의 정상 상태와 기준 트래픽, 허용 중단 시간 및 원복 절차를 확인한다.",
      ],
      [
        "전환 측정",
        "승인된 시험 구간에서 한 경로를 중단하고 손실 패킷 수와 예비 경로 수렴 시간을 측정한다.",
      ],
      [
        "복구 검증",
        "주 경로를 복원한 뒤 설계에 따른 경로 상태와 경보 해제를 확인한다. 부하 분산 구성이라면 두 경로의 트래픽 분담도 기록한다.",
      ],
    ],
  ],
  [
    "변경 관리",
    "시스템 운용",
    "운영 중인 교환 장비의 소프트웨어 변경 계획서에 포함할 사항을 쓰시오.",
    [
      [
        "사전 준비",
        "버전 호환성과 영향 서비스를 점검하고 설정·현재 이미지를 백업한다.",
      ],
      [
        "시행과 원복",
        "작업창, 작업 순서, 승인자, 실패 판단 조건과 이전 버전 복구 절차를 지정한다.",
      ],
      [
        "인계",
        "기능과 성능을 확인하고 버전, 구성 변경, 결과와 이상 유무를 기록한다.",
      ],
    ],
  ],
  [
    "광선로 인수 측정",
    "선로 측정",
    "준공된 광 구간의 허용 손실은 3.0 dB다. 기준 설정 후 송신 기준값 −3.0 dBm, 반대쪽 측정값 −6.6 dBm을 얻었다. 결과와 후속 조치를 작성하시오.",
    [
      [
        "측정 조건",
        "회선 ID, 시험 파장과 방향, 계측기 및 기준 설정값을 기록한다.",
      ],
      [
        "판정",
        "삽입 손실은 −3.0 − (−6.6) = 3.6 dB로 허용값을 0.6 dB 초과하므로 부적합이다.",
      ],
      [
        "후속 조치",
        "커넥터와 접속부의 상태를 점검하고 필요하면 OTDR로 손실 위치를 찾는다. 보완 후 같은 조건으로 재측정해 결과를 인계한다.",
      ],
    ],
  ],
  [
    "접지저항 측정 기록 판독",
    "선로 측정",
    "설계도서에서 이 설비의 접지저항을 10 Ω 이하로 요구한다. 전위강하법으로 같은 날 세 번 측정한 값은 8.1 Ω, 16.2 Ω, 8.3 Ω이다. 적합 판정 전에 확인할 사항을 쓰시오.",
    [
      [
        "기준 확인",
        "대상 설비와 설계 기준, 측정 방법 및 계측기 상태를 확인한다.",
      ],
      [
        "이상값 처리",
        "평균으로 합격 처리하지 않는다. 보조전극 배치, 접속 상태, 주변 간섭 등 측정 조건을 확인하고 재측정한다.",
      ],
      [
        "결과 보고",
        "원측정값과 재측정 조건·결과를 모두 기록하고 유효한 측정 결과를 해당 설계 기준과 비교한다.",
      ],
    ],
  ],
  [
    "유지보수 결과보고서",
    "설계·유지보수",
    "3층 스위치 상향 회선 장애 신고는 14:10, 예비 회선 전환은 14:16, 손상 케이블 교체 후 정상 경로 복귀는 14:40이었다. 로그에서 서비스 중단은 14:10~14:16으로 확인됐다. 결과보고서의 핵심 항목을 작성하시오.",
    [
      [
        "영향과 시간",
        "대상 장비·회선과 3층 영향 서비스를 특정하고 서비스 중단 6분, 정상 경로 복귀 시각 14:40을 구분해 기록한다.",
      ],
      [
        "원인과 조치",
        "손상 케이블의 식별자와 점검 근거, 예비 경로 전환 및 교체·원복 시각을 기록한다.",
      ],
      [
        "검증과 예방",
        "원복 후 링크 상태와 오류 카운터, 단말 통신을 확인하고 증적을 첨부한다. 배선 보호 및 정기 점검 계획을 남긴다.",
      ],
    ],
  ],
];

function studioStore() {
  return (state.studio ||= { labKind: "calc", records: {}, paperAnswers: {} });
}
function studioButton(text, action, style = "") {
  return `<button type="button" class="${style}" onclick="${action}">${text}</button>`;
}
function studioNavigate(changes) {
  Object.assign(studioStore(), changes);
  save();
  render();
}
function studioFocus() {
  requestAnimationFrame(() => {
    const heading = document.querySelector(".studio-paper h2");
    if (heading) {
      heading.tabIndex = -1;
      heading.focus();
    }
  });
}
function studioEnter(kind, index, variant = 1) {
  studioNavigate({ labKind: kind, activeLab: index, variant });
  studioFocus();
}
function studioOpenCableHandover() {
  Object.assign(studioStore(), { labKind: "case", activeLab: 3, variant: 1 });
  save();
  go(4);
}
const studioOpticalCase = 8;
const studioOpticalProblem = {
  limit: 3,
  reference: -3,
  reading: -6.6,
};
function studioOpticalCheck(judgment) {
  const close = (given, expected) =>
    given !== "" && Math.abs(Number(given) - expected) < 0.00001;
  const loss = studioOpticalProblem.reference - studioOpticalProblem.reading;
  const limit = studioOpticalProblem.limit;
  return [
    close(judgment?.limit, limit),
    close(judgment?.loss, loss),
    judgment?.verdict === (loss <= limit ? "pass" : "fail"),
  ];
}
function studioCaseChecks(index, record) {
  const checks = [0, 1, 2].map((i) => record?.checks?.[i] === true);
  if (index === studioOpticalCase)
    checks[1] = studioOpticalCheck(record?.opticalJudgment).every(Boolean);
  return checks;
}
function studioCaseComplete(index, record) {
  return Boolean(
    record?.submitted &&
      (index !== studioOpticalCase || !record.editing) &&
      studioCaseChecks(index, record).every(Boolean),
  );
}
function studioId(kind, index, variant) {
  return [kind, index, kind === "calc" ? variant : 1].join("-");
}
function studioRecord() {
  const s = studioStore();
  return (s.records[studioId(s.labKind, s.activeLab, s.variant)] ||= {});
}
function studioDraft(field, value) {
  studioRecord()[field] = value;
  save();
}
function studioCountSubmission(record) {
  if (!record.submitted) state.lab = (state.lab || 0) + 1;
  record.submitted = true;
}
function studioSubmit(event) {
  event.preventDefault();
  const s = studioStore(),
    r = studioRecord();
  if (s.labKind === "calc") {
    r.number = event.target.elements.number.value;
    const answer = studioCalcs[s.activeLab][3](s.variant)[1];
    r.correct = Math.abs(Number(r.number) - answer) < 0.00001;
  } else {
    r.text = event.target.elements.text.value.trim();
    if (!r.text) {
      event.target.elements.text.focus();
      return;
    }
    if (s.activeLab === studioOpticalCase) {
      const fields = event.target.elements;
      if (!["pass", "fail"].includes(fields.verdict.value)) {
        document.querySelector("#studio-optical-error").textContent =
          "적합 여부를 선택하세요.";
        fields.verdict.closest("label").querySelector("button")?.focus();
        return;
      }
      r.opticalJudgment = {
        limit: fields.limit.value,
        loss: fields.loss.value,
        verdict: fields.verdict.value,
      };
      r.limit = fields.limit.value;
      r.loss = fields.loss.value;
      r.verdict = fields.verdict.value;
    }
    r.checks = [];
  }
  r.editing = false;
  studioCountSubmission(r);
  save();
  render();
}
function studioRetry() {
  const r = studioRecord();
  r.editing = true;
  save();
  render();
}
function studioCheck(index, value) {
  const s = studioStore();
  if (s.labKind !== "case" || (s.activeLab === studioOpticalCase && index === 1))
    return;
  const r = studioRecord();
  r.checks ||= [];
  r.checks[index] = value;
  save();
  const bar = document.querySelector(".plan-return");
  if (bar) bar.outerHTML = planReturnBar();
  const summary = document.querySelector("#studio-rubric-summary");
  if (summary)
    summary.textContent = `충족한 기준 ${studioCaseChecks(s.activeLab, r).filter(Boolean).length} / 3`;
}
function studioOpticalInputs(record) {
  return `<label>허용 삽입손실 (dB)<input name="limit" type="number" inputmode="decimal" step="any" required value="${esc(record.limit ?? record.opticalJudgment?.limit ?? "")}" oninput="studioDraft('limit',this.value)"></label>
    <label>측정 삽입손실 (dB)<input name="loss" type="number" inputmode="decimal" step="any" required value="${esc(record.loss ?? record.opticalJudgment?.loss ?? "")}" oninput="studioDraft('loss',this.value)"></label>
    <label>적합 여부<select name="verdict" onchange="studioDraft('verdict',this.value);document.querySelector('#studio-optical-error').textContent=''">
      <option value="">판정을 선택하세요</option>
      ${[["pass", "적합"], ["fail", "부적합"]]
        .map(([value, label]) => `<option value="${value}" ${(record.verdict ?? record.opticalJudgment?.verdict) === value ? "selected" : ""}>${label}</option>`)
        .join("")}
    </select></label><div id="studio-optical-error" role="status"></div>`;
}
function studioOpticalFeedback(judgment) {
  if (!judgment)
    return "<p>답안 수정에서 허용값, 측정 삽입손실과 적합 여부를 제출하세요.</p>";
  const checks = studioOpticalCheck(judgment);
  const rows = [
    ["허용 삽입손실", `${esc(judgment.limit)} dB`, "문제의 허용 손실은 3.0 dB입니다."],
    ["측정 삽입손실", `${esc(judgment.loss)} dB`, "기준값에서 수신 전력을 빼면 −3.0 − (−6.6) = 3.6 dB입니다."],
    ["적합 여부", judgment.verdict === "pass" ? "적합" : judgment.verdict === "fail" ? "부적합" : "미선택", "3.6 dB는 허용값을 0.6 dB 초과하므로 부적합입니다."],
  ];
  return `<ul>${rows.map(([label, entered, hint], i) => `<li>${label} · ${entered} · ${checks[i] ? "맞았습니다." : hint}</li>`).join("")}</ul>`;
}
function studioLab() {
  const s = studioStore(),
    calc = s.labKind === "calc";
  const items = calc ? studioCalcs : studioCases;
  const header = activityHeader(
    4,
    "실기 워크숍",
    "직접 계산하고, 서술 답안은 자체 제작한 예시 답안의 세 가지 점검 항목과 비교하세요.",
    [
      [studioCalcs.length, "계산 유형"],
      [studioCases.length, "서술 사례"],
    ],
  );
  if (!Number.isInteger(s.activeLab) || !items[s.activeLab]) {
    const actions = [
      ["calc", "계산 연습"],
      ["case", "서술형 연습"],
    ]
      .map(([k, label]) =>
        studioButton(
          label,
          `studioNavigate({labKind:'${k}',activeLab:null})`,
          s.labKind === k ? "primary" : "",
        ),
      )
      .join("");
    const title = calc ? "계산 유형" : "현장 사례";
    studyView = {
      kind: "directory",
      title,
      columns: ["유형명", "분야", "학습 상태", "연습"],
      rows: items.map(([name, area], i) => {
        const attempts = Object.entries(s.records).filter(
          ([id, r]) => id.startsWith(s.labKind + "-" + i + "-") && r.submitted,
        );
        const complete = attempts.filter(([, r]) =>
          calc ? r.correct : studioCaseComplete(i, r),
        ).length;
        return {
          id: i,
          title: name,
          category: area,
          status: calc
            ? "정답 " + complete + " / 5세트"
            : complete
              ? "자기점검 완료"
              : attempts.length
                ? "답안 작성 완료"
                : "미작성",
          label: attempts.length ? "다시 열기" : "풀기",
          open: () => studioEnter(s.labKind, i),
        };
      }),
    };
    return `<div class="studio-shell">${header}<div class="studio-actions row">${actions}</div><div class="drill-heading"><h2>${title}</h2><p>${calc ? "유형별 5세트 · 수치 입력 후 자동 채점" : "답안 작성 후 세 가지 기준으로 자기점검"}</p></div><div data-study-view="directory"></div></div>`;
  }
  const i = s.activeLab,
    variant = s.variant || 1,
    item = items[i],
    r = studioRecord();
  const [question, answer, solution] = calc
    ? item[3](variant)
    : [item[2], null, null];
  const read = r.submitted && !r.editing;
  const optical = !calc && i === studioOpticalCase;
  const form = `<form class="studio-form" onsubmit="studioSubmit(event)"><label>${
    calc ? "풀이 과정 (선택)" : "내 답안"
  }<textarea name="text" maxlength="4000" rows="5" ${
    calc ? "" : "required"
  } oninput="studioDraft('text',this.value)" placeholder="${
    calc
      ? "사용한 공식과 단위 변환을 적어보세요."
      : "확인할 항목, 조치 방법, 검증 순서를 적어보세요."
  }">${esc(r.text || "")}</textarea></label>${
    calc
      ? `<label>계산 결과 (${
          item[2]
        })<input name="number" type="number" inputmode="decimal" step="any" required value="${esc(
          r.number ?? "",
        )}" oninput="studioDraft('number',this.value)"></label>`
      : optical ? studioOpticalInputs(r) : ""
  }<button class="primary">${
    calc || optical ? "결과 확인" : "모범답안과 비교"
  }</button></form>`;
  const checks = calc
    ? ""
    : item[3]
        .map(
          ([label, model], n) =>
            optical && n === 1
              ? `<div class="studio-rubric"><strong>${label} · 자동 채점</strong>${studioOpticalFeedback(r.opticalJudgment)}</div>`
              : `<div class="studio-rubric"><label><input type="checkbox" onchange="studioCheck(${n},this.checked)" ${
              r.checks?.[n] ? "checked" : ""
            }> ${label}</label><p>${model}</p></div>`,
        )
        .join("");
  const feedback = calc
    ? `<div class="studio-feedback feedback" role="status"><h3>${
        r.correct ? "정답입니다" : "계산 과정을 확인하세요"
      }</h3><p>내 답 ${esc(r.number)} ${item[2]} · 정답 ${Number(
        answer.toFixed(4),
      )} ${item[2]}</p><p>${solution}</p>${
        r.text ? `<p>내 풀이 · ${esc(r.text)}</p>` : ""
      }</div>`
    : `<section class="studio-feedback"><h3>내 답안</h3><p style="white-space:pre-wrap">${esc(
        r.text || "",
      )}</p><h3>모범답안과 자기점검</h3><p>${optical ? "수치와 적합 여부는 자동으로 채점합니다. 답안에 담긴 측정 조건과 후속 조치를 점검하세요." : "내 답안에 담긴 기준에 표시하세요."}</p>${checks}<strong id="studio-rubric-summary">충족한 기준 ${
        studioCaseChecks(i, r).filter(Boolean).length
      } / 3</strong></section>`;
  return `<div class="studio-shell">${studioButton(
    "실기 목록으로",
    "studioNavigate({activeLab:null})",
  )}<section class="studio-paper"><small>${item[1]} · ${
    calc ? "계산형" : "서술형"
  }</small><h2>${item[0]}</h2>${
    calc
      ? `<label>연습 세트 <select onchange="studioEnter('calc',${i},Number(this.value))">${[
          1, 2, 3, 4, 5,
        ]
          .map(
            (n) =>
              `<option value="${n}" ${
                n === variant ? "selected" : ""
              }>${n} / 5</option>`,
          )
          .join("")}</select></label>`
      : ""
  }<p>${question}</p>${
    read
      ? feedback +
        studioButton(calc ? "다시 풀기" : "답안 수정", "studioRetry()")
      : form
  }</section></div>`;
}

function studioPickPaper(round, position) {
  studioNavigate({ activeRound: round, position });
  studioFocus();
}
function studioPaperAnswer(index, option) {
  const s = studioStore();
  if (s.paperAnswers[index] != null) return;
  s.paperAnswers[index] = option;
  save();
  render();
}
function studioLog(event) {
  event.preventDefault();
  const data = new FormData(event.target);
  (state.logs ||= []).push({
    round: String(data.get("round")),
    points: String(data.get("points")),
    memo: String(data.get("memo") || ""),
  });
  save();
  render();
}
function studioArchive() {
  const s = studioStore();
  if (!Number.isInteger(s.activeRound) || !studioRounds[s.activeRound]) {
    studyView = {
      kind: "directory",
      title: "복원 회차",
      columns: ["복원 자료 날짜", "재구성 문항", "학습 기록", "회차"],
      rows: studioRounds.map(([date, url], n) => {
        const ids = studioPapers.flatMap((p, i) => (p[0] === n ? [i] : []));
        const next = ids.findIndex((i) => s.paperAnswers[i] == null);
        const solved = ids.filter((i) => s.paperAnswers[i] != null).length;
        const correct = ids.filter(
          (i) => s.paperAnswers[i] === studioPapers[i][5],
        ).length;
        return {
          id: n,
          title: date,
          category: ids.length + "문항",
          status: "풀이 " + solved + " · 정답 " + correct,
          label:
            solved === ids.length
              ? "답안 복습"
              : solved
                ? "이어서 풀기"
                : "시작하기",
          url,
          open: () => studioPickPaper(n, Math.max(next, 0)),
        };
      }),
    };
    return `<div class="studio-shell">${activityHeader(
      3,
      "기출 자료실",
      "CBT문제은행의 2022~2023년 민간 복원 자료에서 다룬 개념을 자체 연습문제로 익히세요. 회차별 링크에서 참고한 문항을 볼 수 있습니다.",
      [
        [studioRounds.length, "수록 회차"],
        [studioPapers.length, "재구성 문항"],
      ],
    )}<details><summary>2027년 준비에 이 자료를 쓰는 방법</summary><p>먼저 이론과 과목 점검으로 현재 범위를 공부하고, 아래 과거 회차로 계산 과정과 문제 읽기를 연습하세요. 과거 법규 문항은 응시 시점의 현행 규정을 다시 확인하세요.</p><p>적용 출제기준은 2026년 1월 1일부터 2028년 12월 31일까지입니다. 필기는 5과목 100문항, 실기는 정보통신 실무 필답형이며 시험 시간은 각각 150분입니다. 학습 계획의 모의고사와 실기 사례는 자체 제작했습니다.</p><a href="https://www.cq.or.kr/qh_cusgm10_002.do?bbscttNo=75" target="_blank" rel="noopener">KCA 출제기준 공지와 원문 열기 ↗</a></details><div data-study-view="directory"></div><details><summary>외부 CBT 점수 기록${
      state.logs?.length ? " · " + state.logs.length + "건" : ""
    }</summary><form class="studio-form" onsubmit="studioLog(event)"><label>회차<input name="round" required maxlength="50" placeholder="예: 2023년 2회"></label><label>총점 (100점 만점)<input type="number" name="points" min="0" max="100" step="0.1" required></label><label>복습 메모<textarea name="memo" maxlength="1500"></textarea></label><button>기록 저장</button></form>${(
      state.logs || []
    )
      .slice()
      .reverse()
      .map(
        (l) =>
          `<article><b>${esc(l.round)} · ${esc(l.points)}점</b><p>${esc(
            l.memo,
          )}</p></article>`,
      )
      .join("")}</details></div>`;
  }
  const round = s.activeRound,
    ids = studioPapers
      .map((p, i) => (p[0] === round ? i : -1))
      .filter((i) => i >= 0);
  const pos = Math.min(Math.max(s.position || 0, 0), ids.length - 1),
    id = ids[pos];
  const [, num, topic, question, opts, correct, why] = studioPapers[id];
  const choice = s.paperAnswers[id],
    done = choice != null;
  const [date, url] = studioRounds[round];
  return `<div class="studio-shell">${studioButton(
    "회차 목록으로",
    "studioNavigate({activeRound:null})",
  )}<section class="studio-paper"><small>${date} CBT 복원 ${num}번 참고 · 자체 연습 · ${topic}</small><h2>${question}</h2><div class="studio-options answers">${opts
    .map(
      (o, n) =>
        `<button ${
          done ? "disabled" : ""
        } aria-pressed="${choice === n}" onclick="studioPaperAnswer(${id},${n})">${n + 1}. ${o}</button>`,
    )
    .join("")}</div>${
    done
      ? `<div class="studio-feedback feedback" role="status"><b>${
          choice === correct ? "정답입니다" : "다시 기억하세요"
        }</b><p>내 답 · ${opts[choice]}<br>정답 · ${
          opts[correct]
        }</p><p>${why}</p>${studioButton(
          "다시 풀기",
          `delete studioStore().paperAnswers[${id}];save();render()`,
        )}</div>`
      : ""
  }</section><div class="studio-actions row">${
    pos ? studioButton("이전 문항", `studioPickPaper(${round},${pos - 1})`) : ""
  }<strong>${pos + 1} / ${ids.length}</strong>${
    pos + 1 < ids.length
      ? studioButton("다음 문항", `studioPickPaper(${round},${pos + 1})`)
      : studioButton("회차별 기록", "studioNavigate({activeRound:null})")
  } <a href="${url}" target="_blank" rel="noopener">CBT 복원 자료 ↗</a></div></div>`;
}
