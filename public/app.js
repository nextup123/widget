const toggle = document.getElementById('modeToggle');
const status = document.getElementById('status');

toggle.addEventListener('change', async () => {

    const mode = toggle.checked
        ? 'auto'
        : 'jog';

    status.innerHTML = "Writing...";

    try {

        const res = await fetch('/set-mode', {

            method: 'POST',

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify({
                mode
            })

        });

        const data = await res.json();

        if (data.success) {

            status.innerHTML = `Mode: <b>${mode.toUpperCase()}</b>`;

        } else {

            status.innerHTML = data.message;

            toggle.checked = !toggle.checked;

        }

    } catch (err) {

        status.innerHTML = err.message;

        toggle.checked = !toggle.checked;

    }

});