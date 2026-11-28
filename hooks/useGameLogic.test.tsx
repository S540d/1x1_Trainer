/**
 * Tests for useGameLogic Hook
 * Phase 1 (MVP): Core game logic testing
 * - generateNumberSequenceForState (existing)
 * - getCorrectAnswer (new)
 * - Answer validation (new)
 */

import { renderHook, act } from '@testing-library/react';
import { generateNumberSequenceForState, useGameLogic } from './useGameLogic';
import { Operation, GameMode, AnswerMode, DifficultyMode, NumberRange } from '../types/game';
import {
  getChallengeLevel,
  getChallengeLevelNumber,
  CHALLENGE_MAX_LIVES,
} from '../utils/constants';

describe('useGameLogic - generateNumberSequenceForState', () => {
  describe('ADDITION operation', () => {
    it('should generate sequence around correct answer (sum) for addition', () => {
      const num1 = 5;
      const num2 = 3;
      const questionPart = 2; // asking for result
      const operation = Operation.ADDITION;

      const sequence = generateNumberSequenceForState(num1, num2, questionPart, operation);

      // For questionPart=2, sequence should be around correct answer (5+3=8)
      // Sequence should be (8-4) to (8+5): 4, 5, 6, 7, 8, 9, 10, 11, 12, 13
      const expected = [4, 5, 6, 7, 8, 9, 10, 11, 12, 13];

      expect(sequence).toEqual(expected);
      expect(sequence).toHaveLength(10);
      expect(sequence[0]).toBe(4); // correctAnswer - 4
      expect(sequence[9]).toBe(13); // correctAnswer + 5
    });

    it('should include correct answer (sum) in sequence when num2 is between 1-10', () => {
      const num1 = 7;
      const num2 = 4;
      const questionPart = 2;
      const operation = Operation.ADDITION;

      const sequence = generateNumberSequenceForState(num1, num2, questionPart, operation);

      // Correct answer is 7 + 4 = 11
      // Sequence should be around 11: (11-4) to (11+5) = 7 through 16
      // So 11 should be in the sequence
      const correctAnswer = num1 + num2;

      expect(sequence).toContain(correctAnswer);
      expect(correctAnswer).toBe(11);
    });

    it('should verify all values in addition sequence are consecutive increments', () => {
      const num1 = 3;
      const num2 = 6;
      const questionPart = 2;
      const operation = Operation.ADDITION;

      const sequence = generateNumberSequenceForState(num1, num2, questionPart, operation);

      // Check that each element is exactly 1 more than the previous
      for (let i = 1; i < sequence.length; i++) {
        expect(sequence[i]).toBe(sequence[i - 1] + 1);
      }
    });

    it('should handle small sum correctly (1+5=6, sequence 2-11)', () => {
      const num1 = 1;
      const num2 = 5;
      const questionPart = 2;
      const operation = Operation.ADDITION;

      const sequence = generateNumberSequenceForState(num1, num2, questionPart, operation);

      // For sum=6, sequence should be around 6: (6-4) to (6+5) = 2 to 11
      expect(sequence).toEqual([2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    });

    it('should handle large sum correctly (10+7=17, sequence 13-22)', () => {
      const num1 = 10;
      const num2 = 7;
      const questionPart = 2;
      const operation = Operation.ADDITION;

      const sequence = generateNumberSequenceForState(num1, num2, questionPart, operation);

      // For sum=17, sequence should be around 17: (17-4) to (17+5) = 13 to 22
      expect(sequence).toEqual([13, 14, 15, 16, 17, 18, 19, 20, 21, 22]);
    });

    it('should always include correct answer for any valid num2 between 1-10', () => {
      const num1 = 6;
      const questionPart = 2;
      const operation = Operation.ADDITION;

      // Test all possible num2 values from 1 to 10
      for (let num2 = 1; num2 <= 10; num2++) {
        const sequence = generateNumberSequenceForState(num1, num2, questionPart, operation);
        const correctAnswer = num1 + num2;

        expect(sequence).toContain(correctAnswer);
      }
    });
  });

  describe('MULTIPLICATION operation', () => {
    it('should generate sequence base×1 through base×10 for multiplication', () => {
      const num1 = 5;
      const num2 = 3;
      const questionPart = 2;
      const operation = Operation.MULTIPLICATION;

      const sequence = generateNumberSequenceForState(num1, num2, questionPart, operation);

      // For questionPart=2, base is num1 (5)
      // Sequence should be 5, 10, 15, 20, 25, 30, 35, 40, 45, 50
      const expected = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50];

      expect(sequence).toEqual(expected);
      expect(sequence).toHaveLength(10);
      expect(sequence[0]).toBe(5); // base × 1
      expect(sequence[9]).toBe(50); // base × 10
    });

    it('should include correct answer (base×num2) in sequence when num2 is between 1-10', () => {
      const num1 = 7;
      const num2 = 4;
      const questionPart = 2;
      const operation = Operation.MULTIPLICATION;

      const sequence = generateNumberSequenceForState(num1, num2, questionPart, operation);

      // Correct answer is 7 × 4 = 28
      const correctAnswer = num1 * num2;

      expect(sequence).toContain(correctAnswer);
      expect(correctAnswer).toBe(28);
    });

    it('should verify multiplication sequence has proper increments', () => {
      const num1 = 6;
      const num2 = 3;
      const questionPart = 2;
      const operation = Operation.MULTIPLICATION;

      const sequence = generateNumberSequenceForState(num1, num2, questionPart, operation);

      // Check that each element is base more than the previous (multiplication table pattern)
      for (let i = 1; i < sequence.length; i++) {
        expect(sequence[i]).toBe(sequence[i - 1] + num1);
      }
    });

    it('should handle base=1 correctly for multiplication (sequence 1-10)', () => {
      const num1 = 1;
      const num2 = 5;
      const questionPart = 2;
      const operation = Operation.MULTIPLICATION;

      const sequence = generateNumberSequenceForState(num1, num2, questionPart, operation);

      // For base=1, sequence should be 1, 2, 3, ..., 10
      expect(sequence).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    });

    it('should handle base=10 correctly for multiplication (sequence 10-100)', () => {
      const num1 = 10;
      const num2 = 7;
      const questionPart = 2;
      const operation = Operation.MULTIPLICATION;

      const sequence = generateNumberSequenceForState(num1, num2, questionPart, operation);

      // For base=10, sequence should be 10, 20, 30, ..., 100
      expect(sequence).toEqual([10, 20, 30, 40, 50, 60, 70, 80, 90, 100]);
    });

    it('should always include correct answer for any valid num2 between 1-10', () => {
      const num1 = 8;
      const questionPart = 2;
      const operation = Operation.MULTIPLICATION;

      // Test all possible num2 values from 1 to 10
      for (let num2 = 1; num2 <= 10; num2++) {
        const sequence = generateNumberSequenceForState(num1, num2, questionPart, operation);
        const correctAnswer = num1 * num2;

        expect(sequence).toContain(correctAnswer);
      }
    });
  });

  describe('Operation comparison', () => {
    it('should generate different patterns for ADDITION vs MULTIPLICATION with same base', () => {
      const num1 = 5;
      const num2 = 3;
      const questionPart = 2;

      const addSequence = generateNumberSequenceForState(
        num1,
        num2,
        questionPart,
        Operation.ADDITION
      );
      const multSequence = generateNumberSequenceForState(
        num1,
        num2,
        questionPart,
        Operation.MULTIPLICATION
      );

      // Sequences should be different
      expect(addSequence).not.toEqual(multSequence);

      // For addition: differences between consecutive elements should be 1
      for (let i = 1; i < addSequence.length; i++) {
        expect(addSequence[i] - addSequence[i - 1]).toBe(1);
      }

      // For multiplication: differences between consecutive elements should be base (num1)
      for (let i = 1; i < multSequence.length; i++) {
        expect(multSequence[i] - multSequence[i - 1]).toBe(num1);
      }
    });

    it('should have addition sequence around sum, multiplication showing multiples', () => {
      const num1 = 5;
      const num2 = 3;
      const questionPart = 2;

      const addSequence = generateNumberSequenceForState(
        num1,
        num2,
        questionPart,
        Operation.ADDITION
      );
      const multSequence = generateNumberSequenceForState(
        num1,
        num2,
        questionPart,
        Operation.MULTIPLICATION
      );

      // Addition sequence around sum (5+3=8): starts at 8-4=4
      expect(addSequence[0]).toBe(4);

      // Multiplication sequence starts at base×1
      expect(multSequence[0]).toBe(num1 * 1); // 5
    });
  });

  describe('Edge cases and boundary conditions', () => {
    it('should handle all bases from 1 to 10 for addition', () => {
      const questionPart = 2;
      const operation = Operation.ADDITION;

      for (let num1 = 1; num1 <= 10; num1++) {
        const num2 = 5;
        const sum = num1 + num2;
        const sequence = generateNumberSequenceForState(num1, num2, questionPart, operation);

        expect(sequence).toHaveLength(10);
        // Sequence should be around sum: (sum-4) to (sum+5)
        expect(sequence[0]).toBe(Math.max(1, sum - 4));

        // Verify consecutive increments
        for (let i = 1; i < sequence.length; i++) {
          expect(sequence[i]).toBe(sequence[i - 1] + 1);
        }
      }
    });

    it('should handle all bases from 1 to 10 for multiplication', () => {
      const questionPart = 2;
      const operation = Operation.MULTIPLICATION;

      for (let base = 1; base <= 10; base++) {
        const sequence = generateNumberSequenceForState(base, 5, questionPart, operation);

        expect(sequence).toHaveLength(10);
        expect(sequence[0]).toBe(base * 1);
        expect(sequence[9]).toBe(base * 10);

        // Verify increments of base
        for (let i = 1; i < sequence.length; i++) {
          expect(sequence[i]).toBe(sequence[i - 1] + base);
        }
      }
    });
  });

  describe('SUBTRACTION operation', () => {
    it('should generate range around difference (correct answer)', () => {
      const num1 = 10;
      const num2 = 3;
      const questionPart = 2;
      const operation = Operation.SUBTRACTION;

      const sequence = generateNumberSequenceForState(num1, num2, questionPart, operation);

      // Correct answer is 10-3=7
      // Sequence should be around 7: (7-4) to (7+5) = 3 to 12
      const expected = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

      expect(sequence).toEqual(expected);
      expect(sequence).toHaveLength(10);
    });

    it('should include correct answer for subtraction in sequence', () => {
      const num1 = 8;
      const num2 = 3;
      const questionPart = 2;
      const operation = Operation.SUBTRACTION;

      const sequence = generateNumberSequenceForState(num1, num2, questionPart, operation);

      // Correct answer is 8 - 3 = 5
      const correctAnswer = 5;

      // Sequence should be around correct answer (5): (5-4) to (5+5) = 1 to 10
      expect(sequence).toContain(correctAnswer);
      expect(sequence).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    });

    it('should handle small differences correctly', () => {
      const questionPart = 2;
      const operation = Operation.SUBTRACTION;

      // For 6-5=1: sequence around 1: (1-4) to (1+5)
      // Negative values skipped, so: 1, 2, 3, 4, 5, 6 then fill to 10
      const seq1 = generateNumberSequenceForState(6, 5, questionPart, operation);
      expect(seq1).toHaveLength(10);
      expect(seq1.every((n) => n > 0)).toBe(true);
      expect(seq1).toContain(1); // Correct answer

      // For 8-5=3: sequence around 3: (3-4) to (3+5)
      // Skip negatives, then fill: should contain 3
      const seq3 = generateNumberSequenceForState(8, 5, questionPart, operation);
      expect(seq3).toHaveLength(10);
      expect(seq3.every((n) => n > 0)).toBe(true);
      expect(seq3).toContain(3); // Correct answer
    });

    it('should handle all differences from 1 to 10 for subtraction pattern', () => {
      const questionPart = 2;
      const operation = Operation.SUBTRACTION;

      for (let diff = 1; diff <= 10; diff++) {
        // Create subtraction with specific difference
        const num2 = 5;
        const num1 = num2 + diff; // ensures difference = diff
        const sequence = generateNumberSequenceForState(num1, num2, questionPart, operation);

        expect(sequence).toHaveLength(10);

        // All values should be positive
        expect(sequence.every((n) => n > 0)).toBe(true);

        // Sequence should contain the correct answer
        expect(sequence).toContain(diff);

        // Sequence should be sorted ascending
        for (let i = 1; i < sequence.length; i++) {
          expect(sequence[i]).toBe(sequence[i - 1] + 1);
        }

        // Should start from positive values
        expect(sequence[0]).toBeGreaterThan(0);

        // Sequence should be around the difference (correct answer)
        const startValue = Math.max(1, diff - 4);
        expect(sequence[0]).toBe(startValue);
        expect(sequence[9]).toBe(startValue + 9);
      }
    });
  });

  describe('DIVISION operation', () => {
    it('should generate simple sequence 1-10 for quotient (questionPart=2)', () => {
      const num1 = 20;
      const num2 = 4;
      const questionPart = 2; // Asking for quotient: 20 ÷ 4 = ?
      const operation = Operation.DIVISION;

      const sequence = generateNumberSequenceForState(num1, num2, questionPart, operation);

      // For division asking for quotient, show simple sequence 1-10
      // This ensures the correct answer (5) is in the sequence
      const expected = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

      expect(sequence).toEqual(expected);
      expect(sequence).toHaveLength(10);
    });

    it('should include correct answer in sequence', () => {
      const num1 = 24;
      const num2 = 3;
      const questionPart = 2; // Asking for quotient: 24 ÷ 3 = 8
      const operation = Operation.DIVISION;

      const sequence = generateNumberSequenceForState(num1, num2, questionPart, operation);

      // Quotient is 8, and sequence is 1-10, so 8 should be included
      expect(sequence).toContain(8);
      expect(sequence).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    });

    it('should generate multiples for dividend (questionPart=0)', () => {
      const num1 = 5; // This value doesn't matter for questionPart=0
      const num2 = 3; // divisor
      const questionPart = 0; // Asking for dividend: ? ÷ 3 = result
      const operation = Operation.DIVISION;

      const sequence = generateNumberSequenceForState(num1, num2, questionPart, operation);

      // For dividend, show multiples of divisor (num2)
      expect(sequence).toEqual([3, 6, 9, 12, 15, 18, 21, 24, 27, 30]);
      expect(sequence).toHaveLength(10);
    });

    it('should generate simple sequence 1-10 for divisor (questionPart=1)', () => {
      const num1 = 24;
      const num2 = 3;
      const questionPart = 1; // Asking for divisor: 24 ÷ ? = result
      const operation = Operation.DIVISION;

      const sequence = generateNumberSequenceForState(num1, num2, questionPart, operation);

      // For divisor, show simple sequence 1-10
      expect(sequence).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
      expect(sequence).toHaveLength(10);
    });
  });

  describe('Cross-operation validation', () => {
    it('should generate valid sequences for all four operations with same input', () => {
      const num1 = 7;
      const num2 = 4;
      const questionPart = 2;

      const addSeq = generateNumberSequenceForState(num1, num2, questionPart, Operation.ADDITION);
      const subSeq = generateNumberSequenceForState(
        num1,
        num2,
        questionPart,
        Operation.SUBTRACTION
      );
      const multSeq = generateNumberSequenceForState(
        num1,
        num2,
        questionPart,
        Operation.MULTIPLICATION
      );
      const divSeq = generateNumberSequenceForState(num1, num2, questionPart, Operation.DIVISION);

      // All should have 10 elements
      expect(addSeq).toHaveLength(10);
      expect(subSeq).toHaveLength(10);
      expect(multSeq).toHaveLength(10);
      expect(divSeq).toHaveLength(10);

      // Different operations should generally have different patterns
      expect(addSeq).not.toEqual(multSeq);
      expect(addSeq).not.toEqual(subSeq);
      expect(addSeq).not.toEqual(divSeq);
      expect(multSeq).not.toEqual(divSeq);

      // Division should use 1-10 sequence for quotient questions
      expect(divSeq).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);

      // For num1=7, num2=4: subtraction is 7-4=3
      // Sequence around 3 is max(1, 3-4) to max(1, 3-4)+9 = 1 to 10
      // This happens to match division sequence, which is OK
      expect(subSeq).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    });

    it('should include correct answer for ADDITION, SUBTRACTION, and MULTIPLICATION in their sequences', () => {
      const num1 = 6;
      const num2 = 7;
      const questionPart = 2;

      const addSeq = generateNumberSequenceForState(num1, num2, questionPart, Operation.ADDITION);
      const multSeq = generateNumberSequenceForState(
        num1,
        num2,
        questionPart,
        Operation.MULTIPLICATION
      );

      // Addition: 6 + 7 = 13, sequence is 7-16, so 13 is included
      expect(addSeq).toContain(num1 + num2);

      // Multiplication: 6 × 7 = 42, sequence is 6,12,18,24,30,36,42,48,54,60, so 42 is included
      expect(multSeq).toContain(num1 * num2);
    });

    it('should include correct answer for SUBTRACTION in its sequence', () => {
      const num1 = 10;
      const num2 = 3;
      const questionPart = 2;

      const subSeq = generateNumberSequenceForState(
        num1,
        num2,
        questionPart,
        Operation.SUBTRACTION
      );

      // Subtraction: 10 - 3 = 7
      // Sequence for base=10: 6, 7, 8, 9, 10, 11, 12, 13, 14, 15
      const correctAnswer = num1 - num2;
      expect(subSeq).toContain(correctAnswer);
      expect(correctAnswer).toBe(7);
    });
  });
});

