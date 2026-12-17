import { WeekGuide24 } from "./ai-invoice-quote-scope";
import { WeekGuide23 } from "./cms-editor-demo";
import { WeekGuide22 } from "./ai-model-change-review";
import { WeekGuide21 } from "./local-search-zero-results";
import { WeekGuide20 } from "./clinic-call-notifications";
import { WeekGuide19 } from "./agent-support-handoff";
import { WeekGuide18 } from "./ax-inbox-routing";
import { ProductSearchGuide } from "./product-search-relevance-checklist";
import { ApprovedNov27 } from "./ai-document-summary-demo";
import { ApprovedNov26 } from "./ai-agent-purchase-approval";
import { ApprovedNov25 } from "./clinic-waiting-room-transfer";
import { ApprovedNov24 } from "./outsourcing-acceptance-scope";
import { ApprovedNov29 } from "./internal-ai-data-access-review";
import { ApprovedNov28 } from "./ax-weekly-report-baseline";
import { ApprovedNov22 } from "./ai-outsourcing-usage-cost";
import { Marketing10 } from "./marketing-10";
import { Marketing09 } from "./marketing-09";
import { Marketing08 } from "./marketing-08";
import { Marketing07 } from "./marketing-07";
import { AX06 } from "./ax-ax06";
import { AX05 } from "./ax-ax05";
import { AX04 } from "./ax-ax04";
import { AX03 } from "./ax-ax03";
import { AX02 } from "./ax-ax02";
import { AX01 } from "./ax-ax01";
import { Marketing06 } from "./marketing-06";
import { Marketing05 } from "./marketing-05";
import { Marketing04 } from "./marketing-04";
import { Marketing03 } from "./marketing-03";
import { Marketing02 } from "./marketing-02";
import { Marketing01 } from "./marketing-01";
import type { ComponentType } from "react";
import { H2, P, Strong, UL, Callout, InfoTable, A } from "./ui";

// 가이드 본문 — 서버 컴포넌트. 비용·기간 수치는 참고용 범위로만 서술한다.

