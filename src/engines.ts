
export class Engine {
    shortcut: string;
    title: string;
    url: string;

    constructor(shortcut: string, title: string, url: string) {
        this.shortcut = shortcut;
        this.title = title;
        this.url = url;
    }

    expand(expr: string) {
        return this.url.replace("%s", encodeURIComponent(expr));
    }
}


export type EngineChangedArgs = { prior: Engine|null, current: Engine|null };
export type EngineChangedEvent = CustomEventInit<EngineChangedArgs>;


export class EngineManager {
    private static instances: Engine[] = [];
    private static activeEngine: Engine|null = null;

    static items() {
        return this.instances.slice();
    }

    static get(shortcut: string) {
        return this.instances.find((it) => shortcut === it.shortcut);
    }

    static contains(shortcut: string) {
        return this.get(shortcut) !== undefined;
    }

    static add(elem: {shortcut: string, title: string, url: string}) {
        if (this.contains(elem.shortcut)) {
            return false;
        }

        const engine = new Engine(elem.shortcut, elem.title, elem.url);

        this.instances.push(engine);
        document.dispatchEvent(new CustomEvent("engineAdded", {detail: engine}));

        return true;
    }

    static remove(shortcut: string) {
        const index = this.instances.findIndex((it) => shortcut === it.shortcut);
        if (-1 !== index) {
            const removed = this.instances.splice(index, 1);
            document.dispatchEvent(new CustomEvent("engineRemoved", {detail:removed}));
            return removed;
        }
        return [];
    }


    static active() {
        return this.activeEngine;
    }

    static activate(shortcut: string) {
        const engine = this.get(shortcut);
        if (engine && engine != this.activeEngine) {
            const prior = this.activeEngine;
            this.activeEngine = engine;
            this.onChanged(prior, engine);
        }
    }

    static deactivate() {
        if (this.activeEngine) {
            const prior = this.activeEngine;
            this.activeEngine = null;
            this.onChanged(prior, null);
        }
    }

    private static onChanged(prior: Engine|null, current: Engine|null) {
        const detail = { prior, current };
        document.dispatchEvent(new CustomEvent("engineChanged", {detail}));
    }
}
