/**
 * 운영 배포 판별 — 개발 접속이 집계에 섞이지 않게 한다 (v0.18.0)
 * @module lib/environment
 *
 * GA4 태그와 사용량 집계(trackPopupEvent · incrementPostViewCount)는 **운영 배포에서만** 돈다.
 * 로컬 `next dev` · Vercel 프리뷰도 같은 콘솔 · 같은 측정 ID 를 받아, 그 접속이
 * GA4 원본 · 콘솔 분석 화면 · /usage(청구 근거)에 운영 방문처럼 쌓였다.
 *
 * 판별 순서
 *   1. `BISHU_ANALYTICS=on|off` — 사이트가 직접 정한 값이 이긴다 (자체 호스팅 · 시험용)
 *   2. Vercel(`VERCEL_ENV` 있음) — `production` 일 때만
 *   3. 그 밖 — `NODE_ENV === "production"` (로컬 `next dev` 는 development)
 *
 * 서버 전용 판별이다. 브라우저 쪽은 `isDevHost` 로 한 번 더 거른다.
 */
export function isLiveDeployment(env = process.env) {
    const override = (env.BISHU_ANALYTICS ?? "").trim().toLowerCase();
    if (override === "on")
        return true;
    if (override === "off")
        return false;
    if (env.VERCEL_ENV)
        return env.VERCEL_ENV === "production";
    return env.NODE_ENV === "production";
}
/**
 * 개발 · 미리보기 호스트인가 (브라우저 공용).
 * 로컬에서 `next build && next start` 로 띄운 경우처럼 서버 판별이 운영으로 나와도
 * localhost · 사설 IP · `*.vercel.app` 에서는 GA4 를 심지 않는다.
 */
export function isDevHost(hostname) {
    const h = hostname.trim().toLowerCase().replace(/^\[|\]$/g, "");
    if (!h)
        return true;
    if (h === "localhost" || h.endsWith(".localhost") || h.endsWith(".local"))
        return true;
    if (h === "::1" || h === "0.0.0.0")
        return true;
    if (h.endsWith(".vercel.app"))
        return true;
    const m = h.match(/^(\d+)\.(\d+)\.\d+\.\d+$/);
    if (m) {
        const [a, b] = [Number(m[1]), Number(m[2])];
        if (a === 127 || a === 10)
            return true;
        if (a === 192 && b === 168)
            return true;
        if (a === 172 && b >= 16 && b <= 31)
            return true;
    }
    return false;
}
