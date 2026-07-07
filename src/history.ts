
export class HistoryRecord {
    engine: string
    query: string

    constructor(engine: string, query: string) {
        this.engine = engine;
        this.query = query;
    }
}


export class HistoryManager {
    private static maxRecords = 50;
    private static storageKey = "searchHistory";
    private static records: HistoryRecord[] = [];

    static items() {
        return this.records.slice();
    }

    static setMaxRecords(value: number) {
        this.maxRecords = value;
        const changes = this.records.splice(0, this.maxRecords);
        if (changes.length) {
            this.onChanged();
        }
    }

    static load() {
        const entries = JSON.parse(localStorage.getItem(this.storageKey) || "[]");
        this.records.splice(0);
        this.records.push(...entries.slice(0, this.maxRecords));
        this.onChanged();
    }

    static clear() {
        this.records.splice(0);
        this.onChanged();
    }

    static contains(match: {engine: string, query: string}) {
        const entry = this.records.find(
            ({engine:e, query:q}) => match.engine == e && match.query == q
        );

        return entry !== null;
    }

    static push(elem: {engine: string, query: string}) {
        const entry = new HistoryRecord(elem.engine, elem.query);

        // If already in history, shift to top
        const index = this.records.findIndex(
            ({engine: e, query: q}) => entry.engine == e && entry.query == q
        );
        if (-1 !== index) {
            this.records.splice(index, 1);
        }

        // Push entry
        const count = this.records.unshift(entry);

        if (count > this.maxRecords) {
            this.records.pop();
        }

        this.commit();
        this.onChanged();
    }

    static commit() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.records));
    }

    private static onChanged() {
        document.dispatchEvent(new CustomEvent("searchHistoryUpdated"));
    }
}


HistoryManager.load();
