// StaffHub - Frontend JS
console.log('StaffHub loaded!');

document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('form');
  if (form) {
    form.addEventListener('submit', () => {
      console.log('Form submitted');
    });
  }
}); 