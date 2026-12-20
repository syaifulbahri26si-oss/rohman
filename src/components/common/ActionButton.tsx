import React from 'react';
import {
  ArrowRight,
  Bell,
  BellRing,
  Bookmark,
  BookOpen,
  BookPlus,
  CalendarPlus,
  Check,
  CheckCircle2,
  CheckSquare,
  Eye,
  FileText,
  Filter,
  Flag,
  FolderPlus,
  Layers,
  Pencil,
  Plus,
  PlusCircle,
  RotateCcw,
  Save,
  Search,
  Send,
  Settings2,
  SlidersHorizontal,
  SquarePen,
  Star,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import {
  getContrastTextColor,
  getShapeClass,
  getSizeClasses,
  hexToRgba,
} from '../../lib/buttonConfig';
import { ButtonActionId, ButtonConfig } from '../../types/campus';

const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  Plus,
  PlusCircle,
  Pencil,
  SquarePen,
  Trash2,
  Check,
  CheckCircle2,
  Eye,
  FileText,
  BookPlus,
  BookOpen,
  Save,
  CheckSquare,
  X,
  RotateCcw,
  SlidersHorizontal,
  Filter,
  Search,
  Bell,
  BellRing,
  CalendarPlus,
  FolderPlus,
  Bookmark,
  Flag,
  Star,
  Send,
  Zap,
  Layers,
  ArrowRight,
  Settings2,
};

export function DynamicButtonIcon({
  name,
  className = 'h-4 w-4',
}: {
  name: string;
  className?: string;
}) {
  const IconComp = ICON_MAP[name] || Plus;
  return <IconComp className={className} />;
}

/**
 * Pure preview renderer used in ButtonCustomizationView and ButtonEditModal.
 */
export function ActionButtonPreview({
  config,
  overrideLabel,
  badgeCount,
  className = '',
  iconOnly = false,
}: {
  config: ButtonConfig;
  overrideLabel?: string;
  badgeCount?: number;
  className?: string;
  iconOnly?: boolean;
}) {
  const shapeCls = getShapeClass(config.shape);
  const sizeCls = getSizeClasses(config.size);
  const textFg = getContrastTextColor(config.color);
  const labelText = overrideLabel ?? config.label;

  const style: React.CSSProperties =
    config.variant === 'solid'
      ? {
          backgroundColor: config.color,
          color: textFg,
          borderColor: 'transparent',
        }
      : config.variant === 'soft'
        ? {
            backgroundColor: hexToRgba(config.color, 0.14),
            color: config.color,
            borderColor: hexToRgba(config.color, 0.25),
          }
        : {
            backgroundColor: 'transparent',
            color: config.color,
            borderColor: hexToRgba(config.color, 0.45),
          };

  return (
    <span
      className={`inline-flex items-center justify-center font-semibold border transition-all select-none whitespace-nowrap ${shapeCls} ${
        iconOnly ? sizeCls.iconOnly : sizeCls.button
      } ${!config.enabled ? 'opacity-45 grayscale' : ''} ${className}`}
      style={style}
    >
      <DynamicButtonIcon name={config.icon} className={`${sizeCls.icon} shrink-0`} />
      {!iconOnly && <span>{labelText}</span>}
      {typeof badgeCount === 'number' && badgeCount > 0 && (
        <span className="ml-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 font-mono text-[10px] font-bold leading-none text-white tabular-nums">
          {badgeCount > 9 ? '9+' : badgeCount}
        </span>
      )}
    </span>
  );
}

interface ActionButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  actionId: ButtonActionId;
  overrideLabel?: string;
  iconOnly?: boolean;
  fullWidth?: boolean;
  variantOverride?: ButtonConfig['variant'];
  badgeCount?: number;
  forceShow?: boolean;
}

/**
 * Interactive customizable button that reads its live appearance & label from CampusContext
 * while preserving the exact original onClick / submit / accessibility behavior.
 */
export function ActionButton({
  actionId,
  overrideLabel,
  iconOnly = false,
  fullWidth = false,
  variantOverride,
  badgeCount,
  forceShow = false,
  className = '',
  style: customStyle,
  type = 'button',
  ...rest
}: ActionButtonProps) {
  const { buttonConfigs, theme } = useCampus();
  const config = buttonConfigs[actionId];

  if (!config.enabled && !forceShow) {
    return null;
  }

  const shapeCls = getShapeClass(config.shape);
  const sizeCls = getSizeClasses(config.size);
  const variant = variantOverride || config.variant;
  const labelText = overrideLabel ?? config.label;

  const isVeryDarkColor =
    getContrastTextColor(config.color) === '#FFFFFF' &&
    (() => {
      const clean = config.color.replace('#', '');
      if (clean.length !== 6) return false;
      const r = parseInt(clean.slice(0, 2), 16) / 255;
      const g = parseInt(clean.slice(2, 4), 16) / 255;
      const b = parseInt(clean.slice(4, 6), 16) / 255;
      return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.08;
    })();

  // Ensure readable text when dark custom colors appear on dark surfaces in soft/outline variants
  const readableAccent =
    theme === 'dark' && isVeryDarkColor && variant !== 'solid'
      ? '#CBD5E1'
      : config.color;

  const style: React.CSSProperties =
    variant === 'solid'
      ? {
          backgroundColor: config.color,
          color: getContrastTextColor(config.color),
          borderColor:
            theme === 'dark' && isVeryDarkColor ? 'rgba(255,255,255,0.16)' : 'transparent',
          ...customStyle,
        }
      : variant === 'soft'
        ? {
            backgroundColor: hexToRgba(readableAccent, theme === 'dark' ? 0.18 : 0.12),
            color: readableAccent,
            borderColor: hexToRgba(readableAccent, theme === 'dark' ? 0.35 : 0.24),
            ...customStyle,
          }
        : {
            backgroundColor: 'transparent',
            color: readableAccent,
            borderColor: hexToRgba(readableAccent, theme === 'dark' ? 0.45 : 0.4),
            ...customStyle,
          };

  return (
    <button
      type={type}
      title={rest.title || labelText}
      aria-label={rest['aria-label'] || labelText}
      className={`relative inline-flex items-center justify-center font-semibold border transition-all duration-150 hover:brightness-95 dark:hover:brightness-110 active:scale-[0.98] disabled:opacity-55 disabled:pointer-events-none cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 ${shapeCls} ${
        iconOnly ? sizeCls.iconOnly : sizeCls.button
      } ${fullWidth ? 'w-full' : ''} ${className}`}
      style={style}
      {...rest}
    >
      <DynamicButtonIcon name={config.icon} className={`${sizeCls.icon} shrink-0`} />
      {!iconOnly && <span>{labelText}</span>}
      {typeof badgeCount === 'number' && badgeCount > 0 && (
        <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 font-mono text-[10px] font-bold leading-none text-white tabular-nums shadow-xs">
          {badgeCount > 9 ? '9+' : badgeCount}
        </span>
      )}
    </button>
  );
}
