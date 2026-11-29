document.addEventListener('DOMContentLoaded', () => {
  const menuToggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  if (menuToggle && nav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
      menuToggle.textContent = isOpen ? '×' : '☰';
    });
  }

  const form = document.querySelector('#funding-application');
  if (!form) return;

  const valueFor = (data, name) => {
    const values = data.getAll(name).map(value => String(value).trim()).filter(Boolean);
    return values.length ? values.join(', ') : 'Not provided';
  };
  const line = (data, label, name) => `${label}: ${valueFor(data, name)}`;
  const section = (title, lines) => `${title}\n${lines.join('\n')}`;

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) {
      const invalid = form.querySelector(':invalid');
      if (invalid) invalid.focus();
      return;
    }

    const data = new FormData(form);
    const documents = data.getAll('documents').map(String);
    const otherDocuments = String(data.get('documentsOther') || '').trim();
    if (documents.includes('Other') && otherDocuments) {
      documents[documents.indexOf('Other')] = `Other: ${otherDocuments}`;
    }
    const officeDecisions = data.getAll('officeDecision').map(String);
    const body = [
      'VENDRA FUNDS — FUNDING APPLICATION',
      'Please find the completed application below. I will attach the checked supporting documents before sending.',
      '',
      section('SECTION 1: APPLICANT / ORGANISATION DETAILS', [
        line(data, 'Organisation / Business Name', 'organisation'),
        line(data, 'Contact Person', 'contactPerson'),
        line(data, 'Role / Title', 'role'),
        line(data, 'Email', 'email'),
        line(data, 'Phone', 'phone'),
        line(data, 'Address', 'address'),
        line(data, 'City / Region / Postcode', 'cityRegionPostcode'),
        line(data, 'Type of organisation', 'organisationType') + (data.get('organisationType') === 'Other' && data.get('organisationTypeOther') ? ` — ${data.get('organisationTypeOther')}` : ''),
        line(data, 'Years in operation', 'yearsInOperation')
      ]),
      '',
      section('SECTION 2: FUNDING TIER REQUESTED', [line(data, 'Selected tier (ONE only)', 'fundingTier')]),
      '',
      section('SECTION 3: FUNDING REQUEST DETAILS', [
        line(data, 'Amount requested', 'amountRequested'),
        line(data, 'Purpose of funding', 'fundingPurpose'),
        line(data, 'Timeline', 'timeline'),
        line(data, 'Itemised use of funds', 'itemisedUse')
      ]),
      '',
      section('SECTION 4: ORGANISATION / COMMUNITY IMPACT', [
        line(data, 'Who benefits', 'beneficiaries'),
        line(data, 'Expected outcomes', 'expectedOutcomes'),
        line(data, 'Number of people affected (direct and indirect)', 'peopleAffected'),
        line(data, 'How success will be measured', 'successMeasures')
      ]),
      '',
      section('SECTION 5: FINANCIAL INFORMATION', [
        line(data, 'Annual budget / income', 'annualBudget'),
        line(data, 'Other funding sources', 'otherFundingSources'),
        line(data, 'Ability to repay (if applying for a loan)', 'repaymentAbility'),
        line(data, 'Existing debts or liabilities', 'existingDebts')
      ]),
      '',
      section('SECTION 6: SUPPORTING DOCUMENTS CHECKLIST', [
        `Documents checked: ${documents.length ? documents.join(', ') : 'None selected'}`,
        otherDocuments && !documents.includes('Other') ? `Other document details: ${otherDocuments}` : '',
        'I will attach the checked documents to this email.'
      ].filter(Boolean)),
      '',
      section('SECTION 7: DECLARATION AND SIGNATURE', [
        'Declaration: I declare that the information provided in this application is true and correct to the best of my knowledge, and I understand that Vendra Funds may verify any details before making a funding decision.',
        line(data, 'Full name', 'declarationName'),
        line(data, 'Role', 'declarationRole'),
        line(data, 'Date', 'declarationDate'),
        line(data, 'Signature (typed name)', 'signature'),
        `Declaration agreed: ${data.get('declarationAgreed') ? 'Yes' : 'No'}`
      ]),
      '',
      section('SECTION 8: OFFICE USE ONLY (leave blank)', [
        line(data, 'Date received', 'officeDateReceived'),
        line(data, 'Received by', 'officeReceivedBy'),
        line(data, 'Reviewed by', 'officeReviewedBy'),
        line(data, 'Review date', 'officeReviewDate'),
        `Decision: ${officeDecisions.length ? officeDecisions.join(', ') : 'Not provided'}`,
        line(data, 'Notes', 'officeNotes')
      ]),
      '',
      'Vendra Funds | vendrafunds@gmail.com | vendrafunds.pntr.dev'
    ].join('\n');

    const subject = `Vendra Funding Application — ${String(data.get('organisation') || 'Applicant').trim()}`;
    const button = event.submitter;
    const client = button ? button.dataset.emailClient : 'mailto';
    const encodedSubject = encodeURIComponent(subject);
    const encodedBody = encodeURIComponent(body);
    const recipient = 'vendrafunds@gmail.com';
    const status = form.querySelector('.form-status');
    let destination;

    if (client === 'gmail') {
      destination = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(recipient)}&su=${encodedSubject}&body=${encodedBody}`;
      if (status) status.textContent = 'Opening Gmail in a new tab. Review the application, attach your supporting documents, and send it.';
    } else if (client === 'outlook') {
      destination = `https://outlook.office.com/mail/deeplink/compose?to=${encodeURIComponent(recipient)}&subject=${encodedSubject}&body=${encodedBody}`;
      if (status) status.textContent = 'Opening Outlook in a new tab. Review the application, attach your supporting documents, and send it.';
    } else {
      destination = `mailto:${recipient}?subject=${encodedSubject}&body=${encodedBody}`;
      if (status) status.textContent = 'Opening your default email app. Review the application, attach your supporting documents, and send it.';
    }

    if (client === 'mailto') {
      window.location.href = destination;
    } else {
      const opened = window.open(destination, '_blank', 'noopener,noreferrer');
      if (!opened && status) status.textContent += ' If a new tab did not open, allow pop-ups or use another email button.';
    }
  });
});
