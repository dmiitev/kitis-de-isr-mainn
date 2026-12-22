var USERS_KEY = 'kitis-de:users';
var SESSION_KEY = 'kitis-de:session';

var FIO_RE   = /^[А-ЯЁа-яё-]+ [А-ЯЁа-яё-]+( [А-ЯЁа-яё-]+)?$/;
var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
var PASS_RE  = /^(?=.*[A-Za-zА-Яа-яЁё])(?=.*\d).{8,}$/;

function showError(name, msg) {
  var el = document.querySelector('[data-error-for="' + name + '"]');
  if (el) el.textContent = msg;
}
function clearErrors(form) {
  form.querySelectorAll('[data-error-for]').forEach(function (el) { el.textContent = ''; });
}
function getUsers() {
  try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; } catch (e) { return []; }
}
function saveUsers(list) {
  localStorage.setItem(USERS_KEY, JSON.stringify(list));
}

// маска телефона
document.getElementById('phone').addEventListener('input', function () {
  var digits = this.value.replace(/\D/g, '');
  if (digits.length > 0 && (digits[0] === '7' || digits[0] === '8')) {
    digits = digits.slice(1);
  }
  var out = '+7(';
  if (digits.length > 0) out += digits.slice(0, 3);
  if (digits.length >= 3) out += ')-' + digits.slice(3, 6);
  if (digits.length >= 6) out += '-' + digits.slice(6, 8);
  if (digits.length >= 8) out += '-' + digits.slice(8, 10);
  this.value = out;
});

// регистрация
document.getElementById('reg-form').addEventListener('submit', function (e) {
  e.preventDefault();
  clearErrors(this);
  document.getElementById('reg-success').textContent = '';

  var fio = document.getElementById('fio').value.trim();
  var phone = document.getElementById('phone').value.trim();
  var email = document.getElementById('email').value.trim();
  var password = document.getElementById('password').value;
  var password2 = document.getElementById('password2').value;

  var ok = true;

  if (!FIO_RE.test(fio)) {
    showError('fio', 'ФИО: кириллица, 2–3 слова');
    ok = false;
  }

  if (phone.replace(/\D/g, '').length < 11) {
    showError('phone', 'Введите телефон полностью');
    ok = false;
  }

  if (!EMAIL_RE.test(email)) {
    showError('email', 'Неверный формат e-mail');
    ok = false;
  }

  if (!PASS_RE.test(password)) {
    showError('password', 'Минимум 8 символов, буквы и цифры');
    ok = false;
  }

  if (password !== password2) {
    showError('password2', 'Пароли не совпадают');
    ok = false;
  }

  var users = getUsers();
  if (users.some(function (u) { return u.email === email; })) {
    showError('email', 'Этот e-mail уже занят');
    ok = false;
  }

  if (ok) {
    users.push({ fio: fio, phone: phone, email: email, password: password });
    saveUsers(users);
    document.getElementById('reg-success').textContent = 'Готово! Теперь войди';
    this.reset();
  }
});

// вход
document.getElementById('login-form').addEventListener('submit', function (e) {
  e.preventDefault();
  document.getElementById('login-error').textContent = '';

  var email = document.getElementById('login-email').value.trim();
  var password = document.getElementById('login-password').value;

  var users = getUsers();
  var user = users.find(function (u) { return u.email === email; });

  if (!user || user.password !== password) {
    document.getElementById('login-error').textContent = 'Неверный e-mail или пароль';
    return;
  }

  localStorage.setItem(SESSION_KEY, JSON.stringify({ email: email }));
  alert('Вход выполнен: ' + email);
});