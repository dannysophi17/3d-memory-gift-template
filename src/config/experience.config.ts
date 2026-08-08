export interface ExperienceConfig {
  recipient: {
    name: string;
    displayName: string;
  };

  intro: {
    missionLabel: string;
    closedLetterPrompt: string;
    title: string;
    message: string;
    closingMessage: string;
    recipientLabel: string;
    launchButton: string;
  };

  loading: {
    memoriesLabel: string;
  };

  gift: {
    guessQuestion: string;
    guessPlaceholder: string;
    revealButton: string;
    revealedTitle: string;
    celebrationMessage: string;
    answerLabel: string;
    finalHint: string;
  };

  navigation: {
    backToSpace: string;
  };
}

export const experienceConfig: ExperienceConfig = {
  recipient: {
    name: 'Someone special',
    displayName: 'Someone special',
  },

  intro: {
    missionLabel: 'SPECIAL MISSION',
    closedLetterPrompt: 'YOU HAVE A LETTER WAITING...',
    title: 'A special journey awaits you',
    message:
      'Explore each star, discover the memories hidden inside, and unlock the final surprise.',
    closingMessage: 'Good luck!',
    recipientLabel: 'For',
    launchButton: 'LAUNCH',
  },

  loading: {
    memoriesLabel: 'LOADING MEMORIES',
  },

  gift: {
    guessQuestion: 'WHAT DO YOU THINK IT IS?',
    guessPlaceholder: 'Write your guess',
    revealButton: 'REVEAL',
    revealedTitle: 'SURPRISE!',
    celebrationMessage: 'YOU MADE IT TO THE END!',
    answerLabel: 'YOU SAID',
    finalHint:
      'THE UNIVERSE IS NOW OPEN. YOU CAN RETURN TO ANY MEMORY WHENEVER YOU WANT.',
  },

  navigation: {
    backToSpace: 'BACK TO SPACE',
  },
};
