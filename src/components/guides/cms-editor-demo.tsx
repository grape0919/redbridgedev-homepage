import Image from "next/image";
import { H2,P,A } from "./ui";
import { WeekInquiry } from "./week-inquiry";
export function WeekGuide23(){return <>
<figure className="my-8"><Image width={1200} height={1200} className="h-auto w-full" src="/images/guides/1219-thumb-v01.png" alt={"신제품 등록에 개발자가 필요한가요?"}/></figure>
<P>{"“다음 주에 신제품이 나오는데 사진 한 장 바꾸는 데도 견적이 필요한가요?”"}</P>
<P>{"제품 소개 홈페이지에서는 오픈 이후에 더 자주 하는 일이 있습니다. 제품을 추가하고, 단종된 모델을 숨기고, 새 설명서로 교체하는 일입니다. 외주사별로 같은 제품 자료를 주고 등록 과정을 살펴보세요."}</P>
<figure className="my-8"><Image width={1200} height={1200} className="h-auto w-full" src="/images/guides/1219-a-v01.png" alt={"제품 사진·가격 변경 → 수정 요청 → 배포 대기"}/></figure>
<H2>{"긴 제품명과 세로 사진을 준비하세요"}</H2>
<P>{"짧은 예시 문구로는 발견하기 어려운 문제가 있습니다. 제품명이 두 줄이 될 때 목록 높이가 달라지는지, 세로 사진에서 라벨이 잘리는지 휴대폰 미리보기로 확인합니다."}</P>
<H2>{"운영자가 직접 바꿀 범위를 적습니다"}</H2>
<P>{"제품명과 사진은 담당자가 수정하고 공개는 팀장이 맡는다고 가정해 봅니다. 임시 저장 중인 제품이 외부에 보이지 않는지, 예약 공개 시각을 바꿀 수 있는지 시험합니다. 한 명이 모두 맡는 팀이라면 승인 단계를 생략할 수 있습니다."}</P>
<figure className="my-8"><Image width={1200} height={1200} className="h-auto w-full" src="/images/guides/1219-b-v01.png" alt={"운영자 입력 → 모바일 미리보기 → 공개 예약 → 수정 확인"}/></figure>
<H2>{"단종 버튼까지 눌러 봅니다"}</H2>
<P>{"목록에서 제품을 숨겨도 거래처가 저장한 주소는 남습니다. 기존 주소에 단종 안내와 후속 제품을 표시할지, 상세 페이지를 내릴지 정해 두세요. 이때 필요한 기능을 견적에 포함했는지도 확인합니다."}</P>
<P>{"등록·수정·공개 중 운영자가 직접 할 일과 개발사에 요청할 일을 나눠 적으면 유지보수 조건도 비교하기 쉽습니다."}</P>
<P><A href="https://redbridgedev.ai.kr/portfolio/wine-importer/">{"제품 카탈로그와 CMS 보기"}</A></P>
<P>{"자주 변경하는 제품 정보 세 가지와 현재 수정 요청 절차를 알려주세요."}</P>
<WeekInquiry slug="cms-editor-demo"/>
</>}