function OutsourcingCost() {
  return (
    <>
      <P>
        외주 개발 견적을 처음 받아보면 업체마다 금액이 두세 배씩 차이 나서 당황하게
        됩니다. 부풀려진 견적일 수도 있지만, 대부분은 <Strong>비용을 계산하는 구조</Strong>를
        서로 다르게 잡았기 때문입니다. 이 글은 그 구조를 설명해서, 견적서를 받았을 때
        스스로 타당성을 판단할 수 있게 하는 것이 목적입니다.
      </P>

      <H2>개발 비용의 기본 공식: 인력 × 기간</H2>
      <P>
        소프트웨어 외주 비용의 뼈대는 단순합니다. <Strong>몇 명이, 몇 개월 동안
        투입되는가</Strong>입니다. 업계에서는 이를 맨먼스(Man-Month, M/M)라고 부릅니다.
        1맨먼스는 개발자 한 명이 한 달 일하는 양이고, 등급(초급·중급·고급·특급)에 따라
        단가가 달라집니다.
      </P>
      <P>
        예를 들어 중급 개발자 2명이 3개월 일하는 프로젝트라면 6맨먼스이고, 여기에 등급별
        단가를 곱한 값이 개발비의 기본이 됩니다. 그 위에 기획·디자인 비용, 프로젝트 관리
        비용, 업체 마진이 더해집니다.
      </P>
      <Callout>
        견적서에 맨먼스 산정 근거(투입 인력·등급·기간)가 없다면 반드시 요청하세요.
        근거를 제시하지 못하는 견적은 비교 자체가 불가능합니다.
      </Callout>

      <H2>유형별 대략적인 비용 범위</H2>
      <P>
        아래는 한국 외주 시장에서 일반적으로 통용되는 범위입니다. 기능 범위와 품질
        요구사항에 따라 크게 달라질 수 있는 <Strong>참고용 수치</Strong>입니다.
      </P>
      <InfoTable
        head={["유형", "대략적 범위", "기간"]}
        rows={[
          ["회사 소개 홈페이지 (템플릿 기반)", "수십만 ~ 300만 원대", "1~3주"],
          ["맞춤 디자인 홈페이지 / 랜딩", "300만 ~ 1,000만 원대", "3~6주"],
          ["웹 서비스 MVP (회원·결제 포함)", "2,000만 ~ 5,000만 원대", "2~4개월"],
          ["모바일 앱 (iOS + Android)", "3,000만 원 ~ 1억 원대", "3~6개월"],
          ["기업 맞춤 솔루션 / 플랫폼", "5,000만 원 이상", "4개월 이상"],
        ]}
      />
      <P>
        같은 &ldquo;쇼핑몰&rdquo;이라도 결제·정산·재고·관리자 페이지를 어디까지 만드느냐에 따라
        비용이 몇 배씩 달라집니다. 견적 비교의 전제는 <Strong>기능 명세를 같은 기준으로
        맞추는 것</Strong>입니다.
      </P>

      <H2>견적을 가르는 4가지 변수</H2>
      <UL>
        <li>
          <Strong>기능 범위</Strong> — 로그인 하나도 이메일/소셜/본인인증 중 무엇을
          지원하느냐로 공수가 달라집니다. 화면 목록과 기능 목록을 문서로 확정할수록
          견적이 정확해집니다.
        </li>
        <li>
          <Strong>디자인 수준</Strong> — 템플릿 활용인지, 브랜드 아이덴티티를 반영한 맞춤
          디자인인지에 따라 디자인 비용이 수배 차이 납니다.
        </li>
        <li>
          <Strong>플랫폼 수</Strong> — 웹만 할지, iOS·Android 앱까지 할지. 크로스 플랫폼
          기술(React Native, Flutter)을 쓰면 앱 두 개를 한 코드베이스로 줄일 수 있습니다.
        </li>
        <li>
          <Strong>운영 요구사항</Strong> — 관리자 페이지, 통계, 알림, 다국어 같은 운영
          기능은 사용자 눈에 안 보이지만 공수의 큰 몫을 차지합니다.
        </li>
      </UL>

      <H2>비용을 줄이는 현실적인 방법</H2>
      <UL>
        <li>
          <Strong>1차 범위를 최소화</Strong>하세요. 처음부터 모든 기능을 넣는 대신, 검증에
          필요한 핵심만 만들고(MVP) 반응을 본 뒤 증축하는 편이 총비용이 낮습니다.
        </li>
        <li>
          <Strong>기획 문서를 직접 준비</Strong>하세요. 화면 흐름과 기능 목록이 정리되어
          있으면 기획 공수가 줄고, 견적 오차도 작아집니다.
        </li>
        <li>
          <Strong>검증된 오픈소스·SaaS를 활용</Strong>하는 업체를 고르세요. 결제(PG),
          인증, 알림을 바닥부터 만들 이유는 거의 없습니다.
        </li>
        <li>
          <Strong>유지보수 조건을 계약 시점에 확정</Strong>하세요. 출시 후 수정 단가가
          명시되지 않으면 운영 단계에서 비용이 불어납니다.
        </li>
      </UL>

      <H2>정리</H2>
      <P>
        외주 개발 비용은 결국 <Strong>투입 인력과 기간의 함수</Strong>이고, 그 변수를
        결정하는 것은 기능 범위입니다. 좋은 업체는 무조건 싼 견적이 아니라, 범위를 함께
        줄여주면서 산정 근거를 투명하게 보여주는 업체입니다. 견적이 필요하다면 화면
        목록과 참고 서비스 두세 개만 정리해서 문의해 보세요 — 그것만으로도 훨씬 정확한
        답을 받을 수 있습니다.
      </P>
    </>
  );
}

