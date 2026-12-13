// Load after lessons.js and lessons-real.js, before learn.js.
Object.keys(REAL_LESSONS).forEach(function (n) {
  var lesson = LESSONS[n - 1];
  var data = REAL_LESSONS[n];
  Object.assign(lesson, data, {
    n: lesson.n, id: lesson.id, unit: lesson.unit, unitTitle: lesson.unitTitle,
    real: true, soStatus: data.soStatus
  });
});
