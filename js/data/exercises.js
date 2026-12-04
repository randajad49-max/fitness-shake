// Exercise library. Each pattern is a ladder: step 0 is the easiest.
// equip: what must be owned (miniBand, longBand, dumbbells). props: what the figure draws.
// tags: jump, deepLunge, loadedFlexion (filtered by health / check-in).

export const MAIN_PATTERNS = ['squat', 'hinge', 'lunge', 'push', 'pull', 'press', 'core', 'balance'];

const ex = (id, name, pattern, step, o) => ({
  id, name, pattern, step,
  equip: o.equip || [],
  travel: o.travel ?? !(o.equip || []).includes('dumbbells'),
  mode: o.mode || 'reps',
  cues: o.cues,
  tags: o.tags || [],
  pose: o.pose,
  props: o.props || [],
});

export const EXERCISES = [
  // ── Приседание
  ex('sq_chair', 'Присед на стул', 'squat', 0, {
    pose: ['stand', 'chairSit'], props: ['chair'],
    cues: ['Стопы на ширине плеч, стул сзади', 'Отведи таз назад и коснись стула, не плюхаясь', 'Встань, толкаясь пятками, выдох на подъёме'],
  }),
  ex('sq_body', 'Присед со своим весом', 'squat', 1, {
    pose: ['stand', 'squat'],
    cues: ['Колени смотрят туда же, куда носки', 'Спина прямая, грудь раскрыта', 'Опускайся настолько, насколько комфортно, выдох на подъёме'],
  }),
  ex('sq_pause', 'Присед с паузой внизу', 'squat', 2, {
    pose: ['stand', 'squat'],
    cues: ['Опускайся медленно, на счёт три', 'Задержись внизу на две секунды', 'Мощно встань, выдох на подъёме'],
  }),
  ex('sq_goblet', 'Гоблет-присед с гантелью', 'squat', 3, {
    equip: ['dumbbells'], pose: ['standGoblet', 'squatGoblet'], props: ['dumbbellChest'],
    cues: ['Держи гантель у груди двумя руками', 'Локти внутри коленей внизу', 'Вставай, толкаясь всей стопой, выдох на подъёме'],
  }),

  // ── Мост и наклон (задняя поверхность)
  ex('hg_bridge', 'Ягодичный мост', 'hinge', 0, {
    pose: ['bridgeDown', 'bridgeUp'], props: ['mat'],
    cues: ['Лёжа на спине, стопы близко к тазу', 'Подними таз, сжимая ягодицы, выдох наверху', 'Не прогибай поясницу, рёбра опущены'],
  }),
  ex('hg_bridge_band', 'Мост с мини-петлёй', 'hinge', 1, {
    equip: ['miniBand'], pose: ['bridgeDown', 'bridgeUp'], props: ['mat', 'miniBand'],
    cues: ['Петля чуть выше коленей', 'Колени слегка разводи в стороны против резинки', 'Наверху задержись на секунду'],
  }),
  ex('hg_bridge_db', 'Мост с гантелью', 'hinge', 2, {
    equip: ['dumbbells'], pose: ['bridgeDown', 'bridgeUp'], props: ['mat', 'dumbbellHip'],
    cues: ['Положи гантель на таз и придерживай руками', 'Поднимай таз, толкаясь пятками', 'Опускайся медленно, на счёт три'],
  }),
  ex('hg_bridge_single', 'Мост на одной ноге', 'hinge', 3, {
    pose: ['bridgeSingleDown', 'bridgeSingleUp'], props: ['mat'],
    cues: ['Одна нога вытянута или согнута над полом', 'Таз поднимается ровно, без перекоса', 'Повторы на каждую ногу'],
  }),
  ex('hg_rdl', 'Румынская тяга с гантелями', 'hinge', 4, {
    equip: ['dumbbells'], tags: ['loadedFlexion'], pose: ['standDb', 'hingeDb'], props: ['dumbbellHands'],
    cues: ['Колени чуть согнуты, спина всё время прямая', 'Отводи таз назад, гантели скользят вдоль ног', 'Возвращайся, сжимая ягодицы, выдох на подъёме'],
  }),

  // ── Выпад
  ex('lg_support', 'Неглубокий сплит-присед с опорой', 'lunge', 0, {
    pose: ['splitUp', 'splitHalf'], props: ['wall'],
    cues: ['Держись рукой за стену или спинку стула', 'Одна нога впереди, другая сзади на носке', 'Опускайся неглубоко, без боли, повторы на каждую ногу'],
  }),
  ex('lg_split', 'Сплит-присед', 'lunge', 1, {
    tags: ['deepLunge'], pose: ['splitUp', 'splitDown'],
    cues: ['Широкий шаг, корпус вертикально', 'Опускайся прямо вниз, заднее колено к полу', 'Повторы на каждую ногу, выдох на подъёме'],
  }),
  ex('lg_reverse', 'Обратный выпад', 'lunge', 2, {
    tags: ['deepLunge'], pose: ['stand', 'splitDown'],
    cues: ['Шагни назад и опустись', 'Переднее колено над стопой', 'Вернись, толкаясь передней пяткой'],
  }),
  ex('lg_stepup', 'Шаг на ступеньку', 'lunge', 3, {
    pose: ['stepDown', 'stepUp'], props: ['step'],
    cues: ['Ступенька или устойчивая низкая скамья', 'Поднимайся, толкаясь пяткой верхней ноги', 'Спускайся медленно, повторы на каждую ногу'],
  }),
  ex('lg_db_reverse', 'Выпады назад с гантелями', 'lunge', 4, {
    equip: ['dumbbells'], tags: ['deepLunge'], pose: ['standDb', 'splitDownDb'], props: ['dumbbellHands'],
    cues: ['Гантели в опущенных руках', 'Шаг назад, корпус ровно', 'Возвращайся с выдохом, ноги по очереди'],
  }),

  // ── Жим от себя
  ex('ps_wall', 'Отжимания от стены', 'push', 0, {
    pose: ['wallPushOut', 'wallPushIn'], props: ['wall'],
    cues: ['Ладони на стене на уровне плеч', 'Тело — одна прямая линия', 'Локти под углом 45°, выдох на отталкивании'],
  }),
  ex('ps_table', 'Отжимания от стола', 'push', 1, {
    pose: ['tablePushUp', 'tablePushDown'], props: ['table'],
    cues: ['Руки на краю устойчивого стола', 'Корпус не провисает', 'Грудь к краю стола, выдох вверх'],
  }),
  ex('ps_knee', 'Отжимания с колен', 'push', 2, {
    pose: ['kneePushUp', 'kneePushDown'], props: ['mat'],
    cues: ['Колени на коврике, ладони под плечами', 'Прямая линия от колен до головы', 'Опускайся медленно, выдох вверх'],
  }),
  ex('ps_floor_press', 'Жим гантелей лёжа на полу', 'push', 3, {
    equip: ['dumbbells'], pose: ['floorPressDown', 'floorPressUp'], props: ['mat', 'dumbbellHands'],
    cues: ['Лёжа на спине, колени согнуты', 'Локти касаются пола, гантели над грудью', 'Выжимай вверх с выдохом'],
  }),

  // ── Тяга к себе
  ex('pl_prone_w', 'Сведение лопаток лёжа «W»', 'pull', 0, {
    mode: 'time', pose: ['proneRest', 'proneW'], props: ['mat'],
    cues: ['Лёжа на животе, руки буквой W', 'Сводя лопатки, приподними локти и кисти', 'Шея длинная, взгляд в пол'],
  }),
  ex('pl_apart', 'Разведение резинки перед грудью', 'pull', 1, {
    equip: ['longBand'], pose: ['bandApartIn', 'bandApartOut'], props: ['bandHands'],
    cues: ['Резинка в прямых руках перед грудью', 'Разведи руки, сводя лопатки', 'Возвращай медленно, не бросай'],
  }),
  ex('pl_row_band', 'Тяга резинки к поясу', 'pull', 2, {
    equip: ['longBand'], pose: ['rowReach', 'rowPull'], props: ['band'],
    cues: ['Резинка вокруг стоп сидя или закреплена спереди', 'Тяни локти назад вдоль корпуса', 'Плечи вниз, от ушей'],
  }),
  ex('pl_row_db', 'Тяга гантели в наклоне с опорой', 'pull', 3, {
    equip: ['dumbbells'], pose: ['dbRowDown', 'dbRowUp'], props: ['chair', 'dumbbellHands'],
    cues: ['Одна рука на стуле, спина прямая', 'Тяни гантель к поясу, локоть вдоль тела', 'Повторы на каждую руку'],
  }),

  // ── Жим вверх
  ex('pr_wall_slide', 'Скольжение руками по стене', 'press', 0, {
    pose: ['wallSlideDown', 'wallSlideUp'], props: ['wall'],
    cues: ['Спиной к стене, руки буквой W на стене', 'Скользи руками вверх, не отрывая их', 'Поясница прижата, рёбра вниз'],
  }),
  ex('pr_band', 'Жим резинки вверх', 'press', 1, {
    equip: ['longBand'], pose: ['pressDown', 'pressUp'], props: ['band'],
    cues: ['Встань на резинку, концы у плеч', 'Выжми руки вверх с выдохом', 'Не прогибайся в пояснице'],
  }),
  ex('pr_db', 'Жим гантелей вверх', 'press', 2, {
    equip: ['dumbbells'], pose: ['pressDown', 'pressUp'], props: ['dumbbellHands'],
    cues: ['Гантели у плеч, живот подтянут', 'Выжимай вверх с выдохом', 'Опускай медленно'],
  }),

  // ── Кор
  ex('co_deadbug', 'Мёртвый жук', 'core', 0, {
    pose: ['deadbugA', 'deadbugB'], props: ['mat'],
    cues: ['Лёжа на спине, руки и колени вверх', 'Опускай противоположные руку и ногу', 'Поясница прижата к полу, дыши ровно'],
  }),
  ex('co_birddog', 'Птица-собака', 'core', 1, {
    pose: ['birddogA', 'birddogB'], props: ['mat'],
    cues: ['На четвереньках, спина как столик', 'Вытяни противоположные руку и ногу', 'Таз не заваливается, медленно'],
  }),
  ex('co_plank', 'Планка с колен или полная', 'core', 2, {
    mode: 'time', pose: ['kneePlank', 'plank'], props: ['mat'],
    cues: ['Локти под плечами', 'Тело ровное, ягодицы подтянуты', 'Дыши, не задерживай дыхание'],
  }),
  ex('co_side', 'Боковая планка с колен', 'core', 3, {
    mode: 'time', pose: ['sidePlankDown', 'sidePlankUp'], props: ['mat'],
    cues: ['Локоть под плечом, колени согнуты', 'Подними таз в одну линию', 'Половину времени на каждую сторону'],
  }),
  ex('co_pallof', 'Жим резинки от груди с антиротацией', 'core', 4, {
    equip: ['longBand'], pose: ['pallofIn', 'pallofOut'], props: ['bandAnchor'],
    cues: ['Резинка закреплена сбоку на уровне груди', 'Выпрями руки вперёд, не давая корпусу повернуться', 'Повторы на каждую сторону'],
  }),

  // ── Баланс и кости
  ex('bl_single', 'Стойка на одной ноге', 'balance', 0, {
    mode: 'time', pose: ['oneLeg', 'oneLegArms'], props: ['wall'],
    cues: ['Рядом опора на всякий случай', 'Колено опорной ноги мягкое', 'Половину времени на каждую ногу'],
  }),
  ex('bl_calf', 'Подъёмы на носки', 'balance', 1, {
    pose: ['calfDown', 'calfUp'], props: ['wall'],
    cues: ['Держись за стену', 'Поднимись на носки как можно выше', 'Опускайся медленно, на счёт три'],
  }),
  ex('bl_superman', '«Лодочка» лёжа', 'balance', 2, {
    mode: 'time', pose: ['supermanDown', 'supermanUp'], props: ['mat'],
    cues: ['Лёжа на животе, руки вперёд', 'Чуть приподними руки и ноги', 'Шея длинная, без резких движений'],
  }),
  ex('bl_lateral', 'Шаги в сторону с мини-петлёй', 'balance', 3, {
    mode: 'time', equip: ['miniBand'], pose: ['lateralA', 'lateralB'], props: ['miniBand'],
    cues: ['Петля над коленями или на щиколотках', 'Полуприсед, шаги в сторону', 'Половину времени вправо, половину влево'],
  }),
  ex('bl_farmer', 'Прогулка с гантелями', 'balance', 4, {
    mode: 'time', equip: ['dumbbells'], pose: ['farmerA', 'farmerB'], props: ['dumbbellHands'],
    cues: ['Тяжёлые гантели в опущенных руках', 'Иди ровно, плечи вниз', 'Короткие уверенные шаги'],
  }),

  // ── Прыжки (только когда разрешено)
  ex('jp_hops', 'Мини-прыжки на носках', 'jump', 0, {
    mode: 'time', tags: ['jump'], pose: ['hopA', 'hopB'],
    cues: ['Невысокие пружинистые прыжки', 'Приземляйся мягко на носки', 'Остановись, если неприятно'],
  }),
  ex('jp_squat', 'Прыжок из приседа', 'jump', 1, {
    mode: 'time', tags: ['jump'], pose: ['squat', 'jumpUp'],
    cues: ['Полуприсед и прыжок вверх', 'Мягкое приземление в присед', 'Между прыжками короткая пауза'],
  }),

  // ── Разминка
  ex('wu_march', 'Марш на месте', 'warmup', 0, {
    mode: 'time', pose: ['marchA', 'marchB'],
    cues: ['Высоко поднимай колени', 'Работай руками', 'Дыши свободно'],
  }),
  ex('wu_shoulders', 'Круги плечами', 'warmup', 1, {
    mode: 'time', pose: ['armsCircleA', 'armsCircleB'],
    cues: ['Руки в стороны или на плечах', 'Большие плавные круги', 'Смени направление на середине'],
  }),
  ex('wu_catcow', 'Кошка-корова', 'warmup', 2, {
    mode: 'time', pose: ['catA', 'catB'], props: ['mat'],
    cues: ['На четвереньках', 'Округли спину на выдохе', 'Прогнись на вдохе, плавно'],
  }),
  ex('wu_side', 'Наклоны в стороны', 'warmup', 3, {
    mode: 'time', pose: ['sideBendA', 'sideBendB'],
    cues: ['Стопы на ширине плеч', 'Тянись рукой вверх и в сторону', 'По очереди вправо и влево'],
  }),
  ex('wu_hips', 'Круги тазом', 'warmup', 4, {
    mode: 'time', pose: ['hipCircleA', 'hipCircleB'],
    cues: ['Руки на поясе', 'Плавные круги тазом', 'Смени направление на середине'],
  }),

  // ── Заминка
  ex('cd_quad', 'Растяжка передней поверхности бедра', 'cooldown', 0, {
    mode: 'time', pose: ['quadStretch', 'quadStretch'], props: ['wall'],
    cues: ['Держись за стену', 'Возьмись за стопу и подтяни пятку к ягодице', 'Половину времени на каждую ногу'],
  }),
  ex('cd_chest', 'Растяжка груди у стены', 'cooldown', 1, {
    mode: 'time', pose: ['chestStretch', 'chestStretch'], props: ['wall'],
    cues: ['Предплечье на стене', 'Мягко поверни корпус от стены', 'Половину времени на каждую сторону'],
  }),
  ex('cd_hamstring', 'Растяжка задней поверхности бедра', 'cooldown', 2, {
    mode: 'time', pose: ['hamstringA', 'hamstringB'],
    cues: ['Пятка вперёд, носок на себя', 'Наклонись с прямой спиной', 'Без рывков, ноги по очереди'],
  }),
  ex('cd_child', 'Поза ребёнка', 'cooldown', 3, {
    mode: 'time', pose: ['childA', 'childB'], props: ['mat'],
    cues: ['Сядь на пятки, руки вперёд', 'Расслабь спину и шею', 'Дыши глубоко'],
  }),
  ex('cd_breath', 'Дыхание животом', 'cooldown', 4, {
    mode: 'time', pose: ['breathA', 'breathB'], props: ['mat'],
    cues: ['Лёжа или сидя, ладонь на животе', 'Вдох носом, живот поднимается', 'Медленный выдох, тело расслабляется'],
  }),
];

const BY_ID = new Map(EXERCISES.map((e) => [e.id, e]));

export function byId(id) {
  return BY_ID.get(id);
}

export function ladder(pattern) {
  return EXERCISES.filter((e) => e.pattern === pattern).sort((a, b) => a.step - b.step);
}
