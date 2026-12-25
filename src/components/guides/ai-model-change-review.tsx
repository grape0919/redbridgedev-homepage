import Image from "next/image";
import { H2,P,A } from "./ui";
import { WeekInquiry } from "./week-inquiry";
export function WeekGuide22(){return <>
<figure className="my-8"><Image width={1200} height={1200} className="h-auto w-full" src="/images/guides/1218-thumb-v01.png" alt={"모델이 바뀌면 누가 검수할까?"}/></figure>
<P>{"“문장은 자연스러운데, 정답이 두 개예요.”"}</P>
<P>{"영어 학습 서비스에서 AI가 만든 빈칸 문제를 검토한다고 가정해 보겠습니다. 모델을 바꾼 뒤 문장은 더 매끄러워졌지만 보기 두 개가 문맥에 맞습니다. 문장이 잘 읽힌다는 평가만으로는 이 문제를 발견하기 어렵습니다."}</P>
<figure className="my-8"><Image width={1200} height={1200} className="h-auto w-full" src="/images/guides/1218-a-v01.png" alt={"새 모델 적용 → 문제 문장은 자연스러움 → 정답 두 개 발견"}/></figure>
<H2>{"바꿀 때마다 다시 쓸 예문을 고릅니다"}</H2>
<P>{"쉬운 예문, 뜻이 여러 개인 단어, 이전에 정답이 겹쳤던 문장을 구분해 보관합니다. 같은 입력에 어떤 결과가 허용되는지도 적습니다. 정답 문구가 조금 달라도 뜻이 같으면 허용할지 정해 둡니다."}</P>
<H2>{"자동 검사와 교사 검토를 나눕니다"}</H2>
<P>{"보기 네 개가 있는지, 정답 번호가 범위 안에 있는지, 같은 보기가 반복되는지는 프로그램으로 확인할 수 있습니다. 오답도 문맥상 맞는지와 학생 수준에 적합한지는 교사가 원문과 함께 봅니다."}</P>
<figure className="my-8"><Image width={1200} height={1200} className="h-auto w-full" src="/images/guides/1218-b-v01.png" alt={"고정 예문 → 두 버전 비교 → 교사 검토 → 적용 또는 보류"}/></figure>
<H2>{"교체를 보류할 조건을 계약 전에 묻습니다"}</H2>
<P>{"정답이 두 개인 문항이 발견됐을 때 해당 문항만 보류할지, 새 버전 전체의 적용을 멈출지 정합니다. 이전 설정으로 돌아갈 수 있는 범위와 재검수 비용을 누가 부담하는지도 확인합니다."}</P>
<P>{"업체에 같은 예문으로 만든 두 버전의 결과와 수정 사유를 한 화면에서 보여 달라고 요청하세요."}</P>
<P><A href="https://redbridgedev.ai.kr/portfolio/vocaro/">{"영어 학습 서비스 Vocaro 보기"}</A></P>
<P>{"현재 AI가 만드는 결과물 한 종류와 사용자가 받기 전에 꼭 걸러야 할 오류를 알려주세요."}</P>
<WeekInquiry slug="ai-model-change-review"/>
</>}
