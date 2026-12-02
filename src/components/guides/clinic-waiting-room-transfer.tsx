import Image from "next/image";
import { P } from "./ui";
export function ApprovedNov25() { return <>
<figure className="my-8"><Image width={1200} height={1200} className="h-auto w-full" src={"/images/guides/nov25-thumb-v01.png"} alt={"의료 개발, 병원 예약 변경을 대기 화면에 어떻게 반영할까요? · 대표 이미지"}/></figure>
<P>{"오전 열 시 예약자가 접수한 뒤 진료실을 옮기는 상황을 생각해 보세요. 접수 화면만 고치면 원래 진료실의 대기 목록에도 같은 사람이 남을 수 있습니다."}</P>
<figure className="my-8"><Image width={1200} height={1200} className="h-auto w-full" src={"/images/guides/nov25-a-v01.png"} alt={"의료 개발, 병원 예약 변경을 대기 화면에 어떻게 반영할까요? · 업무 상황"}/></figure>
<P>{"예약과 내원을 구분해 상태를 정합니다. 예약만 한 경우, 현장에서 접수한 경우, 호출 후 자리를 비운 경우를 구분하고 창구와 진료실 중 누가 각 상태를 변경할지 합의합니다."}</P>
<figure className="my-8"><Image width={1200} height={1200} className="h-auto w-full" src={"/images/guides/nov25-b-v01.png"} alt={"의료 개발, 병원 예약 변경을 대기 화면에 어떻게 반영할까요? · 확인 방법"}/></figure>
<P>{"가상 예약 한 건을 두 진료실 사이에서 이동시켜 보세요. 이전 목록에서는 빠지고 새 목록에는 한 번만 나타나는지 확인합니다. 공용 대기 화면에는 필요한 호출 정보만 보이는지도 같은 과정에서 검수합니다."}</P>
<P>{"병원 운영 시스템 상담에는 가상 예약 한 건의 이동 순서가 도움이 됩니다."}</P>
</>; }