function MvpDevelopment() {
  return (
    <>
      <P>
        MVP(Minimum Viable Product, 최소 기능 제품)는 아이디어를 검증하는 데 필요한 최소한의
        기능만 담아 빠르게 출시하는 제품입니다. 이 글에서는 외주로 MVP를 만들 때{" "}
        <Strong>단계별로 무엇을 하고, 각각 얼마나 걸리는지</Strong>를 정리합니다.
      </P>

      <H2>전체 기간: 보통 2~4개월</H2>
      <P>
        회원가입·핵심 기능·결제 정도를 갖춘 웹 서비스 MVP 기준으로, 착수부터 출시까지
        일반적으로 <Strong>2~4개월</Strong>이 걸립니다. 모바일 앱이 포함되면 스토어 심사까지
        고려해 한 달 정도 더 잡는 것이 안전합니다.
      </P>
      <InfoTable
        head={["단계", "기간", "주요 산출물"]}
        rows={[
          ["① 기획·요구사항 정의", "1~2주", "기능 명세서, 화면 흐름도, 우선순위"],
          ["② 디자인", "2~3주", "와이어프레임, UI 디자인 시안"],
          ["③ 개발", "4~10주", "동작하는 제품, 관리자 기능"],
          ["④ 테스트·QA", "1~2주", "버그 수정, 시나리오 검증"],
          ["⑤ 출시·안정화", "1주~", "배포, 모니터링, 초기 대응"],
        ]}
      />
      <Callout>
        단계가 순서대로만 진행되는 것은 아닙니다. 디자인이 끝난 화면부터 개발을 시작하는
        식으로 겹쳐 돌리면 전체 기간을 2~4주 단축할 수 있습니다.
      </Callout>

      <H2>기간을 좌우하는 것은 &ldquo;범위&rdquo;다</H2>
      <P>
        MVP가 늦어지는 가장 흔한 원인은 개발 속도가 아니라 <Strong>범위가 계속 늘어나는
        것</Strong>입니다. 범위를 정하는 실용적인 기준은 다음 질문 하나입니다 — &ldquo;이 기능이
        없으면 <Strong>가설 검증</Strong>이 불가능한가?&rdquo; 아니라면 2차 버전으로 미루세요.
      </P>
      <UL>
        <li>
          <Strong>넣어야 할 것</Strong> — 핵심 가치를 보여주는 기능 1~2개, 최소한의
          회원/인증, 결제가 비즈니스 모델이라면 결제.
        </li>
        <li>
          <Strong>미뤄도 되는 것</Strong> — 정교한 관리자 통계, 다국어, 푸시 알림 세분화,
          소셜 기능, 완벽한 예외 처리 화면.
        </li>
        <li>
          <Strong>사지 말아야 할 것</Strong> — 이미 SaaS로 존재하는 기능의 자체 구현.
          이메일 발송, 고객 상담 채팅, 분석 도구는 붙여 쓰는 것이 빠르고 쌉니다.
        </li>
      </UL>

      <H2>기간을 단축하는 방법</H2>
      <UL>
        <li>
          <Strong>착수 전에 결정권자를 한 명으로</Strong> — 피드백 창구가 여러 명이면 수정
          루프가 길어집니다. 주 1회 정기 리뷰로 의사결정을 몰아주세요.
        </li>
        <li>
          <Strong>참고 서비스를 지정</Strong> — &ldquo;이 서비스의 이 화면처럼&rdquo;이 문서 열 장보다
          빠르고 정확하게 의도를 전달합니다.
        </li>
        <li>
          <Strong>크로스 플랫폼 선택</Strong> — 앱이 필요하다면 React Native·Flutter로
          iOS/Android를 한 번에 개발해 기간과 비용을 줄일 수 있습니다.
        </li>
        <li>
          <Strong>출시 기준을 미리 합의</Strong> — &ldquo;완벽하면 출시&rdquo;가 아니라 &ldquo;이 시나리오가
          통과되면 출시&rdquo;로 정의해야 안정화 단계가 늘어지지 않습니다.
        </li>
      </UL>

      <H2>출시 후가 진짜 시작이다</H2>
      <P>
        MVP의 목적은 출시가 아니라 <Strong>배움</Strong>입니다. 출시 직후 2~4주는 사용자
        행동 데이터와 피드백을 모아 다음 스프린트의 우선순위를 정하는 기간으로 계획에
        포함하세요. 외주 계약을 맺을 때도 출시 후 안정화·개선 구간의 조건(기간, 단가,
        범위)을 미리 정해두는 것이 좋습니다.
      </P>
    </>
  );
}

