document.addEventListener('DOMContentLoaded', () => {
    const onboardingView = document.getElementById('onboarding-view');
    const dashboardView = document.getElementById('dashboard-view');
    
    const profileForm = document.getElementById('profile-form');
    const generateForm = document.getElementById('generate-form');
    
    const fileInput = document.getElementById('images');
    const fileList = document.getElementById('file-list');
    
    const loading = document.getElementById('loading');
    const resultArea = document.getElementById('result-area');
    const markdownContent = document.getElementById('markdown-content');
    const generateBtn = document.getElementById('generate-btn');
    const editProfileBtn = document.getElementById('edit-profile-btn');

    // Check if profile exists
    fetch('/api/profile')
        .then(res => res.json())
        .then(data => {
            if (data.diet || data.allergies || data.goals) {
                // Populate form just in case
                document.getElementById('diet').value = data.diet;
                document.getElementById('allergies').value = data.allergies;
                document.getElementById('goals').value = data.goals;
                showView(dashboardView);
            } else {
                showView(onboardingView);
            }
        });

    function showView(view) {
        document.querySelectorAll('.view').forEach(v => {
            v.classList.remove('active');
            setTimeout(() => v.classList.add('hidden'), 400); // Wait for fade out
        });
        
        view.classList.remove('hidden');
        setTimeout(() => view.classList.add('active'), 10);
    }

    // Handle Profile Save
    profileForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(profileForm);
        
        try {
            await fetch('/api/profile', {
                method: 'POST',
                body: formData
            });
            showView(dashboardView);
        } catch (err) {
            console.error("Error saving profile:", err);
            alert("Failed to save profile.");
        }
    });

    editProfileBtn.addEventListener('click', () => {
        showView(onboardingView);
    });

    // Handle File Selection display
    fileInput.addEventListener('change', () => {
        const files = fileInput.files;
        if (files.length > 0) {
            const fileNames = Array.from(files).map(f => f.name).join(', ');
            fileList.textContent = `${files.length} file(s) selected: ${fileNames}`;
        } else {
            fileList.textContent = '';
        }
    });

    // Handle Generation
    generateForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const files = fileInput.files;
        if (files.length === 0) {
            alert("Please upload at least one image.");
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
                throw new Error(`Server error: ${response.status}`);
            }

            const data = await response.json();
            
            // Parse Markdown
            markdownContent.innerHTML = marked.parse(data.markdown);
            
            loading.classList.add('hidden');
            resultArea.classList.remove('hidden');
            
            // Scroll to results
            resultArea.scrollIntoView({ behavior: 'smooth' });

        } catch (error) {
            console.error("Error generating recipe:", error);
            alert("An error occurred while generating the recipe. Please check the console.");
            loading.classList.add('hidden');
        } finally {
            generateBtn.disabled = false;
        }
    });
});
