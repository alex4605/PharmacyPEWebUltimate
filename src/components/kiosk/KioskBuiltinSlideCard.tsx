import type {
  BuiltinCardVariant,
  KioskQuizHookData,
} from '../../types/kioskMedia';
import { KioskQuizHookSlide } from './KioskQuizHookSlide';

interface KioskBuiltinSlideCardProps {
  slideId: string;
  variant: BuiltinCardVariant;
  categoryLabel: string;
  title: string;
  subtitle: string;
  quizHook?: KioskQuizHookData;
  actionLabel?: string;
  isFullPage?: boolean;
  onAction?: () => void;
  onNextSlide?: () => void;
  onAnswerStateChange?: (isAnswered: boolean) => void;
}

/**
 * 內建高對比門診互動輪播圖卡分派器（目前用於候藥快問快答互動鉤子卡）。
 */
export function KioskBuiltinSlideCard({
  slideId,
  variant,
  categoryLabel,
  quizHook,
  actionLabel,
  isFullPage = false,
  onAction,
  onNextSlide,
  onAnswerStateChange,
}: KioskBuiltinSlideCardProps) {
  if (variant === 'quiz-hook' && quizHook) {
    return (
      <KioskQuizHookSlide
        slideId={slideId}
        categoryLabel={categoryLabel}
        quizHook={quizHook}
        actionLabel={actionLabel}
        isFullPage={isFullPage}
        onAction={onAction}
        onNextSlide={onNextSlide}
        onAnswerStateChange={onAnswerStateChange}
      />
    );
  }

  return null;
}
