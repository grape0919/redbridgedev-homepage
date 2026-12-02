import Image from "next/image";
import { P } from "./ui";
export function ApprovedNov24() { return <>
<figure className="my-8"><Image width={1200} height={1200} className="h-auto w-full" src={"/images/guides/nov24-thumb-v01.png"} alt={"개발 외주사 추천을 받았다면, 같은 견적으로 무엇을 인수할까요? · 대표 이미지"}/></figure>
<P>{"견적 두 장에 모두 ‘관리자 화면 개발’이라고 쓰여 있습니다. 한 업체는 주문 목록 조회까지, 다른 업체는 부분 취소와 이력 조회까지 생각하고 있다면 금액만으로는 비교하기 어렵습니다."}</P>
<figure className="my-8"><Image width={1200} height={1200} className="h-auto w-full" src={"/images/guides/nov24-a-v01.png"} alt={"개발 외주사 추천을 받았다면, 같은 견적으로 무엇을 인수할까요? · 업무 상황"}/></figure>
<P>{"주문 한 건을 골라 담당자가 수행할 일을 순서대로 적어 보세요. 목록에서 주문을 찾고 수량을 일부 취소한 뒤 남은 금액을 확인하는 식입니다. 각 업체에 이 과정을 견적 범위 안에서 끝낼 수 있는지 물으면 빠진 기능이 드러납니다."}</P>
<figure className="my-8"><Image width={1200} height={1200} className="h-auto w-full" src={"/images/guides/nov24-b-v01.png"} alt={"개발 외주사 추천을 받았다면, 같은 견적으로 무엇을 인수할까요? · 확인 방법"}/></figure>
<P>{"검수 때 같은 주문으로 두 사람이 직접 해볼 수 있도록 계정, 예시 데이터, 기대 금액을 남깁니다. 인수 목록에는 소스와 배포 권한, 관리자 안내서, 오류 접수 창구를 누가 넘겨주는지도 적습니다."}</P>
<P>{"견적을 비교할 때 어느 단계까지 직접 해보시나요?"}</P>
</>; }