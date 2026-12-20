import { ButtonActionId, ButtonConfig } from '../types/campus';

export const BUTTON_ICON_NAMES = [
  'Plus',
  'PlusCircle',
  'Pencil',
  'SquarePen',
  'Trash2',
  'Check',
  'CheckCircle2',
  'Eye',
  'FileText',
  'BookPlus',
  'BookOpen',
  'Save',
  'CheckSquare',
  'X',
  'RotateCcw',
  'SlidersHorizontal',
  'Filter',
  'Search',
  'Bell',
  'BellRing',
  'CalendarPlus',
  'FolderPlus',
  'Bookmark',
  'Flag',
  'Star',
  'Send',
  'Zap',
  'Layers',
  'ArrowRight',
  'Settings2',
] as const;

export type ButtonIconName = (typeof BUTTON_ICON_NAMES)[number];

export const BUTTON_COLOR_PRESETS = [
  { name: 'Biru Navy', hex: '#0F2147' },
  { name: 'Indigo', hex: '#4F46E5' },
  { name: 'Biru Langit', hex: '#0284C7' },
  { name: 'Ungu', hex: '#7C3AED' },
  { name: 'Hijau Emerald', hex: '#16A34A' },
  { name: 'Teal', hex: '#0D9488' },
  { name: 'Amber', hex: '#D97706' },
  { name: 'Merah Rose', hex: '#DC2626' },
  { name: 'Merah Muda', hex: '#DB2777' },
  { name: 'Slate Gelap', hex: '#334155' },
  { name: 'Abu Netral', hex: '#64748B' },
] as const;

export const BUTTON_ORDER: ButtonActionId[] = [
  'addTask',
  'editTask',
  'deleteTask',
  'markDone',
  'viewDetail',
  'addCourse',
  'save',
  'cancel',
  'filter',
  'search',
  'notification',
];

export const DEFAULT_BUTTON_CONFIGS: Record<ButtonActionId, ButtonConfig> = {
  addTask: {
    id: 'addTask',
    name: 'Tambah Tugas',
    description: 'Membuka formulir pembuatan tugas kuliah baru di seluruh halaman.',
    label: 'Tambah Tugas',
    icon: 'Plus',
    color: '#4F46E5',
    size: 'md',
    shape: 'rounded',
    position: 'right',
    enabled: true,
    variant: 'solid',
  },
  editTask: {
    id: 'editTask',
    name: 'Edit Tugas',
    description: 'Membuka formulir untuk mengubah data tugas yang sudah ada.',
    label: 'Edit Tugas',
    icon: 'Pencil',
    color: '#4F46E5',
    size: 'md',
    shape: 'rounded',
    position: 'right',
    enabled: true,
    variant: 'soft',
  },
  deleteTask: {
    id: 'deleteTask',
    name: 'Hapus Tugas',
    description: 'Menampilkan konfirmasi lalu menghapus tugas kuliah.',
    label: 'Hapus',
    icon: 'Trash2',
    color: '#DC2626',
    size: 'md',
    shape: 'rounded',
    position: 'left',
    enabled: true,
    variant: 'soft',
  },
  markDone: {
    id: 'markDone',
    name: 'Tandai Selesai',
    description: 'Menandai tugas kuliah selesai atau membukanya kembali.',
    label: 'Tandai Selesai',
    icon: 'Check',
    color: '#16A34A',
    size: 'sm',
    shape: 'pill',
    position: 'left',
    enabled: true,
    variant: 'soft',
  },
  viewDetail: {
    id: 'viewDetail',
    name: 'Lihat Detail',
    description: 'Membuka modal detail lengkap informasi dan lampiran tugas.',
    label: 'Detail',
    icon: 'Eye',
    color: '#334155',
    size: 'sm',
    shape: 'rounded',
    position: 'left',
    enabled: true,
    variant: 'soft',
  },
  addCourse: {
    id: 'addCourse',
    name: 'Tambah Mata Kuliah',
    description: 'Membuka formulir penambahan mata kuliah dan jadwal baru.',
    label: 'Tambah Mata Kuliah',
    icon: 'BookPlus',
    color: '#0F2147',
    size: 'md',
    shape: 'rounded',
    position: 'right',
    enabled: true,
    variant: 'solid',
  },
  save: {
    id: 'save',
    name: 'Simpan',
    description: 'Menyimpan perubahan pada form tugas, mata kuliah, dan pengaturan.',
    label: 'Simpan',
    icon: 'Save',
    color: '#0F2147',
    size: 'md',
    shape: 'rounded',
    position: 'right',
    enabled: true,
    variant: 'solid',
  },
  cancel: {
    id: 'cancel',
    name: 'Batal',
    description: 'Menutup formulir atau dialog tanpa menyimpan perubahan.',
    label: 'Batal',
    icon: 'X',
    color: '#64748B',
    size: 'md',
    shape: 'rounded',
    position: 'left',
    enabled: true,
    variant: 'outline',
  },
  filter: {
    id: 'filter',
    name: 'Filter',
    description: 'Menampilkan atau menyembunyikan panel filter pada Daftar Tugas.',
    label: 'Filter',
    icon: 'SlidersHorizontal',
    color: '#334155',
    size: 'sm',
    shape: 'rounded',
    position: 'right',
    enabled: true,
    variant: 'outline',
  },
  search: {
    id: 'search',
    name: 'Cari',
    description: 'Tombol pencarian cepat tugas pada bar pencarian Daftar Tugas.',
    label: 'Cari',
    icon: 'Search',
    color: '#4F46E5',
    size: 'sm',
    shape: 'rounded',
    position: 'right',
    enabled: true,
    variant: 'solid',
  },
  notification: {
    id: 'notification',
    name: 'Notifikasi',
    description: 'Membuka pusat notifikasi pengingat deadline di navbar atas.',
    label: 'Notifikasi',
    icon: 'Bell',
    color: '#0F2147',
    size: 'md',
    shape: 'rounded',
    position: 'right',
    enabled: true,
    variant: 'outline',
  },
};

