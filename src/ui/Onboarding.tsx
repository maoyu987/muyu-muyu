import { Leaf, GraduationCap } from "lucide-react";
import type { DeckId } from "../domain/types";
import { ONBOARDING_IMAGE } from "./materialAssets";

interface OnboardingProps {
  onStart: (deckId: DeckId) => void;
}

export function Onboarding({ onStart }: OnboardingProps) {
  return (
    <main className="onboarding">
      <div className="paper-noise" aria-hidden="true" />
      <header className="onboarding-copy">
        <p className="eyebrow">选一个主题，开始敲</p>
        <h1>木鱼木语</h1>
      </header>
      <div className="onboarding-art" aria-hidden="true">
        <img src={ONBOARDING_IMAGE} alt="" />
        <span className="onboarding-ring" />
      </div>
      <section className="deck-chooser" aria-label="选择词条主题">
        <button type="button" onClick={() => onStart("calm")} className="deck-button calm">
          <Leaf size={20} aria-hidden="true" />
          <span>
            <strong>开始静心</strong>
            <small>慢一点，也很好</small>
          </span>
        </button>
        <button type="button" onClick={() => onStart("exam")} className="deck-button exam">
          <GraduationCap size={20} aria-hidden="true" />
          <span>
            <strong>开始考试加油</strong>
            <small>稳住，一题一题来</small>
          </span>
        </button>
      </section>
    </main>
  );
}
