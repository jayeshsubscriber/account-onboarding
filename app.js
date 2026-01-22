// Presentation State
const state = {
    currentSlide: 1,
    totalSlides: 14 // Will update as we add more slides
};

// DOM Elements
const slides = document.querySelectorAll('.slide');
const progressFill = document.querySelector('.progress-fill');

// Initialize
function init() {
    updateProgress();
    setupNavigation();
    setupInteractiveForm();
    setupLivelinessCheck();
}

// Update Progress Bar
function updateProgress() {
    const progress = (state.currentSlide / state.totalSlides) * 100;
    progressFill.style.width = `${progress}%`;
}

// Navigate to Slide
function goToSlide(slideNumber) {
    if (slideNumber < 1 || slideNumber > state.totalSlides) return;
    
    // Remove active class from ALL slides (be thorough)
    const allSlides = document.querySelectorAll('.slide');
    allSlides.forEach(slide => {
        slide.classList.remove('active');
        slide.style.display = 'none';
        slide.style.opacity = '0';
        slide.style.visibility = 'hidden';
        slide.style.zIndex = '-1';
    });
    
    // Add active class to new slide
    const newSlide = document.querySelector(`[data-slide="${slideNumber}"]`);
    if (newSlide) {
        newSlide.classList.add('active');
        newSlide.style.display = 'flex';
        newSlide.style.opacity = '1';
        newSlide.style.visibility = 'visible';
        newSlide.style.zIndex = '10';
        state.currentSlide = slideNumber;
        updateProgress();
    }
}

// Next Slide
function nextSlide() {
    if (state.currentSlide < state.totalSlides) {
        goToSlide(state.currentSlide + 1);
    }
}

// Previous Slide
function prevSlide() {
    if (state.currentSlide > 1) {
        goToSlide(state.currentSlide - 1);
    }
}

// Setup Navigation
function setupNavigation() {
    // Click anywhere to advance
    document.addEventListener('click', (e) => {
        // Don't advance if clicking on interactive elements
        if (e.target.closest('button, a, input, .pill, .edit-btn, .form-field')) return;
        nextSlide();
    });
    
    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        switch(e.key) {
            case 'ArrowRight':
            case ' ':
            case 'Enter':
                e.preventDefault();
                nextSlide();
                break;
            case 'ArrowLeft':
                e.preventDefault();
                prevSlide();
                break;
            case 'Home':
                e.preventDefault();
                goToSlide(1);
                break;
            case 'End':
                e.preventDefault();
                goToSlide(state.totalSlides);
                break;
        }
    });
    
    // Touch swipe support
    let touchStartX = 0;
    let touchEndX = 0;
    
    document.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    });
    
    document.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    });
    
    function handleSwipe() {
        const swipeThreshold = 50;
        const diff = touchStartX - touchEndX;
        
        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                nextSlide(); // Swipe left = next
            } else {
                prevSlide(); // Swipe right = prev
            }
        }
    }
}

