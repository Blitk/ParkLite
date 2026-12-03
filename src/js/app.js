
const entryForm = document.getElementById('entry-form');
const feedback = document.getElementById('feedback');

entryForm.addEventListener('submit', async (event) => {

    event.preventDefault();

    const button = entryForm.querySelector('button');

    const data = {
        plate: document.getElementById('plate').value,
        model: document.getElementById('model').value,
        color: document.getElementById('color').value,
        vehicleType: document.getElementById('vehicle-type').value
    };

    button.disabled = true;
    feedback.textContent = 'Registrando entrada...';

    try {

        const result = await window.parkLite.parking.registerEntry(data);

        feedback.textContent =
            `Entrada registrada! Vaga: ${result.space}`;

        entryForm.reset();

    } catch (error) {

        feedback.textContent = error.message;

    } finally {

        button.disabled = false;

    }

});
