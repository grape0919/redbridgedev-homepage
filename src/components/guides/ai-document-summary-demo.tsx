import Image from "next/image";
import { P } from "./ui";
export function ApprovedNov27() { return <>
<figure className="my-8"><Image width={1200} height={1200} className="h-auto w-full" src={"/images/guides/nov27-thumb-v01.png"} alt={"AI 개발사 선정, 문서 요약 시연에 어떤 샘플을 가져갈까요? · 대표 이미지"}/></figure>
<P>{"같은 주간 보고서라도 표 아래 각주에 예외 조건이 붙으면 요약의 의미가 달라집니다. 시연용 문서를 고를 때 실제 담당자가 자주 고치는 사례를 포함해 보세요."}</P>
<figure className="my-8"><Image width={1200} height={1200} className="h-auto w-full" src={"/images/guides/nov27-a-v01.png"} alt={"AI 개발사 선정, 문서 요약 시연에 어떤 샘플을 가져갈까요? · 업무 상황"}/></figure>
<P>{"민감한 정보를 지운 문서 세 종류를 준비합니다. 익숙한 양식, 중요한 예외가 있는 양식, 일부가 흐릿한 스캔본입니다. 담당자가 꼭 남겨야 할 사실과 원문 위치를 미리 적어 둡니다."}</P>
<figure className="my-8"><Image width={1200} height={1200} className="h-auto w-full" src={"/images/guides/nov27-b-v01.png"} alt={"AI 개발사 선정, 문서 요약 시연에 어떤 샘플을 가져갈까요? · 확인 방법"}/></figure>
<P>{"시연 중에는 결과와 원문을 나란히 봅니다. 필수 사실이 빠졌는지, 각주가 반대로 해석됐는지, 판독하기 어려운 곳을 확인 대기로 돌렸는지 기록하세요. 이를 고치는 사람의 시간까지 합쳐야 도입 후 검토 부담을 예상할 수 있습니다."}</P>
<P>{"다음 시연에 팀에서 반복해서 고치는 문서 한 장을 가져가 보세요."}</P>
</>; }