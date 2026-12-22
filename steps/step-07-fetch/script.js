var DATA_URL = '../../data/schedule.json';
var lastUrl = DATA_URL;
var statusEl = document.getElementById('status');
var retryEl = document.getElementById('retry');
var appEl = document.getElementById('app');

function renderDay(day) {
  if (!day || !day.lessons.length) {
    appEl.innerHTML = '<div class="empty">Пар нет</div>';
    return;
  }

  var cards = day.lessons.map(function (l) {
    var room = l.room === null ? 'Дистант' : 'ауд. ' + l.room;
    return '<div class="lesson-card" style="--subject-color:' + l.color + '">' +
      '<span class="lesson-num">' + l.badge + '</span>' +
      '<div>' +
      '<div class="lesson-subject">' + l.subject + '</div>' +
      '<div class="lesson-meta">' + l.start + '–' + l.end + ' · ' + l.teacher + ' · ' + room + '</div>' +
      '</div></div>';
  }).join('');

  appEl.innerHTML = '<h2 class="day-title">' + day.weekday + '</h2>' + cards;
}

async function loadSchedule(url) {
  lastUrl = url;
  statusEl.textContent = 'Загрузка…';
  retryEl.hidden = true;
  appEl.innerHTML = '';

  try {
    var response = await fetch(url);
    if (!response.ok) throw new Error('HTTP ' + response.status);
    var data = await response.json();

    var hasLessons = data.days && data.days.some(function (d) { return d.lessons && d.lessons.length; });

    if (!hasLessons) {
      statusEl.textContent = 'Пар нет';
      appEl.innerHTML = '<div class="empty">Пар нет</div>';
      return;
    }

    renderDay(data.days[0]);
    statusEl.textContent = 'Готово';
  } catch (e) {
    statusEl.textContent = 'Не удалось загрузить расписание';
    retryEl.hidden = false;
  }
}

retryEl.addEventListener('click', function () { loadSchedule(lastUrl); });

loadSchedule(DATA_URL);