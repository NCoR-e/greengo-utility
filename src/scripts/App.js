import '@styles/index.scss';
let rootElement = document.querySelector('[data-root]');
let rootSection = rootElement.querySelector('[data-card-list]');
let activeState = null;

const INITIAL_STATE = [
    {
        id: crypto.randomUUID(), type: 'main',
        countryCode: 'ch', countryName: 'Швейцария',
        panelLink: '#',
    },

    {
        id: crypto.randomUUID(), type: 'main',
        countryCode: 'se', countryName: 'Швеция',
        panelLink: '#',
    },

    {
        id: crypto.randomUUID(), type: 'main',
        countryCode: 'us', countryName: 'США',
        panelLink: '#',
    },

    {
        id: crypto.randomUUID(), type: 'test',
        countryCode: 'ch', countryName: 'Швейцария',
        panelLink: '#',
    },
];

function getInitState(storageKey, returnedState) {
    let savedState = localStorage.getItem(storageKey);
    return savedState ? JSON.parse(savedState) : returnedState;
}

function createCard(data, root) {
    let templateCard = root.querySelector(`template[data-template-card="${data.type}"]`);
    if (!templateCard) return null;

    let createdElementCard = templateCard.content.cloneNode(true);
    let cardBody = createdElementCard.querySelector('[data-card-type]');

    let cardTitle = cardBody.querySelector('[data-info="title"]');
    let cardIcon = cardBody.querySelector('[data-info="icon"]');
    let redirectButton = cardBody.querySelector('[data-button="redirect-panel"]');

    if (cardTitle && cardIcon && redirectButton) {
        cardTitle.textContent = `${data.countryCode.toUpperCase()} ${data.countryName}`;
        cardIcon.setAttribute('href', `./sprites.svg#flag-${data.countryCode.toLowerCase()}`);
        redirectButton.setAttribute('href', data.panelLink);
    }

    if (data.type === 'main') {
        let cardHost = cardBody.querySelector('[data-info="host"]');
        let cardPort = cardBody.querySelector('[data-info="port"]');

        cardHost.after(` ${data.host}`);
        cardPort.after(` ${data.port}`);
    }

    return createdElementCard;
}

function toggleModal(root) {
    root.addEventListener('click', (e) => {
        let targetCard = e.target.closest('[data-card-type]');
        let modalsList = rootElement.querySelectorAll('dialog[data-modal]');

        if (e.target.dataset.modalOpen) {
            let modalKey = e.target.getAttribute('data-modal-open');
            let settingMenu = targetCard.querySelector('[data-card="open-setting"]');

            modalsList.forEach(element => {
                if (modalKey === element.dataset.modal) {
                    let closeButton = element.querySelector('[data-modal="close"]');

                    element.showModal();
                    settingMenu.removeAttribute('open');
                    closeButton.addEventListener('click', () => {
                        element.close();
                    })
                } return;
            })
        }
    })
}

function renderView(data) {
    data.forEach(element => {
        let card = createCard(element, rootSection);

        if (card) {
            rootSection.append(card);
        }
    });
}

function initApp() {
    let state = getInitState('all_cards', INITIAL_STATE);

    if (!localStorage.getItem('all_cards')) {
        localStorage.setItem('all_cards', JSON.stringify(state));
    };

    activeState = state;

    renderView(activeState);
    toggleModal(rootSection);
    focusManager(rootElement);
}

initApp();