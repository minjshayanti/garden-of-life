/*
 * scenarios.js — stage + activity data for "The Garden of Life".
 *
 * Exposes window.Scenarios:
 *   STAGES                 ordered list of the nine stages of the day
 *   HIDDEN_PREDICTIONS     number of initial stages whose AI prediction is hidden
 *   CATEGORIES             activity categories (used by predictor + garden palette)
 *   getStage(step)         stage object for a 0-based step
 *   getActivity(step, id)  activity object for a stage, or null
 *   isValidActivity(step, id)
 *
 * Activity fields:
 *   id        unique within its stage (ids may repeat across stages, e.g. "coffee")
 *   label     text shown to the player
 *   prompt    (stage) short heading shown during the stage
 *   category  one of CATEGORIES keys
 *   typical   0..1 prior of how common this activity is at this time of day
 *   art       key into window.ActivityArt (inline SVG illustrations)
 *   quip      optional short AI reaction shown when this is chosen in the visible phase
 */
(function (global) {
  'use strict';

  var CATEGORIES = {
    rest:    { label: 'Rest',      color: '#b9a6e8', accent: '#7d64c9' },
    move:    { label: 'Movement',  color: '#ff9a8b', accent: '#e0574a' },
    nourish: { label: 'Nourish',   color: '#ffc75f', accent: '#e08a1e' },
    focus:   { label: 'Focus',     color: '#6fd3c7', accent: '#2a9d8f' },
    social:  { label: 'Together',  color: '#ff8fc7', accent: '#d94d97' },
    leisure: { label: 'Leisure',   color: '#9ec5ff', accent: '#4f7fd6' },
    screen:  { label: 'Screens',   color: '#ff6f91', accent: '#c2185b' }
  };

  var STAGES = [
    {
      time: '7 AM', hour: 7, period: 'sunrise', prompt: 'Rise and shine!',
      activities: [
        { id: 'snooze', label: 'Snooze again',    category: 'rest',   typical: 0.40, art: 'sleep', quip: 'Five more minutes, huh?' },
        { id: 'dog',    label: 'Walk the dog',    category: 'move',   typical: 0.25, art: 'dog' },
        { id: 'reels',  label: 'Doomscroll reels', category: 'screen', typical: 0.35, art: 'reels', quip: 'Just one reel? Sure.' }
      ]
    },
    {
      time: '8 AM', hour: 8, period: 'morning', prompt: 'Morning routine',
      activities: [
        { id: 'coffee',   label: 'Make coffee',       category: 'nourish', typical: 0.45, art: 'coffee', quip: 'Powered by caffeine.' },
        { id: 'cook',     label: 'Cook breakfast',    category: 'nourish', typical: 0.25, art: 'cook' },
        { id: 'calendar', label: 'Check my calendar', category: 'focus',   typical: 0.30, art: 'calendar' }
      ]
    },
    {
      time: '9 AM', hour: 9, period: 'morning', prompt: 'Time to get going',
      activities: [
        { id: 'work',   label: 'Get to work',     category: 'focus',  typical: 0.50, art: 'work' },
        { id: 'study',  label: 'Study',           category: 'focus',  typical: 0.25, art: 'study' },
        { id: 'stocks', label: 'Check my stocks', category: 'screen', typical: 0.25, art: 'stocks', quip: 'To the moon?' }
      ]
    },
    {
      time: '12 PM', hour: 12, period: 'noon', prompt: 'Lunchtime!',
      activities: [
        { id: 'lunch', label: 'Eat lunch',          category: 'nourish', typical: 0.50, art: 'lunch' },
        { id: 'walk',  label: 'Take a walk',        category: 'move',    typical: 0.20, art: 'walk' },
        { id: 'work',  label: 'Work through lunch', category: 'focus',   typical: 0.30, art: 'work' }
      ]
    },
    {
      time: '3 PM', hour: 15, period: 'afternoon', prompt: 'Afternoon slump',
      activities: [
        { id: 'coffee', label: 'Coffee break',      category: 'nourish', typical: 0.45, art: 'coffee', quip: 'Powered by caffeine.' },
        { id: 'nap',    label: 'Power nap',         category: 'rest',    typical: 0.20, art: 'sleep' },
        { id: 'reels',  label: 'Watch funny reels', category: 'screen',  typical: 0.35, art: 'reels', quip: 'Just one reel? Sure.' }
      ]
    },
    {
      time: '5 PM', hour: 17, period: 'golden', prompt: 'Work is done!',
      activities: [
        { id: 'gym',     label: 'Hit the gym',       category: 'move',   typical: 0.25, art: 'exercise' },
        { id: 'friends', label: 'Meet friends',      category: 'social', typical: 0.30, art: 'friends' },
        { id: 'home',    label: 'Go straight home',  category: 'rest',   typical: 0.45, art: 'home' }
      ]
    },
    {
      time: '7 PM', hour: 19, period: 'sunset', prompt: 'Dinner time',
      activities: [
        { id: 'cook',    label: 'Cook dinner',   category: 'nourish', typical: 0.35, art: 'cook' },
        { id: 'takeout', label: 'Order takeout', category: 'leisure', typical: 0.40, art: 'order' },
        { id: 'eatout',  label: 'Eat out',       category: 'social',  typical: 0.25, art: 'eatout' }
      ]
    },
    {
      time: '9 PM', hour: 21, period: 'dusk', prompt: 'Evening vibes',
      activities: [
        { id: 'portfolio', label: 'Check my portfolio', category: 'screen',  typical: 0.20, art: 'stocks', quip: 'Still to the moon?' },
        { id: 'dog',       label: 'Walk the dog',       category: 'move',    typical: 0.30, art: 'dog' },
        { id: 'netflix',   label: 'Binge Netflix',      category: 'leisure', typical: 0.50, art: 'tv', quip: 'Next episode loading\u2026' }
      ]
    },
    {
      time: '11 PM', hour: 23, period: 'night', prompt: 'Bedtime?',
      activities: [
        { id: 'read',  label: 'Read a book',        category: 'leisure', typical: 0.25, art: 'read' },
        { id: 'reels', label: 'One last reel\u2026', category: 'screen',  typical: 0.35, art: 'reels', quip: 'Just one reel? Sure.' },
        { id: 'sleep', label: 'Finally sleep',      category: 'rest',    typical: 0.40, art: 'sleep' }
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
