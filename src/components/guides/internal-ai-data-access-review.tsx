import Image from "next/image";
import { P } from "./ui";
export function ApprovedNov29() { return <>
<figure className="my-8"><Image width={1200} height={1200} className="h-auto w-full" src={"/images/guides/nov29-thumb-v01.png"} alt={"사내 데이터 AI 연동, 같은 질문에 부서마다 어디까지 답할까요? · 대표 이미지"}/></figure>
<P>{"영업 담당자와 팀장이 동시에 ‘이번 달 거래처별 매출’을 묻는다고 가정해 보세요. 질문은 같지만 담당자에게는 자신의 거래처, 팀장에게는 담당 팀 전체를 보여주는 것이 업무 요건일 수 있습니다."}</P>
<figure className="my-8"><Image width={1200} height={1200} className="h-auto w-full" src={"/images/guides/nov29-a-v01.png"} alt={"사내 데이터 AI 연동, 같은 질문에 부서마다 어디까지 답할까요? · 업무 상황"}/></figure>
<P>{"먼저 역할별로 볼 수 있는 거래처와 항목을 표로 정리합니다. 합계만 볼 수 있는 역할에는 상세 내역이나 내려받기를 제공할지도 따로 결정합니다. 데이터 조회 단계에서 역할 범위를 적용해야 답변이 참조할 자료도 그 범위로 좁혀집니다."}</P>
<figure className="my-8"><Image width={1200} height={1200} className="h-auto w-full" src={"/images/guides/nov29-b-v01.png"} alt={"사내 데이터 AI 연동, 같은 질문에 부서마다 어디까지 답할까요? · 확인 방법"}/></figure>
<P>{"가상 계정 두 개로 같은 질문을 실행해 원본 보고서와 각각 대조하세요. 권한이 없는 항목을 물었을 때 보여줄 안내와 부서 이동 후 권한 갱신 절차까지 확인하면 실제 운영자가 문의를 처리하기 수월합니다."}</P>
<P>{"데이터 연결 상담에는 자주 나오는 질문 하나와 답을 볼 역할 두 개면 시작할 수 있습니다."}</P>
</>; }