document.addEventListener('DOMContentLoaded', () => {
    // --- DOM References ---
    const onboardingView = document.getElementById('onboarding-view');
    const dashboardView = document.getElementById('dashboard-view');
    const profileForm = document.getElementById('profile-form');
    const generateForm = document.getElementById('generate-form');
    const fileInput = document.getElementById('images');
    const filePreview = document.getElementById('file-preview');
    const loading = document.getElementById('loading');
    const resultArea = document.getElementById('result-area');
    const markdownContent = document.getElementById('markdown-content');
    const generateBtn = document.getElementById('generate-btn');
    const editProfileBtn = document.getElementById('edit-profile-btn');
    const userGreeting = document.getElementById('user-greeting');

    // --- View Management ---
    function showView(view) {
        document.querySelectorAll('.view').forEach(v => {
            v.classList.remove('active');
        });
        requestAnimationFrame(() => {
            view.classList.add('active');
        });
    }

    // --- Chip Selection Logic ---
    function initChipGroup(groupId, hiddenInputId, isMulti = false) {
        const group = document.getElementById(groupId);
        const hiddenInput = document.getElementById(hiddenInputId);
        
        group.addEventListener('click', (e) => {
            const chip = e.target.closest('.chip');
            if (!chip) return;
            
            if (isMulti) {
                // "None" deselects everything else, and vice versa
                if (chip.dataset.value === 'None') {
                    group.querySelectorAll('.chip').forEach(c => c.classList.remove('selected'));
                    chip.classList.add('selected');
                } else {
                    group.querySelector('.chip[data-value="None"]')?.classList.remove('selected');
                    chip.classList.toggle('selected');
                }
                
                const selected = Array.from(group.querySelectorAll('.chip.selected'))
                    .map(c => c.dataset.value);
                hiddenInput.value = selected.join(', ');
            } else {
                // Single select (radio-like)
                group.querySelectorAll('.chip').forEach(c => c.classList.remove('selected'));
                chip.classList.add('selected');
                hiddenInput.value = chip.dataset.value;
            }
        });
    }

    initChipGroup('diet-chips', 'diet', false);
    initChipGroup('allergy-chips', 'allergies', true);
    initChipGroup('condition-chips', 'conditions', true);

    // --- Multi-Step Navigation ---
    document.querySelectorAll('.next-step-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const nextStep = btn.dataset.next;
            goToStep(parseInt(nextStep));
        });
    });

    document.querySelectorAll('.prev-step-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const prevStep = btn.dataset.prev;
            goToStep(parseInt(prevStep));
        });
    });

    function goToStep(stepNum) {
        document.querySelectorAll('.form-step').forEach(s => s.classList.remove('active'));
        document.getElementById(`step-${stepNum}`).classList.add('active');
        
        // Update step indicator
        document.querySelectorAll('.step-indicator .step').forEach(s => {
            const sNum = parseInt(s.dataset.step);
            s.classList.remove('active', 'done');
            if (sNum === stepNum) s.classList.add('active');
            else if (sNum < stepNum) s.classList.add('done');
        });
        
        // Update step lines
        const lines = document.querySelectorAll('.step-indicator .step-line');
        lines.forEach((line, i) => {
            if (i + 1 < stepNum) line.classList.add('done');
            else line.classList.remove('done');
        });
    }

    // --- Check if Profile Exists ---
    fetch('/api/profile')
        .then(res => res.json())
        .then(data => {
            if (data.name) {
                userGreeting.textContent = `Hi, ${data.name}`;
                populateForm(data);
                showView(dashboardView);
            } else {
                showView(onboardingView);
            }
        })
        .catch(() => showView(onboardingView));

    function populateForm(data) {
        if (data.name) document.getElementById('name').value = data.name;
        if (data.age_range) document.getElementById('age_range').value = data.age_range;
        if (data.activity_level) document.getElementById('activity_level').value = data.activity_level;
        if (data.cooking_skill) document.getElementById('cooking_skill').value = data.cooking_skill;
        if (data.goals) document.getElementById('goals').value = data.goals;
        
        // Select chips
        if (data.diet) selectChip('diet-chips', data.diet);
        if (data.allergies) {
            data.allergies.split(', ').forEach(a => selectChip('allergy-chips', a.trim()));
        }
        if (data.conditions) {
            data.conditions.split(', ').forEach(c => selectChip('condition-chips', c.trim()));
        }
    }

    function selectChip(groupId, value) {
        const chip = document.querySelector(`#${groupId} .chip[data-value="${value}"]`);
        if (chip) chip.classList.add('selected');
    }

    // --- Profile Save ---
    profileForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(profileForm);
        
        try {
            const res = await fetch('/api/profile', { method: 'POST', body: formData });
            if (res.ok) {
                const data = await res.json();
                userGreeting.textContent = `Hi, ${formData.get('name') || 'there'}`;
                showView(dashboardView);
            }
        } catch (err) {
            console.error('Error saving profile:', err);
        }
    });

    editProfileBtn.addEventListener('click', () => {
        showView(onboardingView);
    });

    // --- File Input & Preview ---
    fileInput.addEventListener('change', updateFilePreview);

    function updateFilePreview() {
        filePreview.innerHTML = '';
        const files = fileInput.files;
        
        Array.from(files).forEach((file, i) => {
            const tag = document.createElement('span');
            tag.className = 'file-tag';
            tag.innerHTML = `📎 ${file.name}`;
            filePreview.appendChild(tag);
        });
    }

    // Drag and drop visual feedback
    const uploadZone = document.getElementById('upload-area');
    uploadZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadZone.classList.add('dragover');
    });
    uploadZone.addEventListener('dragleave', () => {
        uploadZone.classList.remove('dragover');
    });
    uploadZone.addEventListener('drop', () => {
        uploadZone.classList.remove('dragover');
    });

    // --- Generate Recipes ---
    generateForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (fileInput.files.length === 0) {
            alert('Please upload at least one image of your ingredients.');
            return;
        }

        const formData = new FormData(generateForm);

        generateBtn.disabled = true;
        resultArea.classList.add('hidden');
        loading.classList.remove('hidden');

        try {
            const response = await fetch('/api/generate', {
                method: 'POST',
                body: formData
            });

            if (!response.ok) {
                const errData = await response.json().catch(() => ({}));
                const msg = typeof errData.detail === 'string' ? errData.detail : JSON.stringify(errData.detail);
                throw new Error(msg || `Server error: ${response.status}`);
            }

            const data = await response.json();
            
            // Fail-safe for marked library
            if (typeof marked !== 'undefined') {
                markdownContent.innerHTML = marked.parse(data.markdown);
            } else {
                // Fallback: simple newline to <br> if CDN failed
                markdownContent.innerHTML = `<pre style="white-space: pre-wrap; font-family: inherit;">${data.markdown}</pre>`;
            }

            loading.classList.add('hidden');
            resultArea.classList.remove('hidden');
            resultArea.scrollIntoView({ behavior: 'smooth' });

        } catch (error) {
            console.error('Generation error:', error);
            loading.classList.add('hidden');
            
            // Show error in the result area instead of a raw JSON alert
            markdownContent.innerHTML = `
                <div class="error-box" style="color: var(--danger); padding: 1rem; border: 1px solid var(--danger); border-radius: var(--radius-md); background: var(--danger-dim);">
                    <strong>⚠️ Generation Failed</strong><br>
                    ${error.message}
                </div>
            `;
            resultArea.classList.remove('hidden');
        } finally {
            generateBtn.disabled = false;
        }
    });
});
