
import React from 'react';
import { PushbackMode, ModeConfig } from './types';

export const MODES: ModeConfig[] = [
  {
    id: PushbackMode.LOGICAL,
    label: 'Logical',
    icon: '🧠',
    description: 'Find flaws and missing premises.'
  },
  {
    id: PushbackMode.DEVILS_ADVOCATE,
    label: "Devil's Advocate",
    icon: '🧍',
    description: 'Argue the opposite strongly.'
  },
  {
    id: PushbackMode.FUTURE_YOU,
    label: 'Future You',
    icon: '⏳',
    description: 'A response from 6 months later.'
  },
  {
    id: PushbackMode.WORST_CASE,
    label: 'Worst Case',
    icon: '📉',
    description: 'Pessimistic but realistic outcomes.'
  },
  {
    id: PushbackMode.PROBABILITY,
    label: 'Probability',
    icon: '📊',
    description: 'Base rates and calculated odds.'
  },
  {
    id: PushbackMode.FALSIFICATION,
    label: 'Falsify',
    icon: '🧪',
    description: 'What would prove this wrong?'
  }
];

export const REFLECTION_OPTIONS = [
  { id: 'DISAGREE', label: 'I disagree - here\'s why' },
  { id: 'EXPOSED', label: 'This exposed a weak spot' },
  { id: 'EVIDENCE', label: 'I need more evidence' },
  { id: 'CHANGED', label: 'I\'m changing my mind' },
];
