// 지원 OS 3슬롯(Windows · macOS · Rocky Linux 9.8+) 고정폭 벡터 아이콘 표시.
import { AppleLogo, WindowsLogo } from "@phosphor-icons/react";
import { BRAND_ICONS } from "../lib/brand-icons.gen";
import {
  formatOsSupport,
  OS_SUPPORT_FULL_LABEL,
  OS_SUPPORT_ORDER,
  parseOsSupport,
  type OsKey,
} from "../lib/os-support";

function OsGlyph({ os }: { os: OsKey }) {
  if (os === "windows") return <WindowsLogo weight="fill" className="size-3.5 shrink-0" aria-hidden />;
  if (os === "macos") return <AppleLogo weight="fill" className="size-3.5 shrink-0" aria-hidden />;
  const rocky = BRAND_ICONS.rockylinux;
  return (
    <svg viewBox="0 0 24 24" className="size-3.5 shrink-0 fill-current" aria-hidden>
      <path d={rocky?.path ?? ""} />
    </svg>
  );
}

export function OsSupportIcons({ raw }: { raw: string | null | undefined }) {
  const map = parseOsSupport(raw);
  const hasAny = OS_SUPPORT_ORDER.some((os) => map[os] !== "no");
  if (!hasAny) return <span className="text-muted-foreground/50">-</span>;

  return (
    <span className="inline-flex items-center gap-1.5" aria-label={formatOsSupport(raw)}>
      {OS_SUPPORT_ORDER.map((os) => {
        const state = map[os];
        const label = OS_SUPPORT_FULL_LABEL[os];
        if (state === "no") {
          return (
            <span
              key={os}
              className="inline-flex h-4 w-4 select-none items-center justify-center text-muted-foreground/30"
              title={`${label} 미지원`}
            >
              <span aria-hidden>·</span>
            </span>
          );
        }
        const conditional = state === "conditional";
        return (
          <span
            key={os}
            className={
              conditional
                ? "inline-flex h-4 w-4 items-center justify-center border-b border-dashed border-warning text-warning"
                : "inline-flex h-4 w-4 items-center justify-center text-foreground"
            }
            title={conditional ? `${label} 조건부 지원` : `${label} 지원`}
          >
            <OsGlyph os={os} />
          </span>
        );
      })}
    </span>
  );
}