function AgencyChecklist() {
  return (
    <>
      <P>
        외주 개발의 성패는 업체 선정에서 절반이 결정됩니다. 아래 10가지는 실제 프로젝트에서
        문제가 반복적으로 발생하는 지점만 추린 체크리스트입니다. 미팅 때 그대로 질문으로
        사용하셔도 됩니다.
      </P>

      <H2>1. 유사한 프로젝트를 만들어 봤는가</H2>
      <P>
        포트폴리오의 화면만 보지 말고, <Strong>내 프로젝트와 유사한 도메인·기능</Strong>(결제,
        예약, 매칭 등)을 다뤄봤는지 확인하세요. 실제 운영 중인 서비스 링크를 요청해 직접
        사용해 보는 것이 가장 확실합니다.
      </P>

      <H2>2. 누가 실제로 개발하는가</H2>
      <P>
        영업 담당과 개발 담당이 다른 경우가 많습니다. <Strong>실제 투입될 개발자의 경력과
        인원</Strong>을 확인하고, 재하청 여부를 계약 전에 물어보세요. 재하청 자체가 나쁜 것은
        아니지만, 모르고 계약하면 품질 관리가 어렵습니다.
      </P>

      <H2>3. 견적에 산정 근거가 있는가</H2>
      <P>
        기능 목록 없이 총액만 적힌 견적서는 비교할 수 없습니다. <Strong>기능별 공수와 투입
        인력</Strong>이 명시된 견적을 요구하세요. 근거를 설명하지 못하는 업체는 프로젝트
        관리도 그렇게 할 가능성이 높습니다.
      </P>

      <H2>4. 소스코드 소유권이 누구에게 있는가</H2>
      <P>
        <Strong>계약서에서 가장 중요한 조항</Strong>입니다. 잔금 지급 후 소스코드와 저장소,
        서버·도메인 계정의 소유권이 발주자에게 귀속되는지 명시하세요. 이것이 없으면 업체를
        바꿀 수도, 다른 개발자에게 유지보수를 맡길 수도 없습니다.
      </P>

      <H2>5. 중간 산출물을 확인할 수 있는가</H2>
      <P>
        &ldquo;다 되면 보여드릴게요&rdquo;는 위험 신호입니다. <Strong>주 단위 진행 공유와 중간
        시연</Strong>(2~4주 간격)이 프로세스에 있는지 확인하세요. 문제는 빨리 발견할수록
        고치는 비용이 작습니다.
      </P>

      <H2>6. 검수 기준이 문서로 합의되는가</H2>
      <P>
        완료의 기준이 모호하면 잔금 시점에 분쟁이 생깁니다. 기능 명세서를 기준으로{" "}
        <Strong>검수 항목과 검수 기간</Strong>을 계약서에 포함하세요.
      </P>

      <H2>7. 하자보수와 유지보수 조건이 명확한가</H2>
      <P>
        출시 후 버그 수정(하자보수)은 <Strong>무상 기간</Strong>(통상 1~3개월)을, 기능 추가·
        변경(유지보수)은 <Strong>단가와 대응 시간</Strong>을 구분해서 정하세요. 이 둘을 섞어두면
        운영 단계에서 갈등이 생깁니다.
      </P>

      <H2>8. 기술 선택의 이유를 설명하는가</H2>
      <P>
        어떤 기술을 쓰는지보다, <Strong>왜 그 기술을 추천하는지</Strong>를 설명할 수 있는지가
        중요합니다. 유행하는 기술 나열이 아니라 내 프로젝트의 규모·예산·운영 계획에 맞는
        선택지를 제시하는 업체가 신뢰할 수 있습니다.
      </P>

      <H2>9. 커뮤니케이션 채널과 응답 속도</H2>
      <P>
        계약 전 문의 단계의 응답 속도와 정확성이 프로젝트 중의 커뮤니케이션 품질을
        예고합니다. 전담 창구가 있는지, 어떤 도구(메신저·이슈 트래커)로 소통하는지
        확인하세요.
      </P>

      <H2>10. 출시 이후를 이야기하는가</H2>
      <P>
        좋은 업체는 개발 완료가 아니라 <Strong>서비스 운영</Strong>을 기준으로 이야기합니다.
        배포 자동화, 모니터링, 데이터 백업, 인수인계 문서까지 계획에 포함되어 있다면
        높은 점수를 줄 수 있습니다.
      </P>

      <Callout>
        요약 — ① 유사 경험 ② 실제 개발 인력 ③ 견적 근거 ④ 소스코드 소유권 ⑤ 중간 시연
        ⑥ 검수 기준 ⑦ 하자보수/유지보수 ⑧ 기술 선택 근거 ⑨ 커뮤니케이션 ⑩ 운영 관점.
        이 중 ④와 ⑦은 반드시 계약서 문구로 확인하세요.
      </Callout>
    </>
  );
}