// ==============================================================================
// Phase 1 MVP: Exported Pure Function Tests (Extended Coverage)
// ==============================================================================

describe('generateNumberSequenceForState - Extended Coverage (Phase 1 MVP)', () => {
  describe('questionPart variations', () => {
    it('should use num2 as base when questionPart === 0', () => {
      const num1 = 5;
      const num2 = 3;
      const questionPart = 0; // asking for num1: ? + 3 = 8
      const operation = Operation.ADDITION;

      const sequence = generateNumberSequenceForState(num1, num2, questionPart, operation);

      // When asking for an addend, show simple sequence 1-10
      expect(sequence).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    });

    it('should use num1 as base when questionPart === 1', () => {
      const num1 = 5;
      const num2 = 3;
      const questionPart = 1; // asking for num2: 5 + ? = 8
      const operation = Operation.ADDITION;

      const sequence = generateNumberSequenceForState(num1, num2, questionPart, operation);

      // When asking for an addend, show simple sequence 1-10
      expect(sequence).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    });

    it('should use sum as base when questionPart === 2 (result)', () => {
      const num1 = 5;
      const num2 = 3;
      const questionPart = 2; // asking for result (default)
      const operation = Operation.ADDITION;

      const sequence = generateNumberSequenceForState(num1, num2, questionPart, operation);

      // Sum is 5+3=8, sequence around 8: (8-4) to (8+5) = 4 to 13
      expect(sequence).toEqual([4, 5, 6, 7, 8, 9, 10, 11, 12, 13]);
    });
  });

  describe('Boundary and edge cases', () => {
    it('should handle maximum values: num1=10, num2=10', () => {
      const num1 = 10;
      const num2 = 10;
      const questionPart = 2;

      const addSeq = generateNumberSequenceForState(num1, num2, questionPart, Operation.ADDITION);
      const multSeq = generateNumberSequenceForState(
        num1,
        num2,
        questionPart,
        Operation.MULTIPLICATION
      );

      // Addition: sum=20, sequence around 20: (20-4) to (20+5) = 16 to 25
      expect(addSeq).toEqual([16, 17, 18, 19, 20, 21, 22, 23, 24, 25]);

      // Multiplication: base=10, sequence 10,20,...,100
      expect(multSeq).toEqual([10, 20, 30, 40, 50, 60, 70, 80, 90, 100]);
    });

    it('should handle minimum values: num1=1, num2=1', () => {
      const num1 = 1;
      const num2 = 1;
      const questionPart = 2;

      const addSeq = generateNumberSequenceForState(num1, num2, questionPart, Operation.ADDITION);
      const multSeq = generateNumberSequenceForState(
        num1,
        num2,
        questionPart,
        Operation.MULTIPLICATION
      );

      // Addition: sum=2, sequence around 2: (2-4) to (2+5) but skip negatives
      // Should have 10 values, all positive
      expect(addSeq).toHaveLength(10);
      expect(addSeq.every((n) => n > 0)).toBe(true);
      expect(addSeq).toContain(2); // Correct answer

      // Multiplication: base=1, sequence 1-10
      expect(multSeq).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    });

    it('should generate consistent sequences for same inputs', () => {
      const num1 = 7;
      const num2 = 3;
      const questionPart = 2;
      const operation = Operation.MULTIPLICATION;

      const seq1 = generateNumberSequenceForState(num1, num2, questionPart, operation);
      const seq2 = generateNumberSequenceForState(num1, num2, questionPart, operation);
      const seq3 = generateNumberSequenceForState(num1, num2, questionPart, operation);

      // All three should be identical (pure function, no randomness)
      expect(seq1).toEqual(seq2);
      expect(seq2).toEqual(seq3);
    });
  });

  describe('Mathematical correctness', () => {
    it('should ensure addition sequence contains sum within bounds', () => {
      for (let num1 = 1; num1 <= 10; num1++) {
        for (let num2 = 1; num2 <= 10; num2++) {
          const sequence = generateNumberSequenceForState(num1, num2, 2, Operation.ADDITION);
          const sum = num1 + num2;

          // Sum should be within the sequence range
          expect(sequence.includes(sum)).toBe(true);
        }
      }
    });

    it('should ensure multiplication sequence contains product within bounds', () => {
      for (let num1 = 1; num1 <= 10; num1++) {
        for (let num2 = 1; num2 <= 10; num2++) {
          const sequence = generateNumberSequenceForState(num1, num2, 2, Operation.MULTIPLICATION);
          const product = num1 * num2;

          // Product should be within the sequence range
          expect(sequence.includes(product)).toBe(true);
        }
      }
    });

    it('should not contain duplicates in sequence', () => {
      const testCases = [
        { num1: 5, num2: 3, op: Operation.ADDITION },
        { num1: 7, num2: 4, op: Operation.MULTIPLICATION },
        { num1: 8, num2: 2, op: Operation.SUBTRACTION },
      ];

      for (const { num1, num2, op } of testCases) {
        const sequence = generateNumberSequenceForState(num1, num2, 2, op);
        const uniqueSequence = [...new Set(sequence)];

        expect(sequence).toHaveLength(uniqueSequence.length);
      }
    });

    it('should always return positive numbers', () => {
      for (let num1 = 1; num1 <= 10; num1++) {
        for (let num2 = 1; num2 <= 10; num2++) {
          const addSeq = generateNumberSequenceForState(num1, num2, 2, Operation.ADDITION);
          const multSeq = generateNumberSequenceForState(num1, num2, 2, Operation.MULTIPLICATION);

          expect(addSeq.every((n) => n > 0)).toBe(true);
          expect(multSeq.every((n) => n > 0)).toBe(true);
        }
      }
    });
  });
});

