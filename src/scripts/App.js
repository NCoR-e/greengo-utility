import '@styles/index.scss';
let rootElement = document.querySelector('[data-root]');
let rootSection = rootElement.querySelector('[data-card-list]');
let activeState = null;

const isVisible = (element) => element.getClientRects().length > 0 && !element.closest('[inert]');
const isDisabled = (element) => element.disabled === true || element.getAttribute('aria-disabled') === 'true';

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

function getParentGroup(element) {
    return element.parentElement?.closest('[data-tab-group]') ?? null;
}

function getTabItems(group) {
    return Array.from(group.querySelectorAll('[data-tab-item]'))
        .filter((element) =>
            getParentGroup(element) === group &&
            isVisible(element) &&
            !isDisabled(element));
}

function setActiveItem(group, item) {
    group.forEach((element) => { element.tabIndex = -1; });
    item.tabIndex = 0;
}

function focusManager(root) {
    root.addEventListener('keyup', (event) => {
        let step = null;
        let tagName = document.activeElement.tagName;

        if (event.ctrlKey || event.metaKey) return;
        if (tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'SELECT') return;
        if (document.activeElement.isContentEditable) return;

        let activeItem = document.activeElement;
        if (!activeItem) return;

        let parentGroup = getParentGroup(activeItem);
        if (!parentGroup) return;

        let childElements = getTabItems(parentGroup);
        let currentIndex = childElements.indexOf(activeItem);
        if (currentIndex === -1) return;

        if (event.code === 'PageUp' || event.code === 'PageDown') {
            switch (event.code) {
                case 'PageUp': step = 2; break;
                case 'PageDown': step = -2; break;

                default: return
            };
        };
        
        let nextIndex = ((currentIndex + step) % childElements.length + childElements.length) % childElements.length;
        let nextActiveItem = childElements[nextIndex];

        event.preventDefault();
        setActiveItem(childElements, nextActiveItem);
        childElements[nextIndex].focus();
    });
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