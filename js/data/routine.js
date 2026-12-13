// Daily routine: parts of the day, suggestions, activity kinds, water constants.

export const PARTS = [
  { id: 'morning', title: 'Утро' },
  { id: 'day', title: 'День' },
  { id: 'evening', title: 'Вечер' },
];

// Moments to attach the daily Глоток to. None of them is right after a meal:
// strength work on a full stomach is uncomfortable, before a meal is fine.
export const ANCHOR_GROUPS = [
  ['morning', 'Утро', ['после умывания', 'пока варится утренний кофе', 'перед завтраком']],
  ['day', 'День', ['перед обедом', 'в перерыве между делами']],
  ['evening', 'Вечер', ['когда пришла домой и переоделась', 'пока готовится ужин', 'перед вечерним душем']],
];
export const ANCHOR_PRESETS = ANCHOR_GROUPS.flatMap(([, , labels]) => labels);

export const ROUTINE_SUGGESTIONS = {
  morning: ['стакан воды после пробуждения', 'зарядка', 'уход за лицом', 'завтрак без телефона'],
  day: ['прогулка после обеда', 'размяться после долгого сидения', 'перекус с белком'],
  evening: ['прогулка', 'растяжка перед сном', 'без телефона за час до сна', 'приготовить вещи на завтра'],
};

export const ACTIVITY_KINDS = ['Прогулка', 'Йога', 'Бассейн', 'Танцы', 'Растяжка', 'Велосипед'];
export const ACTIVITY_MINUTES = [10, 20, 30, 45, 60];

export const MAX_ITEMS_PER_PART = 12;
export const MAX_LABEL = 60;
export const WATER_DEFAULT_GOAL = 8;
export const WATER_MIN_GOAL = 4;
export const WATER_MAX_GOAL = 16;
export const GLASS_ML = 250;

export const FEEL_OPTIONS = [
  { value: 'bad', label: 'плохо' },
  { value: 'meh', label: 'так себе' },
  { value: 'good', label: 'хорошо' },
];
