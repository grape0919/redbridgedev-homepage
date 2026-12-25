import Image from "next/image";
import { H2,P,A } from "./ui";
import { WeekInquiry } from "./week-inquiry";
export function WeekGuide21(){return <>
<figure className="my-8"><Image width={1200} height={1200} className="h-auto w-full" src="/images/guides/1217-thumb-v01.png" alt={"있는 매장이 왜 안 나올까?"}/></figure>
<P>{"“우리 매장 이름으로는 나오는데, 왜 동네랑 메뉴로 찾으면 없죠?”"}</P>
<P>{"‘강남역 파스타’를 입력했을 때 상호에 두 단어가 모두 들어 있는 매장만 찾는다면, 역 근처에서 파스타를 파는 식당도 빠질 수 있습니다. 먼저 같은 가게를 서로 다른 방식으로 찾아봅니다."}</P>
<figure className="my-8"><Image width={1200} height={1200} className="h-auto w-full" src="/images/guides/1217-a-v02.png" alt={"강남역 파스타 → 지역과 메뉴를 한 문장으로 검색 → 결과 없음"}/></figure>
<H2>{"상호로도 나오지 않으면 등록부터 확인합니다"}</H2>
<P>{"관리자 화면에 공개 상태로 등록됐는지, 최근 수정 사항이 검색용 목록에도 들어갔는지 봅니다. 새 매장만 빠진다면 마지막 반영 시각과 누락된 매장 번호를 비교합니다."}</P>
<H2>{"단어를 한 개씩 빼 보세요"}</H2>
<P>{"상호 검색은 되고 ‘파스타’로는 안 나온다면 메뉴명이 검색 대상인지 확인합니다. ‘파스타’로는 나오고 ‘강남역 파스타’에서 사라지면 역 이름을 주소로 찾는지, 역 주변 거리로 찾는지 살펴봅니다."}</P>
<figure className="my-8"><Image width={1200} height={1200} className="h-auto w-full" src="/images/guides/1217-b-v01.png" alt={"매장 등록 확인 → 지역·메뉴 분리 → 필터별 결과 비교"}/></figure>
<H2>{"필터를 풀기 전에 고객에게 이유를 보여줍니다"}</H2>
<P>{"‘영업 중’을 끄면 세 곳이 나온다고 가정해 보겠습니다. 이때는 ‘현재 영업 중인 매장이 없습니다’와 ‘영업 종료 매장 포함 3곳 보기’를 함께 보여줄 수 있습니다. 지역을 임의로 넓히면 멀리 있는 매장이 섞입니다."}</P>
<P>{"검색어, 기대 매장, 적용 필터, 검색 시각을 한 줄로 남기면 같은 조건에서 다시 시험할 수 있습니다."}</P>
<P><A href="https://redbridgedev.ai.kr/portfolio/search/">{"한국어 매장 검색엔진 보기"}</A></P>
<P>{"결과가 없었던 검색어와 나와야 했던 공개 매장 한 곳을 알려주세요."}</P>
<WeekInquiry slug="local-search-zero-results"/>
</>}
