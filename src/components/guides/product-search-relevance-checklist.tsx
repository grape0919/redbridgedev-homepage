import Image from "next/image";
import { P } from "./ui";

export function ProductSearchGuide() {
  return (
    <>
      <figure className="my-8"><Image width={1200} height={1200} className="h-auto w-full" src="/images/guides/search-thumb-v01.png" alt={"검색 개발, 원하는 상품이 첫 화면에 나오려면?"} /></figure>
      <P>{"상품 검색을 개발할 때 먼저 준비할 것은 고객이 입력하는 말과 그때 기대하는 상품입니다. 결과가 한 건 이상 나오는지만 확인하면 원하는 상품이 몇 페이지 뒤에 밀려도 검수를 통과합니다."}</P>
      <figure className="my-8"><Image width={1200} height={1200} className="h-auto w-full" src="/images/guides/search-a-v01.png" alt={"상품 검색 결과와 기대 상품 비교"} /></figure>
      <P>{"예를 들어 생활가전몰에서 ‘무선 청소기’를 검색했는데 교체용 필터가 먼저 나온다고 가정해 보겠습니다. 필터 설명에도 ‘무선 청소기’라는 말이 들어 있어 검색 자체는 작동합니다. 하지만 본체를 찾는 고객에게는 순서가 맞지 않습니다. 반대로 ‘무선 청소기 필터’를 검색한 고객은 소모품을 먼저 보고 싶을 수 있습니다."}</P>
      <figure className="my-8"><Image width={1200} height={1200} className="h-auto w-full" src="/images/guides/search-b-v01.png" alt={"대표 검색어와 필터 검수 절차"} /></figure>
      <P>{"두 검색어를 한 쌍으로 검수표에 넣어 보세요. 각 행에는 검색어, 기대하는 상품이나 분류, 적용할 필터, 실제 첫 화면의 결과를 적습니다. 개발팀과 상품 담당자가 같은 표를 보면 이름이 정확히 맞는 상품을 우선할지, 별칭을 어떤 분류에 연결할지 구체적으로 협의할 수 있습니다."}</P>
      <P>{"재고가 바뀌는 상황도 별도로 시험합니다. 운영자가 상품을 품절로 바꾼 시각과 ‘구매 가능’ 필터에서 해당 상품이 사라진 시각을 기록합니다. 순위 조정과 재고 반영은 해결할 문제가 다르므로 각각 통과 기준을 정합니다. 전체 상품의 검색 데이터를 다시 만들 때도 대표 검색어를 같은 조건으로 실행해 결과를 대조합니다."}</P>
      <P>{"RED BRIDGE DEV와 검색 개발 범위를 논의할 때는 자주 쓰는 검색어와 아쉬웠던 결과 화면을 함께 보내주세요. 어떤 필드와 필터를 연결하고 무엇으로 검수할지 정하는 데 도움이 됩니다."}</P>
    </>
  );
}