function FreelancerVsAgency() {
  return (
    <>
      <P>
        만들고 싶은 서비스가 생겼을 때 가장 먼저 부딪히는 질문은 &ldquo;누구에게 맡길
        것인가&rdquo;입니다. 프리랜서, 개발 에이전시, 직접 채용(인하우스) — 세 방식은 비용만
        다른 것이 아니라 <Strong>위험이 놓이는 위치</Strong>가 다릅니다. 이 글은 어느 한쪽을
        권하기보다, 내 프로젝트에 맞는 선택을 스스로 내릴 수 있도록 기준을 정리합니다.
      </P>

      <H2>세 가지 방식 한눈에 보기</H2>
      <InfoTable
        head={["방식", "강점", "주의할 점"]}
        rows={[
          ["프리랜서", "비용이 낮고 소통이 빠름", "한 사람의 일정·역량에 프로젝트 전체가 의존"],
          ["에이전시", "기획·디자인·개발·운영을 한 번에, 절차와 문서가 남음", "프리랜서보다 비용이 높고 업체별 편차가 큼"],
          ["인하우스 채용", "제품 이해가 깊어지고 지식이 회사에 쌓임", "채용에 시간이 걸리고 고정비가 발생"],
        ]}
      />

      <H2>프리랜서가 맞는 경우</H2>
      <UL>
        <li>
          <Strong>범위가 작고 명확할 때</Strong> — 랜딩 페이지 한 장, 기존 서비스의 특정
          기능 추가처럼 한 사람이 끝낼 수 있는 일.
        </li>
        <li>
          <Strong>내부에 판단할 사람이 있을 때</Strong> — 결과물의 품질을 검토하고 방향을
          잡아줄 기획자나 개발자가 회사 안에 있는 경우.
        </li>
        <li>
          <Strong>일정에 여유가 있을 때</Strong> — 담당자가 아프거나 다른 일로 바빠져도
          사업에 큰 타격이 없는 경우.
        </li>
      </UL>
      <P>
        프리랜서와 일할 때의 핵심 위험은 실력보다 <Strong>연속성</Strong>입니다. 중간에
        연락이 끊기거나 다른 프로젝트로 떠나면, 남은 코드를 이어받을 사람을 다시 구해야
        합니다. 소스코드 저장소와 서버 계정을 처음부터 내 명의로 만드는 것만으로 이 위험의
        절반은 줄어듭니다.
      </P>

      <H2>에이전시가 맞는 경우</H2>
      <UL>
        <li>
          <Strong>기획부터 필요할 때</Strong> — 아이디어는 있지만 화면 구성이나 기능 범위가
          정리되지 않은 경우. 기획·디자인·개발이 한 팀 안에서 이어져야 손실이 적습니다.
        </li>
        <li>
          <Strong>결제·인증·개인정보가 들어갈 때</Strong> — 실수가 곧 사고가 되는 기능은
          검증 절차와 경험이 중요합니다.
        </li>
        <li>
          <Strong>출시 후 운영까지 맡기고 싶을 때</Strong> — 배포, 모니터링, 백업, 장애
          대응을 계약 범위에 포함할 수 있습니다.
        </li>
        <li>
          <Strong>일정이 사업과 직결될 때</Strong> — 한 사람의 사정으로 프로젝트가 멈추면
          안 되는 경우.
        </li>
      </UL>
      <Callout>
        에이전시를 고를 때는 화려한 시안보다 <Strong>지금 실제로 운영 중인 결과물</Strong>이
        있는지 확인하세요. 선정 기준은{" "}
        <A href="/guides/agency-checklist/">외주 개발 업체 선정 체크리스트 10가지</A>에
        정리해 두었습니다.
      </Callout>

      <H2>인하우스 채용이 맞는 경우</H2>
      <P>
        서비스가 회사의 본업이고 앞으로 몇 년간 계속 고쳐 나가야 한다면, 결국 내부 개발
        인력이 필요해집니다. 다만 채용에는 보통 몇 달이 걸리고, 첫 개발자 한 명이 기획·디자인·
        서버·앱을 모두 감당하기는 어렵습니다. 그래서 초기에는 <Strong>외주로 첫 버전을 만들고,
        시장 반응을 확인한 뒤 채용</Strong>하는 순서를 택하는 팀이 많습니다.
      </P>

      <H2>결정 전에 스스로 물어볼 4가지</H2>
      <UL>
        <li>
          <Strong>기획이 문서로 정리되어 있는가?</Strong> 아니라면 기획을 함께 해줄 상대가
          필요합니다.
        </li>
        <li>
          <Strong>결과물을 검수할 사람이 내부에 있는가?</Strong> 없다면 절차와 문서로
          품질을 보여주는 쪽이 안전합니다.
        </li>
        <li>
          <Strong>출시 후 누가 운영하는가?</Strong> 운영 주체가 정해지지 않으면 출시와
          동시에 방치됩니다.
        </li>
        <li>
          <Strong>일정이 밀리면 얼마나 손해인가?</Strong> 손해가 클수록 한 사람에게 의존하는
          구조를 피해야 합니다.
        </li>
      </UL>

      <H2>섞어 쓰는 것도 방법이다</H2>
      <P>
        세 방식은 배타적이지 않습니다. 에이전시와 첫 버전을 만들면서 운영 문서와 인수인계
        자료를 받아 두고, 서비스가 자리를 잡으면 내부 개발자를 채용해 넘겨받는 방식이
        대표적입니다. 이때 중요한 것은 처음부터 <Strong>넘겨받을 수 있는 형태로
        만들어지는가</Strong>입니다. 코드 저장소 소유권, 배포 절차 문서, 계정 목록이 계약
        범위에 들어 있는지 확인하세요.
      </P>
      <P>
        RED BRIDGE DEV가 실제로 만들어 운영 중인 사례는{" "}
        <A href="/portfolio/">프로젝트 사례</A>에서 확인하실 수 있습니다.
      </P>
    </>
  );
}

