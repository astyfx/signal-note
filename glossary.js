// Each row contains a label and its aliases, followed by a learner-facing definition.
const glossaryRows = [
  ...studyTerms,
  ["이진 로그|log₂|log2", "2를 몇 제곱해야 주어진 수가 되는지 나타냅니다. 2 × 2 × 2 = 8이므로 log₂ 8 = 3입니다. 신호 상태 8가지를 구별하려면 3비트가 필요합니다."],
  ["과학적 표기법|지수 표기", "수를 10의 거듭제곱으로 짧게 적는 방법입니다. 2 × 10⁻⁶은 2를 100만으로 나눈 값, 즉 0.000002입니다."],
  ["헤더|header", "데이터와 함께 보내는 제어 정보입니다. IP 패킷의 헤더에는 목적지 주소 등이 들어갑니다. 파일의 내용만으로 전송 시간을 구하는 예제에서는 이 부분을 제외합니다."],
  ["오버헤드|overhead", "원래 내용을 전달하기 위해 추가로 드는 비트나 시간입니다. 헤더에 쓰는 비트도 회선 용량을 사용합니다."],
  ["저역통과 필터|LPF", "낮은 주파수 성분은 통과시키고 높은 주파수 성분은 약하게 하는 필터입니다. 표본화 전에는 기록하려는 대역 밖의 성분을 줄이는 데 사용합니다."],
  [
    "MB|메가바이트",
    "십진 단위로 1 MB는 100만 바이트입니다. 바이트당 8비트이므로 1 MB는 8 Mbit입니다.",
  ],
  [
    "Mbit|Mb|메가비트",
    "십진 단위로 1 Mbit는 100만 비트입니다. 1 MB 파일에는 8 Mbit가 들어 있습니다.",
  ],
  [
    "kbps|kbit/s",
    "초당 1,000비트입니다. 예를 들어 128 kbps는 1초에 128,000비트를 전달한다는 뜻입니다.",
  ],
  [
    "Mbps|Mbit/s|메가비트 매 초",
    "초당 100만 비트입니다. 24 Mbps는 1초에 24 Mbit를 보낼 수 있는 속도입니다.",
  ],
  [
    "회선 속도|링크 속도",
    "연결 한 구간에서 1초에 보낼 수 있는 비트 수입니다. 예제에서는 이 값으로 파일을 보내는 시간을 계산합니다.",
  ],
  [
    "LAN|근거리 통신망",
    "집, 학교, 사무실처럼 가까운 범위의 장치들을 연결한 망입니다. 공유기의 LAN 단자는 보통 집 안 장치 쪽에 연결합니다.",
  ],
  [
    "WAN|광역 통신망",
    "서로 떨어진 지역이나 네트워크를 이어 주는 망입니다. 가정용 공유기의 WAN 단자는 보통 통신사 쪽에 연결합니다.",
  ],
  [
    "공유기|가정용 공유기",
    "집 안 장치들을 하나의 네트워크에 연결하고 인터넷 방향으로 데이터를 전달하는 장비입니다. 보통 유선 LAN과 Wi-Fi도 제공합니다.",
  ],
  [
    "네트워크 주소",
    "일반적인 IPv4 LAN에서 망 자체를 나타내는 주소입니다. 예를 들어 192.168.10.0/24에서 192.168.10.0입니다.",
  ],
  [
    "브로드캐스트 주소",
    "해당 IPv4 서브넷의 장치 전체를 대상으로 보낼 때 쓰는 주소입니다. 예를 들어 192.168.10.0/24에서는 192.168.10.255입니다.",
  ],
  [
    "표본|샘플|sample",
    "정해진 시각에 읽어 기록한 신호 값 하나입니다. 음성 파형에서는 점 하나가 한 표본입니다.",
  ],
  [
    "표본 간격|샘플링 간격",
    "한 표본과 다음 표본을 읽는 시각의 차이입니다. 1초에 8,000번 표본을 읽으면 간격은 0.125 ms입니다.",
  ],
  [
    "진폭|amplitude",
    "신호가 기준점에서 얼마나 크게 변화하는지를 나타내는 크기입니다.",
  ],
  [
    "양자화 해상도",
    "표본의 크기를 얼마나 촘촘한 단계로 나타낼 수 있는지 뜻합니다. 표본당 3비트로는 최대 8개 단계를 나타냅니다.",
  ],
  [
    "기저대역|baseband",
    "원래 신호가 반송파로 옮겨지기 전의 주파수 대역입니다. 음성 신호의 기저대역은 낮은 주파수에서 시작합니다.",
  ],
  [
    "정현파|사인파",
    "사인이나 코사인 함수처럼 매끄럽게 반복되는 한 주파수의 파형입니다.",
  ],
  [
    "나이퀴스트율|Nyquist rate",
    "기저대역 신호의 최고 주파수의 두 배입니다. 예를 들어 3 kHz까지 포함한 신호의 나이퀴스트율은 6 kHz입니다.",
  ],
  [
    "나이퀴스트 전송률",
    "이 교재에서는 이상적인 무잡음 저역통과 채널에서 심벌 간 간섭 없이 보낼 수 있는 최대 비트율입니다. 최대 심벌률 2B에 심벌당 비트 수를 곱합니다.",
  ],
  [
    "시간 슬롯|타임 슬롯",
    "순서대로 돌아오는 짧은 시간 구간입니다. 시분할 다중화는 채널마다 정해진 시간 구간을 배정합니다.",
  ],
  [
    "AWGN|가산 백색 가우스 잡음",
    "신호에 더해지고, 관찰하는 주파수 대역에서 전력 밀도가 일정하며, 순간 크기가 가우스 분포를 따른다고 보는 잡음 모형입니다.",
  ],
  [
    "무잡음 채널|잡음 없는 채널",
    "계산이나 비교를 위해 잡음이 없다고 놓은 이상적인 전송 경로입니다.",
  ],
  [
    "채널 용량|샤논 용량|이론 용량",
    "주어진 채널에서 오류율을 충분히 낮추며 보낼 수 있는 이론적인 최대 전송률입니다. 가산 백색 가우스 잡음 모형에서는 대역폭과 신호 대 잡음비로 계산합니다.",
  ],
  [
    "전력비|선형 전력비",
    "두 전력을 나눈 값입니다. 예를 들어 출력이 입력의 두 배면 전력비는 2이고 데시벨로는 약 3 dB입니다.",
  ],
  ["mW|밀리와트", "1 W의 천분의 1인 전력 단위입니다. 1 mW는 0 dBm입니다."],
  [
    "송신 전력",
    "송신기가 케이블이나 안테나 쪽으로 내보내는 신호의 전력입니다.",
  ],
  [
    "수신 전력|수신 레벨",
    "전송로를 지나 수신기 입력에 도착한 신호의 전력입니다. 예제에서는 dBm으로 읽습니다.",
  ],
  [
    "커넥터|플러그",
    "케이블 끝에서 장비나 다른 케이블에 꽂아 연결하도록 만든 부품입니다.",
  ],
  [
    "표본화|샘플링|sampling",
    "연속 신호의 값을 일정 시간 간격으로 읽어 이산적인 값의 열로 만드는 과정입니다.",
  ],
  [
    "표본률|표본화율|샘플링 주파수",
    "1초 동안 읽는 표본 수입니다. 8 kHz로 표본화하면 1초에 8,000개를 읽습니다.",
  ],
  [
    "양자화|quantization",
    "측정한 크기를 표현할 수 있는 유한한 단계 중 하나에 대응시키는 과정입니다.",
  ],
  ["부호화", "정보를 약속된 기호나 비트열로 나타내는 과정입니다."],
  [
    "에일리어싱|주파수 접힘|aliasing",
    "서로 다른 주파수 성분이 표본화 뒤 같은 성분처럼 나타나는 현상입니다.",
  ],
  [
    "주파수|frequency",
    "주기적인 변화가 1초에 몇 번 반복되는지를 나타내며 단위는 Hz입니다.",
  ],
  [
    "반송파|carrier",
    "정보를 실어 보내기 위해 진폭·주파수·위상 등을 변화시키는 파동입니다.",
  ],
  ["변조|modulation", "정보에 따라 반송파 등의 특성을 변화시키는 과정입니다."],
  [
    "비트율|전송률|bit rate|bps",
    "단위 시간에 전달하는 비트 수입니다. 1 Mbps는 초당 1,000,000비트입니다.",
  ],
  ["바이트|byte|B", "8비트를 묶은 데이터 크기의 단위입니다."],
  [
    "baud|보드|심벌률",
    "초당 전송하는 심벌 수입니다. 한 심벌에 여러 비트가 담길 수 있습니다.",
  ],
  [
    "dB|데시벨",
    "두 값의 비를 로그로 표시하는 단위입니다. 전력비에는 10 log₁₀(P₂/P₁)을 씁니다.",
  ],
  ["dBm", "1 mW를 기준으로 나타낸 전력 레벨입니다. 0 dBm은 1 mW입니다."],
  ["dBi", "등방성 안테나를 기준으로 나타낸 안테나 이득입니다."],
  [
    "수신 감도|수신감도",
    "지정된 오류율 등 성능 조건을 만족하기 위해 수신기에 필요한 최소 입력 신호 수준입니다.",
  ],
  ["감쇠|attenuation", "전송로를 지나는 동안 신호 세기가 줄어드는 현상입니다."],
  [
    "마진|여유",
    "요구 기준을 얼마나 여유 있게 충족하는지 나타낸 차이입니다. 무엇을 기준으로 뺐는지 확인하세요.",
  ],
  [
    "FSK|주파수 편이 변조",
    "디지털 심벌에 따라 서로 다른 반송파 주파수를 선택하는 변조입니다.",
  ],
  [
    "OFDM",
    "서로 직교하는 여러 부반송파로 데이터를 나누어 병렬 전송하는 방식입니다.",
  ],
  [
    "MIMO",
    "여러 송신·수신 안테나를 이용해 전송 용량이나 신뢰성을 높이는 기술입니다.",
  ],
  [
    "EIRP",
    "송신 전력에 급전 손실과 안테나 이득을 반영해 등방성 안테나 기준으로 나타낸 방사 전력입니다.",
  ],
  [
    "RBW|분해능 대역폭|resolution bandwidth",
    "스펙트럼 분석기가 주파수 성분을 구분할 때 사용하는 분석 필터의 대역폭입니다.",
  ],
  [
    "RF|무선 주파수",
    "무선 전송에 사용하는 주파수 대역 또는 그 대역의 신호를 가리킵니다.",
  ],
  ["리플|ripple", "직류 출력에 남아 주기적으로 흔들리는 전압 성분입니다."],
  [
    "CRC|순환 중복 검사",
    "비트열을 다항식으로 보고 정해진 생성 다항식으로 나눈 나머지를 사용해 전송 오류를 검출합니다.",
  ],
  [
    "패리티|parity",
    "비트열에서 1의 개수가 정해진 짝수 또는 홀수 조건에 맞는지 확인하는 방법입니다.",
  ],
  ["해밍 거리", "길이가 같은 두 비트열에서 서로 다른 위치의 개수입니다."],
  [
    "광섬유|광케이블",
    "빛을 유도해 신호를 전달하는 매질이 광섬유이며, 광케이블은 광섬유를 보호 구조로 감싼 케이블입니다.",
  ],
  [
    "광분배기|광 분배기|splitter",
    "입력 광전력을 여러 경로로 나누는 수동 소자입니다.",
  ],
  [
    "PON|수동 광가입자망",
    "가입자와 국사 사이에서 수동 광분배기로 광선로를 공유하는 접속망입니다.",
  ],
  ["OLT", "PON의 국사 쪽에서 광 가입자 장비들을 제어·수용하는 장비입니다."],
  [
    "ONU|ONT",
    "가입자 쪽에서 광 신호를 종단하고 사용자 장비와 연결하는 장치입니다. ONT는 가입자 구내의 종단 장치를 가리킵니다.",
  ],
  [
    "삽입손실|삽입 손실",
    "부품이나 구간을 넣기 전후의 전달 전력 차이로 나타낸 손실입니다.",
  ],
  [
    "기준면",
    "전력이나 손실을 비교할 때 측정의 시작점 또는 끝점으로 정한 위치입니다.",
  ],
  [
    "NEXT|근단누화|근단 누화",
    "한 쌍의 신호가 인접 쌍에 새어 들어오는 현상을 송신한 쪽에서 측정합니다. 누화 손실 dB 값은 클수록 결합이 작습니다.",
  ],
  ["도통", "도체가 끊기지 않고 전기적으로 이어져 있는 상태입니다."],
  [
    "패킷|packet",
    "네트워크에서 주소와 제어 정보 등을 붙여 전달하는 데이터 단위입니다.",
  ],
  [
    "OSI",
    "통신 기능을 물리 계층부터 응용 계층까지 일곱 계층으로 나누어 설명하는 참조 모델입니다.",
  ],
  [
    "캡슐화",
    "상위 계층의 데이터에 현재 계층의 헤더나 트레일러를 덧붙이는 과정입니다.",
  ],
  ["서브넷|subnet", "하나의 IP 주소 대역을 논리적으로 나눈 네트워크입니다."],
  [
    "프리픽스|prefix",
    "IP 주소에서 앞쪽부터 네트워크를 식별하는 공통 비트 부분입니다. /24는 앞 24비트를 뜻합니다.",
  ],
  [
    "VLSM",
    "서브넷마다 필요한 주소 수에 맞추어 서로 다른 길이의 프리픽스를 사용하는 방식입니다.",
  ],
  [
    "ARP",
    "같은 링크에서 IPv4 주소에 대응하는 하드웨어 주소를 찾는 프로토콜입니다.",
  ],
  [
    "MAC 주소|MAC",
    "링크에서 인터페이스를 식별하는 주소입니다. MAC은 문맥에 따라 매체 접근 제어 자체를 뜻하기도 합니다.",
  ],
  [
    "스위치|스위칭",
    "LAN 스위치는 학습한 MAC 주소와 포트 정보를 사용해 프레임을 전달합니다.",
  ],
  [
    "라우터",
    "서로 다른 IP 네트워크 사이에서 목적지 주소와 라우팅 테이블에 따라 패킷을 전달하는 장비입니다.",
  ],
  [
    "STP",
    "스위치가 연결된 망에서 일부 경로를 차단해 브리지 루프를 방지하는 프로토콜입니다.",
  ],
  [
    "브로드캐스트|broadcast",
    "하나의 브로드캐스트 영역 안의 모든 수신자를 대상으로 보내는 전송입니다.",
  ],
  [
    "멀티캐스트|multicast",
    "특정 그룹에 속한 수신자를 대상으로 데이터를 보내는 전송입니다.",
  ],
  [
    "TCP",
    "바이트 스트림을 순서대로 전달하며 확인 응답과 재전송으로 신뢰성을 제공하는 전송 계층 프로토콜입니다.",
  ],
  [
    "UDP",
    "데이터그램 단위로 보내며 전달·순서·재전송을 자체 보장하지 않는 전송 계층 프로토콜입니다.",
  ],
  [
    "ACK|확인 응답",
    "수신 측이 데이터를 받았음을 알리는 응답입니다. 무엇을 확인하는지는 프로토콜에 따라 달라집니다.",
  ],
  [
    "MTU",
    "링크에서 한 번에 실어 보낼 수 있는 네트워크 계층 패킷의 최대 크기입니다.",
  ],
  [
    "MSS",
    "한 TCP 세그먼트에 담을 수 있는 TCP 데이터의 최대 바이트 수입니다. IP·TCP 헤더는 제외합니다.",
  ],
  ["NAT", "망 경계를 지나는 패킷의 IP 주소를 다른 주소로 변환하는 기술입니다."],
  [
    "TTL",
    "DNS에서는 레코드를 캐시에 유지할 수 있는 시간(초)입니다. IPv4에서는 패킷의 수명을 제한하며 라우터를 지날 때 감소합니다.",
  ],
  [
    "AP|액세스 포인트",
    "무선 단말이 무선 LAN에 접속하도록 연결해 주는 장비입니다.",
  ],
  [
    "은닉 노드|숨은 단말",
    "같은 수신기로 보낼 수 있지만 서로의 송신은 듣지 못하는 단말입니다.",
  ],
  [
    "CSMA/CA",
    "매체 사용 여부를 감지하고 대기 시간을 조정해 충돌 가능성을 줄이는 접근 방식입니다.",
  ],
  [
    "PoE",
    "이더넷 케이블을 통해 데이터와 함께 장비의 전원을 공급하는 기술입니다.",
  ],
  [
    "UPS|무정전 전원장치",
    "상용 전원이 끊기거나 불안정해졌을 때 저장 에너지 등으로 부하에 전력을 공급하는 장치입니다.",
  ],
  [
    "MDF|주배선반",
    "건물의 인입 회선과 구내 간선 등을 접속하고 관리하는 주 배선 지점입니다.",
  ],
  [
    "IDF|중간배선반",
    "주배선반과 단말 사이에서 층이나 구역의 회선을 분배하고 접속하는 지점입니다.",
  ],
  [
    "RPO|복구 시점 목표",
    "장애 후 어느 시점의 데이터까지 복원해야 하는지 정한 목표입니다.",
  ],
  [
    "RTO|복구 시간 목표",
    "중단된 기능이나 서비스를 목표 수준까지 복구하는 데 허용한 시간입니다.",
  ],
  [
    "이중화",
    "한 구성 요소의 장애에 대비해 대체할 구성 요소나 경로를 마련하는 설계입니다.",
  ],
  [
    "가용도",
    "관측 시간 중 시스템이 요구된 서비스를 제공할 수 있었던 시간의 비율입니다.",
  ],
  [
    "RAID",
    "여러 디스크를 조합해 성능이나 장애 내성을 얻는 기술입니다. 조합 방식에 따라 특성이 다릅니다.",
  ],
  [
    "캐시|cache",
    "다시 쓸 가능성이 있는 데이터를 더 빨리 접근할 수 있는 곳에 임시 저장하는 방식입니다.",
  ],
  [
    "DMA",
    "중앙처리장치가 데이터를 하나씩 복사하지 않아도 장치와 메모리 사이에서 전송이 이뤄지게 하는 방식입니다.",
  ],
  [
    "인터럽트",
    "장치나 사건이 처리기의 주의를 요청해 실행 흐름을 처리 루틴으로 전환하는 방식입니다.",
  ],
  [
    "트랜잭션",
    "함께 처리되어야 하는 데이터 작업을 하나의 논리 단위로 묶은 것입니다.",
  ],
  [
    "파장|wavelength",
    "같은 위상이 공간에서 한 번 반복되는 거리입니다. 전파 속도를 주파수로 나누면 파장을 구할 수 있습니다.",
  ],
  [
    "전파 지연",
    "신호가 전송 매질을 따라 송신지에서 수신지까지 이동하는 시간입니다.",
  ],
  [
    "전송 지연|직렬화 지연",
    "프레임이나 패킷의 모든 비트를 링크에 밀어 넣는 데 걸리는 시간입니다.",
  ],
  [
    "위상",
    "주기적인 신호가 반복 주기의 어느 지점에 있는지 각도로 나타낸 값입니다.",
  ],
  [
    "분산",
    "광전송에서는 빛의 성분마다 도착 시간이 달라져 펄스 폭이 넓어지는 현상을 말합니다.",
  ],
  [
    "정재파비|VSWR",
    "입사파와 반사파가 합쳐진 선로에서 전압 최대값을 최소값으로 나눈 값입니다.",
  ],
  [
    "WDM|파장 분할 다중화",
    "서로 다른 파장의 광 신호를 같은 광섬유에 실어 보내는 방식입니다.",
  ],
  [
    "TDM|시분할 다중화",
    "여러 신호가 서로 다른 시간 슬롯을 사용해 하나의 전송로를 공유하는 방식입니다.",
  ],
  [
    "FDM|주파수 분할 다중화",
    "여러 신호가 서로 다른 주파수 대역을 사용해 하나의 전송로를 공유하는 방식입니다.",
  ],
  [
    "헤르츠|Hz",
    "주파수의 단위입니다. 1 Hz는 1초에 한 주기가 반복됨을 뜻합니다.",
  ],
  [
    "서브넷 마스크",
    "IPv4 주소에서 네트워크 부분과 호스트 부분을 구분하는 32비트 값입니다.",
  ],
  [
    "포트|port",
    "장비의 접속 단자를 가리킬 수 있습니다. TCP·UDP에서는 같은 호스트 안의 통신 종단을 구별하는 번호입니다.",
  ],
  ["TCP/IP", "인터넷에서 사용하는 통신 프로토콜들의 모음을 가리킵니다."],
  [
    "IP|인터넷 프로토콜",
    "네트워크 사이에서 주소를 기준으로 패킷을 전달하는 프로토콜입니다.",
  ],
  ["IPv4", "32비트 주소를 사용하는 인터넷 프로토콜 버전입니다."],
  ["IPv6", "128비트 주소를 사용하는 인터넷 프로토콜 버전입니다."],
  [
    "VLAN 트렁크|트렁크",
    "스위치 사이 등에서 여러 VLAN의 트래픽을 함께 전달하도록 구성한 링크입니다.",
  ],
  [
    "라우팅 테이블",
    "목적지 프리픽스별로 다음 홉이나 출력 인터페이스 같은 전달 정보를 기록한 표입니다.",
  ],
  [
    "다음 홉|next hop",
    "패킷을 목적지 방향으로 한 단계 더 전달하기 위해 넘겨주는 인접 장비입니다.",
  ],
  [
    "SNMP",
    "관리 장비가 네트워크 장치의 관리 값을 조회하거나 장치에서 알림을 받을 때 쓰는 프로토콜입니다.",
  ],
  ["부하 분산", "여러 자원에 요청이나 트래픽을 나누어 처리하는 방식입니다."],
  [
    "누화|crosstalk",
    "한 회선의 신호가 인접한 다른 회선에 결합되어 간섭을 일으키는 현상입니다.",
  ],
  [
    "접지",
    "전기 설비를 대지와 연결해 설계 목적에 맞는 보호나 기준 전위를 확보하는 조치입니다.",
  ],
  [
    "역률|power factor",
    "교류 회로에서 피상전력(VA) 중 유효전력(W)이 차지하는 비율입니다.",
  ],
  [
    "MAC 학습",
    "스위치가 수신 프레임의 출발지 MAC 주소와 수신 포트를 연결해 전달 표를 갱신하는 과정입니다.",
  ],
  ["비휘발성", "전원이 끊겨도 저장한 정보가 유지되는 성질입니다."],
  ["공정표", "공사 작업의 순서·일정과 진행 관계를 나타낸 문서입니다."],
  ["준공도면", "공사가 끝난 시점의 실제 설치 상태를 반영한 도면입니다."],
  [
    "인수시험",
    "설치하거나 납품한 설비가 정해진 요구 조건을 만족하는지 인수 단계에서 확인하는 시험입니다.",
  ],
  [
    "LC",
    "광섬유를 연결하는 소형 커넥터 규격입니다. 지름 약 1.25 mm의 페룰로 광섬유 끝을 정렬합니다.",
  ],
  [
    "SC",
    "밀어서 끼우고 당겨 빼는 사각 광 커넥터 규격입니다. 지름 약 2.5 mm의 페룰을 사용합니다.",
  ],
  [
    "광 파워미터|광파워미터",
    "광섬유에서 나오는 광전력을 측정하는 장치입니다. 시험할 광원의 파장에 맞춰 설정합니다.",
  ],
  [
    "마커|marker",
    "계측 화면의 특정 지점을 지정해 거리·시간·주파수·레벨 값을 읽는 표시입니다.",
  ],
  ["ft|피트", "길이 단위입니다. 1 ft는 정확히 0.3048 m입니다."],
  [
    "피크|peak",
    "파형이나 스펙트럼에서 주변보다 높은 봉우리입니다. 축의 단위를 확인해 위치와 크기를 읽습니다.",
  ],
  [
    "트레이스|trace",
    "계측기가 기록한 값을 시간·거리·주파수 등의 축 위에 이어 그린 곡선입니다.",
  ],
];
const baseAliases = {
  SNR: ["신호대잡음비", "신호 대 잡음비"],
  PCM: ["펄스 부호 변조"],
  QAM: ["직교 진폭 변조"],
  OTDR: ["광 시간 영역 반사계", "광시간영역반사계"],
  BER: ["비트 오류율", "비트오류율"],
  DNS: ["도메인 이름 시스템"],
  DHCP: ["동적 호스트 구성 프로토콜"],
  심벌: ["심볼", "symbol"],
  비트: ["bit", "b"],
};
const glossaryEntries = glossaryRows.map(([labels, meaning]) => {
  const [name, ...aliases] = labels.split("|");
  return { name, aliases: [...aliases, ...(baseAliases[name] || [])], meaning };
});
function glossaryKey(value) {
  return value.normalize("NFKC").toLowerCase().replace(/\s+/g, "").trim();
}
function findGlossaryEntry(text) {
  const raw = text
    .replace(/^[“‘(]+|[”’).,?!]+$/g, "")
    .normalize("NFKC")
    .replace(/\s+/g, "");
  const keys = [
    raw,
    raw.replace(/(에서는|에서|으로|와|과|을|를|이|가|의|은|는|로|에)$/, ""),
  ];
  // Unit symbols such as B and b differ by case. Prefer the exact spelling
  // before trying case-insensitive aliases for protocol names and other terms.
  for (const key of keys) {
    const exact = glossaryEntries.find((entry) =>
      [entry.name, ...entry.aliases].some(
        (label) => label.normalize("NFKC").replace(/\s+/g, "") === key,
      ),
    );
    if (exact) return exact;
  }
  return glossaryEntries.find((entry) =>
    [entry.name, ...entry.aliases].some((label) =>
      keys.some((key) => glossaryKey(key) === glossaryKey(label)),
    ),
  );
}

