// Health questionnaire answers → exercise restrictions (spec §6.4).

export function restrictions(health = {}) {
  const { joints = false, pressure = false, pelvic = false, osteo = false, heart = false } = health || {};
  return {
    noJumps: joints || pelvic || osteo,
    noDeepLunges: joints,
    noLoadedFlexion: osteo,
    breathCues: pressure,
    pelvicCues: pelvic,
    doctorWarning: pressure || heart,
    lightOnly: heart,
    advice: [
      pelvic && 'Подтекание — частая и решаемая история. Стоит сходить к специалисту по тазовому дну (урогинеколог или физиотерапевт): он подберёт упражнения именно для тебя.',
      osteo && 'При остеопорозе силовые полезны для костей, но план нагрузки лучше обсудить с врачом.',
    ].filter(Boolean),
  };
}