function MaintenanceContract() {
  return (
    <>
      <P>
        개발 계약은 꼼꼼히 따지면서 유지보수 계약은 &ldquo;나중에 필요하면 연락드릴게요&rdquo;로
        넘어가는 경우가 많습니다. 하지만 서비스는 출시하는 순간부터 관리가 필요하고, 문제는
        대개 가장 바쁜 시점에 생깁니다. 이 글은 유지보수의 범위를 구분하고, 계약 방식과
        계약서에 넣어야 할 항목을 정리합니다.
      </P>

      <H2>유지보수는 &lsquo;고장 수리&rsquo;만이 아니다</H2>
      <P>유지보수라고 뭉뚱그려 부르지만 실제로는 성격이 다른 네 가지 일이 섞여 있습니다.</P>
      <UL>
        <li>
          <Strong>장애 대응</Strong> — 서비스가 멈추거나 결제가 안 되는 등 긴급 상황의 복구.
        </li>
        <li>
          <Strong>오류 수정</Strong> — 특정 조건에서만 나타나는 버그, 브라우저·OS 업데이트로
          생기는 문제의 수정.
        </li>
        <li>
          <Strong>운영 지원</Strong> — 콘텐츠 수정, 계정 관리, 데이터 추출, 백업 확인 같은
          일상 업무.
        </li>
        <li>
          <Strong>기능 개선</Strong> — 새 기능 추가나 화면 개편. 엄밀히는 유지보수가 아니라
          추가 개발입니다.
        </li>
      </UL>
      <Callout>
        분쟁의 대부분은 &ldquo;이게 유지보수 범위냐, 추가 개발이냐&rdquo;에서 생깁니다. 계약서에
        네 가지를 구분해 적어 두는 것만으로 대부분 예방됩니다.
      </Callout>

      <H2>하자보수와 유지보수는 다르다</H2>
      <P>
        <Strong>하자보수</Strong>는 납품된 결과물이 계약한 대로 동작하지 않을 때 개발사가
        무상으로 고치는 책임입니다. 보통 검수 완료 후 일정 기간(예: 1~3개월)으로 정합니다.
        <Strong> 유지보수</Strong>는 그 이후, 또는 계약 범위 밖의 요청을 처리하는 유상
        서비스입니다. 견적서에 &ldquo;무상 유지보수 3개월&rdquo;이라고 적혀 있다면, 그것이 하자보수를
        뜻하는지 운영 지원까지 포함하는지 확인하세요.
      </P>

      <H2>계약 방식 3가지</H2>
      <InfoTable
        head={["방식", "구조", "맞는 경우"]}
        rows={[
          ["월정액", "매달 정해진 금액으로 정해진 범위를 지원", "꾸준히 요청이 생기고 빠른 대응이 필요한 서비스"],
          ["건별 정산", "요청이 있을 때마다 견적을 받고 진행", "변경이 드문 홈페이지·소규모 시스템"],
          ["시간제(리테이너)", "월 사용 가능 시간을 정해 두고 차감", "요청량이 달마다 들쭉날쭉한 경우"],
        ]}
      />
      <P>
        월정액은 비용이 예측 가능하고 대응 우선순위를 보장받는 대신, 요청이 없는 달에도
        비용이 나갑니다. 건별 정산은 반대로 쓴 만큼만 내지만, 급할 때 일정을 잡기
        어려울 수 있습니다. 결제나 예약처럼 <Strong>멈추면 바로 손해가 나는 서비스</Strong>라면
        대응 시간을 보장받는 방식이 안전합니다.
      </P>

      <H2>비용은 무엇으로 정해지나</H2>
      <UL>
        <li>
          <Strong>대응 시간 약속</Strong> — &ldquo;영업일 기준 1일 내&rdquo;와 &ldquo;24시간 365일 즉시&rdquo;는
          비용이 크게 다릅니다.
        </li>
        <li>
          <Strong>시스템의 복잡도</Strong> — 결제·외부 연동·앱이 포함될수록 점검할 지점이
          늘어납니다.
        </li>
        <li>
          <Strong>월 예상 작업량</Strong> — 콘텐츠 수정이 잦은지, 분기에 한두 번인지.
        </li>
      </UL>
      <P>
        흔히 연간 유지보수 비용을 초기 개발비의 일정 비율로 가늠하곤 하지만, 서비스 성격에
        따라 편차가 큽니다. 비율보다는 위 세 가지를 기준으로 견적의 근거를 물어보는 편이
        정확합니다.
      </P>

      <H2>계약서에 꼭 넣을 항목</H2>
      <UL>
        <li>
          <Strong>범위</Strong> — 포함되는 작업과 추가 견적이 필요한 작업의 구분.
        </li>
        <li>
          <Strong>대응 시간</Strong> — 접수 채널, 긴급·일반의 구분과 각각의 목표 시간.
        </li>
        <li>
          <Strong>백업과 모니터링</Strong> — 누가, 얼마나 자주 백업하고 복구를 확인하는지.
        </li>
        <li>
          <Strong>계정 소유권</Strong> — 도메인, 서버, 스토어 개발자 계정, 외부 서비스
          계정의 명의.
        </li>
        <li>
          <Strong>해지와 인수인계</Strong> — 계약 종료 시 소스코드, 문서, 접근 권한을 넘겨받는
          절차.
        </li>
      </UL>

      <H2>서버·외부 서비스 비용은 별도다</H2>
      <P>
        유지보수 비용과 별개로 서버 호스팅, 도메인, 문자 발송, 결제 수수료, 지도·AI 같은
        외부 서비스 이용료가 매달 발생합니다. 견적 단계에서 <Strong>월 운영비 예상표</Strong>를
        함께 요청하면 출시 후 예상치 못한 지출을 줄일 수 있습니다. 개발 비용 구조는{" "}
        <A href="/guides/outsourcing-cost/">외주 개발 비용 가이드</A>에서 다뤘습니다.
      </P>
    </>
  );
}

