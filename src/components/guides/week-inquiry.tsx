"use client";
import Link from "next/link";
import {trackEvent} from "@/lib/analytics";
export function WeekInquiry({slug}:{slug:string}){return <Link className="btn-primary my-4 px-6 py-3" href="/?section=contact#contact" onClick={()=>trackEvent("cta_click",{location:"guide_body",label:"contact",guide_slug:slug,page_location:window.location.href})}>프로젝트 문의하기</Link>}
