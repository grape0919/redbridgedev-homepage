import Image from "next/image";
import { H2,P,A } from "./ui";
import { WeekInquiry } from "./week-inquiry";
export function WeekGuide18(){return <>
<figure className="my-8"><Image width={1200} height={1200} className="h-auto w-full" src="/images/guides/1214-thumb-v01.png" alt={"견적 메일이 왜 누락될까?"}/></figure>
<P>{"“이 건은 누가 답했어요?”"}</P>
<P>{"영업팀 공용 메일함에 ‘자료 보내드립니다’라는 제목으로 도면이 도착했습니다. 본문 마지막 줄에는 금요일까지 단가를 달라는 요청이 있습니다. 다른 직원이 이미 읽은 메일이라 새 문의 목록에서는 빠졌습니다."}</P>
<figure className="my-8"><Image width={1200} height={1200} className="h-auto w-full" src="/images/guides/1214-a-v01.png" alt={"메일 도착 → 각자 열람 → 담당자 불명 → 회신 지연"}/></figure>
<H2>{"읽음과 접수를 구분하세요"}</H2>
<P>{"메일을 연 시각과 담당자가 견적을 맡은 시각은 다릅니다. 첫 화면에는 회사명, 요청 품목, 회신 기한, 담당자, 다음 행동을 둡니다. 담당자가 비어 있으면 읽은 메일도 미배정 목록에 남깁니다."}</P>
<H2>{"AI가 찾아낸 기한에는 원문을 붙입니다"}</H2>
<P>{"AI는 견적 요청으로 보이는 문장과 기한을 표시합니다. “금요일까지 가능할까요?”가 납기인지 견적 회신일인지는 담당자가 앞뒤 문장을 보고 정합니다. 첨부파일을 읽지 못했다면 확인 대기로 보냅니다."}</P>
<figure className="my-8"><Image width={1200} height={1200} className="h-auto w-full" src="/images/guides/1214-b-v01.png" alt={"문의 후보 분류 → 중복 확인 → 담당자 배정 → 회신 여부 확인"}/></figure>
<H2>{"첫 시험에는 같은 메일의 수정본도 넣으세요"}</H2>
<P>{"처음에는 자동 발송을 끄고 기존 접수대장과 나란히 비교합니다. 최초 요청, 수량을 바꾼 회신, 단순 참조 메일을 넣어 보세요. 새 견적 한 건에 수정 이력 한 건이 남고 참조 메일은 제외되면 의도한 흐름입니다."}</P>
<P>{"하루가 끝날 때 담당자 없는 요청과 기한을 넘긴 요청이 각각 몇 건인지 확인해 보세요."}</P>
<P><A href="https://redbridgedev.ai.kr/ax/">{"AI 업무 자동화 서비스 보기"}</A></P>
<P>{"공용 메일함에서 놓치기 쉬운 문의 유형 하나와 현재 담당자를 정하는 방식을 알려주세요."}</P>
<WeekInquiry slug="ax-inbox-routing"/>
</>}
