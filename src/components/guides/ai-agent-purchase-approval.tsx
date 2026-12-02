import Image from "next/image";
import { P } from "./ui";
export function ApprovedNov26() { return <>
<figure className="my-8"><Image width={1200} height={1200} className="h-auto w-full" src={"/images/guides/nov26-thumb-v01.png"} alt={"AI 에이전트 개발 외주사 선정, 어디까지 실행 권한을 줄까요? · 대표 이미지"}/></figure>
<P>{"재고를 묻는 질문과 발주를 요청하는 문장은 한 대화에 들어올 수 있습니다. 전자는 수량 확인으로 끝나지만 후자는 거래처에 실제 주문이 전달되는 업무입니다."}</P>
<figure className="my-8"><Image width={1200} height={1200} className="h-auto w-full" src={"/images/guides/nov26-a-v01.png"} alt={"AI 에이전트 개발 외주사 선정, 어디까지 실행 권한을 줄까요? · 업무 상황"}/></figure>
<P>{"발주 초안을 만드는 범위부터 정의합니다. 조회할 창고와 품목을 정하고 품목 코드·수량·거래처를 승인 화면에 표시합니다. 수량을 고쳤다면 변경된 값으로 다시 확인할 담당자를 정합니다."}</P>
<figure className="my-8"><Image width={1200} height={1200} className="h-auto w-full" src={"/images/guides/nov26-b-v01.png"} alt={"AI 에이전트 개발 외주사 선정, 어디까지 실행 권한을 줄까요? · 확인 방법"}/></figure>
<P>{"발주 요청을 보낸 직후 응답이 끊기는 상황도 시연해 보세요. 주문 번호로 접수 여부를 먼저 확인하고, 결과가 불분명할 때 보류 목록에서 누가 확인할지 정하면 중복 주문을 줄일 수 있습니다."}</P>
<P>{"외주 범위를 정할 때 실제 실행 직전의 승인 화면을 함께 검토해 보세요."}</P>
</>; }