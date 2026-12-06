/*
 * scenarios.js — stage + activity data for "The Garden of Life".
 *
 * Exposes window.Scenarios:
 *   STAGES                 ordered list of the eight stages of the day
 *   HIDDEN_PREDICTIONS     number of initial stages whose AI prediction is hidden
 *   CATEGORIES             activity categories (used by predictor + garden palette)
 *   getStage(step)         stage object for a 0-based step
 *   getActivity(step, id)  activity object for a stage, or null
 *   isValidActivity(step, id)
 *
 * Activity fields:
 *   id        unique within its stage (ids may repeat across stages, e.g. "coffee")
 *   label     text shown to the player
 *   category  one of CATEGORIES keys
 *   typical   0..1 prior of how common this activity is at this time of day
 *   art       key into ACTIVITY_ART (inline SVG illustrations)
 */
(function (global) {
  'use strict';

  var CATEGORIES = {
    rest:    { label: 'Rest',      color: '#b9a6e8', accent: '#7d64c9' },
    move:    { label: 'Movement',  color: '#ff9a8b', accent: '#e0574a' },
    nourish: { label: 'Nourish',   color: '#ffc75f', accent: '#e08a1e' },
    focus:   { label: 'Focus',     color: '#6fd3c7', accent: '#2a9d8f' },
    social:  { label: 'Together',  color: '#ff8fc7', accent: '#d94d97' },
    leisure: { label: 'Leisure',   color: '#9ec5ff', accent: '#4f7fd6' }
  };

  var STAGES = [
    {
      time: '7 AM', hour: 7, period: 'sunrise',
      prompt: 'The sun peeks over the hills. How does your day begin?',
      activities: [
        { id: 'sleep',    label: 'Sleep more',    category: 'rest',    typical: 0.35, art: 'sleep' },
        { id: 'exercise', label: 'Exercise',      category: 'move',    typical: 0.25, art: 'exercise' },
        { id: 'coffee',   label: 'Drink coffee',  category: 'nourish', typical: 0.40, art: 'coffee' }
      ]
    },
    {
      time: '8 AM', hour: 8, period: 'morning',
      prompt: 'Your stomach stirs. What about breakfast?',
      activities: [
        { id: 'cook',  label: 'Cook breakfast', category: 'nourish', typical: 0.30, art: 'cook' },
        { id: 'grab',  label: 'Grab food',      category: 'move',    typical: 0.45, art: 'grab' },
        { id: 'skip',  label: 'Skip breakfast', category: 'focus',   typical: 0.25, art: 'skip' }
      ]
    },
    {
      time: '9 AM', hour: 9, period: 'morning',
      prompt: 'The garden hums with morning light. What fills your hours?',
      activities: [
        { id: 'work',  label: 'Work',  category: 'focus',   typical: 0.50, art: 'work' },
        { id: 'study', label: 'Study', category: 'focus',   typical: 0.30, art: 'study' },
        { id: 'relax', label: 'Relax', category: 'leisure', typical: 0.20, art: 'relax' }
      ]
    },
    {
      time: '12 PM', hour: 12, period: 'noon',
      prompt: 'High noon. The fruit trees cast short shadows.',
      activities: [
        { id: 'lunch', label: 'Eat lunch',         category: 'nourish', typical: 0.55, art: 'lunch' },
        { id: 'walk',  label: 'Take a walk',       category: 'move',    typical: 0.20, art: 'walk' },
        { id: 'work',  label: 'Continue working',  category: 'focus',   typical: 0.25, art: 'work' }
      ]
    },
    {
      time: '3 PM', hour: 15, period: 'afternoon',
      prompt: 'The afternoon grows warm and slow.',
      activities: [
        { id: 'coffee', label: 'Coffee break', category: 'nourish', typical: 0.40, art: 'coffee' },
        { id: 'work',   label: 'Work',         category: 'focus',   typical: 0.40, art: 'work' },
        { id: 'nap',    label: 'Take a nap',   category: 'rest',    typical: 0.20, art: 'sleep' }
      ]
    },
    {
      time: '5 PM', hour: 17, period: 'golden',
      prompt: 'Golden hour spills across the ponds. Where do you go?',
      activities: [
        { id: 'exercise', label: 'Exercise',     category: 'move',   typical: 0.25, art: 'exercise' },
        { id: 'friends',  label: 'Meet friends', category: 'social', typical: 0.30, art: 'friends' },
        { id: 'home',     label: 'Go home',      category: 'rest',   typical: 0.45, art: 'home' }
      ]
    },
    {
      time: '7 PM', hour: 19, period: 'sunset',
      prompt: 'The sky blushes pink and violet. Dinner calls.',
      activities: [
        { id: 'cook',    label: 'Cook dinner', category: 'nourish', typical: 0.40, art: 'cook' },
        { id: 'eatout',  label: 'Eat out',     category: 'social',  typical: 0.25, art: 'eatout' },
        { id: 'order',   label: 'Order food',  category: 'leisure', typical: 0.35, art: 'order' }
      ]
    },
    {
      time: '10 PM', hour: 22, period: 'night',
      prompt: 'Stars bloom overhead. How does your day end?',
      activities: [
        { id: 'read',  label: 'Read',     category: 'focus',   typical: 0.30, art: 'read' },
        { id: 'tv',    label: 'Watch TV', category: 'leisure', typical: 0.35, art: 'tv' },
        { id: 'sleep', label: 'Sleep',    category: 'rest',    typical: 0.35, art: 'sleep' }
      ]
    }
  ];

  function getStage(step) { return STAGES[step] || null; }

  function getActivity(step, id) {
    var stage = getStage(step);
    if (!stage) return null;
    for (var i = 0; i < stage.activities.length; i++) {
      if (stage.activities[i].id === id) return stage.activities[i];
    }
    return null;
  }

  function isValidActivity(step, id) { return getActivity(step, id) !== null; }

  global.Scenarios = {
    STAGES: STAGES,
    HIDDEN_PREDICTIONS: 3,
    CATEGORIES: CATEGORIES,
    getStage: getStage,
    getActivity: getActivity,
    isValidActivity: isValidActivity
  };
})(window);