// Setup Liveliness Check (Slide 9)
function setupLivelinessCheck() {
    const startCameraBtn = document.getElementById('start-camera-btn');
    const instructionsScreen = document.getElementById('liveliness-instructions');
    const cameraView = document.getElementById('camera-view');
    const faceFrame = document.getElementById('face-frame');
    const cameraInstruction = document.getElementById('camera-instruction');
    const captureBtn = document.getElementById('capture-btn');
    const closeCamera = document.querySelector('.close-camera');
    
    if (!startCameraBtn) return;
    
    // Simulation states
    const states = [
        { class: 'error', text: 'Move closer to the camera', duration: 1500 },
        { class: 'error', text: 'Face not detected', duration: 1200 },
        { class: '', text: 'Align your face in the oval', duration: 1000 },
        { class: 'success', text: 'Perfect! Hold steady...', duration: 1500 },
        { class: 'success', text: 'Captured! ✓', duration: 1000 }
    ];
    
    let currentState = 0;
    let simulationInterval = null;
    
    startCameraBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        instructionsScreen.classList.add('hidden');
        cameraView.classList.remove('hidden');
        
        // Start simulation
        currentState = 0;
        captureBtn.disabled = true;
        runSimulation();
    });
    
    function runSimulation() {
        if (currentState >= states.length) {
            // Reset after completion
            setTimeout(() => {
                faceFrame.className = 'face-oval-frame';
                cameraInstruction.className = 'camera-instruction';
                cameraInstruction.textContent = 'Move closer to the camera';
                currentState = 0;
                captureBtn.disabled = true;
                runSimulation();
            }, 2000);
            return;
        }
        
        const state = states[currentState];
        faceFrame.className = 'face-oval-frame ' + state.class;
        cameraInstruction.className = 'camera-instruction ' + state.class;
        cameraInstruction.textContent = state.text;
        
        // Enable capture button on success states
        if (state.class === 'success' && currentState === 3) {
            captureBtn.disabled = false;
        }
        
        simulationInterval = setTimeout(() => {
            currentState++;
            runSimulation();
        }, state.duration);
    }
    
    // Close camera and go back to instructions
    if (closeCamera) {
        closeCamera.addEventListener('click', (e) => {
            e.stopPropagation();
            clearTimeout(simulationInterval);
            cameraView.classList.add('hidden');
            instructionsScreen.classList.remove('hidden');
            currentState = 0;
        });
    }
    
    // Capture button click
    if (captureBtn) {
        captureBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            clearTimeout(simulationInterval);
            currentState = 4; // Jump to captured state
            faceFrame.className = 'face-oval-frame success';
            cameraInstruction.className = 'camera-instruction success';
            cameraInstruction.textContent = 'Captured! ✓';
            captureBtn.disabled = true;
        });
    }
}

// Setup Interactive Form (Slide 8)
function setupInteractiveForm() {
    const formFields = document.querySelectorAll('.slide-8 .form-field');
    const proceedBtn = document.querySelector('.slide-8 .proceed-btn');
    let completedFields = 0;
    const totalFields = 4; // Fields that need selection (excluding prefilled and declarations)
    
    // Handle pill clicks
    document.querySelectorAll('.slide-8 .pill').forEach(pill => {
        pill.addEventListener('click', (e) => {
            e.stopPropagation();
            const field = pill.closest('.form-field');
            const fieldNum = parseInt(field.dataset.field);
            
            // Select this pill
            field.querySelectorAll('.pill').forEach(p => p.classList.remove('selected'));
            pill.classList.add('selected');
            
            // Update selected value display
            const selectedValue = field.querySelector('.selected-value');
            if (selectedValue) {
                selectedValue.innerHTML = `${pill.textContent} <span class="edit-btn">✎</span>`;
            }
            
            // Mark field as completed after a short delay
            setTimeout(() => {
                field.classList.remove('active');
                field.classList.add('completed');
                completedFields++;
                
                // Activate next field
                const nextField = document.querySelector(`.slide-8 .form-field[data-field="${fieldNum + 1}"]`);
                if (nextField) {
                    nextField.classList.add('active');
                    
                    // If it's the prefilled field, auto-complete it
                    if (nextField.querySelector('.prefilled-value')) {
                        setTimeout(() => {
                            nextField.classList.remove('active');
                            nextField.classList.add('completed');
                            
                            // Activate declarations
                            const declField = document.querySelector('.slide-8 .declarations-field');
                            if (declField) {
                                declField.classList.add('active');
                            }
                            
                            // Enable proceed button
                            if (proceedBtn) {
                                proceedBtn.disabled = false;
                            }
                        }, 500);
                    }
                }
                
                // Check if form is complete
                if (completedFields >= totalFields && proceedBtn) {
                    proceedBtn.disabled = false;
                }
            }, 300);
        });
    });
    
    // Handle edit button clicks
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('edit-btn')) {
            e.stopPropagation();
            const field = e.target.closest('.form-field');
            field.classList.remove('completed');
            field.classList.add('active');
            field.querySelector('.selected-value').style.display = 'none';
            field.querySelector('.pill-options').style.display = 'flex';
        }
    });
}

// Start
document.addEventListener('DOMContentLoaded', init);
