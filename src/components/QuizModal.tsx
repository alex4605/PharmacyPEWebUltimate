import { useEffect, useState } from 'react';
import {
  X,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/pharmacyContent';

interface QuizModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function QuizModal({ isOpen, onClose }: QuizModalProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const currentQuestion = QUIZ_QUESTIONS[currentIndex];
  const selectedOption = currentQuestion.options.find(
    (opt) => opt.id === selectedOptionId
  );

  const handleSelect = (optionId: string, isCorrect: boolean) => {
    if (selectedOptionId !== null) return;
    setSelectedOptionId(optionId);
    if (isCorrect) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 < QUIZ_QUESTIONS.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOptionId(null);
    } else {
      setIsFinished(true);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedOptionId(null);
    setScore(0);
    setIsFinished(false);
  };

  const getScoreSummary = () => {
    if (score === QUIZ_QUESTIONS.length) {
      return {
        title: '全數答對，用藥觀念非常扎實',
        message:
          '你已經掌握了生理時鐘用藥、食道保護與止痛藥劑量上限的關鍵觀念，非常適合把這份手札分享給家中長輩或親友參考。',
      };
    }
    if (score >= 4) {
      return {
        title: '觀念很不錯，只差幾個小細節',
        message:
          '大部分用藥時間與劑量觀念都答對了！若有個別藥品的服用時機疑問，歡迎領藥時直接向櫃檯藥師確認。',
      };
    }
    return {
      title: '剛剛好趁現在把觀念補齊',
      message:
        '別擔心，這個小測驗沒有壓力，主要是幫大家抓出日常生活中最常誤會的服藥時機。領藥時也歡迎隨時詢問櫃檯藥師。',
    };
  };

  const summary = getScoreSummary();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#161B19]/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quiz-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl bg-[#F8F7F4] border border-[#E6E4DE] rounded-xl overflow-hidden shadow-xl max-h-[90dvh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-3 bg-white border-b border-[#E6E4DE]">
          <div className="flex items-center gap-3 text-sm">
            <span
              id="quiz-modal-title"
              className="font-serif font-semibold text-[#161B19]"
            >
              用藥觀念隨堂小測驗
            </span>
            {!isFinished && (
              <>
                <span aria-hidden="true" className="text-[#C8C5BC]">
                  ·
                </span>
                <span className="font-mono text-xs tabular-nums text-[#525C58]">
                  {String(currentIndex + 1).padStart(2, '0')} /{' '}
                  {String(QUIZ_QUESTIONS.length).padStart(2, '0')}
                </span>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉測驗視窗"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#525C58] hover:text-[#161B19] hover:bg-[#F3F2EE] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Progress Bar */}
        {!isFinished && (
          <div className="w-full h-1 bg-[#E6E4DE]">
            <div
              className="h-full bg-[#14533C] transition-all duration-200"
              style={{
                width: `${((currentIndex + (selectedOptionId ? 1 : 0)) / QUIZ_QUESTIONS.length) * 100}%`,
              }}
            />
          </div>
        )}

        {/* Modal Body */}
        <div className="p-6 sm:p-8 overflow-y-auto">
          {isFinished ? (
            <div className="py-4">
              <p className="text-xs font-medium text-[#525C58] mb-2">
                測驗完成 · 結果總覽
              </p>
              <div className="flex items-baseline gap-2 mb-4">
                <span className="font-mono text-4xl font-medium tabular-nums text-[#14533C]">
                  {score}
                </span>
                <span className="font-mono text-lg tabular-nums text-[#525C58]">
                  / {QUIZ_QUESTIONS.length} 題答對
                </span>
              </div>
              <h3 className="font-serif text-2xl font-semibold text-[#161B19] mb-3">
                {summary.title}
              </h3>
              <p className="text-sm sm:text-base leading-[1.8] text-[#525C58] mb-8">
                {summary.message}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-6 border-t border-[#E6E4DE]">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="min-h-[46px] inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#14533C] text-white rounded-lg hover:bg-[#0F3F2D] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>重新再測一次</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[46px] px-5 py-2.5 text-sm font-medium text-[#161B19] bg-white border border-[#E6E4DE] rounded-lg hover:bg-[#F3F2EE] transition-colors whitespace-nowrap cursor-pointer"
                >
                  回到衛教手札
                </button>
              </div>
            </div>
          ) : (
            <div>
              <p className="text-xs font-medium text-[#525C58] mb-3">
                第 {currentIndex + 1} 題 · {currentQuestion.category}
              </p>
              <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#161B19] leading-[1.4] mb-6">
                {currentQuestion.question}
              </h3>

              <div className="space-y-3">
                {currentQuestion.options.map((option) => {
                  const isAnswered = selectedOptionId !== null;
                  const isSelected = selectedOptionId === option.id;

                  let stateStyle =
                    'bg-white border-[#E6E4DE] text-[#161B19] hover:border-[#14533C] hover:bg-[#FAF9F6]';
                  if (isAnswered) {
                    if (option.isCorrect) {
                      stateStyle =
                        'bg-[#EDF5F1] border-[#14533C] text-[#14533C]';
                    } else if (isSelected && !option.isCorrect) {
                      stateStyle =
                        'bg-[#FEF2F2] border-[#991B1B] text-[#991B1B]';
                    } else {
                      stateStyle =
                        'bg-white/60 border-[#E6E4DE] text-[#78827E]';
                    }
                  }

                  return (
                    <button
                      key={option.id}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelect(option.id, option.isCorrect)}
                      className={`w-full text-left px-5 py-4 border rounded-lg transition-colors flex items-center justify-between gap-4 ${stateStyle} ${
                        isAnswered ? 'cursor-default' : 'cursor-pointer'
                      }`}
                    >
                      <span className="text-sm sm:text-base font-medium leading-snug">
                        {option.label}
                      </span>
                      {isAnswered && option.isCorrect && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold shrink-0">
                          <CheckCircle2
                            className="w-4 h-4"
                            aria-hidden="true"
                          />
                          <span>正確答案</span>
                        </span>
                      )}
                      {isAnswered && isSelected && !option.isCorrect && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold shrink-0">
                          <XCircle className="w-4 h-4" aria-hidden="true" />
                          <span>你的選擇</span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedOption && (
                <div className="mt-6 p-5 bg-white border border-[#E6E4DE] rounded-lg">
                  <p className="text-xs font-semibold text-[#14533C] mb-1.5">
                    {selectedOption.isCorrect
                      ? '答對了 · 藥師解析'
                      : '再確認一下 · 藥師解析'}
                  </p>
                  <p className="text-sm leading-[1.8] text-[#2D3532]">
                    {currentQuestion.explanation}
                  </p>

                  <div className="mt-5 flex justify-end">
                    <button
                      type="button"
                      onClick={handleNext}
                      className="min-h-[46px] inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#14533C] text-white rounded-lg hover:bg-[#0F3F2D] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <span>
                        {currentIndex + 1 < QUIZ_QUESTIONS.length
                          ? '前往下一題'
                          : '查看測驗結果'}
                      </span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
