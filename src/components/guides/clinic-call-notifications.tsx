import Image from "next/image";
import { H2,P,A } from "./ui";
import { WeekInquiry } from "./week-inquiry";
export function WeekGuide20(){return <>
<figure className="my-8"><Image width={1200} height={1200} className="h-auto w-full" src="/images/guides/1216-thumb-v01.png" alt={"호출 한 번에 문자가 두 통?"}/></figure>
<P>{"“문자가 또 왔는데 지금 들어가야 하나요?”"}</P>
<P>{"접수대에서 호출한 직후 진료실에서도 같은 번호를 누릅니다. 대기 화면은 한 줄만 바뀌었는데 환자에게 문자가 두 통 도착한다면 현장에서는 어떤 호출이 유효한지 설명해야 합니다."}</P>
<figure className="my-8"><Image width={1200} height={1200} className="h-auto w-full" src="/images/guides/1216-a-v01.png" alt={"접수대와 진료실에서 같은 환자 호출 → 문자 중복 가능"}/></figure>
<H2>{"버튼 이름부터 나눕니다"}</H2>
<P>{"‘곧 차례입니다’와 ‘지금 입실해 주세요’는 목적이 다릅니다. 사전 안내와 입실 호출을 따로 두고, 같은 방문의 같은 안내를 두 직원이 눌렀을 때 한 번만 발송하도록 기준을 정합니다."}</P>
<H2>{"발송 결과가 늦을 때의 화면"}</H2>
<P>{"문자 서비스에 요청을 보낸 직후에는 ‘결과 확인 중’으로 표시합니다. 다른 직원도 마지막 요청 시각을 볼 수 있게 합니다. 결과가 늦다는 이유만으로 다시 보내면 첫 요청까지 처리됐을 때 문자가 중복됩니다."}</P>
<figure className="my-8"><Image width={1200} height={1200} className="h-auto w-full" src="/images/guides/1216-b-v01.png" alt={"동일 호출 구분 → 발송 상태 공유 → 필요할 때만 재호출"}/></figure>
<H2>{"재호출이 필요한 경우를 남겨 둡니다"}</H2>
<P>{"환자가 자리를 비웠다가 돌아오는 경우도 있습니다. 이때는 직원이 이전 호출 시각을 확인한 뒤 재호출을 선택할 수 있어야 합니다. 가상 접수번호로 동시 클릭, 발송 실패, 의도한 재호출을 각각 시험합니다."}</P>
<P>{"같은 호출 두 번은 문자 한 통, 직원이 선택한 재호출은 별도 기록 한 건으로 구분해 보세요."}</P>
<P><A href="https://redbridgedev.ai.kr/portfolio/hospital-queue/">{"병원 대기열 관리 시스템 보기"}</A></P>
<P>{"환자 정보 없이 접수대와 진료실에서 각각 언제 안내를 보내는지만 알려주세요."}</P>
<WeekInquiry slug="clinic-call-notifications"/>
</>}