function ProjectBrief() {
  return (
    <>
      <P>
        같은 아이디어로 견적을 요청해도 업체마다 금액이 두세 배씩 다른 이유는, 대부분
        업체가 <Strong>서로 다른 범위를 상상했기 때문</Strong>입니다. 한 장짜리 프로젝트
        브리프만 준비해도 견적의 정확도가 올라가고, 상담 시간이 줄고, 업체 간 비교가
        가능해집니다. 개발 지식이 없어도 쓸 수 있는 일곱 가지 항목을 정리했습니다.
      </P>

      <H2>1. 왜 만드는가</H2>
      <P>
        &ldquo;예약 앱을 만들고 싶다&rdquo;보다 &ldquo;전화 예약을 받느라 직원 한 명이 하루 종일 묶여 있다&rdquo;가
        훨씬 좋은 설명입니다. 해결하려는 문제가 분명하면, 개발사는 더 싸고 빠른 다른 방법을
        제안할 수도 있습니다.
      </P>

      <H2>2. 누가 쓰는가</H2>
      <P>
        주 사용자가 누구인지, 어떤 기기로 쓰는지 적습니다. 매장 직원이 PC로 쓰는 관리
        화면과 고객이 휴대폰으로 쓰는 화면은 설계가 완전히 다릅니다. 사용자 유형이 여럿이면
        (고객·직원·관리자) 각각 나눠 적으세요.
      </P>

      <H2>3. 꼭 필요한 기능과 있으면 좋은 기능</H2>
      <P>
        기능을 나열한 뒤 <Strong>첫 버전에 반드시 있어야 하는 것</Strong>과 나중에 붙여도
        되는 것을 나눕니다. 이 구분이 견적을 가장 크게 움직입니다. 범위를 좁히는 기준은{" "}
        <A href="/guides/mvp-development/">MVP 개발 가이드</A>에서 자세히 설명했습니다.
      </P>

      <H2>4. 참고 서비스</H2>
      <P>
        비슷하게 만들고 싶은 서비스나 화면을 두세 개 고르고, 각각 무엇이 마음에 드는지
        적습니다. &ldquo;이 앱의 예약 화면처럼&rdquo;이라는 한 줄이 문서 열 장보다 정확하게 의도를
        전달합니다.
      </P>

      <H2>5. 일정</H2>
      <P>
        희망 오픈일과 그 날짜가 움직일 수 없는 이유(행사, 시즌, 투자 일정)가 있는지 적습니다.
        일정이 고정이면 범위를 조정해야 하고, 범위가 고정이면 일정을 조정해야 합니다.
      </P>

      <H2>6. 예산 범위</H2>
      <P>
        예산을 먼저 말하면 손해라고 생각하기 쉽지만, 범위 없이 받은 견적은 비교가 어렵습니다.
        &ldquo;2,000만~3,000만 원 사이&rdquo;처럼 범위로 알려주면 업체는 그 안에서 가능한 최선의 구성을
        제안할 수 있습니다. 시세가 감이 오지 않는다면{" "}
        <A href="/guides/outsourcing-cost/">외주 개발 비용 가이드</A>의 유형별 범위를
        참고하세요.
      </P>

      <H2>7. 지금 가지고 있는 것</H2>
      <UL>
        <li>기획서, 화면 스케치, 디자인 시안이 있는지</li>
        <li>도메인, 서버, 기존 홈페이지나 시스템이 있는지</li>
        <li>연동해야 하는 외부 서비스(결제, 예약, 재고, 회계)가 있는지</li>
        <li>출시 후 운영을 맡을 사람이 정해져 있는지</li>
      </UL>

      <H2>복사해서 쓰는 브리프 템플릿</H2>
      <Callout>
        <Strong>프로젝트 브리프</Strong>
        <br />
        1. 해결하려는 문제:
        <br />
        2. 주 사용자와 사용 기기:
        <br />
        3. 꼭 필요한 기능 / 있으면 좋은 기능:
        <br />
        4. 참고 서비스와 마음에 드는 점:
        <br />
        5. 희망 오픈일과 고정 여부:
        <br />
        6. 예산 범위:
        <br />
        7. 보유 자산(기획서·디자인·도메인·기존 시스템)과 운영 담당:
      </Callout>

      <H2>흔한 실수</H2>
      <UL>
        <li>
          <Strong>기능만 나열하고 우선순위가 없다</Strong> — 모든 것이 필수이면 견적은
          최대치로 나옵니다.
        </li>
        <li>
          <Strong>업체마다 다른 설명을 한다</Strong> — 같은 브리프를 보내야 견적을 비교할
          수 있습니다.
        </li>
        <li>
          <Strong>운영을 빼놓는다</Strong> — 출시 후 누가 콘텐츠를 올리고 문의에 답하는지가
          빠지면 관리 화면이 견적에서 누락됩니다.
        </li>
      </UL>
      <P>
        항목을 다 채우지 못해도 괜찮습니다. 비어 있는 칸이 곧 상담에서 함께 정리할
        주제입니다. 정리된 내용은 <A href="/#contact">프로젝트 문의</A>에 그대로 붙여 보내
        주세요.
      </P>
    </>
  );
}

