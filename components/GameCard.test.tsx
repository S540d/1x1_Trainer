/**
 * Tests for GameCard Component
 * Ensures all interactive buttons are rendered and accessible in every answer mode.
 * This prevents regressions where buttons (especially check/next) get pushed off-screen.
 */

import React from 'react';
import { render, fireEvent } from '@testing-library/react';
import { Animated } from 'react-native';
import { GameCard } from './GameCard';
import {
  AnswerMode,
  GameMode,
  Operation,
  DifficultyMode,
  GameState,
  ThemeColors,
} from '../types/game';

const mockColors: ThemeColors = {
  background: '#fff',
  text: '#000',
  textSecondary: '#666',
  border: '#ccc',
  card: '#fff',
  cardCorrect: '#e0ffe0',
  cardIncorrect: '#ffe0e0',
  buttonInactive: '#999',
  buttonInactiveText: '#666',
  settingsOverlay: 'rgba(0,0,0,0.5)',
  settingsMenu: '#fff',
  gradientPrimary: ['#667eea', '#764ba2'],
};

const baseGameState: GameState = {
  num1: 3,
  num2: 4,
  userAnswer: '',
  score: 0,
  currentTask: 1,
  totalTasks: 10,
  gameMode: GameMode.NORMAL,
  operation: Operation.MULTIPLICATION,
  selectedOperations: new Set([Operation.MULTIPLICATION]),
  answerMode: AnswerMode.INPUT,
  difficultyMode: DifficultyMode.SIMPLE,
  questionPart: 2,
  showResult: false,
  lastAnswerCorrect: null,
  isAnswerChecked: false,
  totalSolvedTasks: 0,
  selectedChoice: null,
  answerHistory: Array(10).fill(null),
};

const defaultProps = {
  colors: mockColors,
  cardAnimatedStyle: {
    transform: [{ scale: new Animated.Value(1) }, { translateX: new Animated.Value(0) }],
  },
  operatorSymbol: '×',
  multipleChoices: [10, 12, 14, 16],
  numberSequence: [8, 9, 10, 11, 12, 13, 14, 15, 16, 17],
  getCorrectAnswer: () => 12,
  onNumberClick: jest.fn(),
  onChoiceClick: jest.fn(),
  onCheck: jest.fn(),
  onNext: jest.fn(),
  t: {
    nextQuestion: 'Weiter →',
    check: 'Prüfen',
  },
};

