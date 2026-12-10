let swalMixinPromise = null;

async function getZineSwal() {
  if (!swalMixinPromise) {
    swalMixinPromise = import('sweetalert2').then(({ default: Swal }) =>
      Swal.mixin({
        buttonsStyling: false,
        customClass: {
          container: 'swal-zine-backdrop',
          popup: 'swal-zine',
          title: 'swal-zine__title',
          htmlContainer: 'swal-zine__body',
          actions: 'swal-zine__actions',
          confirmButton: 'btn btn--amber',
          cancelButton: 'btn btn--paper-outline'
        }
      })
    );
  }
  return swalMixinPromise;
}

export async function confirmSent({ mode = 'mailto', name = '' } = {}) {
  const Swal = await getZineSwal();
  const detail =
    mode === 'mailto'
      ? 'Your mail client has been opened with the structured prompt pre-filled. If it did not launch, copy my email address straight from the hotline block.'
      : 'Your prompt reached my inbox. I will reply from Hyderabad within 24 hours.';

  return Swal.fire({
    title: name ? `PROMPT LOGGED, ${name.toUpperCase()}.` : 'PROMPT DISPATCHED.',
    html: `<p>${detail}</p><p style="margin-top:10px;opacity:0.7;">STATUS: RECEIVED · HYDERABAD IST</p>`,
    confirmButtonText: 'RETURN'
  });
}

export async function confirmError({ mailtoHref }) {
  const Swal = await getZineSwal();
  const res = await Swal.fire({
    title: 'ENDPOINT UNREACHABLE.',
    html: '<p>The configured form endpoint returned an error. Open the exact same brief in your email client instead?</p>',
    showCancelButton: true,
    confirmButtonText: 'OPEN MAILTO FALLBACK',
    cancelButtonText: 'DISMISS'
  });
  if (res.isConfirmed && mailtoHref) {
    window.location.href = mailtoHref;
  }
}

export async function toastCopied(email) {
  const { default: Swal } = await import('sweetalert2');
  return Swal.fire({
    toast: true,
    position: 'bottom-end',
    showConfirmButton: false,
    timer: 2500,
    timerProgressBar: true,
    customClass: {
      popup: 'swal-zine-toast'
    },
    title: `COPIED ${email}`
  });
}

export async function showEasterEgg() {
  const Swal = await getZineSwal();
  return Swal.fire({
    title: 'PROOF ACCEPTED.',
    html: `<p>Override triggered (<code>↑↑↓↓←→←→BA</code>).</p>
           <p style="margin-top:8px;">One GSAP ticker, 3D neural tunnel with spiraling helix, halftone activation grid, zero glass blur, zero em-dashes.</p>`,
    confirmButtonText: 'CARRY ON'
  });
}