export const guideContent: Record<string, ComponentType> = {
  "ai-invoice-quote-scope": WeekGuide24,
  "cms-editor-demo": WeekGuide23,
  "ai-model-change-review": WeekGuide22,
  "local-search-zero-results": WeekGuide21,
  "clinic-call-notifications": WeekGuide20,
  "agent-support-handoff": WeekGuide19,
  "ax-inbox-routing": WeekGuide18,
  "product-search-relevance-checklist": ProductSearchGuide,
"ai-document-summary-demo": ApprovedNov27,
"ai-agent-purchase-approval": ApprovedNov26,
"clinic-waiting-room-transfer": ApprovedNov25,
"outsourcing-acceptance-scope": ApprovedNov24,
"internal-ai-data-access-review": ApprovedNov29,
"ax-weekly-report-baseline": ApprovedNov28,
"ai-outsourcing-usage-cost": ApprovedNov22,
"business-system-migration": Marketing10,
"subscription-service-operations": Marketing09,
"partner-settlement-system": Marketing08,
"b2b-order-portal": Marketing07,
"ax-adoption-and-operations": AX06,
"ax-first-workflow-pilot": AX05,
"ai-service-backend-integration": AX04,
"ai-document-review-workflow": AX03,
"ai-work-data-access": AX02,
"ax-start-with-workflow": AX01,
"erp-order-integration": Marketing06,
"external-data-management": Marketing05,
"business-dashboard-decisions": Marketing04,
"payment-order-integration": Marketing03,
"existing-settlement-improvement": Marketing02,
"excel-order-consolidation": Marketing01,
  "outsourcing-cost": OutsourcingCost,
  "mvp-development": MvpDevelopment,
  "agency-checklist": AgencyChecklist,
  "freelancer-vs-agency": FreelancerVsAgency,
  "maintenance-contract": MaintenanceContract,
  "project-brief": ProjectBrief,
};
