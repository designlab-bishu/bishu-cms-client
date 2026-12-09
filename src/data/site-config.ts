/**
 * 사이트 위젯 설정 조회
 * @module data/site-config
 *
 * <BishuWidgets /> 에 넘길 값을 서버에서 받아온다.
 * 브라우저로 전달되는 값이므로 비밀값은 포함하지 않는다.
 */

import { fetchFromConsole } from "../lib/client.js";
import { getCustomerId } from "../lib/config.js";
import { isLiveDeployment } from "../lib/environment.js";
import type { SiteConfig } from "../client/types.js";

/**
 * 조회 실패 시 **위젯을 심지 않는 안전한 기본값**을 반환한다.
 * 콘솔 장애로 챗봇이 잠깐 안 뜨는 편이, 페이지가 죽는 것보다 낫다.
 */
export async function fetchSiteConfig(): Promise<SiteConfig> {
  const consoleUrl = (process.env.CMS_API_URL ?? "").replace(/\/+$/, "");
  const fallback: SiteConfig = {
    customerId: process.env.CUSTOMER_ID ?? "",
    chatbotEnabled: false,
    ga4MeasurementId: null,
    consoleUrl,
  };

  const r = await fetchFromConsole<{
    siteConfig: Omit<SiteConfig, "consoleUrl">;
  }>({ resource: "siteConfig" });

  if (!r?.siteConfig) return fallback;

  // 운영 배포가 아니면 GA4 측정 ID 를 비운다 (v0.18.0) — 로컬 · 프리뷰 접속이 GA4 원본에 섞이지 않게.
  const ga4MeasurementId = isLiveDeployment() ? r.siteConfig.ga4MeasurementId : null;
  return { ...r.siteConfig, ga4MeasurementId, consoleUrl, customerId: getCustomerId() };
}
