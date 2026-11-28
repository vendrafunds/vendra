document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
      toggle.textContent = isOpen ? '×' : '☰';
    });
  }

  const form = document.querySelector('.contact-form');
  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const values = new FormData(form);
      const subject = `Vendra enquiry: ${values.get('topic')}`;
      const body = [
        `Name: ${values.get('name')}`,
        `Email: ${values.get('email')}`,
        `Enquiry type: ${values.get('topic')}`,
        '',
        'Message:',
        values.get('message')
      ].join('\n');
      const mailto = `mailto:vendrafunds@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      const status = form.querySelector('.form-status');
      if (status) status.textContent = 'Opening your email app. Review your message there, then send it to Vendra.';
      window.location.href = mailto;
    });
  }
});
