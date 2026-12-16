import { ChevronLeft, ChevronRight, HelpCircle, X } from 'lucide-react';

export const ONBOARDING_STORAGE_KEY = 'detroit-strudel:onboarding-dismissed:v1';

export interface OnboardingStep {
  id: 'style' | 'generate-play' | 'xy-fluid' | 'save-export';
  badge: string;
  title: string;
  targetHint: string;
  bullets: string[];
}

export const ONBOARDING_STEPS: readonly OnboardingStep[] = [
  {
    id: 'style',
    badge: '01 / 04 · 选择风格',
    title: '挑选 Techno 流派与扩展音色包',
    targetHint: '顶部控制栏 · Techno style / Sound pack',
    bullets: [
      '在顶部 Techno style 下拉框切换 3 种风格：Detroit 909 / Acid 303、Berlin Hard Techno 或 Hypnotic / Minimal Techno。',
      '想体验更重的柏林俱乐部现场音墙，可以把 Sound pack 切到 Berlin Rave 140 Pack 扩展包。',
    ],
  },
  {
    id: 'generate-play',
    badge: '02 / 04 · 生成与播放',
    title: '一键随机作曲并开始播放',
    targetHint: '顶部控制栏 · Generate / Play',
    bullets: [
      '点击 Generate 即可按当前风格随机生成全新的调性、律动和 6 轨编曲，每次点击都不重样。',
      '点击 Play 开始播放；播放中还可以随时点底部 6 张声部卡片的 M / S / 🎲 或 16-Step / Arrange 自由拼接改造。',
    ],
  },
  {
    id: 'xy-fluid',
    badge: '03 / 04 · 视听交互',
    title: '直接拖动中间流体画布玩声音',
    targetHint: '中间流体画布 · 按住上下左右拖动',
    bullets: [
      '左右拖动（X 轴）：实时扫频 24dB 共振低通滤波器——往左潜入深水闷响，往右完全打开爆发。',
      '上下拖动（Y 轴）：实时拉大与当前 BPM 同步的 Dub 空间回声；松手后滤波器平滑回弹，回声尾音自然散开。',
    ],
  },
  {
    id: 'save-export',
    badge: '04 / 04 · 收藏与下载',
    title: '收藏工程库 & 导出无损 WAV 音频',
    targetHint: '底部机架右上角 · Favorite / Library / Export WAV',
    bullets: [
      '收藏工程：点 Favorite 按「流派 · 日期码」一键存入 Library；点开 Library 可随时改名、重新载入或删除。',
      '未播放时点 Export WAV：会自动从头开始播放并录制，45 秒播完后自动下载完整 .wav（也可中途随时再点一次提前保存）。',
      '播放中点 Export WAV：从当前瞬间开始录你的现场即兴表演（含流体滤波与轨道操作），再次点击 Save WAV 或 Stop 立刻停止并下载。',
    ],
  },
] as const;

export function hasDismissedOnboarding(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return true;
    }
    return window.localStorage.getItem(ONBOARDING_STORAGE_KEY) === '1';
  } catch {
    return true;
  }
}

export function markOnboardingDismissed(): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(ONBOARDING_STORAGE_KEY, '1');
    }
  } catch {
    // Ignore storage errors
  }
}

interface OnboardingGuideProps {
  isOpen: boolean;
  stepIndex: number;
  onStepChange: (nextIndex: number) => void;
  onClose: () => void;
}

export function OnboardingGuide({ isOpen, stepIndex, onStepChange, onClose }: OnboardingGuideProps) {
  if (!isOpen) {
    return null;
  }

  const safeIndex = Math.min(Math.max(stepIndex, 0), ONBOARDING_STEPS.length - 1);
  const step = ONBOARDING_STEPS[safeIndex];
  const isFirst = safeIndex === 0;
  const isLast = safeIndex === ONBOARDING_STEPS.length - 1;

  return (
    <aside className="onboarding-card" role="dialog" aria-label="新手快速引导" aria-live="polite">
      <div className="onboarding-header">
        <span className="onboarding-badge">
          <HelpCircle size={12} aria-hidden="true" />
          {step.badge}
        </span>
        <button type="button" className="onboarding-close" aria-label="关闭引导" onClick={onClose}>
          <X size={14} aria-hidden="true" />
        </button>
      </div>

      <h2 className="onboarding-title">{step.title}</h2>
      <div className="onboarding-target">{step.targetHint}</div>

      <ul className="onboarding-bullets">
        {step.bullets.map((line, index) => (
          <li key={index}>{line}</li>
        ))}
      </ul>

      <div className="onboarding-footer">
        <div className="onboarding-dots" aria-hidden="true">
          {ONBOARDING_STEPS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              tabIndex={-1}
              className={`onboarding-dot${idx === safeIndex ? ' active' : ''}`}
              onClick={() => onStepChange(idx)}
            />
          ))}
        </div>

        <div className="onboarding-actions">
          <button type="button" className="onboarding-skip" onClick={onClose}>
            跳过
          </button>
          {!isFirst ? (
            <button type="button" onClick={() => onStepChange(safeIndex - 1)}>
              <ChevronLeft size={13} aria-hidden="true" />
              上一步
            </button>
          ) : null}
          {isLast ? (
            <button type="button" className="onboarding-primary" onClick={onClose}>
              开始体验
            </button>
          ) : (
            <button type="button" className="onboarding-primary" onClick={() => onStepChange(safeIndex + 1)}>
              下一步
              <ChevronRight size={13} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