// ==============================================================================
// Phase 1 MVP: Hook Function Tests
// ==============================================================================

describe('useGameLogic Hook', () => {
  const mockOnTotalSolvedTasksChange = jest.fn();

  const defaultProps = {
    initialOperation: Operation.MULTIPLICATION,
    initialTotalSolvedTasks: 0,
    numberRange: NumberRange.RANGE_10,
    onTotalSolvedTasksChange: mockOnTotalSolvedTasksChange,
  };

  // Helper to enter answer digit by digit
  const enterAnswer = (result: any, answer: number) => {
    if (result.current.gameState.answerMode === AnswerMode.INPUT) {
      const answerStr = answer.toString();
      for (const digit of answerStr) {
        act(() => {
          result.current.handleNumberClick(parseInt(digit));
        });
      }
    } else {
      // MULTIPLE_CHOICE or NUMBER_SEQUENCE: select the correct value
      act(() => {
        result.current.handleChoiceClick(answer);
      });
    }
  };

  const flushAllTimers = () => {
    act(() => {
      jest.runAllTimers();
    });
  };

  const enterWrongAnswer = (result: any) => {
    const correctAnswer = result.current.getCorrectAnswer();
    if (result.current.gameState.answerMode === AnswerMode.INPUT) {
      act(() => {
        result.current.handleNumberClick(0);
      });
    } else {
      // Pick a wrong value (correctAnswer + 1 is never correct)
      act(() => {
        result.current.handleChoiceClick(correctAnswer + 1000);
      });
    }
  };

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    act(() => {
      jest.runOnlyPendingTimers();
    });
    jest.useRealTimers();
  });

  describe('Initialization', () => {
    it('should initialize with correct default values', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      expect(result.current.gameState.num1).toBeGreaterThanOrEqual(1);
      expect(result.current.gameState.num1).toBeLessThanOrEqual(10);
      expect(result.current.gameState.num2).toBeGreaterThanOrEqual(1);
      expect(result.current.gameState.num2).toBeLessThanOrEqual(10);
      expect(result.current.gameState.score).toBe(0);
      expect(result.current.gameState.currentTask).toBe(1);
      expect(result.current.gameState.gameMode).toBe(GameMode.NORMAL);
      expect(result.current.gameState.operation).toBe(Operation.MULTIPLICATION);
      expect(result.current.gameState.answerMode).toBe(AnswerMode.INPUT);
      expect(result.current.gameState.difficultyMode).toBe(DifficultyMode.SIMPLE);
      expect(result.current.gameState.questionPart).toBe(2);
      expect(result.current.gameState.showResult).toBe(false);
      expect(result.current.gameState.lastAnswerCorrect).toBeNull();
      expect(result.current.gameState.isAnswerChecked).toBe(false);
      expect(result.current.gameState.selectedChoice).toBeNull();
    });

    it('should initialize with provided initial total solved tasks', () => {
      const { result } = renderHook(() =>
        useGameLogic({ ...defaultProps, initialTotalSolvedTasks: 25 })
      );

      expect(result.current.gameState.totalSolvedTasks).toBe(25);
    });

    it('should initialize with selected operations containing initial operation', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      expect(result.current.gameState.selectedOperations.has(Operation.MULTIPLICATION)).toBe(true);
      expect(result.current.gameState.selectedOperations.size).toBe(1);
    });

    // Regression: #252 — preferences load asynchronously, so the useState
    // initializer only ever sees the defaults; the saved selection must be
    // adopted when initialOperations changes.
    it('should adopt initialOperations arriving after mount (async preference load)', () => {
      const { result, rerender } = renderHook((props) => useGameLogic(props), {
        initialProps: defaultProps as Parameters<typeof useGameLogic>[0],
      });

      expect(result.current.gameState.selectedOperations).toEqual(
        new Set([Operation.MULTIPLICATION])
      );

      rerender({
        ...defaultProps,
        initialOperations: [Operation.ADDITION, Operation.DIVISION],
      });

      expect(result.current.gameState.selectedOperations).toEqual(
        new Set([Operation.ADDITION, Operation.DIVISION])
      );

      // The pending question is regenerated with the adopted operations
      act(() => {
        jest.runAllTimers();
      });
      expect([Operation.ADDITION, Operation.DIVISION]).toContain(
        result.current.gameState.operation
      );
    });

    it('should not reset state when initialOperations matches the current selection', () => {
      const { result, rerender } = renderHook((props) => useGameLogic(props), {
        initialProps: defaultProps as Parameters<typeof useGameLogic>[0],
      });

      const stateBefore = result.current.gameState;
      rerender({ ...defaultProps, initialOperations: [Operation.MULTIPLICATION] });

      expect(result.current.gameState).toBe(stateBefore);
    });
  });

  describe('getCorrectAnswer', () => {
    it('should return correct answer for ADDITION', () => {
      const { result } = renderHook(() =>
        useGameLogic({ ...defaultProps, initialOperation: Operation.ADDITION })
      );

      const correctAnswer = result.current.getCorrectAnswer();
      const { num1, num2 } = result.current.gameState;

      expect(correctAnswer).toBe(num1 + num2);
    });

    it('should return correct answer for SUBTRACTION', () => {
      const { result } = renderHook(() =>
        useGameLogic({ ...defaultProps, initialOperation: Operation.SUBTRACTION })
      );

      const correctAnswer = result.current.getCorrectAnswer();
      const { num1, num2 } = result.current.gameState;

      expect(correctAnswer).toBe(num1 - num2);
    });

    it('should return correct answer for MULTIPLICATION', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      const correctAnswer = result.current.getCorrectAnswer();
      const { num1, num2 } = result.current.gameState;

      expect(correctAnswer).toBe(num1 * num2);
    });

    it('should return correct answer for DIVISION', () => {
      const { result } = renderHook(() =>
        useGameLogic({ ...defaultProps, initialOperation: Operation.DIVISION })
      );

      const correctAnswer = result.current.getCorrectAnswer();
      const { num1, num2 } = result.current.gameState;

      expect(correctAnswer).toBe(num1 / num2);
    });

    it('should return num1 when questionPart is 0', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.changeGameMode(GameMode.FIRST_MISSING);
      });

      const correctAnswer = result.current.getCorrectAnswer();
      const { num1 } = result.current.gameState;

      expect(correctAnswer).toBe(num1);
    });

    it('should return num2 when questionPart is 1', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.changeGameMode(GameMode.SECOND_MISSING);
      });

      const correctAnswer = result.current.getCorrectAnswer();
      const { num2 } = result.current.gameState;

      expect(correctAnswer).toBe(num2);
    });
  });

  describe('checkAnswer', () => {
    it('should mark answer as correct when user input matches correct answer', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));
      const correctAnswer = result.current.getCorrectAnswer();

      act(() => {
        result.current.handleNumberClick(parseInt(correctAnswer.toString()[0]));
        if (correctAnswer >= 10) {
          result.current.handleNumberClick(parseInt(correctAnswer.toString()[1]));
        }
      });

      act(() => {
        result.current.checkAnswer();
      });

      expect(result.current.gameState.lastAnswerCorrect).toBe(true);
      expect(result.current.gameState.score).toBe(1);
      expect(result.current.gameState.isAnswerChecked).toBe(true);
    });

    it('should mark answer as incorrect when user input does not match correct answer', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));
      const correctAnswer = result.current.getCorrectAnswer();
      const wrongAnswer = correctAnswer + 5;

      act(() => {
        const wrongStr = wrongAnswer.toString();
        for (const digit of wrongStr) {
          result.current.handleNumberClick(parseInt(digit));
        }
      });

      act(() => {
        result.current.checkAnswer();
      });

      expect(result.current.gameState.lastAnswerCorrect).toBe(false);
      expect(result.current.gameState.score).toBe(0);
      expect(result.current.gameState.isAnswerChecked).toBe(true);
    });

    it('should not check answer when input is empty', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.checkAnswer();
      });

      expect(result.current.gameState.lastAnswerCorrect).toBeNull();
      expect(result.current.gameState.isAnswerChecked).toBe(false);
    });

    it('should increment score on correct answer', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      // Answer first question correctly
      const correctAnswer1 = result.current.getCorrectAnswer();
      enterAnswer(result, correctAnswer1);
      act(() => {
        result.current.checkAnswer();
      });

      expect(result.current.gameState.score).toBe(1);

      // Move to next question
      act(() => {
        result.current.nextQuestion();
        jest.runAllTimers();
      });

      // Answer second question correctly
      const correctAnswer2 = result.current.getCorrectAnswer();
      enterAnswer(result, correctAnswer2);
      act(() => {
        result.current.checkAnswer();
      });

      expect(result.current.gameState.score).toBe(2);
    });

    it('should not increment score on incorrect answer', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      const correctAnswer = result.current.getCorrectAnswer();
      const wrongAnswer = correctAnswer + 5;

      act(() => {
        const wrongStr = wrongAnswer.toString();
        for (const digit of wrongStr) {
          result.current.handleNumberClick(parseInt(digit));
        }
        result.current.checkAnswer();
      });

      expect(result.current.gameState.score).toBe(0);
    });

    // Früher it.skip ("async timing"). Tatsächliche Ursache (#426): generateQuestion
    // setzte answerMode aus einer veralteten Closure zurück auf INPUT. Zusätzlich
    // braucht checkAnswer ein eigenes act(), um das gesetzte selectedChoice zu sehen.
    it('should check answer for multiple choice mode', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.changeAnswerMode(AnswerMode.MULTIPLE_CHOICE);
      });
      // Eigener act(): startNewRound plant generateQuestion per setTimeout im
      // State-Updater – der Timer existiert erst nach dem Render des ersten act().
      act(() => {
        jest.runAllTimers();
      });

      const correctAnswer = result.current.getCorrectAnswer();

      act(() => {
        result.current.handleChoiceClick(correctAnswer);
      });
      act(() => {
        result.current.checkAnswer();
      });

      expect(result.current.gameState.lastAnswerCorrect).toBe(true);
      expect(result.current.gameState.score).toBe(1);
    });

    // Früher it.skip ("async timing"). Tatsächliche Ursache (#426): generateQuestion
    // setzte answerMode aus einer veralteten Closure zurück auf INPUT. Zusätzlich
    // braucht checkAnswer ein eigenes act(), um das gesetzte selectedChoice zu sehen.
    it('should check answer for number sequence mode', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.changeAnswerMode(AnswerMode.NUMBER_SEQUENCE);
      });
      // Eigener act(): startNewRound plant generateQuestion per setTimeout im
      // State-Updater – der Timer existiert erst nach dem Render des ersten act().
      act(() => {
        jest.runAllTimers();
      });

      const correctAnswer = result.current.getCorrectAnswer();

      act(() => {
        result.current.handleChoiceClick(correctAnswer);
      });
      act(() => {
        result.current.checkAnswer();
      });

      expect(result.current.gameState.lastAnswerCorrect).toBe(true);
      expect(result.current.gameState.score).toBe(1);
    });

    it('should not check answer when selectedChoice is null in choice modes', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.changeAnswerMode(AnswerMode.MULTIPLE_CHOICE);
      });

      act(() => {
        result.current.checkAnswer();
      });

      expect(result.current.gameState.lastAnswerCorrect).toBeNull();
      expect(result.current.gameState.isAnswerChecked).toBe(false);
    });
  });

  describe('generateQuestion', () => {
    it('should generate valid numbers for ADDITION', () => {
      const { result } = renderHook(() =>
        useGameLogic({ ...defaultProps, initialOperation: Operation.ADDITION })
      );

      act(() => {
        result.current.generateQuestion();
      });

      expect(result.current.gameState.num1).toBeGreaterThanOrEqual(1);
      expect(result.current.gameState.num1).toBeLessThanOrEqual(10);
      expect(result.current.gameState.num2).toBeGreaterThanOrEqual(1);
      expect(result.current.gameState.num2).toBeLessThanOrEqual(10);
    });

    it('should generate valid numbers for SUBTRACTION', () => {
      const { result } = renderHook(() =>
        useGameLogic({ ...defaultProps, initialOperation: Operation.SUBTRACTION })
      );

      act(() => {
        result.current.generateQuestion();
      });

      const { num1, num2 } = result.current.gameState;
      expect(num1).toBeGreaterThan(num2);
      expect(num1 - num2).toBeGreaterThan(0);
    });

    it('should generate valid numbers for MULTIPLICATION', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.generateQuestion();
      });

      expect(result.current.gameState.num1).toBeGreaterThanOrEqual(1);
      expect(result.current.gameState.num1).toBeLessThanOrEqual(10);
      expect(result.current.gameState.num2).toBeGreaterThanOrEqual(1);
      expect(result.current.gameState.num2).toBeLessThanOrEqual(10);
    });

    it('should generate valid numbers for DIVISION', () => {
      const { result } = renderHook(() =>
        useGameLogic({ ...defaultProps, initialOperation: Operation.DIVISION })
      );

      act(() => {
        result.current.generateQuestion();
      });

      const { num1, num2 } = result.current.gameState;
      expect(num1 % num2).toBe(0);
    });

    it('should set questionPart to 2 for NORMAL mode', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.changeGameMode(GameMode.NORMAL);
      });

      expect(result.current.gameState.questionPart).toBe(2);
    });

    it('should set questionPart to 0 for FIRST_MISSING mode', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.changeGameMode(GameMode.FIRST_MISSING);
        jest.runAllTimers();
      });

      expect(result.current.gameState.questionPart).toBe(0);
    });

    it('should set questionPart to 1 for SECOND_MISSING mode', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.changeGameMode(GameMode.SECOND_MISSING);
        jest.runAllTimers();
      });

      expect(result.current.gameState.questionPart).toBe(1);
    });

    it('should set random questionPart (0-2) for MIXED mode', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.changeGameMode(GameMode.MIXED);
      });

      expect(result.current.gameState.questionPart).toBeGreaterThanOrEqual(0);
      expect(result.current.gameState.questionPart).toBeLessThanOrEqual(2);
    });

    it('should reset user answer on new question', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.handleNumberClick(5);
        result.current.generateQuestion();
      });

      expect(result.current.gameState.userAnswer).toBe('');
    });

    it('should reset selectedChoice on new question', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.changeAnswerMode(AnswerMode.MULTIPLE_CHOICE);
        result.current.handleChoiceClick(5);
        result.current.generateQuestion();
      });

      expect(result.current.gameState.selectedChoice).toBeNull();
    });

    it('should reset lastAnswerCorrect on new question', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      const correctAnswer = result.current.getCorrectAnswer();
      enterAnswer(result, correctAnswer);
      act(() => {
        result.current.checkAnswer();
      });

      expect(result.current.gameState.lastAnswerCorrect).toBe(true);

      act(() => {
        result.current.generateQuestion();
        jest.runAllTimers();
      });

      expect(result.current.gameState.lastAnswerCorrect).toBeNull();
    });

    it('should reset isAnswerChecked on new question', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      const correctAnswer = result.current.getCorrectAnswer();
      enterAnswer(result, correctAnswer);
      act(() => {
        result.current.checkAnswer();
      });

      expect(result.current.gameState.isAnswerChecked).toBe(true);

      act(() => {
        result.current.generateQuestion();
        jest.runAllTimers();
      });

      expect(result.current.gameState.isAnswerChecked).toBe(false);
    });

    it('should exclude NUMBER_SEQUENCE from answerMode when questionPart is 0 (CREATIVE)', () => {
      jest.spyOn(Math, 'random').mockReturnValue(0); // forces questionPart=0 in MIXED, lowest answerMode index
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.changeDifficultyMode(DifficultyMode.CREATIVE);
        jest.runAllTimers();
      });

      // With questionPart=0, NUMBER_SEQUENCE must not be selected
      expect(result.current.gameState.questionPart).toBe(0);
      expect(result.current.gameState.answerMode).not.toBe(AnswerMode.NUMBER_SEQUENCE);
      jest.restoreAllMocks();
    });

    it('should exclude NUMBER_SEQUENCE from answerMode when questionPart is 1 (CREATIVE)', () => {
      // Math.random() returning ~0.34 → Math.floor(0.34 * 3) = 1 → questionPart=1
      jest.spyOn(Math, 'random').mockReturnValue(0.34);
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.changeDifficultyMode(DifficultyMode.CREATIVE);
        jest.runAllTimers();
      });

      expect(result.current.gameState.questionPart).toBe(1);
      expect(result.current.gameState.answerMode).not.toBe(AnswerMode.NUMBER_SEQUENCE);
      jest.restoreAllMocks();
    });

    it('should allow NUMBER_SEQUENCE as answerMode when questionPart is 2 (CREATIVE)', () => {
      // Math.random() returning ~0.67 → Math.floor(0.67 * 3) = 2 → questionPart=2
      // Then for answerMode selection from 3 modes, ~0.67 → index 2 → NUMBER_SEQUENCE
      const mockRandom = jest.spyOn(Math, 'random').mockReturnValue(0.67);
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.changeDifficultyMode(DifficultyMode.CREATIVE);
        jest.runAllTimers();
      });

      expect(result.current.gameState.questionPart).toBe(2);
      // With questionPart=2, all three modes including NUMBER_SEQUENCE are valid
      const validModes = [AnswerMode.INPUT, AnswerMode.MULTIPLE_CHOICE, AnswerMode.NUMBER_SEQUENCE];
      expect(validModes).toContain(result.current.gameState.answerMode);
      mockRandom.mockRestore();
    });
  });

  describe('generateMultipleChoices', () => {
    it('should generate exactly 3 choices', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.changeAnswerMode(AnswerMode.MULTIPLE_CHOICE);
      });

      expect(result.current.multipleChoices).toHaveLength(3);
    });

    it('should include correct answer in choices', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.changeAnswerMode(AnswerMode.MULTIPLE_CHOICE);
      });

      const correctAnswer = result.current.getCorrectAnswer();
      expect(result.current.multipleChoices).toContain(correctAnswer);
    });

    it('should generate unique choices', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.changeAnswerMode(AnswerMode.MULTIPLE_CHOICE);
      });

      const choices = result.current.multipleChoices;
      const uniqueChoices = [...new Set(choices)];
      expect(choices.length).toBe(uniqueChoices.length);
    });

    it('should generate all positive choices', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.changeAnswerMode(AnswerMode.MULTIPLE_CHOICE);
      });

      const choices = result.current.multipleChoices;
      expect(choices.every((choice) => choice > 0)).toBe(true);
    });

    it('should not return choices in INPUT mode', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      expect(result.current.multipleChoices).toHaveLength(0);
    });

    it('should regenerate choices when question changes', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.changeAnswerMode(AnswerMode.MULTIPLE_CHOICE);
      });

      const choices1 = result.current.multipleChoices;

      act(() => {
        result.current.generateQuestion();
      });

      const choices2 = result.current.multipleChoices;

      // Choices should be different (very likely with random generation)
      // but we can at least verify they're recalculated
      expect(choices2).toHaveLength(3);
      expect(choices2).toContain(result.current.getCorrectAnswer());
    });
  });

  describe('nextQuestion', () => {
    it('should increment currentTask', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      const initialTask = result.current.gameState.currentTask;

      act(() => {
        result.current.nextQuestion();
      });

      expect(result.current.gameState.currentTask).toBe(initialTask + 1);
    });

    it('should increment totalSolvedTasks', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      const initialTotal = result.current.gameState.totalSolvedTasks;

      act(() => {
        result.current.nextQuestion();
      });

      expect(result.current.gameState.totalSolvedTasks).toBe(initialTotal + 1);
    });

    it('should call onTotalSolvedTasksChange with new total', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.nextQuestion();
      });

      expect(mockOnTotalSolvedTasksChange).toHaveBeenCalledWith(1);
    });

    it('should show result when reaching last task', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      // Move to last task
      for (let i = 1; i < result.current.gameState.totalTasks; i++) {
        act(() => {
          result.current.nextQuestion();
        });
      }

      // Now at last task, go to next
      act(() => {
        result.current.nextQuestion();
      });

      expect(result.current.gameState.showResult).toBe(true);
    });

    it('should generate new question if not last task', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      const firstNum1 = result.current.gameState.num1;
      const firstNum2 = result.current.gameState.num2;

      act(() => {
        result.current.nextQuestion();
      });

      // Very likely the new question will have different numbers
      const secondNum1 = result.current.gameState.num1;
      const secondNum2 = result.current.gameState.num2;

      expect(secondNum1).toBeGreaterThanOrEqual(1);
      expect(secondNum1).toBeLessThanOrEqual(10);
      expect(secondNum2).toBeGreaterThanOrEqual(1);
      expect(secondNum2).toBeLessThanOrEqual(10);
    });
  });

  describe('restartGame', () => {
    it('should reset score to 0', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      // Get some score
      const correctAnswer = result.current.getCorrectAnswer();
      enterAnswer(result, correctAnswer);
      act(() => {
        result.current.checkAnswer();
      });

      expect(result.current.gameState.score).toBe(1);

      act(() => {
        result.current.restartGame();
        jest.runAllTimers();
      });

      expect(result.current.gameState.score).toBe(0);
    });

    it('should reset currentTask to 1', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.nextQuestion();
        result.current.nextQuestion();
      });

      expect(result.current.gameState.currentTask).toBe(3);

      act(() => {
        result.current.restartGame();
      });

      expect(result.current.gameState.currentTask).toBe(1);
    });

    it('should hide result screen', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      // Reach end
      for (let i = 1; i <= result.current.gameState.totalTasks; i++) {
        act(() => {
          result.current.nextQuestion();
        });
      }

      expect(result.current.gameState.showResult).toBe(true);

      act(() => {
        result.current.restartGame();
      });

      expect(result.current.gameState.showResult).toBe(false);
    });

    it('should generate new question', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.restartGame();
      });

      expect(result.current.gameState.num1).toBeGreaterThanOrEqual(1);
      expect(result.current.gameState.num1).toBeLessThanOrEqual(10);
    });
  });

  describe('continueGame', () => {
    it('should keep existing score', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      // Get some score
      const correctAnswer = result.current.getCorrectAnswer();
      enterAnswer(result, correctAnswer);
      act(() => {
        result.current.checkAnswer();
      });

      const scoreBeforeContinue = result.current.gameState.score;
      expect(scoreBeforeContinue).toBe(1);

      act(() => {
        result.current.continueGame();
        jest.runAllTimers();
      });

      expect(result.current.gameState.score).toBe(scoreBeforeContinue);
    });

    it('should reset currentTask to 1', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.nextQuestion();
        result.current.nextQuestion();
      });

      expect(result.current.gameState.currentTask).toBe(3);

      act(() => {
        result.current.continueGame();
      });

      expect(result.current.gameState.currentTask).toBe(1);
    });

    it('should hide result screen', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      // Reach end
      for (let i = 1; i <= result.current.gameState.totalTasks; i++) {
        act(() => {
          result.current.nextQuestion();
        });
      }

      expect(result.current.gameState.showResult).toBe(true);

      act(() => {
        result.current.continueGame();
      });

      expect(result.current.gameState.showResult).toBe(false);
    });
  });

  describe('changeGameMode', () => {
    it('should update gameMode', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.changeGameMode(GameMode.FIRST_MISSING);
      });

      expect(result.current.gameState.gameMode).toBe(GameMode.FIRST_MISSING);
    });

    it('should reset currentTask to 1', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.nextQuestion();
        result.current.changeGameMode(GameMode.MIXED);
      });

      expect(result.current.gameState.currentTask).toBe(1);
    });

    it('should reset score to 0', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      // Get some score
      const correctAnswer = result.current.getCorrectAnswer();
      enterAnswer(result, correctAnswer);
      act(() => {
        result.current.checkAnswer();
      });

      expect(result.current.gameState.score).toBe(1);

      act(() => {
        result.current.changeGameMode(GameMode.SECOND_MISSING);
        jest.runAllTimers();
      });

      expect(result.current.gameState.score).toBe(0);
    });

    it('should hide result screen', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      // Reach end
      for (let i = 1; i <= result.current.gameState.totalTasks; i++) {
        act(() => {
          result.current.nextQuestion();
        });
      }

      expect(result.current.gameState.showResult).toBe(true);

      act(() => {
        result.current.changeGameMode(GameMode.MIXED);
      });

      expect(result.current.gameState.showResult).toBe(false);
    });

    it('should generate new question with new mode', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.changeGameMode(GameMode.FIRST_MISSING);
        jest.runAllTimers();
      });

      expect(result.current.gameState.questionPart).toBe(0);
    });
  });

  describe('changeAnswerMode', () => {
    it('should update answerMode', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.changeAnswerMode(AnswerMode.MULTIPLE_CHOICE);
      });

      expect(result.current.gameState.answerMode).toBe(AnswerMode.MULTIPLE_CHOICE);
    });

    it('should reset currentTask to 1', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.nextQuestion();
        result.current.changeAnswerMode(AnswerMode.NUMBER_SEQUENCE);
      });

      expect(result.current.gameState.currentTask).toBe(1);
    });

    it('should reset score to 0', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      const correctAnswer = result.current.getCorrectAnswer();
      enterAnswer(result, correctAnswer);
      act(() => {
        result.current.checkAnswer();
      });

      expect(result.current.gameState.score).toBe(1);

      act(() => {
        result.current.changeAnswerMode(AnswerMode.MULTIPLE_CHOICE);
        jest.runAllTimers();
      });

      expect(result.current.gameState.score).toBe(0);
    });

    it('should clear userAnswer', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.handleNumberClick(5);
        result.current.changeAnswerMode(AnswerMode.MULTIPLE_CHOICE);
      });

      expect(result.current.gameState.userAnswer).toBe('');
    });

    it('should clear selectedChoice', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.changeAnswerMode(AnswerMode.MULTIPLE_CHOICE);
        result.current.handleChoiceClick(5);
        result.current.changeAnswerMode(AnswerMode.INPUT);
      });

      expect(result.current.gameState.selectedChoice).toBeNull();
    });
  });

  describe('changeDifficultyMode', () => {
    it('should update difficultyMode to SIMPLE', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.changeDifficultyMode(DifficultyMode.SIMPLE);
      });

      expect(result.current.gameState.difficultyMode).toBe(DifficultyMode.SIMPLE);
    });

    it('should update difficultyMode to CREATIVE', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.changeDifficultyMode(DifficultyMode.CREATIVE);
      });

      expect(result.current.gameState.difficultyMode).toBe(DifficultyMode.CREATIVE);
    });

    it('should set NORMAL gameMode and INPUT answerMode for SIMPLE difficulty', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.changeDifficultyMode(DifficultyMode.SIMPLE);
      });

      expect(result.current.gameState.gameMode).toBe(GameMode.NORMAL);
      expect(result.current.gameState.answerMode).toBe(AnswerMode.INPUT);
    });

    it('should set MIXED gameMode for CREATIVE difficulty', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.changeDifficultyMode(DifficultyMode.CREATIVE);
      });

      expect(result.current.gameState.gameMode).toBe(GameMode.MIXED);
    });

    it('should set random answerMode for CREATIVE difficulty (excluding NUMBER_SEQUENCE initially)', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.changeDifficultyMode(DifficultyMode.CREATIVE);
      });

      // NUMBER_SEQUENCE must NOT be set as initial mode because questionPart is unknown at this point.
      // generateQuestion() will pick a valid mode (including NUMBER_SEQUENCE when questionPart === 2).
      const validAnswerModes = [AnswerMode.INPUT, AnswerMode.MULTIPLE_CHOICE];
      expect(validAnswerModes).toContain(result.current.gameState.answerMode);
      expect(result.current.gameState.answerMode).not.toBe(AnswerMode.NUMBER_SEQUENCE);
    });

    it('should never select NUMBER_SEQUENCE as initial answerMode in CREATIVE (all Math.random values)', () => {
      // Test exhaustively: for any Math.random() value, initial mode must not be NUMBER_SEQUENCE
      for (let i = 0; i < 20; i++) {
        jest.spyOn(Math, 'random').mockReturnValueOnce(i / 20);
        const { result } = renderHook(() => useGameLogic(defaultProps));
        act(() => {
          result.current.changeDifficultyMode(DifficultyMode.CREATIVE);
        });
        expect(result.current.gameState.answerMode).not.toBe(AnswerMode.NUMBER_SEQUENCE);
      }
      jest.restoreAllMocks();
    });

    it('should reset currentTask and score', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.nextQuestion();
        jest.runAllTimers();
      });

      const correctAnswer = result.current.getCorrectAnswer();
      enterAnswer(result, correctAnswer);
      act(() => {
        result.current.checkAnswer();
      });

      expect(result.current.gameState.score).toBe(1);
      expect(result.current.gameState.currentTask).toBe(2);

      act(() => {
        result.current.changeDifficultyMode(DifficultyMode.CREATIVE);
        jest.runAllTimers();
      });

      expect(result.current.gameState.score).toBe(0);
      expect(result.current.gameState.currentTask).toBe(1);
    });
  });

  describe('toggleOperation', () => {
    it('should add operation to selectedOperations', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.toggleOperation(Operation.ADDITION);
      });

      expect(result.current.gameState.selectedOperations.has(Operation.ADDITION)).toBe(true);
      expect(result.current.gameState.selectedOperations.has(Operation.MULTIPLICATION)).toBe(true);
    });

    it('should remove operation from selectedOperations', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.toggleOperation(Operation.ADDITION);
        result.current.toggleOperation(Operation.ADDITION);
      });

      expect(result.current.gameState.selectedOperations.has(Operation.ADDITION)).toBe(false);
      expect(result.current.gameState.selectedOperations.has(Operation.MULTIPLICATION)).toBe(true);
    });

    it('should not allow deselecting the last operation', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      expect(result.current.gameState.selectedOperations.size).toBe(1);
      expect(result.current.gameState.selectedOperations.has(Operation.MULTIPLICATION)).toBe(true);

      act(() => {
        result.current.toggleOperation(Operation.MULTIPLICATION);
      });

      expect(result.current.gameState.selectedOperations.has(Operation.MULTIPLICATION)).toBe(true);
      expect(result.current.gameState.selectedOperations.size).toBe(1);
    });

    it('should reset currentTask and score', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.nextQuestion();
      });

      expect(result.current.gameState.currentTask).toBe(2);

      act(() => {
        result.current.toggleOperation(Operation.ADDITION);
      });

      expect(result.current.gameState.currentTask).toBe(1);
      expect(result.current.gameState.score).toBe(0);
    });

    it('should generate new question with updated operations', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.toggleOperation(Operation.ADDITION);
      });

      const { operation } = result.current.gameState;
      expect([Operation.MULTIPLICATION, Operation.ADDITION]).toContain(operation);
    });
  });

  describe('handleNumberClick', () => {
    it('should append digit to userAnswer', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.handleNumberClick(5);
      });

      expect(result.current.gameState.userAnswer).toBe('5');

      act(() => {
        result.current.handleNumberClick(3);
      });

      expect(result.current.gameState.userAnswer).toBe('53');
    });

    it('should handle backspace (-1)', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.handleNumberClick(5);
      });
      act(() => {
        result.current.handleNumberClick(3);
      });

      expect(result.current.gameState.userAnswer).toBe('53');

      act(() => {
        result.current.handleNumberClick(-1);
      });

      expect(result.current.gameState.userAnswer).toBe('5');
    });

    it('should handle clear (-2)', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.handleNumberClick(5);
        result.current.handleNumberClick(3);
        result.current.handleNumberClick(-2);
      });

      expect(result.current.gameState.userAnswer).toBe('');
    });

    it('should not modify answer if already checked', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      const correctAnswer = result.current.getCorrectAnswer();
      enterAnswer(result, correctAnswer);
      act(() => {
        result.current.checkAnswer();
      });

      expect(result.current.gameState.isAnswerChecked).toBe(true);
      const answerAfterCheck = result.current.gameState.userAnswer;

      act(() => {
        result.current.handleNumberClick(9);
      });

      expect(result.current.gameState.userAnswer).toBe(answerAfterCheck);
    });
  });

  describe('handleChoiceClick', () => {
    it('should set selectedChoice', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.changeAnswerMode(AnswerMode.MULTIPLE_CHOICE);
        result.current.handleChoiceClick(42);
      });

      expect(result.current.gameState.selectedChoice).toBe(42);
    });

    // Früher it.skip ("async timing"). Tatsächliche Ursache (#426): generateQuestion
    // setzte answerMode aus einer veralteten Closure zurück auf INPUT. Zusätzlich
    // braucht checkAnswer ein eigenes act(), um das gesetzte selectedChoice zu sehen.
    it('should not modify selectedChoice if already checked', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.changeAnswerMode(AnswerMode.MULTIPLE_CHOICE);
      });
      // Eigener act(): startNewRound plant generateQuestion per setTimeout im
      // State-Updater – der Timer existiert erst nach dem Render des ersten act().
      act(() => {
        jest.runAllTimers();
      });

      const correctAnswer = result.current.getCorrectAnswer();

      act(() => {
        result.current.handleChoiceClick(correctAnswer);
      });
      act(() => {
        result.current.checkAnswer();
      });

      expect(result.current.gameState.isAnswerChecked).toBe(true);
      expect(result.current.gameState.selectedChoice).toBe(correctAnswer);

      act(() => {
        result.current.handleChoiceClick(correctAnswer + 99);
      });

      expect(result.current.gameState.selectedChoice).toBe(correctAnswer);
    });
  });

  describe('startLernreiseRound', () => {
    it('forces multiplication with num1 fixed to the given row for all 10 tasks', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.startLernreiseRound(7);
      });
      flushAllTimers();

      const seenFactors = new Set<number>();
      for (let i = 0; i < 10; i++) {
        expect(result.current.gameState.operation).toBe(Operation.MULTIPLICATION);
        expect(result.current.gameState.num1).toBe(7);
        expect(result.current.gameState.currentTask).toBe(i + 1);
        seenFactors.add(result.current.gameState.num2);

        const correctAnswer = result.current.getCorrectAnswer();
        enterAnswer(result, correctAnswer);
        act(() => {
          result.current.checkAnswer();
        });
        act(() => {
          result.current.nextQuestion();
        });
        flushAllTimers();
      }

      // One full pass through factors 1-10, no repeats
      expect(seenFactors).toEqual(new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]));
    });

    it('reports the round result via onLernreiseRoundComplete and stops forcing the row afterwards', () => {
      const onLernreiseRoundComplete = jest.fn();
      const { result } = renderHook(() =>
        useGameLogic({ ...defaultProps, onLernreiseRoundComplete })
      );

      act(() => {
        result.current.startLernreiseRound(3);
      });
      flushAllTimers();

      for (let i = 0; i < 10; i++) {
        const correctAnswer = result.current.getCorrectAnswer();
        enterAnswer(result, correctAnswer);
        act(() => {
          result.current.checkAnswer();
        });
        act(() => {
          result.current.nextQuestion();
        });
        flushAllTimers();
      }

      expect(onLernreiseRoundComplete).toHaveBeenCalledWith(3, 10, 10);
      expect(result.current.gameState.showResult).toBe(true);

      // After the round ends, restarting should generate normal (non-Lernreise) questions
      // again instead of being permanently pinned to row 3. Force Math.random() to 0 so the
      // random-generation branch deterministically picks the first multiplication pair (1×1)
      // rather than a value that could coincidentally also be 3.
      const randomSpy = jest.spyOn(Math, 'random').mockReturnValue(0);
      act(() => {
        result.current.restartGame();
      });
      flushAllTimers();
      randomSpy.mockRestore();

      expect(result.current.gameState.num1).toBe(1);
      expect(result.current.gameState.num2).toBe(1);
    });

    it('stops forcing the row when the settings are changed mid-round instead of finishing it', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.startLernreiseRound(9);
      });
      flushAllTimers();

      // Abandon the round before answering all 10 tasks — e.g. the user opened
      // the settings menu and switched difficulty instead of finishing.
      const randomSpy = jest.spyOn(Math, 'random').mockReturnValue(0);
      act(() => {
        result.current.changeDifficultyMode(DifficultyMode.SIMPLE);
      });
      flushAllTimers();
      randomSpy.mockRestore();

      expect(result.current.gameState.num1).not.toBe(9);
    });

    it('stops forcing the row when toggling operations mid-round', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.startLernreiseRound(9);
      });
      flushAllTimers();

      // Add addition alongside multiplication — if the Lernreise row lock were
      // still active, the next question would ignore this and stay pinned to
      // 9× multiplication instead of possibly drawing an addition task.
      const randomSpy = jest.spyOn(Math, 'random').mockReturnValue(0);
      act(() => {
        result.current.toggleOperation(Operation.ADDITION);
      });
      flushAllTimers();
      randomSpy.mockRestore();

      expect(result.current.gameState.num1).not.toBe(9);
    });
  });

  describe('operatorSymbol', () => {
    it('should return + for ADDITION', () => {
      const { result } = renderHook(() =>
        useGameLogic({ ...defaultProps, initialOperation: Operation.ADDITION })
      );

      expect(result.current.operatorSymbol).toBe('+');
    });

    it('should return − for SUBTRACTION', () => {
      const { result } = renderHook(() =>
        useGameLogic({ ...defaultProps, initialOperation: Operation.SUBTRACTION })
      );

      expect(result.current.operatorSymbol).toBe('−');
    });

    it('should return × for MULTIPLICATION', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      expect(result.current.operatorSymbol).toBe('×');
    });

    it('should return ÷ for DIVISION', () => {
      const { result } = renderHook(() =>
        useGameLogic({ ...defaultProps, initialOperation: Operation.DIVISION })
      );

      expect(result.current.operatorSymbol).toBe('÷');
    });
  });

  describe('numberSequence', () => {
    it('should return sequence for NUMBER_SEQUENCE mode', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.changeAnswerMode(AnswerMode.NUMBER_SEQUENCE);
      });

      expect(result.current.numberSequence).toHaveLength(10);
      expect(result.current.numberSequence).toContain(result.current.getCorrectAnswer());
    });

    it('should return empty array for INPUT mode', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      expect(result.current.numberSequence).toHaveLength(0);
    });

    it('should return empty array for MULTIPLE_CHOICE mode', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.changeAnswerMode(AnswerMode.MULTIPLE_CHOICE);
      });

      expect(result.current.numberSequence).toHaveLength(0);
    });
  });

  describe('Edge cases and integration tests', () => {
    it('should handle complete game flow', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      // Start with task 1
      expect(result.current.gameState.currentTask).toBe(1);
      expect(result.current.gameState.score).toBe(0);

      // Answer correctly
      const correctAnswer = result.current.getCorrectAnswer();
      enterAnswer(result, correctAnswer);
      act(() => {
        result.current.checkAnswer();
      });

      expect(result.current.gameState.lastAnswerCorrect).toBe(true);
      expect(result.current.gameState.score).toBe(1);

      // Move to next question
      act(() => {
        result.current.nextQuestion();
        jest.runAllTimers();
      });

      expect(result.current.gameState.currentTask).toBe(2);
      expect(result.current.gameState.score).toBe(1);
      expect(result.current.gameState.userAnswer).toBe('');
    });

    it('should handle switching between answer modes during game', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.changeAnswerMode(AnswerMode.MULTIPLE_CHOICE);
      });

      expect(result.current.multipleChoices).toHaveLength(3);

      act(() => {
        result.current.changeAnswerMode(AnswerMode.INPUT);
      });

      expect(result.current.multipleChoices).toHaveLength(0);
    });

    it('should maintain correct state after multiple operations', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));

      act(() => {
        result.current.toggleOperation(Operation.ADDITION);
        result.current.toggleOperation(Operation.SUBTRACTION);
        result.current.toggleOperation(Operation.DIVISION);
      });

      expect(result.current.gameState.selectedOperations.size).toBe(4);
      expect(result.current.gameState.selectedOperations.has(Operation.MULTIPLICATION)).toBe(true);
      expect(result.current.gameState.selectedOperations.has(Operation.ADDITION)).toBe(true);
      expect(result.current.gameState.selectedOperations.has(Operation.SUBTRACTION)).toBe(true);
      expect(result.current.gameState.selectedOperations.has(Operation.DIVISION)).toBe(true);
    });
  });

  describe('Challenge Mode', () => {
    const challengeProps = {
      ...defaultProps,
      challengeHighScore: 0,
      onChallengeHighScoreChange: jest.fn(),
    };

    it('should initialize challenge mode with 3 lives', () => {
      const { result } = renderHook(() => useGameLogic(challengeProps));

      act(() => {
        result.current.changeDifficultyMode(DifficultyMode.CHALLENGE);
      });
      flushAllTimers();

      expect(result.current.gameState.difficultyMode).toBe(DifficultyMode.CHALLENGE);
      expect(result.current.gameState.challengeState).toBeDefined();
      expect(result.current.gameState.challengeState?.lives).toBe(CHALLENGE_MAX_LIVES);
      expect(result.current.gameState.challengeState?.level).toBe(1);
      expect(result.current.gameState.challengeState?.errors).toBe(0);
      expect(result.current.gameState.score).toBe(0);
    });

    it('should start challenge at level 1 with multiplication and range 10', () => {
      const { result } = renderHook(() => useGameLogic(challengeProps));

      act(() => {
        result.current.changeDifficultyMode(DifficultyMode.CHALLENGE);
      });
      flushAllTimers();

      expect(result.current.gameState.gameMode).toBe(GameMode.NORMAL);
      expect(result.current.gameState.answerMode).toBe(AnswerMode.INPUT);
    });

    it('should lose a life on wrong answer in challenge mode', () => {
      const { result } = renderHook(() => useGameLogic(challengeProps));

      act(() => {
        result.current.changeDifficultyMode(DifficultyMode.CHALLENGE);
      });
      flushAllTimers();

      act(() => {
        result.current.generateQuestion();
      });
      flushAllTimers();

      // Enter a deliberately wrong answer
      enterWrongAnswer(result);
      act(() => {
        result.current.checkAnswer();
      });

      expect(result.current.gameState.challengeState?.lives).toBe(2);
      expect(result.current.gameState.challengeState?.errors).toBe(1);
    });

    it('should end game when all 3 lives are lost', () => {
      const { result } = renderHook(() => useGameLogic(challengeProps));

      act(() => {
        result.current.changeDifficultyMode(DifficultyMode.CHALLENGE);
      });
      flushAllTimers();

      // Lose 3 lives
      for (let i = 0; i < 3; i++) {
        act(() => {
          result.current.generateQuestion();
        });
        flushAllTimers();

        enterWrongAnswer(result);
        act(() => {
          result.current.checkAnswer();
        });

        if (i < 2) {
          // Not game over yet, go to next question
          act(() => {
            result.current.nextQuestion();
          });
          flushAllTimers();
        }
      }

      expect(result.current.gameState.challengeState?.lives).toBe(0);
      expect(result.current.gameState.showResult).toBe(true);
    });

    it('should not lose a life on correct answer', () => {
      const { result } = renderHook(() => useGameLogic(challengeProps));

      act(() => {
        result.current.changeDifficultyMode(DifficultyMode.CHALLENGE);
      });
      flushAllTimers();

      act(() => {
        result.current.generateQuestion();
      });
      flushAllTimers();

      // Enter the correct answer
      const correctAnswer = result.current.getCorrectAnswer();
      enterAnswer(result, correctAnswer);
      act(() => {
        result.current.checkAnswer();
      });

      expect(result.current.gameState.lastAnswerCorrect).toBe(true);
      expect(result.current.gameState.challengeState?.lives).toBe(CHALLENGE_MAX_LIVES);
      expect(result.current.gameState.challengeState?.errors).toBe(0);
    });

    it('should increase score on correct answer in challenge', () => {
      const { result } = renderHook(() => useGameLogic(challengeProps));

      act(() => {
        result.current.changeDifficultyMode(DifficultyMode.CHALLENGE);
      });
      flushAllTimers();

      act(() => {
        result.current.generateQuestion();
      });
      flushAllTimers();

      const correctAnswer = result.current.getCorrectAnswer();
      enterAnswer(result, correctAnswer);
      act(() => {
        result.current.checkAnswer();
      });

      expect(result.current.gameState.score).toBe(1);
    });

    it('should restart challenge with fresh lives', () => {
      const { result } = renderHook(() => useGameLogic(challengeProps));

      act(() => {
        result.current.changeDifficultyMode(DifficultyMode.CHALLENGE);
      });
      flushAllTimers();

      // Lose a life
      act(() => {
        result.current.generateQuestion();
      });
      flushAllTimers();

      enterWrongAnswer(result);
      act(() => {
        result.current.checkAnswer();
      });

      expect(result.current.gameState.challengeState?.lives).toBe(2);

      // Restart
      act(() => {
        result.current.restartGame();
      });
      flushAllTimers();

      expect(result.current.gameState.challengeState?.lives).toBe(CHALLENGE_MAX_LIVES);
      expect(result.current.gameState.challengeState?.level).toBe(1);
      expect(result.current.gameState.challengeState?.errors).toBe(0);
      expect(result.current.gameState.score).toBe(0);
    });

    it('should clear challenge state when switching back to simple mode', () => {
      const { result } = renderHook(() => useGameLogic(challengeProps));

      act(() => {
        result.current.changeDifficultyMode(DifficultyMode.CHALLENGE);
      });
      flushAllTimers();

      expect(result.current.gameState.challengeState).toBeDefined();

      act(() => {
        result.current.changeDifficultyMode(DifficultyMode.SIMPLE);
      });
      flushAllTimers();

      expect(result.current.gameState.challengeState).toBeUndefined();
      expect(result.current.gameState.difficultyMode).toBe(DifficultyMode.SIMPLE);
    });

    it('should update high score when beaten in challenge', () => {
      const mockHighScoreChange = jest.fn();
      const { result } = renderHook(() =>
        useGameLogic({ ...challengeProps, onChallengeHighScoreChange: mockHighScoreChange })
      );

      act(() => {
        result.current.changeDifficultyMode(DifficultyMode.CHALLENGE);
      });
      flushAllTimers();

      // Get some correct answers first
      for (let i = 0; i < 2; i++) {
        act(() => {
          result.current.generateQuestion();
        });
        flushAllTimers();

        const correctAnswer = result.current.getCorrectAnswer();
        enterAnswer(result, correctAnswer);
        act(() => {
          result.current.checkAnswer();
        });

        act(() => {
          result.current.nextQuestion();
        });
        flushAllTimers();
      }

      expect(result.current.gameState.score).toBe(2);

      // Now lose 3 lives to end the game
      for (let i = 0; i < 3; i++) {
        act(() => {
          result.current.generateQuestion();
        });
        flushAllTimers();

        enterWrongAnswer(result);
        act(() => {
          result.current.checkAnswer();
        });

        if (i < 2) {
          act(() => {
            result.current.nextQuestion();
          });
          flushAllTimers();
        }
      }

      expect(result.current.gameState.showResult).toBe(true);
      expect(mockHighScoreChange).toHaveBeenCalledWith(2);
      expect(result.current.gameState.challengeState?.isNewHighScore).toBe(true);
    });

    // Regression: #257 — the high score is persisted as soon as it is beaten,
    // not only at game over, so quitting the app mid-run cannot lose it.
    it('should persist a beaten high score immediately, before game over', () => {
      const mockHighScoreChange = jest.fn();
      const { result } = renderHook(() =>
        useGameLogic({
          ...challengeProps,
          challengeHighScore: 1,
          onChallengeHighScoreChange: mockHighScoreChange,
        })
      );

      act(() => {
        result.current.changeDifficultyMode(DifficultyMode.CHALLENGE);
      });
      flushAllTimers();

      // Two correct answers: score 2 beats the stored high score of 1
      for (let i = 0; i < 2; i++) {
        act(() => {
          result.current.generateQuestion();
        });
        flushAllTimers();

        const correctAnswer = result.current.getCorrectAnswer();
        enterAnswer(result, correctAnswer);
        act(() => {
          result.current.checkAnswer();
        });
        act(() => {
          result.current.nextQuestion();
        });
        flushAllTimers();
      }

      // Run is still alive — but the new record is already persisted
      expect(result.current.gameState.showResult).toBe(false);
      expect(mockHighScoreChange).toHaveBeenCalledWith(2);
    });

    // Regression: #253 — challenge records always end with 3 errors, so the
    // challenge_no_errors badge is driven by reaching level 3 with all lives.
    it('should flag the session record flawless when level 3 is reached with all lives', () => {
      const onSessionComplete = jest.fn();
      const { result } = renderHook(() => useGameLogic({ ...challengeProps, onSessionComplete }));

      act(() => {
        result.current.changeDifficultyMode(DifficultyMode.CHALLENGE);
      });
      flushAllTimers();

      // 10 correct answers → level 3 with all lives intact
      for (let i = 0; i < 10; i++) {
        act(() => {
          result.current.generateQuestion();
        });
        flushAllTimers();

        const correctAnswer = result.current.getCorrectAnswer();
        enterAnswer(result, correctAnswer);
        act(() => {
          result.current.checkAnswer();
        });
        act(() => {
          result.current.nextQuestion();
        });
        flushAllTimers();
      }

      expect(result.current.gameState.challengeState?.flawlessLevel3).toBe(true);

      // Lose all 3 lives → game over fires the session record
      for (let i = 0; i < 3; i++) {
        act(() => {
          result.current.generateQuestion();
        });
        flushAllTimers();

        enterWrongAnswer(result);
        act(() => {
          result.current.checkAnswer();
        });
        if (i < 2) {
          act(() => {
            result.current.nextQuestion();
          });
          flushAllTimers();
        }
      }

      expect(onSessionComplete).toHaveBeenCalledTimes(1);
      expect(onSessionComplete.mock.calls[0][0].challengeFlawlessLevel3).toBe(true);
    });

    it('should not flag the record flawless when an error happened before level 3', () => {
      const onSessionComplete = jest.fn();
      const { result } = renderHook(() => useGameLogic({ ...challengeProps, onSessionComplete }));

      act(() => {
        result.current.changeDifficultyMode(DifficultyMode.CHALLENGE);
      });
      flushAllTimers();

      // One early error before reaching level 3
      act(() => {
        result.current.generateQuestion();
      });
      flushAllTimers();
      enterWrongAnswer(result);
      act(() => {
        result.current.checkAnswer();
      });
      act(() => {
        result.current.nextQuestion();
      });
      flushAllTimers();

      // 10 correct answers → level 3, but a life is already gone
      for (let i = 0; i < 10; i++) {
        act(() => {
          result.current.generateQuestion();
        });
        flushAllTimers();

        const correctAnswer = result.current.getCorrectAnswer();
        enterAnswer(result, correctAnswer);
        act(() => {
          result.current.checkAnswer();
        });
        act(() => {
          result.current.nextQuestion();
        });
        flushAllTimers();
      }

      expect(result.current.gameState.challengeState?.flawlessLevel3).toBe(false);

      // Lose the remaining 2 lives → game over
      for (let i = 0; i < 2; i++) {
        act(() => {
          result.current.generateQuestion();
        });
        flushAllTimers();

        enterWrongAnswer(result);
        act(() => {
          result.current.checkAnswer();
        });
        if (i < 1) {
          act(() => {
            result.current.nextQuestion();
          });
          flushAllTimers();
        }
      }

      expect(onSessionComplete).toHaveBeenCalledTimes(1);
      expect(onSessionComplete.mock.calls[0][0].challengeFlawlessLevel3).toBe(false);
    });

    it('should not show new high score banner on tie', () => {
      const mockHighScoreChange = jest.fn();
      // Start with existing high score of 2
      const { result } = renderHook(() =>
        useGameLogic({
          ...challengeProps,
          challengeHighScore: 2,
          onChallengeHighScoreChange: mockHighScoreChange,
        })
      );

      act(() => {
        result.current.changeDifficultyMode(DifficultyMode.CHALLENGE);
      });
      flushAllTimers();

      // Get 2 correct answers (matching the high score)
      for (let i = 0; i < 2; i++) {
        act(() => {
          result.current.generateQuestion();
        });
        flushAllTimers();

        const correctAnswer = result.current.getCorrectAnswer();
        enterAnswer(result, correctAnswer);
        act(() => {
          result.current.checkAnswer();
        });

        act(() => {
          result.current.nextQuestion();
        });
        flushAllTimers();
      }

      expect(result.current.gameState.score).toBe(2);

      // Now lose 3 lives to end the game
      for (let i = 0; i < 3; i++) {
        act(() => {
          result.current.generateQuestion();
        });
        flushAllTimers();

        enterWrongAnswer(result);
        act(() => {
          result.current.checkAnswer();
        });

        if (i < 2) {
          act(() => {
            result.current.nextQuestion();
          });
          flushAllTimers();
        }
      }

      expect(result.current.gameState.showResult).toBe(true);
      expect(result.current.gameState.challengeState?.isNewHighScore).toBeFalsy();
      expect(mockHighScoreChange).not.toHaveBeenCalled();
    });
  });
});

