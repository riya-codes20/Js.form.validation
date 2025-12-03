/* script.js
   Professional Blue form validation
   - Uses event listeners (input + submit)
   - Multiple functions, loops, if/else
   - Comments provided for readability
*/

// ---- Helper: create inline SVG icons (check & cross) ----
function svgCheck() {
  return `
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path class="checkmark" d="M20 6L9 17l-5-5"></path>
    </svg>`;
}
function svgCross() {
  return `
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path class="cross" d="M6 6l12 12M18 6L6 18"></path>
    </svg>`;
}

// ---- Grab elements once ----
const form = document.getElementById('signupForm');
const fullName = document.getElementById('fullName');
const email = document.getElementById('email');
const phone = document.getElementById('phone');
const password = document.getElementById('password');
const confirmPassword = document.getElementById('confirmPassword');

const fields = [
  {el: fullName, validator: validateName, errorEl: document.getElementById('nameError')},
  {el: email, validator: validateEmail, errorEl: document.getElementById('emailError')},
  {el: phone, validator: validatePhone, errorEl: document.getElementById('phoneError')},
  {el: password, validator: validatePassword, errorEl: document.getElementById('passwordError')},
  {el: confirmPassword, validator: validateConfirmPassword, errorEl: document.getElementById('confirmPasswordError')}
];

// attach input listeners for live validation
fields.forEach(f => {
  f.el.addEventListener('input', () => {
    f.validator(); // validate live
  });
  // accessibility: validate on blur as well
  f.el.addEventListener('blur', () => { f.validator(); });
});

// Utility: show icon & feedback
function setValid(fieldEl, feedbackEl) {
  fieldEl.classList.remove('input-invalid', 'shake');
  fieldEl.classList.add('input-valid');
  feedbackEl.textContent = '';
  const iconSlot = fieldEl.parentElement.querySelector('.icon-slot');
  iconSlot.innerHTML = svgCheck();
}
function setInvalid(fieldEl, feedbackEl, message) {
  fieldEl.classList.remove('input-valid');
  fieldEl.classList.add('input-invalid', 'shake');
  feedbackEl.textContent = message;
  const iconSlot = fieldEl.parentElement.querySelector('.icon-slot');
  iconSlot.innerHTML = svgCross();
  // remove shake class after animation to allow repeated shakes
  setTimeout(() => fieldEl.classList.remove('shake'), 360);
}

// ---- Validation rules ----

// 1) Full name: min 5 characters
function validateName() {
  const val = fullName.value.trim();
  const err = document.getElementById('nameError');
  if (val.length === 0) {
    setInvalid(fullName, err, 'Full name is required.');
    return false;
  }
  if (val.length < 5) {
    setInvalid(fullName, err, 'Name must be at least 5 characters.');
    return false;
  }
  setValid(fullName, err);
  return true;
}

// 2) Email: must contain '@' and a dot after @ (basic)
function validateEmail() {
  const val = email.value.trim();
  const err = document.getElementById('emailError');
  if (val.length === 0) {
    setInvalid(email, err, 'Email is required.');
    return false;
  }
  if (!val.includes('@')) {
    setInvalid(email, err, 'Enter a valid email (must contain @).');
    return false;
  }
  // additional basic check: dot after @
  const parts = val.split('@');
  if (parts.length !== 2 || !parts[1].includes('.')) {
    setInvalid(email, err, 'Enter a valid email (e.g. user@example.com).');
    return false;
  }
  setValid(email, err);
  return true;
}

// 3) Phone: must be 10 digits, numeric, and NOT '123456789'
function validatePhone() {
  const val = phone.value.trim();
  const err = document.getElementById('phoneError');
  if (val.length === 0) {
    setInvalid(phone, err, 'Phone number is required.');
    return false;
  }
  // digits only
  if (!/^\d+$/.test(val)) {
    setInvalid(phone, err, 'Phone must contain only digits.');
    return false;
  }
  if (val.length !== 10) {
    setInvalid(phone, err, 'Phone must be a 10-digit number.');
    return false;
  }
  // disallow specific bad pattern (assignment requirement)
  if (val === '123456789' || val === '1234567890') {
    setInvalid(phone, err, 'Phone number cannot be sequential 123456789...');
    return false;
  }
  setValid(phone, err);
  return true;
}

// 4) Password: min 8 chars, not 'password', not equal to name
function validatePassword() {
  const val = password.value;
  const nameLower = fullName.value.trim().toLowerCase();
  const err = document.getElementById('passwordError');

  if (val.length === 0) {
    setInvalid(password, err, 'Password is required.');
    return false;
  }
  if (val.length < 8) {
    setInvalid(password, err, 'Password must be at least 8 characters.');
    return false;
  }
  if (val.toLowerCase() === 'password') {
    setInvalid(password, err, "Password cannot be 'password'.");
    return false;
  }
  if (nameLower && val.toLowerCase() === nameLower) {
    setInvalid(password, err, 'Password cannot be your name.');
    return false;
  }
  // optional: require at least two character classes (letters+numbers)
  const hasLetter = /[a-zA-Z]/.test(val);
  const hasDigit = /\d/.test(val);
  if (!(hasLetter && hasDigit)) {
    setInvalid(password, err, 'Use at least letters and numbers for stronger password.');
    return false;
  }
  setValid(password, err);
  // also revalidate confirm password if present
  if (confirmPassword.value.trim() !== '') validateConfirmPassword();
  return true;
}

// 5) Confirm password: must match
function validateConfirmPassword() {
  const err = document.getElementById('confirmPasswordError');
  if (confirmPassword.value.length === 0) {
    setInvalid(confirmPassword, err, 'Please confirm your password.');
    return false;
  }
  if (confirmPassword.value !== password.value) {
    setInvalid(confirmPassword, err, 'Passwords do not match.');
    return false;
  }
  setValid(confirmPassword, err);
  return true;
}

// ---- Final submit handler ----
form.addEventListener('submit', function (e) {
  e.preventDefault(); // prevent actual submit for demo (Netlify submission would be different)
  // Run all validators, collect results
  const results = fields.map(f => f.validator());
  const ok = results.every(Boolean);

  if (ok) {
    // show success UI (demo)
    document.getElementById('formSuccess').classList.remove('d-none');
    // optionally, clear the form after a short delay
    setTimeout(() => {
      // keep UI state for a moment then clear fields & icons
      fields.forEach(f => {
        f.el.value = '';
        f.el.classList.remove('input-valid');
        const iconSlot = f.el.parentElement.querySelector('.icon-slot');
        if (iconSlot) iconSlot.innerHTML = '';
        if (f.errorEl) f.errorEl.textContent = '';
      });
      document.getElementById('formSuccess').classList.add('d-none');
    }, 1500);
  } else {
    // show a gentle error summary (non-blocking)
    // find first invalid field and focus it
    for (let i=0;i<fields.length;i++){
      if (!results[i]) {
        fields[i].el.focus();
        break;
      }
    }
  }
});
