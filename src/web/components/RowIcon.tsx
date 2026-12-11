// 목록 이름 앞 로고. 제품 로고는 내재화한 Simple Icons path 를 한 가지 색(currentColor)으로 그리고,
// 로고가 없으면 형태별 Phosphor 아이콘을 쓴다.
import {
  AppWindow,
  Cpu,
  Cube,
  Desktop,
  HardDrives,
  Package,
  PaintBrush,
  PuzzlePiece,
  Sparkle,
  TerminalWindow,
  TextAa,
  type Icon,
} from "@phosphor-icons/react";
import { BRAND_ICONS } from "../lib/brand-icons.gen";
import type { RowIconSpec } from "../lib/brand";
import { KIND_LABEL, labelOf } from "../lib/labels";

const KIND_ICON: Record<string, Icon> = {
  app: AppWindow,
  cli: TerminalWindow,
  service: HardDrives,
  runtime: Cpu,
  library: Package,
  extension: PuzzlePiece,
  plugin: Sparkle,
  theme: PaintBrush,
  font: TextAa,
  os: Desktop,
};

const SIZE = "size-3.5 shrink-0 text-muted-foreground";

export function RowIcon({ spec }: { spec: RowIconSpec }) {
  if ("brand" in spec) {
    const icon = BRAND_ICONS[spec.brand];
    if (icon) {
      return (
        <svg viewBox="0 0 24 24" className={`${SIZE} fill-current`} role="img" aria-label={icon.title}>
          <title>{icon.title}</title>
          <path d={icon.path} />
        </svg>
      );
    }
    return <Cube className={SIZE} aria-hidden />;
  }
  const KindIcon = KIND_ICON[spec.kind] ?? Cube;
  return <KindIcon className={SIZE} aria-label={labelOf(KIND_LABEL, spec.kind)} />;
}