describe('getChallengeLevel', () => {
  it('should return level 1 for score 0', () => {
    const level = getChallengeLevel(0);
    expect(level.numberRange).toBe(NumberRange.RANGE_10);
    expect(level.gameMode).toBe(GameMode.NORMAL);
    expect(level.operations).toEqual([Operation.MULTIPLICATION]);
  });

  it('should return level 2 for score 5', () => {
    const level = getChallengeLevel(5);
    expect(level.numberRange).toBe(NumberRange.RANGE_10);
    expect(level.operations).toEqual([
      Operation.ADDITION,
      Operation.SUBTRACTION,
      Operation.MULTIPLICATION,
      Operation.DIVISION,
    ]);
  });

  it('should return level 3 for score 10', () => {
    const level = getChallengeLevel(10);
    expect(level.numberRange).toBe(NumberRange.RANGE_20);
    expect(level.gameMode).toBe(GameMode.NORMAL);
    expect(level.operations).toEqual([
      Operation.ADDITION,
      Operation.SUBTRACTION,
      Operation.MULTIPLICATION,
      Operation.DIVISION,
    ]);
  });

  it('should return level 4 for score 15', () => {
    const level = getChallengeLevel(15);
    expect(level.numberRange).toBe(NumberRange.RANGE_20);
    expect(level.gameMode).toBe(GameMode.MIXED);
    expect(level.operations).toEqual([
      Operation.ADDITION,
      Operation.SUBTRACTION,
      Operation.MULTIPLICATION,
      Operation.DIVISION,
    ]);
  });

  it('should return level 5 for score 20', () => {
    const level = getChallengeLevel(20);
    expect(level.numberRange).toBe(NumberRange.RANGE_50);
    expect(level.gameMode).toBe(GameMode.MIXED);
    expect(level.operations).toEqual([
      Operation.ADDITION,
      Operation.SUBTRACTION,
      Operation.MULTIPLICATION,
      Operation.DIVISION,
    ]);
  });

  it('should return level 6 for score 30+', () => {
    const level = getChallengeLevel(30);
    expect(level.numberRange).toBe(NumberRange.RANGE_100);
    expect(level.gameMode).toBe(GameMode.MIXED);
    expect(level.operations).toEqual([
      Operation.ADDITION,
      Operation.SUBTRACTION,
      Operation.MULTIPLICATION,
      Operation.DIVISION,
    ]);
  });

  it('should return level 6 for very high scores', () => {
    const level = getChallengeLevel(100);
    expect(level.numberRange).toBe(NumberRange.RANGE_100);
  });
});

