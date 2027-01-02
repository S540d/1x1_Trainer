import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ThemeColors, Operation, AnswerMode, GameState } from '../types/game';
import { DESIGN_TOKENS } from '../utils/constants';
import { Numpad } from './Numpad';

interface GameCardProps {
  gameState: GameState;
  colors: ThemeColors;
  cardAnimatedStyle: {
    transform: ({ scale: Animated.Value } | { translateX: Animated.Value })[];
  };
  operatorSymbol: string;
  multipleChoices: number[];
  numberSequence: number[];
  getCorrectAnswer: () => number;
  onNumberClick: (num: number) => void;
  onChoiceClick: (choice: number) => void;
  onCheck: () => void;
  onNext: () => void;
  t: {
    nextQuestion: string;
    check: string;
  };
}

export function GameCard({
  gameState,
  colors,
  cardAnimatedStyle,
  operatorSymbol,
  multipleChoices,
  numberSequence,
  getCorrectAnswer,
  onNumberClick,
  onChoiceClick,
  onCheck,
  onNext,
  t,
}: GameCardProps) {
  const getGradientColors = (): readonly [string, string] => {
    if (gameState.lastAnswerCorrect === true) return DESIGN_TOKENS.GRADIENT_CORRECT;
    if (gameState.lastAnswerCorrect === false) return DESIGN_TOKENS.GRADIENT_INCORRECT;
    return colors.gradientPrimary;
  };

  const getResult = () => {
    if (gameState.operation === Operation.ADDITION) return gameState.num1 + gameState.num2;
    if (gameState.operation === Operation.SUBTRACTION) return gameState.num1 - gameState.num2;
    if (gameState.operation === Operation.DIVISION) return gameState.num1 / gameState.num2;
    return gameState.num1 * gameState.num2;
  };

  // After a wrong answer the gap is filled with the solution, so the whole task
  // can be read once more before moving on (#466).
  const showSolution = gameState.isAnswerChecked && gameState.lastAnswerCorrect === false;

  const renderNumber = (value: number) => <Text style={styles.questionText}>{value}</Text>;

  const renderGap = () => {
    if (gameState.answerMode !== AnswerMode.INPUT) {
      return showSolution ? (
        renderNumber(getCorrectAnswer())
      ) : (
        <Text style={styles.questionText}>?</Text>
      );
    }
    if (showSolution) {
      return (
        <View style={[styles.answerBox, styles.answerBoxSolution]}>
          <Text style={styles.wrongAnswerText} aria-hidden>
            {gameState.userAnswer}
          </Text>
          <Text style={[styles.answerText, styles.solutionText]}>{getCorrectAnswer()}</Text>
        </View>
      );
    }
    return (
      <View style={styles.answerBox}>
        <Text style={[styles.answerText, gameState.userAnswer === '' && styles.answerPlaceholder]}>
          {gameState.userAnswer || '?'}
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.contentArea}>
      <Animated.View style={[styles.cardWrapper, cardAnimatedStyle]}>
        <LinearGradient
          colors={getGradientColors()}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.questionCard}
        >
          <View style={styles.questionRow}>
            {gameState.questionPart === 0 ? renderGap() : renderNumber(gameState.num1)}

            <Text style={styles.questionText}> {operatorSymbol} </Text>

            {gameState.questionPart === 1 ? renderGap() : renderNumber(gameState.num2)}

            <Text style={styles.questionText}> = </Text>

            {gameState.questionPart === 2 ? renderGap() : renderNumber(getResult())}
          </View>

          <View style={styles.answerArea}>
            {gameState.answerMode === AnswerMode.INPUT && (
              <Numpad
                onNumberClick={onNumberClick}
                onCheck={gameState.isAnswerChecked ? onNext : onCheck}
                userAnswer={gameState.userAnswer}
                isAnswerChecked={gameState.isAnswerChecked}
                checkLabel={t.check}
                nextLabel={t.nextQuestion}
                gradientPrimary={colors.gradientPrimary}
              />
            )}

            {gameState.answerMode === AnswerMode.MULTIPLE_CHOICE && (
              <View style={styles.choicesContainer}>
                <ScrollView style={styles.choicesScroll}>
                  {multipleChoices.map((choice, index) => (
                    <TouchableOpacity
                      key={`${index}-${choice}`}
                      style={[
                        styles.choiceButton,
                        gameState.selectedChoice === choice && styles.choiceButtonSelected,
                        gameState.isAnswerChecked &&
                          choice === getCorrectAnswer() &&
                          styles.choiceButtonCorrect,
                        gameState.isAnswerChecked &&
                          gameState.selectedChoice === choice &&
                          choice !== getCorrectAnswer() &&
                          styles.choiceButtonIncorrect,
                      ]}
                      onPress={() => onChoiceClick(choice)}
                      disabled={gameState.isAnswerChecked}
                    >
                      <Text
                        style={[
                          styles.choiceButtonText,
                          gameState.selectedChoice === choice && styles.choiceButtonTextSelected,
                        ]}
                      >
                        {choice}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
                <GradientCheckButton
                  label={gameState.isAnswerChecked ? t.nextQuestion : t.check}
                  onPress={gameState.isAnswerChecked ? onNext : onCheck}
                  disabled={gameState.selectedChoice === null && !gameState.isAnswerChecked}
                  gradientPrimary={colors.gradientPrimary}
                />
              </View>
            )}

            {gameState.answerMode === AnswerMode.NUMBER_SEQUENCE && (
              <View style={styles.sequenceContainer}>
                <ScrollView style={styles.sequenceScroll}>
                  <View style={styles.sequenceGrid}>
                    {numberSequence.map((num, index) => (
                      <TouchableOpacity
                        key={`${index}-${num}`}
                        style={[
                          styles.sequenceButton,
                          gameState.selectedChoice === num && styles.sequenceButtonSelected,
                          gameState.isAnswerChecked &&
                            num === getCorrectAnswer() &&
                            styles.sequenceButtonCorrect,
                          gameState.isAnswerChecked &&
                            gameState.selectedChoice === num &&
                            num !== getCorrectAnswer() &&
                            styles.sequenceButtonIncorrect,
                        ]}
                        onPress={() => onChoiceClick(num)}
                        disabled={gameState.isAnswerChecked}
                      >
                        <Text
                          style={[
                            styles.sequenceButtonText,
                            gameState.selectedChoice === num && styles.sequenceButtonTextSelected,
                          ]}
                        >
                          {num}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
                <GradientCheckButton
                  label={gameState.isAnswerChecked ? t.nextQuestion : t.check}
                  onPress={gameState.isAnswerChecked ? onNext : onCheck}
                  disabled={gameState.selectedChoice === null && !gameState.isAnswerChecked}
                  gradientPrimary={colors.gradientPrimary}
                />
              </View>
            )}
          </View>
        </LinearGradient>
      </Animated.View>
    </View>
  );
}

function GradientCheckButton({
  label,
  onPress,
  disabled,
  gradientPrimary,
}: {
  label: string;
  onPress: () => void;
  disabled: boolean;
  gradientPrimary: readonly [string, string];
}) {
  if (disabled) {
    return (
      <View style={[styles.checkButton, styles.checkButtonDisabled]}>
        <Text style={styles.checkButtonText}>{label}</Text>
      </View>
    );
  }
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85}>
      <LinearGradient
        colors={gradientPrimary}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.checkButton}
      >
        <Text style={styles.checkButtonText}>{label}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  contentArea: {
    flex: 1,
    padding: DESIGN_TOKENS.SPACING_LG,
    gap: DESIGN_TOKENS.SPACING_XS,
  },
  cardWrapper: {
    flex: 1,
    borderRadius: DESIGN_TOKENS.RADIUS_XL,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
  },
  questionCard: {
    flex: 1,
    width: '100%',
    borderRadius: DESIGN_TOKENS.RADIUS_XL,
    padding: DESIGN_TOKENS.SPACING_XXL,
    alignItems: 'center',
    justifyContent: 'center',
    gap: DESIGN_TOKENS.SPACING_LG,
  },
  questionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  questionText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#fff',
    fontFamily: DESIGN_TOKENS.FONT_NUMBER,
  },
  answerBox: {
    width: 120,
    height: 60,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: DESIGN_TOKENS.RADIUS_LG,
    justifyContent: 'center',
    alignItems: 'center',
  },
  answerText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    fontFamily: DESIGN_TOKENS.FONT_NUMBER,
  },
  answerBoxSolution: {
    backgroundColor: '#fff',
  },
  solutionText: {
    color: '#047857',
    lineHeight: 32,
  },
  wrongAnswerText: {
    fontSize: 14,
    lineHeight: 18,
    color: '#64748B',
    textDecorationLine: 'line-through',
    fontFamily: DESIGN_TOKENS.FONT_NUMBER,
  },
  answerPlaceholder: {
    color: 'rgba(255,255,255,0.6)',
  },
  answerArea: {
    width: '100%',
    flex: 1,
    minHeight: 0,
  },
  choicesContainer: {
    width: '100%',
    flex: 1,
    flexDirection: 'column',
  },
  choicesScroll: {
    flex: 1,
    marginBottom: DESIGN_TOKENS.SPACING_MD,
  },
  choiceButton: {
    width: '100%',
    height: 60,
    backgroundColor: DESIGN_TOKENS.CHOICE_BUTTON_BG,
    borderRadius: DESIGN_TOKENS.RADIUS_LG,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: DESIGN_TOKENS.SPACING_SM,
  },
  choiceButtonSelected: {
    backgroundColor: DESIGN_TOKENS.CHOICE_SELECTED_BG,
    borderWidth: 2,
    borderColor: DESIGN_TOKENS.CHOICE_SELECTED_BORDER,
  },
  choiceButtonCorrect: {
    backgroundColor: DESIGN_TOKENS.CHOICE_CORRECT_BG,
    borderWidth: 2,
    borderColor: DESIGN_TOKENS.CHOICE_CORRECT_BORDER,
  },
  choiceButtonIncorrect: {
    backgroundColor: DESIGN_TOKENS.CHOICE_INCORRECT_BG,
    borderWidth: 2,
    borderColor: DESIGN_TOKENS.CHOICE_INCORRECT_BORDER,
  },
  choiceButtonText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    fontFamily: DESIGN_TOKENS.FONT_NUMBER,
  },
  choiceButtonTextSelected: {
    color: '#667eea',
  },
  checkButton: {
    width: '100%',
    height: 56,
    borderRadius: DESIGN_TOKENS.NUMPAD_BORDER_RADIUS,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: DESIGN_TOKENS.SPACING_SM,
    flexShrink: 0,
  },
  checkButtonDisabled: {
    backgroundColor: '#94A3B8',
  },
  checkButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  sequenceContainer: {
    width: '100%',
    flex: 1,
    flexDirection: 'column',
  },
  sequenceScroll: {
    flex: 1,
    marginBottom: DESIGN_TOKENS.SPACING_MD,
  },
  sequenceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  sequenceButton: {
    width: '48%',
    height: 48,
    backgroundColor: DESIGN_TOKENS.CHOICE_BUTTON_BG,
    borderRadius: DESIGN_TOKENS.RADIUS_LG,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: DESIGN_TOKENS.SPACING_SM,
  },
  sequenceButtonSelected: {
    backgroundColor: DESIGN_TOKENS.CHOICE_SELECTED_BG,
    borderWidth: 2,
    borderColor: DESIGN_TOKENS.CHOICE_SELECTED_BORDER,
  },
  sequenceButtonCorrect: {
    backgroundColor: DESIGN_TOKENS.CHOICE_CORRECT_BG,
    borderWidth: 2,
    borderColor: DESIGN_TOKENS.CHOICE_CORRECT_BORDER,
  },
  sequenceButtonIncorrect: {
    backgroundColor: DESIGN_TOKENS.CHOICE_INCORRECT_BG,
    borderWidth: 2,
    borderColor: DESIGN_TOKENS.CHOICE_INCORRECT_BORDER,
  },
  sequenceButtonText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    fontFamily: DESIGN_TOKENS.FONT_NUMBER,
  },
  sequenceButtonTextSelected: {
    color: '#667eea',
  },
});
