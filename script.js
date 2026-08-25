/* ========================================
   MediCare Pro — JavaScript
   ======================================== */

document.addEventListener('DOMContentLoaded', () => {
    initCounters();
    initInsuranceToggle();
    initDateRestrictions();
    initNavbarScroll();
    initFormSubmission();
    initInputValidation();
});

// ============ MULTI-STEP NAVIGATION ============
let currentStep = 1;

function nextStep(fromStep) {
    if (!validateStep(fromStep)) return;
    currentStep = fromStep + 1;
    showStep(currentStep);
    updateProgress();
    scrollToForm();
}

function prevStep(fromStep) {
    currentStep = fromStep - 1;
    showStep(currentStep);
    updateProgress();
    scrollToForm();
}

function showStep(step) {
    document.querySelectorAll('.form-step').forEach(s => s.classList.remove('active'));
    const target = document.getElementById('step' + step);
    if (target) target.classList.add('active');
}

function updateProgress() {
    document.querySelectorAll('.step-indicator').forEach(el => {
        const s = parseInt(el.dataset.step);
        el.classList.remove('active', 'completed');
        if (s === currentStep) {
            el.classList.add('active');
            el.querySelector('.step-num').textContent = s;
        } else if (s < currentStep) {
            el.classList.add('completed');
            el.querySelector('.step-num').textContent = '✓';
        } else {
            el.querySelector('.step-num').textContent = s;
        }
    });
}

function scrollToForm() {
    document.querySelector('.form-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ============ VALIDATION ============
function validateStep(step) {
    const stepEl = document.getElementById('step' + step);
    const required = stepEl.querySelectorAll('[required]');
    let valid = true;

    required.forEach(field => {
        field.classList.remove('is-invalid');

        if (field.type === 'radio') {
            const group = stepEl.querySelectorAll(`input[name="${field.name}"]`);
            const checked = Array.from(group).some(r => r.checked);
            if (!checked) {
                valid = false;
                // Highlight radio group area
            }
        } else if (field.type === 'checkbox') {
            if (!field.checked) {
                valid = false;
                field.classList.add('is-invalid');
            }
        } else if (!field.value.trim()) {
            valid = false;
            field.classList.add('is-invalid');
        } else if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)) {
            valid = false;
            field.classList.add('is-invalid');
        }
    });

    if (!valid) {
        const first = stepEl.querySelector('.is-invalid');
        if (first) first.focus();
    }

    return valid;
}

function initInputValidation() {
    document.addEventListener('input', e => {
        if (e.target.classList.contains('is-invalid')) {
            e.target.classList.remove('is-invalid');
        }
    });
    document.addEventListener('change', e => {
        if (e.target.classList.contains('is-invalid')) {
            e.target.classList.remove('is-invalid');
        }
    });
}

// ============ FORM SUBMISSION ============
function initFormSubmission() {
    const form = document.getElementById('appointmentForm');
    if (!form) return;

    form.addEventListener('submit', function (e) {
        e.preventDefault();

        if (!validateStep(4)) return;

        const btn = document.getElementById('btnSubmit');
        const spinner = document.getElementById('submitSpinner');
        btn.disabled = true;
        spinner.classList.remove('d-none');

        // Simulate server call
        setTimeout(() => {
            btn.disabled = false;
            spinner.classList.add('d-none');
            showConfirmation();
        }, 2000);
    });
}

function showConfirmation() {
    const nombre = document.getElementById('nombre').value;
    const apellidos = document.getElementById('apellidos').value;
    const email = document.getElementById('email').value;
    const telefono = document.getElementById('telefono').value;

    const espSelect = document.getElementById('especialidad');
    const espText = espSelect.options[espSelect.selectedIndex]?.text || '';

    const fechaCita = document.getElementById('fechaCita').value;

    const horaSelect = document.getElementById('horaCita');
    const horaText = horaSelect.options[horaSelect.selectedIndex]?.text || '';

    const tipoSelect = document.getElementById('tipoCita');
    const tipoText = tipoSelect.options[tipoSelect.selectedIndex]?.text || '';

    const confNum = 'MC-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).substring(2, 6).toUpperCase();

    let fechaFormatted = fechaCita;
    try {
        fechaFormatted = new Date(fechaCita + 'T12:00:00').toLocaleDateString('es-MX', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
        });
    } catch (err) { /* keep raw date */ }

    const details = [
        { label: 'Nº Confirmación', value: confNum, highlight: true },
        { label: 'Paciente', value: nombre + ' ' + apellidos },
        { label: 'Especialidad', value: espText },
        { label: 'Fecha', value: fechaFormatted },
        { label: 'Horario', value: horaText },
        { label: 'Tipo', value: tipoText },
        { label: 'Correo', value: email },
        { label: 'Teléfono', value: telefono },
    ];

    const html = '<div class="card-body p-0">' + details.map(d =>
        `<div class="detail-row">
            <span class="label">${d.label}</span>
            <span class="value" ${d.highlight ? 'style="color: #ffc107;"' : ''}>${d.value}</span>
        </div>`
    ).join('') + '</div>';

    document.getElementById('confirmationDetails').innerHTML = html;

    const modal = new bootstrap.Modal(document.getElementById('successModal'));
    modal.show();
}

function resetForm() {
    const form = document.getElementById('appointmentForm');
    form.reset();
    currentStep = 1;
    showStep(1);
    updateProgress();

    document.getElementById('seguroDetalles').style.display = 'none';
    document.querySelectorAll('.is-invalid').forEach(el => el.classList.remove('is-invalid'));

    // Reset step indicators
    document.querySelectorAll('.step-indicator').forEach((el, i) => {
        el.classList.remove('active', 'completed');
        el.querySelector('.step-num').textContent = i + 1;
        if (i === 0) el.classList.add('active');
    });
}

// ============ INSURANCE TOGGLE ============
function initInsuranceToggle() {
    const si = document.getElementById('seguroSi');
    const no = document.getElementById('seguroNo');
    const detalles = document.getElementById('seguroDetalles');
    if (!si || !no || !detalles) return;

    si.addEventListener('change', () => { detalles.style.display = 'block'; });
    no.addEventListener('change', () => { detalles.style.display = 'none'; });
}

// ============ DATE RESTRICTIONS ============
function initDateRestrictions() {
    const fechaCita = document.getElementById('fechaCita');
    if (fechaCita) {
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        fechaCita.min = tomorrow.toISOString().split('T')[0];

        const maxDate = new Date(today);
        maxDate.setMonth(maxDate.getMonth() + 3);
        fechaCita.max = maxDate.toISOString().split('T')[0];
    }

    const fechaNac = document.getElementById('fechaNacimiento');
    if (fechaNac) {
        fechaNac.max = new Date().toISOString().split('T')[0];
    }
}

// ============ ANIMATED COUNTERS ============
function initCounters() {
    const counters = document.querySelectorAll('.counter');

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCount(entry.target, parseInt(entry.target.dataset.target));
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(c => observer.observe(c));
}

function animateCount(element, target) {
    const duration = 2000;
    const start = performance.now();

    function update(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.floor(eased * target);

        element.textContent = (target >= 1000 ? current.toLocaleString('es-MX') : current) + '+';

        if (progress < 1) requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
}

// ============ NAVBAR SCROLL ============
function initNavbarScroll() {
    const navbar = document.querySelector('.main-navbar');
    if (!navbar) return;

    window.addEventListener('scroll', () => {
        navbar.classList.toggle('scrolled', window.scrollY > 50);
    });
}
