var FAV_KEY = 'kitis-de:fav';
var GROUP = 'ИСр24-1';
function renderDay(dayIndex) {
  var day = SCHEDULE.days[dayIndex];
  var app = document.getElementById('app');

  if (!day || !day.lessons.length) {
    app.innerHTML = '<div class="empty">Пар нет</div>';
    return;
  }
  var cards = day.lessons.map(function (l) {
    var room = l.room === null ? 'Дистант' : 'ауд. ' + l.room;
    return '<div class="lesson-card" style="--subject-color:' + l.color + '">' +
      '<span class="lesson-num">' + l.badge + '</span>' +
      '<div class="lesson-body">' +
      '<div class="lesson-subject">' + l.subject + '</div>' +
      '<div class="lesson-meta">' + l.start + '–' + l.end + ' · ' + l.teacher + ' · ' + room + '</div>' +
      '</div></div>';
  }).join('');

  app.innerHTML = '<h2 class="day-title">' + day.weekday + '</h2>' + cards;
}
function selectDay(i) {
  document.querySelectorAll('.day-btn').forEach(function (btn) {
    btn.classList.remove('active');
  });
  var btn = document.querySelector('.day-btn[data-day="' + i + '"]');
  if (btn) btn.classList.add('active');
  renderDay(i);
}
document.querySelectorAll('.day-btn').forEach(function (btn) {
  btn.addEventListener('click', function () {
    selectDay(Number(btn.dataset.day));
  });
});
function updateFavBtn() {
  var favBtn = document.getElementById('fav-btn');
  var isFav = localStorage.getItem(FAV_KEY) === GROUP;
  favBtn.setAttribute('aria-pressed', isFav ? 'true' : 'false');
  favBtn.textContent = isFav ? '★ В избранном' : '☆ В избранное';
}
document.getElementById('fav-btn').addEventListener('click', function () {
  if (localStorage.getItem(FAV_KEY) === GROUP) {
    localStorage.removeItem(FAV_KEY);
  } else {
    localStorage.setItem(FAV_KEY, GROUP);
  }
  updateFavBtn();
});
function getNow() {
  var nowParam = new URLSearchParams(location.search).get('now');
  if (nowParam) return new Date(nowParam);
  return new Date();
}
function findDayIndex(now) {
  var y = now.getFullYear();
  var m = now.getMonth();
  var d = now.getDate();
  for (var i = 0; i < SCHEDULE.days.length; i++) {
    var date = new Date(SCHEDULE.days[i].date);
    if (date.getFullYear() === y && date.getMonth() === m && date.getDate() === d) {
      return i;
    }
  }
  return null;
}
function timeToMin(t) {
  var parts = t.split(':');
  return Number(parts[0]) * 60 + Number(parts[1]);
}
function tick() {
  var now = getNow();
  var nowMin = now.getHours() * 60 + now.getMinutes();
  var nowSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  document.querySelectorAll('.lesson-card').forEach(function (c) {
    c.classList.remove('current');
  });
  var dayIndex = findDayIndex(now);
  if (dayIndex === null) {
    document.getElementById('timer').textContent = '';
    return;
  }
  var day = SCHEDULE.days[dayIndex];
  var currentCard = null;
  var endSec = null;
  day.lessons.forEach(function (l, idx) {
    var startMin = timeToMin(l.start);
    var endMin = timeToMin(l.end);
    var startSec = startMin * 60;
    var endSecL = endMin * 60;
    if (nowSec >= startSec && nowSec < endSecL) {
      var cards = document.querySelectorAll('.lesson-card');
      if (cards[idx]) {
        cards[idx].classList.add('current');
        currentCard = cards[idx];
        endSec = endSecL;
      }
    }
  });
  var timer = document.getElementById('timer');
  if (currentCard && endSec !== null) {
    var diff = Math.ceil((endSec - nowSec) / 60);
    timer.textContent = 'До конца пары: ' + diff + ' мин';
  } else {
    timer.textContent = '';
  }
}
updateFavBtn();
var now = getNow();
var dayIndex = findDayIndex(now);
if (dayIndex !== null) {
  selectDay(dayIndex);
} else {
  selectDay(0);
}
tick();
setInterval(tick, 1000);