export function getShapeClass(shape: ButtonConfig['shape']): string {
  switch (shape) {
    case 'pill':
      return 'rounded-full';
    case 'square':
      return 'rounded-none';
    case 'rounded':
    default:
      return 'rounded-xl';
  }
}

export function getSizeClasses(size: ButtonConfig['size']): {
  button: string;
  iconOnly: string;
  icon: string;
} {
  switch (size) {
    case 'sm':
      return {
        button: 'px-3 py-1.5 text-xs gap-1.5',
        iconOnly: 'h-8 w-8',
        icon: 'h-3.5 w-3.5',
      };
    case 'lg':
      return {
        button: 'px-6 py-3 text-sm gap-2.5',
        iconOnly: 'h-11 w-11',
        icon: 'h-5 w-5',
      };
    case 'md':
    default:
      return {
        button: 'px-4 py-2.5 text-sm gap-2',
        iconOnly: 'h-10 w-10',
        icon: 'h-4 w-4',
      };
  }
}

export function getJustifyClass(position: ButtonConfig['position']): string {
  switch (position) {
    case 'left':
      return 'justify-start';
    case 'center':
      return 'justify-center';
    case 'right':
    default:
      return 'justify-end';
  }
}

/**
 * Returns crisp high-contrast foreground text color (#FFFFFF or #0F172A) for any hex background.
 */
export function getContrastTextColor(hex: string): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#FFFFFF';
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 0.62 ? '#0F172A' : '#FFFFFF';
}

/**
 * Returns subtle RGBA tint string for soft/outline button variants.
 */
export function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(79, 70, 229, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function isButtonConfigModified(config: ButtonConfig): boolean {
  const def = DEFAULT_BUTTON_CONFIGS[config.id];
  return (
    config.label !== def.label ||
    config.icon !== def.icon ||
    config.color.toUpperCase() !== def.color.toUpperCase() ||
    config.size !== def.size ||
    config.shape !== def.shape ||
    config.position !== def.position ||
    config.enabled !== def.enabled
  );
}
