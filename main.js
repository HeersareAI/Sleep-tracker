document.addEventListener('DOMContentLoaded', () => {
    const sleepForm = document.getElementById('sleep-form');
    const recordsList = document.getElementById('records-list');
    const clearAllBtn = document.getElementById('clear-all');
    
    let sleepRecords = JSON.parse(localStorage.getItem('sleepRecords')) || [];

    // --- CALCULATE DURATION ---
    const calculateDuration = (start, end) => {
        let [startH, startM] = start.split(':').map(Number);
        let [endH, endM] = end.split(':').map(Number);

        let startTime = startH * 60 + startM;
        let endTime = endH * 60 + endM;

        // If wake time is less than bedtime, it's the next day
        if (endTime < startTime) {
            endTime += 24 * 60; 
        }

        const diff = endTime - startTime;
        const hours = Math.floor(diff / 60);
        const minutes = diff % 60;
        return { hours, minutes, totalMinutes: diff };
    };

    // --- RENDER RECORDS ---
    const updateDashboard = () => {
        const total = sleepRecords.length;
        document.getElementById('total-count').textContent = total;

        if (total === 0) {
            document.getElementById('avg-duration').textContent = "0h 0m";
            document.getElementById('goal-progress').style.width = '0%';
            recordsList.innerHTML = '<p style="text-align:center">No records yet. Sleep tight!</p>';
            return;
        }

        const totalMinutes = sleepRecords.reduce((acc, rec) => acc + rec.durationMinutes, 0);
        const avgMins = totalMinutes / total;
        const h = Math.floor(avgMins / 60);
        const m = Math.round(avgMins % 60);
        
        document.getElementById('avg-duration').textContent = `${h}h ${m}m`;
        
        // Goal Progress (8 hours = 480 mins)
        const progress = Math.min((avgMins / 480) * 100, 100);
        document.getElementById('goal-progress').style.width = `${progress}%`;

        // Insight Message
        const insight = document.getElementById('trend-insight');
        if (h < 7) insight.textContent = "You're averaging less than 7 hours. Try an earlier bedtime!";
        else insight.textContent = "Great sleep habits! Keep it up.";

        renderList();
    };

    const renderList = () => {
        recordsList.innerHTML = '';
        sleepRecords.forEach((record, index) => {
            const div = document.createElement('div');
            div.className = 'record-item';
            div.innerHTML = `
                <div>
                    <strong>${record.durationFormatted}</strong> (${record.bedtime} - ${record.waketime})<br>
                    <small>Quality: ${record.quality} | ${record.notes || 'No notes'}</small>
                </div>
                <button class="danger-btn" onclick="deleteRecord(${index})">Delete</button>
            `;
            recordsList.appendChild(div);
        });
    };

    // --- EVENT LISTENERS ---
    sleepForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const bedtime = document.getElementById('bedtime').value;
        const waketime = document.getElementById('waketime').value;
        const quality = document.getElementById('quality').value;
        const notes = document.getElementById('notes').value;

        if (bedtime === waketime) {
            alert("Wake time cannot be exactly the same as bedtime!");
            return;
        }

        const duration = calculateDuration(bedtime, waketime);
        
        const newRecord = {
            bedtime,
            waketime,
            quality,
            notes,
            durationMinutes: duration.totalMinutes,
            durationFormatted: `${duration.hours}h ${duration.minutes}m`
        };

        sleepRecords.unshift(newRecord); // Add to beginning
        localStorage.setItem('sleepRecords', JSON.stringify(sleepRecords));
        
        sleepForm.reset();
        updateDashboard();
    });

    window.deleteRecord = (index) => {
        sleepRecords.splice(index, 1);
        localStorage.setItem('sleepRecords', JSON.stringify(sleepRecords));
        updateDashboard();
    };

    clearAllBtn.addEventListener('click', () => {
        if(confirm("Delete all sleep history?")) {
            sleepRecords = [];
            localStorage.clear();
            updateDashboard();
        }
    });

    updateDashboard(); // Initial load
});