function glossaryAllowed() {
  return !(page === 2 && state.examSession?.type === "mock");
}
function setupGlossary() {
  const dictionary = document.getElementById("term-dictionary");
  const search = dictionary.querySelector("input");
  const matches = dictionary.querySelector("dl");
  const count = dictionary.querySelector("[role=status]");
  const card = document.getElementById("term-definition");
  function hideCard() {
    card.hidden = true;
  }
  function renderMatches() {
    const key = glossaryKey(search.value);
    const entries = glossaryEntries.filter((item) =>
      [item.name, ...item.aliases].some((label) =>
        glossaryKey(label).includes(key),
      ),
    );
    const exact = search.value.trim() && findGlossaryEntry(search.value.trim());
    if (exact && entries.includes(exact)) entries.unshift(...entries.splice(entries.indexOf(exact), 1));
    matches.replaceChildren();
    for (const item of entries) {
      const title = document.createElement("dt"),
        meaning = document.createElement("dd");
      title.textContent = [item.name, ...item.aliases].join(" · ");
      meaning.textContent = item.meaning;
      matches.append(title, meaning);
    }
    count.textContent = entries.length
      ? entries.length + "개 용어"
      : "등록된 용어가 없습니다. 약어나 단어의 일부로 검색해 보세요.";
  }
  function openDictionary(value) {
    if (!glossaryAllowed()) return;
    hideCard();
    search.value = value;
    renderMatches();
    if (!dictionary.open) dictionary.showModal();
    search.focus();
    search.select();
  }
  document.addEventListener("study-glossary", () => openDictionary(""));
  search.addEventListener("input", renderMatches);
  dictionary
    .querySelector("button")
    .addEventListener("click", () => dictionary.close());
  card.querySelector("[data-dismiss]").addEventListener("click", hideCard);
  card
    .querySelector("[data-search]")
    .addEventListener("click", () => openDictionary(card.dataset.term || ""));
  function selectionLookup() {
    if (!glossaryAllowed() || dictionary.open) {
      hideCard();
      return;
    }
    const sel = window.getSelection();
    if (!sel?.rangeCount || sel.isCollapsed) return;
    const range = sel.getRangeAt(0);
    const anchor = range.commonAncestorContainer;
    if (!app.contains(anchor)) return;
    const element =
      anchor.nodeType === Node.ELEMENT_NODE ? anchor : anchor.parentElement;
    if (!element || element.closest("input, textarea, [contenteditable=true]"))
      return;
    const word = sel.toString().trim();
    if (!word || word.length > 36 || /\n/.test(word)) {
      hideCard();
      return;
    }
    const entry = findGlossaryEntry(word);
    card.dataset.term = entry?.name || word;
    card.querySelector("strong").textContent = entry?.name || word;
    card.querySelector("p").textContent =
      entry?.meaning ||
      "용어집에서 이 표현을 찾지 못했습니다. 단어를 짧게 선택하거나 용어집에서 검색하세요.";
    const rect = range.getBoundingClientRect();
    card.hidden = false;
    const gap = 8,
      width = card.offsetWidth,
      height = card.offsetHeight;
    card.style.left =
      Math.max(gap, Math.min(rect.left, innerWidth - width - gap)) + "px";
    card.style.top =
      Math.max(
        gap,
        rect.bottom + gap + height < innerHeight
          ? rect.bottom + gap
          : rect.top - height - gap,
      ) + "px";
  }
  let origin = null;
  app.addEventListener(
    "pointerdown",
    (e) => {
      origin = { x: e.clientX, y: e.clientY };
    },
    true,
  );
  app.addEventListener(
    "click",
    (e) => {
      const selection = window.getSelection();
      if (
        origin &&
        e.detail &&
        Math.hypot(e.clientX - origin.x, e.clientY - origin.y) > 6 &&
        selection &&
        !selection.isCollapsed &&
        app.contains(selection.anchorNode)
      ) {
        e.preventDefault();
        e.stopPropagation();
      }
      origin = null;
    },
    true,
  );
  let timer;
  document.addEventListener("selectionchange", () => {
    clearTimeout(timer);
    timer = setTimeout(selectionLookup, 240);
  });
  document.addEventListener("pointerdown", (e) => {
    if (!card.contains(e.target)) hideCard();
  });
  window.addEventListener("scroll", hideCard, { passive: true });
  window.addEventListener("resize", hideCard);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") hideCard();
  });
  window.addEventListener("hashchange", () => {
    hideCard();
    if (dictionary.open) dictionary.close();
  });
}
