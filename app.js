// app.js

// !!! IMPORTANT - UPDATE THESE URLS AFTER DEPLOYMENT !!!
// This is the one Pipedream endpoint to receive all leads
const PIPEDREAM_URL = "https://eobbdpx1bl1tlwz.m.pipedream.net"; 

// This is your base API for fees (e.g., on Render)
const API_URL = "https://kollegeassignment.onrender.com"; 

/**
 * Reusable function to set up a modal.
 * @param {string} modalId - The ID of the modal element.
 * @param {string} showBtnId - The ID of the button that opens the modal.
 * @param {string} feesDataId - The ID of the element to inject fee data into.
 * @param {string} feesApiUrl - The specific API endpoint to fetch fees from.
 */
function setupModal(modalId, showBtnId, feesDataId, feesApiUrl) {
    const modal = document.getElementById(modalId);
    const showFeesBtn = document.getElementById(showBtnId);
    const feesDataEl = document.getElementById(feesDataId);
    
    // Find the close button *inside* this specific modal
    const closeBtn = modal.querySelector(".close-btn");

    // Guard clause: If elements aren't found, log an error and stop
    if (!modal || !showFeesBtn || !feesDataEl || !closeBtn) {
        console.error(`Modal setup failed for ${modalId}. One or more elements are missing.`);
        return;
    }

    // Open Modal
    showFeesBtn.addEventListener("click", async () => {
        feesDataEl.innerHTML = "<p>Loading fees...</p>";
        modal.style.display = "block";
        
        try {
            const response = await fetch(feesApiUrl);
            if (!response.ok) {
                // Throw a more specific error
                throw new Error(`Failed to fetch from ${feesApiUrl}. Server responded with status ${response.status}`);
            }
            
            const fees = await response.json();
            
            // Populate modal with dynamic data from API
            // Added formatting for course names
            feesDataEl.innerHTML = Object.entries(fees)
                .map(([course, fee]) => {
                    // This formats the course name nicely
                    const formattedCourse = course.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
                    return `<p><strong>${formattedCourse}:</strong> ${fee}</p>`;
                })
                .join('');

        } catch (error) {
            // Log the full error to the console for debugging
            console.error(error); 
            // Show a user-friendly message
            feesDataEl.innerHTML = `<p style="color: red;">Error: Could not load fees. Please try again later.</p>`;
        }
    });

    // Close Modal
    closeBtn.addEventListener("click", () => {
        modal.style.display = "none";
    });

    window.addEventListener("click", (event) => {
        if (event.target == modal) {
            modal.style.display = "none";
        }
    });
}

/**
 * Reusable function to set up a lead form.
 * @param {string} formId - The ID of the form element.
 * @param {string} statusId - The ID of the element to show form status messages.
 * @param {string} submitBtnId - The ID of the form's submit button.
 * @param {string} postUrl - The URL to POST the form data to.
 */
function setupForm(formId, statusId, submitBtnId, postUrl) {
    const leadForm = document.getElementById(formId);
    const formStatus = document.getElementById(statusId);
    const submitBtn = document.getElementById(submitBtnId);

    // Guard clause: If elements aren't found, log an error and stop
    if (!leadForm || !formStatus || !submitBtn) {
        console.error(`Form setup failed for ${formId}. One or more elements are missing.`);
        return;
    }

    leadForm.addEventListener("submit", async (event) => {
        event.preventDefault(); // Stop page refresh
        
        formStatus.textContent = "Submitting...";
        formStatus.style.color = ""; // Reset color
        submitBtn.disabled = true;

        // Collect form data from *this specific form*
        const formData = new FormData(leadForm);
        const data = Object.fromEntries(formData.entries());
        
        // Add university context to the submitted data
        data.university = (formId.includes('lpu')) ? 'LPU' : 'Galgotias';

        try {
            const response = await fetch(postUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(data),
            });

            if (response.ok) {
                // Success
                formStatus.textContent = "Success! Your data has been sent.";
                formStatus.style.color = "green";
                leadForm.reset(); // Clear the form
            } else {
                // Pipedream endpoint error
                throw new Error(`Form submission failed. Server responded with status ${response.status}`);
            }
        } catch (error) {
            // Network or fetch error
            console.error(error);
            formStatus.textContent = `Error: ${error.message}`;
            formStatus.style.color = "red";
        } finally {
            submitBtn.disabled = false;
        }
    });
}

// --- Main Execution ---
// Wait for the DOM to be fully loaded before trying to find elements.
document.addEventListener("DOMContentLoaded", () => {
    
    // --- Setup Galgotias Section ---
    setupModal(
        'galgotias-fees-modal',
        'galgotias-show-fees-btn',
        'galgotias-fees-data',
        `${API_URL}/api/fees/galgotias` // <-- This API route MUST exist on your server
    );
    
    setupForm(
        'galgotias-lead-form',
        'galgotias-form-status',
        'galgotias-submit-btn',
        PIPEDREAM_URL // Send to the same Pipedream endpoint
    );

    // --- Setup LPU Section ---
    setupModal(
        'lpu-fees-modal',
        'lpu-show-fees-btn',
        'lpu-fees-data',
        `${API_URL}/api/fees/lpu` // <-- This API route MUST exist on your server
    );

    setupForm(
        'lpu-lead-form',
        'lpu-form-status',
        'lpu-submit-btn',
        PIPEDREAM_URL // Send to the same Pipedream endpoint
    );
});