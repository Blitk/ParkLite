
const entryForm = document.getElementById('entry-form');
const feedback = document.getElementById('feedback');
const vehiclesList = document.getElementById('vehicles-list');
const searchInput = document.getElementById('search');

let activeVehicles = [];


// Segurança: evita inserir conteúdo do banco diretamente como HTML.
function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, character => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    })[character]);
}


// Formatar data de entrada.
function formatDate(dateString) {
    if (!dateString) {
        return '-';
    }

    const date = new Date(
        dateString.replace(' ', 'T') + 'Z'
    );

    if (Number.isNaN(date.getTime())) {
        return '-';
    }

    return date.toLocaleString('pt-BR');
}


// Atualizar indicadores do dashboard.
async function loadSummary() {
    const summary = await window.parkLite.parking.getSummary();

    document.getElementById('capacity').textContent =
        summary.capacity;

    document.getElementById('occupied').textContent =
        summary.occupied;

    document.getElementById('available').textContent =
        summary.available;
}


// Renderizar veículos na tabela.
function renderVehicles(vehicles) {

    if (vehicles.length === 0) {
        vehiclesList.innerHTML = `
            <tr>
                <td colspan="4" class="empty">
                    Nenhum veículo estacionado.
                </td>
            </tr>
        `;

        return;
    }

    vehiclesList.innerHTML = vehicles.map(vehicle => {

        const vehicleName = vehicle.model || (
            vehicle.vehicle_type === 'MOTORCYCLE'
                ? 'Moto'
                : 'Carro'
        );

        return `
            <tr>
                <td>
                    <strong>${escapeHTML(vehicle.plate)}</strong>
                </td>

                <td>
                    ${escapeHTML(vehicleName)}
                </td>

                <td>
                    ${escapeHTML(vehicle.space || '-')}
                </td>

                <td>
                    ${escapeHTML(formatDate(vehicle.entry_at))}
                </td>
            </tr>
        `;

    }).join('');
}


// Consultar veículos ativos.
async function loadVehicles() {

    vehiclesList.innerHTML = `
        <tr>
            <td colspan="4" class="empty">
                Carregando veículos...
            </td>
        </tr>
    `;

    activeVehicles = await window.parkLite.parking.listActive();

    filterVehicles();
}


// Filtrar veículos pela placa.
function filterVehicles() {

    const search = searchInput.value
        .toUpperCase()
        .trim();

    const filteredVehicles = activeVehicles.filter(vehicle =>
        vehicle.plate.includes(search)
    );

    renderVehicles(filteredVehicles);
}


// Atualizar todas as informações.
async function refreshDashboard() {

    try {
        await Promise.all([
            loadSummary(),
            loadVehicles()
        ]);

    } catch (error) {
        feedback.textContent =
            `Erro ao carregar estacionamento: ${error.message}`;
    }
}


// Registrar entrada.
entryForm.addEventListener('submit', async (event) => {

    event.preventDefault();

    const button = document.getElementById('entry-button');

    const data = {
        plate: document.getElementById('plate').value,
        model: document.getElementById('model').value,
        color: document.getElementById('color').value,
        vehicleType: document.getElementById('vehicle-type').value
    };

    button.disabled = true;
    feedback.textContent = 'Registrando entrada...';

    try {

        const result =
            await window.parkLite.parking.registerEntry(data);

        feedback.textContent =
            `Entrada registrada! Vaga: ${result.space}`;

        entryForm.reset();

        await refreshDashboard();

    } catch (error) {

        feedback.textContent = error.message;

    } finally {

        button.disabled = false;

    }

});


// Eventos da interface.
searchInput.addEventListener('input', filterVehicles);

document.getElementById('refresh-button')
    .addEventListener('click', refreshDashboard);


// Inicialização.
document.addEventListener('DOMContentLoaded', refreshDashboard);
