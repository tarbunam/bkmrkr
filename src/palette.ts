import { EngineManager, type EngineChangedEvent } from "./engines";
import { HistoryManager } from "./history";
import { SearchManager, SearchResult } from "./search";

const NEXT_RESULT = 1;
const PRIOR_RESULT = -1;


type ClickHandler = (arg: SearchResult) => void;


export class ResultDropdown {
    private container: HTMLElement;
    private clickHandler: ClickHandler;
    private selectedIndex: number = -1;

    constructor(container: HTMLElement, clickHandler: ClickHandler) {
        this.container = container;
        this.clickHandler = clickHandler;
    }

    next() { this.select(NEXT_RESULT); }
    prior() { this.select(PRIOR_RESULT); }

    selected() {
        if (-1 === this.selectedIndex) {
            return null;
        } else {
            return this.getItems()[this.selectedIndex];
        }
    }

    select(direction: number) {
        const items = this.getItems();
        const min = this.selectedIndex + ((PRIOR_RESULT == direction) ? -1 : 1);
        const max = (PRIOR_RESULT == direction) ? (-1) : (items.length - 1);
        const calc = (PRIOR_RESULT == direction) ? Math.max : Math.min;

        this.selectedIndex = calc(min, max);

        items.forEach((item, idx) => {
            item.classList.toggle('active', idx === this.selectedIndex);
        });
    }

    visible(show: boolean) {
        this.container.style.display = (show) ? "block" : "none";
        this.selectedIndex = -1;
    }

    render(results: SearchResult[]) {
        const fragment = document.createDocumentFragment();

        const element = (parent: HTMLElement|DocumentFragment, tag: string) => {
            const elem = document.createElement(tag);
            parent.appendChild(elem);
            return elem;
        };

        const textElement = (parent: HTMLElement|DocumentFragment, tag: string, text: string) => {
            const elem = element(parent, tag);
            elem.innerText = text;
            return elem;
        };

        results.forEach((it) => {
            const root = element(fragment, "li");
            textElement(root, "span", it.title);
            textElement(root, "cite", it.hint);

            root.classList.add(it.type);
            root.setAttribute("url", it.url || "");
            root.onclick = () => this.clickHandler(it);
        });

        // Update visible results
        this.container.innerHTML = "";
        this.container.appendChild(fragment);
        this.visible(results.length > 0);
    }

    private getItems() {
        return this.container.querySelectorAll("li");
    }
}


export class CommandPalette {
    private static input: HTMLInputElement;
    private static enginePill: HTMLElement;
    private static dropdown: ResultDropdown;


    static configure() {
        this.input = document.querySelector("#search")!!;
        this.enginePill = document.querySelector("#engine-pill")!!;

        const dropdown = document.querySelector("#search-results")!! as HTMLElement;
        this.dropdown = new ResultDropdown(dropdown, (it) => this.openSelectedItem(it));

        document.addEventListener("engineChanged", (e: EngineChangedEvent) => this.onEngineChanged(e));
        this.input.addEventListener("input", () => this.searchUpdated());
        this.input.addEventListener("keydown", (e) => this.searchKeyDown(e));
    }


    private static searchUpdated() {
        const value = this.input.value;

        if (!value.trim()) {
            this.dropdown.visible(false);
            return;
        }

        if (value.endsWith(" ") && !EngineManager.active()) {
            EngineManager.activate(value.trim().toLowerCase());
        }
        this.refresh();
    }


    private static searchKeyDown(e: KeyboardEvent) {
        switch (e.key) {
            case "ArrowUp":
                e.preventDefault();
                this.dropdown.prior();
                break;
            case "ArrowDown":
                e.preventDefault();
                this.dropdown.next();
                break;
            case "Enter":
                e.preventDefault();
                this.executeUserSearch();
                break;
            case "Escape":
                e.preventDefault();
                this.clearSearch();
                break;
            case "Backspace":
                if ("" === this.input.value && EngineManager.active()) {
                    e.preventDefault();
                    EngineManager.deactivate();
                }
                break;
        }
    }


    private static clearSearch() {
        this.dropdown.visible(false);

        if ("" === this.input.value && EngineManager.active()) {
            EngineManager.deactivate();
        } else {
            this.input.value = "";
        }
    }


    private static executeUserSearch() {
        const item = this.dropdown.selected();
        if (item) {
            item.click();
        } else if (EngineManager.active()) {
            const query = this.input.value.trim();
            const engine = EngineManager.active()!!;
            const url = engine.expand(query);

            HistoryManager.push({query, engine: engine.shortcut});
            this.openLink(url);
        }
    }


    private static onEngineChanged(event: EngineChangedEvent) {
        const prior = event.detail!!.prior
        const current = event.detail!!.current

        if (null === current) {
            this.enginePill.style.display = "none";
            this.input.value = prior?.shortcut || "";
            this.refresh();
        } else {
            this.enginePill.innerText = current.title;
            this.enginePill.style.display = "block";
            this.input.value = "";
            this.dropdown.visible(false);
        }
    }


    private static openLink(url: string) {
        this.dropdown.visible(false);
        window.open(url, "_blank", "noopener,noreferrer");
    }

    private static openSelectedItem(item: SearchResult) {
        switch (item.type) {
            case "bookmark":
                this.openLink(item.url);
                break;
            case "engine":
                EngineManager.activate(item.hint);
                break;
            case "history":
                this.input.value = item.title;
                this.openLink(item.url);
                break;
        }
        this.input.focus();
    }


    private static refresh() {
        const value = this.input.value.trim();

        if (value) {
            const results = SearchManager.search(value);
            this.dropdown.render(results);
        }
    }
}
