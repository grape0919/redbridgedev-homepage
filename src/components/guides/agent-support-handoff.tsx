import Image from "next/image";
import { H2,P,A } from "./ui";
import { WeekInquiry } from "./week-inquiry";
export function WeekGuide19(){return <>
<figure className="my-8"><Image width={1200} height={1200} className="h-auto w-full" src="/images/guides/1215-thumb-v01.png" alt={"상담원이 다시 묻는 이유"}/></figure>
<P>{"“앞에서 다 말했는데 또 설명해야 하나요?”"}</P>
<P>{"고객은 배송지를 바꿔 달라고 했고, 챗봇은 출고 여부를 조회하지 못했습니다. 상담원 화면에 ‘배송 문의’라는 분류만 뜨면 고객은 변경 요청부터 다시 말해야 합니다."}</P>
<figure className="my-8"><Image width={1200} height={1200} className="h-auto w-full" src="/images/guides/1215-a-v02.png" alt={"고객 설명 → AI 응답 실패 → 상담원 연결 → 처음부터 재설명"}/></figure>
<H2>{"시연 중 조회 실패를 한 번 만들어 보세요"}</H2>
<P>{"테스트 주문으로 출고 조회가 지연되는 상황을 요청합니다. 화면에 ‘배송지 변경 완료’가 뜨면 안 됩니다. 고객에게는 알 수 없는 부분과 다음 단계를 알리고, 상담원에게는 아직 변경하지 않았다는 사실을 보여줘야 합니다."}</P>
<H2>{"인수 화면에서 확인할 네 줄"}</H2>
<P>{"요청은 ‘배송지 변경’, 확인한 사실은 ‘주문 접수’, 미확인 항목은 ‘출고 여부’, 다음 행동은 ‘물류팀 확인’입니다. 담당자는 필요한 원문을 바로 열 수 있어야 합니다. 주소 전체를 여러 화면에 복사할 필요는 없습니다."}</P>
<figure className="my-8"><Image width={1200} height={1200} className="h-auto w-full" src="/images/guides/1215-b-v01.png" alt={"대화 요약과 근거 → 담당자 인수 → 미해결 질문부터 상담"}/></figure>
<H2>{"상담원이 맡은 뒤에도 시험합니다"}</H2>
<P>{"상담원이 인수한 뒤 뒤늦게 조회 결과가 도착하도록 해 보세요. AI가 별도 답변을 보내지 않고 상담원 화면에 새 정보만 추가하는지 확인합니다. 인수 시각과 답변 주체가 기록돼야 중복 응답의 원인을 찾을 수 있습니다."}</P>
<P>{"견적서에서 상담원 인수 화면과 실패 상황 테스트가 어느 항목에 들어가는지 확인하세요."}</P>
<P><A href="https://redbridgedev.ai.kr/portfolio/ai-backend/">{"AI 백엔드 포트폴리오 보기"}</A></P>
<P>{"현재 쓰는 상담 도구와 사람이 꼭 맡아야 하는 질문 한 가지를 보내주세요."}</P>
<WeekInquiry slug="agent-support-handoff"/>
</>}