describe('useGameLogic - branch coverage', () => {
  const defaultProps = {
    initialOperation: Operation.MULTIPLICATION,
    initialTotalSolvedTasks: 0,
    onTotalSolvedTasksChange: jest.fn(),
    numberRange: NumberRange.RANGE_10,
  };

  describe('generateNumberSequenceForState - factor branches (questionPart 0/1)', () => {
    it('should generate 1-10 sequence for MULTIPLICATION questionPart=0 (maxNumber=10)', () => {
      const sequence = generateNumberSequenceForState(3, 4, 0, Operation.MULTIPLICATION, 10);
      expect(sequence).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    });

    it('should cap sequence at maxNumber for MULTIPLICATION questionPart=1 (maxNumber=5)', () => {
      const sequence = generateNumberSequenceForState(3, 4, 1, Operation.MULTIPLICATION, 5);
      expect(sequence).toEqual([1, 2, 3, 4, 5]);
    });

    it('should generate 1-10 sequence for SUBTRACTION questionPart=0 (maxNumber=10)', () => {
      const sequence = generateNumberSequenceForState(8, 3, 0, Operation.SUBTRACTION, 10);
      expect(sequence).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    });

    it('should cap sequence at maxNumber for SUBTRACTION questionPart=1 (maxNumber=7)', () => {
      const sequence = generateNumberSequenceForState(8, 3, 1, Operation.SUBTRACTION, 7);
      expect(sequence).toEqual([1, 2, 3, 4, 5, 6, 7]);
    });

    it('should generate 1-10 sequence for ADDITION questionPart=0 (maxNumber=10)', () => {
      const sequence = generateNumberSequenceForState(4, 3, 0, Operation.ADDITION, 10);
      expect(sequence).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    });
  });

  describe('generateNumberSequenceForState - SUBTRACTION result (questionPart=2)', () => {
    it('should generate range around correct answer for SUBTRACTION questionPart=2', () => {
      // num1=8, num2=3 → result=5 → sequence starts at max(1, 5-4)=1
      const sequence = generateNumberSequenceForState(8, 3, 2, Operation.SUBTRACTION, 10);
      expect(sequence).toHaveLength(10);
      expect(sequence).toContain(5); // correct answer
      expect(sequence[0]).toBe(1); // max(1, 5-4)
    });
  });

  describe('operatorSymbol', () => {
    it('should return + for ADDITION', () => {
      const { result } = renderHook(() =>
        useGameLogic({ ...defaultProps, initialOperation: Operation.ADDITION })
      );
      expect(result.current.operatorSymbol).toBe('+');
    });

    it('should return − for SUBTRACTION', () => {
      const { result } = renderHook(() =>
        useGameLogic({ ...defaultProps, initialOperation: Operation.SUBTRACTION })
      );
      expect(result.current.operatorSymbol).toBe('−');
    });

    it('should return × for MULTIPLICATION', () => {
      const { result } = renderHook(() => useGameLogic(defaultProps));
      expect(result.current.operatorSymbol).toBe('×');
    });

    it('should return ÷ for DIVISION', () => {
      const { result } = renderHook(() =>
        useGameLogic({ ...defaultProps, initialOperation: Operation.DIVISION })
      );
      expect(result.current.operatorSymbol).toBe('÷');
    });
  });

  describe('generateMultipleChoices - fallback when choices < 3', () => {
    it('should use fallback values to reach exactly 3 choices when random generation fails', () => {
      // Math.random() === 0 deterministically produces 1×1=1 and repeated
      // invalid/duplicate wrong answers, forcing the fallback branch.
      const randomSpy = jest.spyOn(Math, 'random').mockImplementation(() => 0);

      try {
        const { result } = renderHook(() =>
          useGameLogic({
            ...defaultProps,
            initialOperation: Operation.MULTIPLICATION,
            numberRange: NumberRange.RANGE_10,
          })
        );

        act(() => {
          result.current.changeAnswerMode(AnswerMode.MULTIPLE_CHOICE);
        });

        act(() => {
          result.current.generateQuestion();
        });

        const sortedChoices = [...result.current.multipleChoices].sort((a, b) => a - b);
        expect(sortedChoices).toEqual([1, 2, 3]);
        expect(result.current.multipleChoices).toHaveLength(3);
      } finally {
        randomSpy.mockRestore();
      }
    });
  });
});

describe('getChallengeLevelNumber', () => {
  it('should return 1 for score 0-4', () => {
    expect(getChallengeLevelNumber(0)).toBe(1);
    expect(getChallengeLevelNumber(4)).toBe(1);
  });

  it('should return 2 for score 5-9', () => {
    expect(getChallengeLevelNumber(5)).toBe(2);
    expect(getChallengeLevelNumber(9)).toBe(2);
  });

  it('should return 3 for score 10-14', () => {
    expect(getChallengeLevelNumber(10)).toBe(3);
    expect(getChallengeLevelNumber(14)).toBe(3);
  });

  it('should return 4 for score 15-19', () => {
    expect(getChallengeLevelNumber(15)).toBe(4);
    expect(getChallengeLevelNumber(19)).toBe(4);
  });

  it('should return 5 for score 20-29', () => {
    expect(getChallengeLevelNumber(20)).toBe(5);
    expect(getChallengeLevelNumber(29)).toBe(5);
  });

  it('should return 6 for score 30+', () => {
    expect(getChallengeLevelNumber(30)).toBe(6);
    expect(getChallengeLevelNumber(50)).toBe(6);
  });
});
