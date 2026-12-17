import Image from "next/image";
import { H2,P,A } from "./ui";
import { WeekInquiry } from "./week-inquiry";
export function WeekGuide24(){return <>
<figure className="my-8"><Image width={1200} height={1200} className="h-auto w-full" src="/images/guides/1220-thumb-v01.png" alt={"명세서 한 장, 어디까지가 견적일까?"}/></figure>
<P>{"“둘 다 거래명세서 자동화인데 왜 한쪽은 엑셀 작업이 남죠?”"}</P>
<P>{"거래명세서에 ‘생수 2L 3박스’라고 적혀 있습니다. 글자를 정확하게 읽어도 재고 시스템에는 상품 코드와 낱개 수량을 넣어야 합니다. 한 박스가 몇 병인지 모르면 이 단계에서 작업이 멈춥니다."}</P>
<figure className="my-8"><Image width={1200} height={1200} className="h-auto w-full" src="/images/guides/1220-a-v01.png" alt={"파일에서 항목 추출 → 품목 코드 찾기 → 수량 수정 → 엑셀 입력"}/></figure>
<H2>{"견적 요청서에 마지막 파일을 붙이세요"}</H2>
<P>{"입력 예시와 함께 현재 사용하는 업로드 양식의 빈 사본을 준비합니다. 품목 코드, 수량 단위, 공급가액이 어느 열에 들어가는지 표시하세요. 글자를 읽은 표가 필요한지, 업로드 가능한 파일까지 필요한지가 명확해집니다."}</P>
<H2>{"환산 근거가 없는 품목은 따로 모읍니다"}</H2>
<P>{"품목표에 한 박스가 6병이라고 등록돼 있다면 3박스는 18병입니다. 같은 이름으로 6병과 12병 포장이 모두 있다면 담당자에게 선택지를 보여줍니다. AI가 상품명을 비슷하게 찾았다는 이유만으로 수량을 확정하지 않습니다."}</P>
<figure className="my-8"><Image width={1200} height={1200} className="h-auto w-full" src="/images/guides/1220-b-v02.png" alt={"원문 대조 → 품목 후보 표시 → 담당자 확정 → 업로드 파일 생성"}/></figure>
<H2>{"같은 파일 세 장을 두 업체에 맡겨 봅니다"}</H2>
<P>{"정상 명세서, 포장 단위가 빠진 명세서, 같은 문서를 다시 보낸 파일을 준비합니다. 각 업체에서 만든 결과를 시험용 양식에 넣고 사람이 고친 칸과 중복으로 생성된 행을 세어 보세요."}</P>
<P>{"견적 비교표에 추출, 코드 연결, 예외 검토, 파일 생성, 시스템 직접 등록을 각각 표시합니다."}</P>
<P><A href="https://redbridgedev.ai.kr/ax/">{"AI 업무 자동화 서비스 보기"}</A></P>
<P>{"거래처명과 금액을 가린 예시 또는 빈 양식만으로도 필요한 처리 범위를 설명할 수 있습니다."}</P>
<WeekInquiry slug="ai-invoice-quote-scope"/>
</>}
