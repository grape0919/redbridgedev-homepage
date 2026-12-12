"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";

type ChannelIOFn = {
  (...args: unknown[]): void;
  q?: unknown[][];
  c?: (args: unknown[]) => void;
};

declare global {
  interface Window {
    ChannelIO?: ChannelIOFn;
    ChannelIOInitialized?: boolean;
  }
}

const CHANNEL_IO_PLUGIN_KEY = "67c115a7-6f07-4d5d-8ca4-ccc656592bd5";
const SCRIPT_SRC = "https://cdn.channel.io/plugin/ch-plugin-web.js";
// 버튼을 누른 뒤 이 시간 안에 boot가 끝나지 않으면 실패로 보고 대체 경로(복사·이메일·다시 열기)를 보여 준다
const BOOT_TIMEOUT_MS = 6000;

/* 채팅 연결 상태 — 모듈에 하나만 둔다 (<ChannelTalk />는 루트 레이아웃에 한 번만 마운트된다).
   예전에는 SDK가 오기 전에 만드는 임시 함수(명령을 쌓아 두는 큐)만 있어도 준비된 것으로 보고 열기를 호출했다.
   그래서 스크립트가 막히거나(광고 차단·네트워크) boot가 실패해도 "채팅창에 입력됐다"고 안내했고,
   AX 상담 버튼은 메일로 넘어가지 않았다 (사이트 검토 보고서, 2026-12-12).
   이제 boot 콜백(error, user)이 성공을 알려야 ready다 — 공식 문서: 실패 시 첫 인자에 error 객체. */
type State = "idle" | "loading" | "ready" | "failed";
let state: State = "idle";
let scriptStatus: "none" | "loading" | "loaded" | "error" = "none";
let waiters: ((ok: boolean) => void)[] = [];
let timeout = 0;
let chatHooked = false;

/* 리드(generate_lead)는 방문자가 채팅에서 실제로 전송해 상담이 만들어졌을 때(onChatCreated) 한 번만 기록한다.
   버튼을 누른 시점에 기록하면 채팅이 안 열려도 전환으로 잡혔다. 어디서 열었는지는 마지막으로 연 경로를 붙인다. */
type LeadContext = Record<string, string>;
const DEFAULT_LEAD: LeadContext = { location: "channel_button" };
let leadContext: LeadContext = DEFAULT_LEAD;

function settle(ok: boolean) {
  window.clearTimeout(timeout);
  state = ok ? "ready" : "failed";
  const pending = waiters;
  waiters = [];
  pending.forEach((fn) => fn(ok));
}

function onBoot(error: unknown) {
  if (error) {
    settle(false);
    return;
  }
  if (!chatHooked) {
    chatHooked = true;
    window.ChannelIO?.("onChatCreated", () => {
      trackEvent("generate_lead", { method: "channel_talk", ...leadContext });
      leadContext = DEFAULT_LEAD;
    });
  }
  settle(true);
}

// SDK가 오기 전 호출을 인자 전체로 쌓아 두는 임시 함수 (openChat처럼 인자가 3개인 명령 포함)
function installStub() {
  const ch: ChannelIOFn = function (...args: unknown[]) {
    ch.c?.(args);
  };
  ch.q = [];
  ch.c = function (args: unknown[]) {
    ch.q?.push(args);
  };
  window.ChannelIO = ch;
}

function insertScript() {
  scriptStatus = "loading";
  window.ChannelIOInitialized = true;
  const s = document.createElement("script");
  s.async = true;
  s.src = SCRIPT_SRC;
  s.onload = () => {
    scriptStatus = "loaded";
  };
  s.onerror = () => {
    scriptStatus = "error";
    s.remove();
    settle(false);
  };
  document.head.appendChild(s);
}

/** 스크립트를 넣고 boot한다. 실패한 뒤 다시 부르면 다시 시도한다(“다시 열기”). */
function start() {
  if (state === "loading" || state === "ready") return;
  state = "loading";
  window.clearTimeout(timeout);
  timeout = window.setTimeout(() => {
    if (state === "loading") settle(false); // 늦게라도 boot가 성공하면 onBoot가 ready로 바꾼다
  }, BOOT_TIMEOUT_MS);

  const boot = () => window.ChannelIO?.("boot", { pluginKey: CHANNEL_IO_PLUGIN_KEY }, onBoot);
  if (scriptStatus === "none" || scriptStatus === "error") {
    installStub(); // 실패한 시도의 큐는 버린다
    insertScript();
    boot(); // 큐에 쌓였다가 SDK가 오면 처리된다
  } else if (scriptStatus === "loaded") {
    boot(); // SDK는 왔는데 boot가 실패했던 경우 — 다시 boot
  }
  // "loading": 큐에 boot가 이미 있다 — 결과를 기다리기만 한다
}

/** 채팅을 쓸 수 있으면 true. 아직 로드 전이면 지금 로드하고 boot 결과를 기다린다. */
export function ensureChannelTalk(): Promise<boolean> {
  if (state === "ready") return Promise.resolve(true);
  return new Promise((resolve) => {
    waiters.push(resolve);
    start();
  });
}

export default function ChannelTalk() {
  useEffect(() => {
    // TBT 감소를 위해 브라우저 idle 시간에 로드. 없으면 3초 후 지연 로드. 그 전에 버튼을 누르면 그때 바로 로드한다.
    const ric =
      typeof window.requestIdleCallback === "function"
        ? window.requestIdleCallback
        : (cb: () => void) => window.setTimeout(cb, 3000);

    const cancelRic =
      typeof window.cancelIdleCallback === "function"
        ? window.cancelIdleCallback
        : (id: number) => window.clearTimeout(id);

    const handle = ric(() => {
      if (state === "idle") start();
    });

    // 언마운트 시 shutdown하지 않는다 — 다음 화면의 문의 버튼이 꺼진 메신저를 호출하게 된다
    return () => cancelRic(handle as number);
  }, []);

  return null;
}

/** 메신저를 연다. 열리면 true, 연결하지 못하면 false — 호출하는 쪽이 대체 경로를 보여 준다. */
export async function openChannelTalk(context: LeadContext): Promise<boolean> {
  const ok = await ensureChannelTalk();
  if (ok) {
    leadContext = context;
    window.ChannelIO?.("showMessenger");
    trackEvent("chat_open", context);
  } else {
    trackEvent("chat_open_failed", context);
  }
  return ok;
}

/** 새 채팅을 열고 입력창에 메시지를 미리 채운다 — 방문자가 채팅에서 전송을 눌러야 접수된다. */
export async function openChannelTalkWithMessage(message: string, context: LeadContext): Promise<boolean> {
  const ok = await ensureChannelTalk();
  if (ok) {
    leadContext = context;
    window.ChannelIO?.("openChat", undefined, message);
    trackEvent("chat_open", context);
  } else {
    trackEvent("chat_open_failed", context);
  }
  return ok;
}