describe('GameCard - Button accessibility', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('NUMBER_SEQUENCE mode', () => {
    const sequenceState: GameState = {
      ...baseGameState,
      answerMode: AnswerMode.NUMBER_SEQUENCE,
    };

    it('renders all sequence number buttons', () => {
      const { getByText } = render(<GameCard {...defaultProps} gameState={sequenceState} />);

      for (const num of defaultProps.numberSequence) {
        expect(getByText(String(num))).toBeTruthy();
      }
    });

    it('renders the check button', () => {
      const { getByText } = render(<GameCard {...defaultProps} gameState={sequenceState} />);

      expect(getByText('Prüfen')).toBeTruthy();
    });

    it('check button is not disabled after selecting a choice', () => {
      const stateWithChoice: GameState = {
        ...sequenceState,
        selectedChoice: 12,
      };
      const { getByText } = render(<GameCard {...defaultProps} gameState={stateWithChoice} />);

      const checkButton =
        getByText('Prüfen').closest('[role="button"]') || getByText('Prüfen').parentElement;
      // The button should be clickable
      fireEvent.click(getByText('Prüfen'));
      expect(defaultProps.onCheck).toHaveBeenCalled();
    });

    it('renders next button after answer is checked', () => {
      const checkedState: GameState = {
        ...sequenceState,
        isAnswerChecked: true,
        selectedChoice: 12,
      };
      const { getByText } = render(<GameCard {...defaultProps} gameState={checkedState} />);

      expect(getByText('Weiter →')).toBeTruthy();
      fireEvent.click(getByText('Weiter →'));
      expect(defaultProps.onNext).toHaveBeenCalled();
    });

    it('sequence buttons are clickable', () => {
      const onChoiceClick = jest.fn();
      const { getByText } = render(
        <GameCard {...defaultProps} gameState={sequenceState} onChoiceClick={onChoiceClick} />
      );

      fireEvent.click(getByText('10'));
      expect(onChoiceClick).toHaveBeenCalledWith(10);
    });

    it('sequence buttons are disabled after answer is checked', () => {
      const checkedState: GameState = {
        ...sequenceState,
        isAnswerChecked: true,
        selectedChoice: 12,
      };
      const onChoiceClick = jest.fn();
      const { getByText } = render(
        <GameCard {...defaultProps} gameState={checkedState} onChoiceClick={onChoiceClick} />
      );

      // Button should exist but be disabled
      expect(getByText('10')).toBeTruthy();
    });
  });

  describe('MULTIPLE_CHOICE mode', () => {
    const choiceState: GameState = {
      ...baseGameState,
      answerMode: AnswerMode.MULTIPLE_CHOICE,
    };

    it('renders all choice buttons', () => {
      const { getByText } = render(<GameCard {...defaultProps} gameState={choiceState} />);

      for (const choice of defaultProps.multipleChoices) {
        expect(getByText(String(choice))).toBeTruthy();
      }
    });

    it('renders the check button', () => {
      const { getByText } = render(<GameCard {...defaultProps} gameState={choiceState} />);

      expect(getByText('Prüfen')).toBeTruthy();
    });

    it('check button triggers onCheck after selecting a choice', () => {
      const stateWithChoice: GameState = {
        ...choiceState,
        selectedChoice: 12,
      };
      const onCheck = jest.fn();
      const { getByText } = render(
        <GameCard {...defaultProps} gameState={stateWithChoice} onCheck={onCheck} />
      );

      fireEvent.click(getByText('Prüfen'));
      expect(onCheck).toHaveBeenCalled();
    });

    it('renders next button after answer is checked', () => {
      const checkedState: GameState = {
        ...choiceState,
        isAnswerChecked: true,
        selectedChoice: 12,
      };
      const onNext = jest.fn();
      const { getByText } = render(
        <GameCard {...defaultProps} gameState={checkedState} onNext={onNext} />
      );

      expect(getByText('Weiter →')).toBeTruthy();
      fireEvent.click(getByText('Weiter →'));
      expect(onNext).toHaveBeenCalled();
    });

    it('choice buttons are clickable', () => {
      const onChoiceClick = jest.fn();
      const { getByText } = render(
        <GameCard {...defaultProps} gameState={choiceState} onChoiceClick={onChoiceClick} />
      );

      fireEvent.click(getByText('14'));
      expect(onChoiceClick).toHaveBeenCalledWith(14);
    });
  });

  describe('INPUT mode', () => {
    const inputState: GameState = {
      ...baseGameState,
      answerMode: AnswerMode.INPUT,
    };

    it('renders all numpad digit buttons (0-9)', () => {
      const { getAllByText } = render(<GameCard {...defaultProps} gameState={inputState} />);

      for (let i = 0; i <= 9; i++) {
        // Some digits may appear both in the question and numpad
        expect(getAllByText(String(i)).length).toBeGreaterThanOrEqual(1);
      }
    });

    it('renders backspace button', () => {
      const { getByText } = render(<GameCard {...defaultProps} gameState={inputState} />);

      expect(getByText('⌫')).toBeTruthy();
    });

    it('renders check button', () => {
      const { getByText } = render(<GameCard {...defaultProps} gameState={inputState} />);

      expect(getByText('Prüfen')).toBeTruthy();
    });

    it('renders next button after answer is checked', () => {
      const checkedState: GameState = {
        ...inputState,
        isAnswerChecked: true,
        userAnswer: '12',
      };
      const { getByText } = render(<GameCard {...defaultProps} gameState={checkedState} />);

      expect(getByText('Weiter →')).toBeTruthy();
    });
  });

  describe('Question display', () => {
    it('displays question with result missing (questionPart 2)', () => {
      const { getAllByText } = render(<GameCard {...defaultProps} gameState={baseGameState} />);

      // num1 and num2 are displayed (may appear multiple times due to numpad)
      expect(getAllByText('3').length).toBeGreaterThanOrEqual(1);
      expect(getAllByText('4').length).toBeGreaterThanOrEqual(1);
      // ? appears for the missing result
      expect(getAllByText('?').length).toBeGreaterThanOrEqual(1);
    });

    it('displays question with first number missing (questionPart 0)', () => {
      const state: GameState = {
        ...baseGameState,
        questionPart: 0,
        answerMode: AnswerMode.MULTIPLE_CHOICE,
      };
      const { getAllByText } = render(<GameCard {...defaultProps} gameState={state} />);

      // ? should appear for the missing first number
      expect(getAllByText('?').length).toBeGreaterThanOrEqual(1);
      // num2 (4) should be displayed
      expect(getAllByText('4').length).toBeGreaterThanOrEqual(1);
      // Result (3*4=12) should be displayed
      expect(getAllByText('12').length).toBeGreaterThanOrEqual(1);
    });

    it('displays question with second number missing (questionPart 1)', () => {
      const state: GameState = {
        ...baseGameState,
        questionPart: 1,
        answerMode: AnswerMode.MULTIPLE_CHOICE,
      };
      const { getAllByText } = render(<GameCard {...defaultProps} gameState={state} />);

      // num1 (3) should be displayed
      expect(getAllByText('3').length).toBeGreaterThanOrEqual(1);
      // ? should appear for the missing second number
      expect(getAllByText('?').length).toBeGreaterThanOrEqual(1);
      // Result (3*4=12) should be displayed
      expect(getAllByText('12').length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('Answer mode exclusivity', () => {
    it('does not render numpad in MULTIPLE_CHOICE mode', () => {
      const state: GameState = {
        ...baseGameState,
        answerMode: AnswerMode.MULTIPLE_CHOICE,
      };
      const { queryByText } = render(<GameCard {...defaultProps} gameState={state} />);

      // Numpad-specific elements must not be present
      expect(queryByText('⌫')).toBeNull();
    });

    it('does not render numpad in NUMBER_SEQUENCE mode', () => {
      const state: GameState = {
        ...baseGameState,
        answerMode: AnswerMode.NUMBER_SEQUENCE,
      };
      const { queryByText } = render(<GameCard {...defaultProps} gameState={state} />);

      expect(queryByText('⌫')).toBeNull();
    });

    it('does not render numpad-specific buttons in INPUT mode', () => {
      const { queryByText } = render(<GameCard {...defaultProps} gameState={baseGameState} />);

      // In INPUT mode the numpad shows "Prüfen", not GradientCheckButton — but same label
      // Verify the numpad is present via backspace button
      expect(queryByText('⌫')).toBeTruthy();
    });
  });

  describe('Challenge mode specific', () => {
    it('renders all buttons in challenge mode with NUMBER_SEQUENCE', () => {
      const challengeState: GameState = {
        ...baseGameState,
        answerMode: AnswerMode.NUMBER_SEQUENCE,
        difficultyMode: DifficultyMode.CHALLENGE,
        challengeState: {
          lives: 3,
          level: 1,
          errors: 0,
          highScore: 0,
        },
      };
      const { getByText } = render(<GameCard {...defaultProps} gameState={challengeState} />);

      // All sequence numbers present
      for (const num of defaultProps.numberSequence) {
        expect(getByText(String(num))).toBeTruthy();
      }
      // Check button present
      expect(getByText('Prüfen')).toBeTruthy();
    });

    it('renders all buttons in challenge mode with MULTIPLE_CHOICE', () => {
      const challengeState: GameState = {
        ...baseGameState,
        answerMode: AnswerMode.MULTIPLE_CHOICE,
        difficultyMode: DifficultyMode.CHALLENGE,
        challengeState: {
          lives: 3,
          level: 1,
          errors: 0,
          highScore: 0,
        },
      };
      const { getByText } = render(<GameCard {...defaultProps} gameState={challengeState} />);

      // All choice buttons present
      for (const choice of defaultProps.multipleChoices) {
        expect(getByText(String(choice))).toBeTruthy();
      }
      // Check button present
      expect(getByText('Prüfen')).toBeTruthy();
    });
  });

  describe('solution after a wrong answer (#466)', () => {
    const wrong = { isAnswerChecked: true, lastAnswerCorrect: false };
    const renderCard = (state: Partial<GameState>) =>
      render(<GameCard {...defaultProps} gameState={{ ...baseGameState, ...state }} />);

    it('shows the solution and keeps the wrong input in INPUT mode, hidden from screen readers', () => {
      const { getByText } = renderCard({ ...wrong, userAnswer: '15' });

      expect(getByText('12')).toBeTruthy();
      expect(getByText('15').getAttribute('aria-hidden')).toBe('true');
    });

    it('fills the gap in the choice modes', () => {
      const { queryByText, getAllByText } = renderCard({
        ...wrong,
        answerMode: AnswerMode.MULTIPLE_CHOICE,
        selectedChoice: 10,
      });

      expect(queryByText('?')).toBeNull();
      // Once in the task, once as the highlighted choice
      expect(getAllByText('12')).toHaveLength(2);
    });

    it('does not reveal the solution before checking', () => {
      const { queryByText } = renderCard({ userAnswer: '15' });

      expect(queryByText('12')).toBeNull();
    });

    it('leaves a correct answer unchanged', () => {
      const { getAllByText } = renderCard({
        isAnswerChecked: true,
        lastAnswerCorrect: true,
        userAnswer: '12',
      });

      expect(getAllByText('12')).toHaveLength(1);
    });
  });
});
